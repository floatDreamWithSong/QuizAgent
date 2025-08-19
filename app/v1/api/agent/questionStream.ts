import { createUIMessageStream, streamObject, UIMessageStreamWriter } from "ai"
import { QuestionSchema, TaskScheduleItem, taskScheduleItemSchema, taskScheduleSchema } from "@/app/v1/types"
import { queueUpPromise } from "@/utils/task-queue"
import { llmRegistry } from "@/app/v1/models"
import { buildSchemaPrompt } from "@/app/v1/prompts/schema"
import { TaskSchedulerSystemPrompt } from "@/app/v1/prompts/task-scheduler"
import { PostAgentRequestBody } from "@/app/v1/types/api"
import z from "zod"
import { RefinedExamDesignItem } from "@/app/v1/types/exam-design"
import { questionBuilderSystemPrompt, questionBuilderUserPrompt } from "@/app/v1/prompts/question-builder"

const QuestionBuilderSchemaList = z.object({
  questions: z.array(QuestionSchema).describe('生成的题目列表')
});

export const createQuestionStream = async ({
  knowledgePoints,
  refinedExamDesign,
  messages
}: Required<Pick<PostAgentRequestBody, 'knowledgePoints' | 'refinedExamDesign' | 'messages'>>) => {
  const taskSchedulesStream = await queueUpPromise(() => streamObject({
    model: llmRegistry.languageModel('executor:task-scheduler'),
    system: TaskSchedulerSystemPrompt + buildSchemaPrompt(taskScheduleSchema),
    prompt: `请根据以下知识点，从文中为每个知识点分配相关的知识点材料。
    知识点：${knowledgePoints.map((k, i) => `${i + 1}. 知识点id：${k.kid} 知识点名称：${k.name} 知识点描述：${k.description}`).join('\n')}`,
    output: 'object',
    schema: taskScheduleSchema,
    onFinish(e) {
      console.log(`任务分配流结束:${JSON.stringify(e.usage, null, 2)}`)
      console.log(`任务分配输出：${JSON.stringify(e.object, null, 2)}`)
    },
    onError(err) {
      console.log(err.error)
    },
  }))
  return createUIMessageStream({
    originalMessages: messages,
    execute: async ({ writer }) => {
      writer.write({
        type: 'start',
      })
      writer.write({
        type: 'start-step',
      })
      writer.write({
        type: 'text-start',
        id: 'txt-0',
      })
      writer.write({
        type: 'text-delta',
        id: 'txt-0',
        delta: '正在'
      })
      writer.write({
        type: 'text-delta',
        id: 'txt-0',
        delta: '生成'
      })
      writer.write({
        type: 'text-delta',
        id: 'txt-0',
        delta: '题目...\n'
      })
      try {
        // 初始化状态
        const totalCount = refinedExamDesign.length // 总题目数
        const state = {
          unassignedQuestions: [...refinedExamDesign], // 未分配题目
          knowledgePointMaterials: new Map<string, string>(), // 已被分配的知识点及其材料
          startTaskIndex: 0, // 开始任务索引
          completedCount: 0, // 已生成题目数
        }
        // 所有任务完成的回调
        let resolveCompletePromise: () => void
        const completePromise = new Promise<void>((resolve) => {
          resolveCompletePromise = resolve
        })

        console.log('开始智能任务分派，总题目数:', state.unassignedQuestions.length)
        writer.write({
          type: 'message-metadata',
          messageMetadata: {
            totalCount,
            completedCount: 0
          }
        })
        /**
         * 处理知识点任务
         * @param taskSchedule 知识点任务
         */
        const handleKnowledgePoint = async (taskSchedule: TaskScheduleItem) => {
          console.log('处理知识点任务:', taskSchedule.kid)

          // 1. 将新知识点加入可用集合
          state.knowledgePointMaterials.set(taskSchedule.kid, taskSchedule.relatedMaterials!)

          // 2. 找到对应的知识点对象的完整信息
          const relatedKnowledge = knowledgePoints.find(kp => kp.kid === taskSchedule.kid)
          if (!relatedKnowledge) {
            console.warn(`Knowledge point not found for kid: ${taskSchedule.kid}`)
            return
          }

          // 3. 遍历未分配题目队列，找出可以生成的题目
          const readyQuestions: RefinedExamDesignItem[] = [] // 本次迭代上下文所需要生成的题目集合
          const requiredKnowledgePoints = new Set<string>() // 本次迭代上下文所需要包含的知识点集合

          for (let i = state.unassignedQuestions.length - 1; i >= 0; i--) {
            const question = state.unassignedQuestions[i]
            const requiredKids = question.kids || []

            // 检查题目所需的所有知识点是否都已可用
            if (requiredKids.every((kid) => state.knowledgePointMaterials.has(kid))) {
              // 将题目加入就绪队列
              readyQuestions.push(question)
              // 将所需知识点加入本次迭代的知识点集合
              requiredKids.forEach((kid) => requiredKnowledgePoints.add(kid))
              // 从未分配队列中移除
              state.unassignedQuestions.splice(i, 1)
              console.log(`题目 ${question.order} 已就绪，需要知识点:`, requiredKids)
            }
          }

          console.log(`本轮可生成 ${readyQuestions.length} 道题目，剩余未分配 ${state.unassignedQuestions.length} 道题目`)

          // 4. 如果有可生成的题目，构建生成任务
          if (readyQuestions.length > 0) {
            // 构建本次生成所需的知识点上下文 - 包含完整的知识点信息
            const requiredKnowledgeData = Array.from(requiredKnowledgePoints).map(kid => {
              const kp = knowledgePoints.find(k => k.kid === kid)
              if (!kp) {
                throw new Error(`Knowledge point not found for kid: ${kid}`)
              }
              const materials = state.knowledgePointMaterials.get(kid) || ''
              return {
                kid: kid,
                name: kp.name,
                description: kp.description,
                difficulty: kp.difficulty || 'medium',
                weight: kp.weight || 'medium',
                referenceMaterial: materials
              }
            })

            // 构建question-builder的输入参数
            const systemPromptData = {
              knowledges: requiredKnowledgeData
            }

            const userPromptData = {
              knowledges: requiredKnowledgeData,
              questions: readyQuestions.map((q: RefinedExamDesignItem) => ({
                order: q.order,
                form: q.form,
                testType: q.testType,
                difficulty: q.difficulty,
                kids: q.kids
              }))
            }

            console.log('开始生成题目，知识点上下文:', requiredKnowledgeData.length, '个')
            console.log('题目需求:', readyQuestions.length, '道')

            const questionStream = await queueUpPromise(() => streamObject({
              model: llmRegistry.languageModel('executor:question-builder'),
              system: questionBuilderSystemPrompt(systemPromptData) + buildSchemaPrompt(QuestionBuilderSchemaList),
              prompt: questionBuilderUserPrompt(userPromptData),
              output: 'object',
              schema: QuestionBuilderSchemaList,
              onFinish(e) {
                console.log(`生成流结束:${e.usage}`)
              },
              onError(err) {
                console.log(err.error)
              },
              
            }))

            const subTaskStream = createUIMessageStream({
              originalMessages: messages,
              execute: async ({ writer: question_writer }) => {
                let startTaskIndex = 0;
                for await (const { questions } of questionStream.partialObjectStream) {
                  if (!questions) {
                    continue
                  }
                  for (let i = startTaskIndex; i < questions.length - 1; i++) {
                    const question = questions[i]
                    const { data, success } = QuestionSchema.safeParse(question)
                    if (!success) {
                      continue
                    }
                    startTaskIndex++
                    handleQuestion({ question: data, question_writer, state })
                  }
                }
                const object = await questionStream.object
                const lastItem = object.questions[object.questions.length - 1]
                handleQuestion({ question: lastItem, question_writer, state })
                if (state.completedCount === totalCount) {
                  console.log('所有题目都生成完毕')
                  resolveCompletePromise()
                }
              }
            })
            writer.merge(subTaskStream)
          }
        }

        for await (const { tasks } of taskSchedulesStream.partialObjectStream) {
          // 如果tasks为空，则跳过
          if (!tasks) {
            continue
          }
          // 从最前的未被分配的task开始
          for (let i = state.startTaskIndex; i < tasks.length - 1; i++) {
            const taskItem = tasks[i]
            const { data: taskSchedule, success } = taskScheduleItemSchema.safeParse(taskItem)
            if (!success) {
              continue
            }
            state.startTaskIndex++
            handleKnowledgePoint(taskSchedule)
          }
        }
        const object = await taskSchedulesStream.object
        const lastItem = object.tasks[object.tasks.length - 1]
        handleKnowledgePoint(lastItem)

        // 5. 如果所有题目都已分配完成，可以提前结束
        if (state.unassignedQuestions.length === 0) {
          console.log('所有题目已分配完成')
          await completePromise
          writer.write({
            type: 'text-delta',
            id: 'txt-0',
            delta: '题目生成完成\n'
          })
          writer.write({
            type: 'text-end',
            id: 'txt-0',
          })
          writer.write({
            type: 'finish-step',
          })
          writer.write({
            type: 'finish'
          })
          console.log('所有题目都生成完毕')
          return
        } else {
          console.warn(`还有 ${state.unassignedQuestions.length} 道题目因知识点不足无法生成`)
          writer.write({
            type: 'error',
            errorText: `有 ${state.unassignedQuestions.length} 道题目因依赖的知识点不完整而暂未生成`
          })
        }

      } catch (error) {
        console.error('Error in task scheduler:', error)
        writer.write({
          type: 'error',
          errorText: error instanceof Error ? error.message : 'Unknown error'
        })
      }
    }
  })
}

function handleQuestion({ question, question_writer, state }: {
  question: z.infer<typeof QuestionSchema>,
  question_writer: UIMessageStreamWriter,
  state: { completedCount: number }
}) {
  console.log('生成的题目:', question)
  question_writer.write({
    type: 'data-question',
    data: question
  })
  question_writer.write({
    type: 'message-metadata',
    messageMetadata: {
      completedCount: ++state.completedCount
    }
  })
}
