import { memo } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'

type Props = { stream: string }   // AI-SDK 的实时字符串

export default memo(function AnimatedMarkdown({ stream }: Props) {

  return (
    <div className="prose dark:prose-invert leading-none
    prose-p:leading-normal
    prose-h1:m-0 prose-h2:m-0 prose-h3:m-0 prose-h4:m-0 prose-h5:m-0 prose-h6:m-0
     prose-ul:mt-0 prose-ul:mb-0 prose-li:mt-0 prose-li:mb-0 prose-ol:mt-0 prose-ol:mb-0
     prose-ul:leading-0 prose-li:leading-normal prose-ol:leading-0
     prose-p:m-0
     prose-strong:leading-none
     custom-md-render
     ">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
      >
        {stream}
      </ReactMarkdown>
    </div>
  )
})