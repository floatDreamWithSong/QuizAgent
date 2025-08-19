// v1版本的question-builder prompt，适配新的数据结构
export const questionBuilderSystemPrompt = (data: {
  knowledges: {
    kid: string,
    name: string,
    description: string,
    difficulty?: 'easy' | 'medium' | 'hard' | 'extreme' | null,
    weight?: 'low' | 'medium' | 'high' | 'extreme' | null,
    referenceMaterial: string
  }[]
}) => {
  return `你是一个资深的试题设计专家，你将根据提供的知识点和参考材料，严格按照要求设计出符合规格的试题。

## 可用知识点
${data.knowledges.map(k => `1. 知识点ID：${k.kid}
   知识点名称：${k.name}
   知识点描述：${k.description}
   考察难度：${k.difficulty || '未指定'}
   考察权重：${k.weight || '未指定'}
   参考材料：${k.referenceMaterial || '无特定材料'}
`).join('\n')}

## 出题要求
1. 严格按照知识点的难度等级设计题目难度
2. 根据知识点的权重分配题目的复杂度和深度
3. 确保题目内容严格限制在提供的参考材料范围内
4. 题目必须涉及指定的知识点，不能超出范围
5. 生成的题目必须符合指定的题目形式和考察类型
6. 每道题目都要有清晰的解析，帮助学生理解知识点`
}

export const questionBuilderUserPrompt = (data: {
  knowledges: {
    kid: string,
    name: string,
    description: string,
    difficulty?: 'easy' | 'medium' | 'hard' | 'extreme' | null,
    weight?: 'low' | 'medium' | 'high' | 'extreme' | null,
    referenceMaterial: string
  }[],
  questions: {
    order: number,
    form: string,
    testType: string,
    difficulty: string,
    kids: string[]
  }[]
}) => {
  return `请根据以下要求生成试题：

## 知识点详情
${data.knowledges.map((k, i) => `${i + 1}. 知识点：${k.name}
   知识点ID：${k.kid}
   知识点描述：${k.description}
   考察难度：${k.difficulty || '未指定'}
   考察权重：${k.weight || '未指定'}
   参考材料：${k.referenceMaterial || '无特定材料'}
`).join('\n')}

## 题目要求
${data.questions.map(q => `${q.order}. 题目序号：${q.order}
   题目形式：${q.form}
   考察类型：${q.testType}
   题目难度：${q.difficulty}
   涉及知识点：${q.kids.join(', ')}
`).join('\n')}

## 出题规范
1. 每道题目必须严格按照指定的题目形式生成
2. 题目内容必须涉及指定的知识点，不能超出范围
3. 题目难度要与指定的difficulty等级匹配
4. 考察类型要体现不同的思维要求：
   - 计算型：注重数值计算和公式应用
   - 证明型：注重逻辑推理和论证过程
   - 文本知识型：注重概念理解和知识记忆
5. 每道题目都要有清晰的解析，帮助学生理解知识点
6. 严格按照题目序号order生成对应题目

请根据以上要求生成试题。`
}
