
import pLimit from 'p-limit'
import { logger } from '@/utils/logger'
import { llmRegistry } from "@/app/v1/models"
import { ProcessedFile } from "@/app/v1/types"
import { ImageReaderSystemPrompt } from "@/app/v1/prompts/image"
import { AvaliableFileProcessor } from '@/app/v1/types'
import { documentParsers } from '@/app/v1/config'

// 图片并发处理数量
const MAX_IMAGE_CONCURRENT = 5

export const preProcess = async ({
    files,
    processor
}: {
    files: File[],
    processor: AvaliableFileProcessor
}) => {
    if (!documentParsers.includes(processor)) {
        throw new Error(`Invalid processor: ${processor}, expect: ${documentParsers.join(', ')}`)
    }
    const processResults = await filePreProcess({
        files,
        processor,
    })
    // 如果有图片，则需要解释图片，并替换图片链接为图片描述
    if (processResults.some(result => result.images.length > 0)) {
        const limit = pLimit(MAX_IMAGE_CONCURRENT)
        await Promise.all(processResults
            .filter(result => result.images.length > 0)
            .map(async result => {
                const file_images_promise = result.images.map(image =>
                    limit(async () => {
                        // 将base64转化为Uint8Array
                        const imageData = await fetch(image.url)
                        const imageBlob = await imageData.blob()
                        const imageArrayBuffer = await imageBlob.arrayBuffer()
                        const imageUint8Array = new Uint8Array(imageArrayBuffer)
                        const imageDescription = await ImageProcessorAgent({
                            filename: image.img_name,
                            mediaType: imageBlob.type,
                            data: imageUint8Array,
                        })
                        return {
                            img_name: image.img_name,
                            description: imageDescription,
                        }
                    })
                )
                const file_images = await Promise.all(file_images_promise)
                // 替换图片链接为图片描述
                file_images.forEach(image => {
                    result.markdown = result.markdown.replace(
                        `![](images/${image.img_name})`,
                        `以下是对这图片的描述：${image.description}`
                    )
                })
            }))
    }
    return processResults
}
/**
 * 关注文件处理器的分流
*/
export async function filePreProcess({ files, processor }: {
    files: File[],
    processor: AvaliableFileProcessor
}): Promise<ProcessedFile[]> {
    const processResults: ProcessedFile[] = []
    const isTextFile = (file: File) => file.type === 'text/plain'
    if (files.some(isTextFile)) {
        processResults.push(...await Promise.all(files
            .filter(isTextFile)
            .map(textProcessor)))
        files = files.filter(file => !isTextFile(file))
    }
    if(files.length === 0){
        return processResults
    }
    switch (processor) {
        case 'markitdown':
            if (files.length !== 1) {
                throw new Error('Markitdown processor only supports one file')
            }
            if (!['application/pdf',
                'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                'application/vnd.openxmlformats-officedocument.presentationml.presentation']
                .includes(files[0].type)) {
                throw new Error('Markitdown processor only supports pdf, docx, xlsx, pptx files')
            }
            processResults.push(await markitdownProcessor(files[0]))
            break
        case 'mineru':
            if (files.some(file => file.type !== 'application/pdf')) {
                throw new Error('Mineru processor only supports pdf files')
            }
            processResults.push(...await mineruProcessor(files))
    }
    return processResults
}
/**
 * 处理纯文本（md,txt）
 */
async function textProcessor(file: File) {
    const content = await file.text()
    return {
        filename: file.name,
        markdown: content,
        images: [],
    }
}
/**
 * 关注markitdown的交互
 */
async function markitdownProcessor(file: File) {
    const formData = new FormData()
    formData.append('file', file)
    const response = await fetch(process.env.MARKITDOWN_ENDPOINT, {
        method: 'POST',
        body: formData,
    })
    const data = await response.json() as {
        markdown: string,
    }
    return {
        filename: file.name,
        markdown: data.markdown,
        images: [],
    }
}
/**
 * 关注mineru的交互
 */
async function mineruProcessor(files: File[]) {
    const formData = new FormData()
    files.forEach(file => {
        formData.append('files', file)
    })
    formData.append('return_images', 'true')
    const response = await fetch(process.env.MINERU_ENDPOINT, {
        method: 'POST',
        body: formData,
    })
    const data = await response.json() as {
        result: Record<string, {
            md_content: string,
            images: Record<string, string>,
        }>,
    }
    return Object.entries(data.result).map(([key, value]) => {
        return {
            filename: key,
            markdown: value.md_content,
            images: Object.entries(value.images).map(([imageKey, imageValue]) => {
                return {
                    img_name: imageKey,
                    url: imageValue,
                }
            }),
        }
    })
}

const ImageProcessorAgent = async ({
    filename,
    data,
    mediaType = 'image/*',
}: {
    filename: string,
    data: Uint8Array,
    mediaType: string,
}) => {
    const startTime = Date.now()

    logger.logFileProcess(filename, data.length, 'image-analysis', {
        action: 'ImageProcessorAgent',
        mediaType
    })

    const visualModel = llmRegistry.languageModel('image:reader')
    const result = await visualModel.doGenerate({
        prompt: [
            {
                role: 'system',
                content: ImageReaderSystemPrompt,
            },
            {
                role: 'user',
                content: [
                    {
                        type: 'text',
                        text: '请根据图像内容，生成一个详细的图像描述。'
                    },
                    {
                        type: 'file',
                        filename,
                        mediaType,
                        data,
                    }
                ],
            }
        ],
    })

    const duration = Date.now() - startTime

    // 记录 AI 模型调用结果
    logger.logAiCall(
        'image:reader',
        '图像分析请求',
        typeof result.content === 'string' ? result.content : JSON.stringify(result.content),
        result.usage,
        {
            action: 'ImageProcessorAgent',
            filename,
            duration,
            mediaType
        }
    )

    return result.content
}