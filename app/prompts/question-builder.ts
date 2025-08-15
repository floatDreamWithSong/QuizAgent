// 根据task-scheduler生成的任务信息，整合到系统提示词中，多个builder可以并行生成
export const questionBuilderSystemPrompt = (data: {
    knowledges: {
        knowledge: string,
        referenceMaterial: string
    }[]
}) => {
    return `你是一个资深的试题设计专家，你将根据你掌握的知识点，严格遵守参考材料的知识范围，设计出符合要求的试题，

如果某种题目提供了额外的参考例题，则请参考这些题目的设计思路，生成举一反三的题目。

每个知识点的内容如下

${data.knowledges.map(k => `1. 知识点：${k.knowledge}
    参考材料：${k.referenceMaterial}
`).join('\n')}
`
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
        examType: string, // 考察类型：计算型、证明型、文本知识型
        questionForm: string, // 题目形式：选择题、判断题、填空题、简答题
        count: number,
        examples?: string
    }[]
}) => {
    return `我需要考察学生以下知识点，请根据考核需求，设计出符合要求的试题。

## 知识点详情
${data.knowledges.map((k, i) => `${i + 1}. 知识点：${k.name}
   知识点ID：${k.kid}
   知识点描述：${k.description}
   考察难度：${k.difficulty || '未指定'}
   考察权重：${k.weight || '未指定'}
   参考材料：${k.referenceMaterial || '无特定材料'}
`).join('\n')}

## 题目要求
${data.questions.map((q, i) => `${i + 1}. 题目类型：${q.examType}
   表现形式：${q.questionForm}
   题目数量：${q.count}道
   ${q.examples ? `参考例题：${q.examples}` : ''}
`).join('\n')}

## 出题要求
1. 严格按照知识点的难度等级设计题目难度
2. 根据知识点的权重分配题目的复杂度和深度
3. 确保题目内容严格限制在提供的参考材料范围内
4. 不同考察类型的题目应体现不同的思维要求：
   - 计算型：注重数值计算和公式应用
   - 证明型：注重逻辑推理和论证过程
   - 文本知识型：注重概念理解和知识记忆
5. 题目表现形式必须与指定的questionForm严格一致
6. 生成的题目数量必须精确匹配要求的count数量

请根据以上要求生成试题。`
}