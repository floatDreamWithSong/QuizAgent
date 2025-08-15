import { streamText, UIMessage, convertToModelMessages, stepCountIs, createUIMessageStream, streamObject, createUIMessageStreamResponse, UIMessageStreamWriter } from 'ai';
import { llmRegistry } from '@/app/models';
import { getFileSession } from "@/app/api/session/file";
import { NextResponse } from "next/server";
import { KnowledgePlannerSystemPrompt } from '@/app/prompts/planner';
import { switchToExamDesigner, switchToTaskScheduler } from '@/app/tools/switchAgent';
import { AvaliableAgent, WorkflowStage } from '@/app/types';
import { createKnowledgeEntity, extendKnowledgeEntity } from '@/app/tools/knowledge';
import { ExamDesignerSystemPrompt } from '@/app/prompts/exam-designer';
import { questionBuilderSystemPrompt, questionBuilderUserPrompt } from '@/app/prompts/question-builder';
import { designQuestionTypeForExam, relateKnowledgePointForQuestion } from '@/app/tools/exam-design';
import { TaskSchedulerSystemPrompt } from '@/app/prompts/task-scheduler';
import z from 'zod';
import { getSessionQuestionesAction } from '@/app/actions/exam-design';
import { getSessionKnowledgePointAction } from '@/app/actions/knowledge';
import { QuestionBuilderSchema, QuestionBuilderSchemaList } from '@/app/tools/build-question';
import { queueUpPromise } from './task-queue';
import { buildSchemaPrompt } from '@/app/prompts/schema';

// 定义题目类型接口
interface QuestionTypeData {
  question_type: string;
  count: number;
  question_form?: string;
}

// 定义关联关系接口
interface QuestionKnowledgeRelation {
  id: number;
  question_order: number;
  knowledge_point_kids: string[];
  session_id: string;
  exam_design_id: number;
}

// 定义考试数据接口
interface ExamData {
  examDesign?: Record<string, unknown>;
  questionTypes?: QuestionTypeData[];
  relations?: QuestionKnowledgeRelation[];
}

export async function POST(req: Request) {
  const { messages, fileSessionIds, agentName, workflowStage, sessionId }: { messages: UIMessage[], fileSessionIds?: string[], agentName?: AvaliableAgent, workflowStage?: WorkflowStage, sessionId: string } = await req.json();
  console.log('agentName', agentName);
  console.log('workflowStage', workflowStage);
  const modelMessages = convertToModelMessages(messages)

  if (agentName === 'knowledge-analyst') {
    // planner阶段，知识点提取agent可以解析文档
    if (fileSessionIds) {
      const fileSessions = await Promise.all(
        fileSessionIds.map(fileSessionId => getFileSession(fileSessionId))
      )
      if (fileSessions.some(fileSession => !fileSession)) {
        return NextResponse.json({ error: 'File session not found' }, { status: 404 })
      }
      fileSessions.forEach(fileSession => {
        modelMessages.push({
          role: 'user',
          content: `## 文件名: ${fileSession?.filename}\n\n## 文件内容: ${fileSession?.markdown}`
        })
      })
    }

    const result = streamText({
      model: llmRegistry.languageModel('planner:knowledge-analyzer'),
      messages: modelMessages,
      system: KnowledgePlannerSystemPrompt,
      tools: {
        switchToExamDesigner,
        createKnowledgeEntity,
      },
      toolChoice: 'required',
      maxRetries: 3,
      stopWhen: stepCountIs(20),
    });
    return result.toUIMessageStreamResponse();
  }
  if (agentName === 'exam-designer') {
    const result = streamText({
      model: llmRegistry.languageModel('planner:question-designer'),
      messages: modelMessages,
      system: ExamDesignerSystemPrompt,
      tools: {
        switchToTaskScheduler,
        extendKnowledgeEntity,
        designQuestionTypeForExam,
        relateKnowledgePointForQuestion
      },
      toolChoice: 'required',
      maxRetries: 3,
      stopWhen: stepCountIs(20),
    });
    return result.toUIMessageStreamResponse();
  }
  if (agentName === 'task-scheduler') {
    // 获取会话信息存储的知识点
    const knowledgePoints = await getSessionKnowledgePointAction(sessionId)
    // 获取题目设计信息
    const examData = await getSessionQuestionesAction(sessionId)

    // 如果没有知识点或题目设计，返回错误
    if (knowledgePoints.length === 0) {
      return NextResponse.json({ error: 'No knowledge points found for session' }, { status: 404 })
    }

    // 检查examData格式并获取题目关联关系
    if (Array.isArray(examData)) {
      return NextResponse.json({ error: 'No exam design found for session' }, { status: 404 })
    }

    const examDesign = examData as ExamData
    const questionTypes = examDesign.questionTypes || []
    const relations = examDesign.relations || []

    if (relations.length === 0) {
      return NextResponse.json({ error: 'No question-knowledge relations found' }, { status: 404 })
    }
    const taskSchema = z.object({
      kid: z.string().describe('the knowledge id of the task'),
      relatedMaterials: z.string().describe('the related knowledge materials of the task'),
    })
    const taskListSchema = z.object({
      tasks: z.array(taskSchema).describe('the task schedule list'),
    })
    // 用task-schedule提取知识点相关的文本材料
    const taskSchedulesStream = await queueUpPromise(() => streamObject({
      model: llmRegistry.languageModel('executor:task-scheduler'),
      system: TaskSchedulerSystemPrompt + `
${buildSchemaPrompt(taskListSchema)}
`,
      prompt: `请根据以下知识点，从文中为每个知识点分配相关的知识点材料。
      知识点：${knowledgePoints.map((k, i) => `${i + 1}. 知识点id：${k.kid} 知识点名称：${k.name} 知识点描述：${k.description}`).join('\n')}`,
      output: 'object',
      schema: taskListSchema,
      onFinish(e) {
        console.log(`分配流结束:${JSON.stringify(e.usage, null, 2)}`)
        console.log(`分配输出：${JSON.stringify(e.object, null, 2)}`)
      },
      onError(err) {
        console.log(err.error)
      },

    }))

    // 智能任务分派：基于知识点依赖的题目分配
    const stream = createUIMessageStream({
      execute: async ({ writer }) => {
        writer.write({
          type: 'start'
        })
        writer.write({
          type: 'start-step',
        })
        try {
          // 初始化状态
          const state = {
            availableKnowledgePoints: new Set<string>(),
            unassignedQuestions: [...relations],
            knowledgePointMaterials: new Map<string, string>(),
            startTaskIndex: 0,
            totalCount: relations.length,
            completedCount: 0,
          }
          let resolveCompletePromise: () => void
          const completePromise = new Promise<void>((resolve) => {
            resolveCompletePromise = resolve
          })

          console.log('开始智能任务分派，总题目数:', state.unassignedQuestions.length)
          const handleKnowledgePoint = async (taskSchedule: z.infer<typeof taskSchema>) => {
            console.log('处理知识点任务:', taskSchedule.kid)

            // 1. 将新知识点加入可用集合
            state.availableKnowledgePoints.add(taskSchedule.kid)
            state.knowledgePointMaterials.set(taskSchedule.kid, taskSchedule.relatedMaterials!)

            // 2. 找到对应的知识点对象
            const relatedKnowledge = knowledgePoints.find(kp => kp.kid === taskSchedule.kid)
            if (!relatedKnowledge) {
              console.warn(`Knowledge point not found for kid: ${taskSchedule.kid}`)
              return
            }

            // 3. 遍历未分配题目队列，找出可以生成的题目
            const readyQuestions: typeof relations = []
            const requiredKnowledgePoints = new Set<string>()

            for (let i = state.unassignedQuestions.length - 1; i >= 0; i--) {
              const question = state.unassignedQuestions[i]
              const requiredKids = question.knowledge_point_kids || []

              // 检查题目所需的所有知识点是否都已可用
              const allKnowledgeAvailable = requiredKids.every(kid =>
                state.availableKnowledgePoints.has(kid)
              )

              if (allKnowledgeAvailable) {
                // 将题目加入就绪队列
                readyQuestions.push(question)
                // 将所需知识点加入本次迭代的知识点集合
                requiredKids.forEach(kid => requiredKnowledgePoints.add(kid))
                // 从未分配队列中移除
                state.unassignedQuestions.splice(i, 1)
                console.log(`题目 ${question.question_order} 已就绪，需要知识点:`, requiredKids)
              }
            }

            console.log(`本轮可生成 ${readyQuestions.length} 道题目，剩余未分配 ${state.unassignedQuestions.length} 道题目`)

            // 4. 如果有可生成的题目，构建生成任务
            if (readyQuestions.length > 0) {
              // 构建本次生成所需的知识点上下文 - 包含完整的知识点信息
              const requiredKnowledgeData = Array.from(requiredKnowledgePoints).map(kid => {
                const kp = knowledgePoints.find(k => k.kid === kid)
                const materials = state.knowledgePointMaterials.get(kid) || ''
                return {
                  kid: kp?.kid || kid,
                  name: kp?.name || kid,
                  description: kp?.description || '',
                  difficulty: kp?.difficulty,
                  weight: kp?.weight,
                  referenceMaterial: materials
                }
              })

              // 统计题目类型需求 - 根据就绪题目的实际类型需求来构建
              const questionTypeStats = new Map<string, { type: string, form: string, count: number }>()
              const totalReadyQuestions = readyQuestions.length

              if (questionTypes.length === 0) {
                // 如果没有题目类型定义，使用默认分配
                questionTypeStats.set('default', {
                  type: '文本知识型',
                  form: '简答题',
                  count: totalReadyQuestions
                })
                             } else {
                 // 根据就绪题目的实际类型需求来统计，保持题目原有的类型定义
                 // 关键：每道题目都应该保持其设计时的类型，而不是重新分配
                 // 我们需要根据每道题目的question_order来确定其类型
                 
                 // 首先，我们需要构建一个题目顺序到题目类型的映射
                 // 假设题目类型是按顺序分配的：前2道是选择题，后2道是简答题
                 const questionOrderToTypeMap = new Map<number, { type: string, form: string }>()
                 
                 let currentQuestionOrder = 1
                 for (const questionType of questionTypes) {
                   for (let i = 0; i < questionType.count; i++) {
                     questionOrderToTypeMap.set(currentQuestionOrder, {
                       type: questionType.question_type,
                       form: questionType.question_form || '简答题'
                     })
                     currentQuestionOrder++
                   }
                 }
                 
                 // 现在根据每道就绪题目的question_order来确定其类型
                 for (const question of readyQuestions) {
                   const questionType = questionOrderToTypeMap.get(question.question_order)
                   
                   if (questionType) {
                     const key = `${questionType.type}-${questionType.form}`
                     const existing = questionTypeStats.get(key)
                     if (existing) {
                       existing.count++
                     } else {
                       questionTypeStats.set(key, {
                         type: questionType.type,
                         form: questionType.form,
                         count: 1
                       })
                     }
                   } else {
                     // 如果找不到对应的题目类型定义，使用默认值
                     const key = 'default'
                     const existing = questionTypeStats.get(key)
                     if (existing) {
                       existing.count++
                     } else {
                       questionTypeStats.set(key, {
                         type: '文本知识型',
                         form: '简答题',
                         count: 1
                       })
                     }
                   }
                 }
               }

              // 构建question-builder的输入参数
              const systemPromptData = {
                knowledges: requiredKnowledgeData.map(k => ({
                  knowledge: k.name,
                  referenceMaterial: k.referenceMaterial
                }))
              }

              const userPromptData = {
                knowledges: requiredKnowledgeData,
                questions: Array.from(questionTypeStats.values()).map(stat => ({
                  examType: stat.type, // 考察类型：计算型、证明型、文本知识型
                  questionForm: stat.form, // 题目形式：选择题、判断题、填空题、简答题
                  count: stat.count
                }))
              }

              console.log('开始生成题目，知识点上下文:', requiredKnowledgeData.length, '个')
              console.log('题目类型需求:', Array.from(questionTypeStats.values()))

              const questionStream = await queueUpPromise(() => streamObject({
                model: llmRegistry.languageModel('executor:question-builder'),
                system: questionBuilderSystemPrompt(systemPromptData),
                prompt: questionBuilderUserPrompt(userPromptData) + buildSchemaPrompt(QuestionBuilderSchemaList),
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
                execute: async ({ writer: question_writer }) => {
                  let startTaskIndex = 0;
                  for await (const { questions } of questionStream.partialObjectStream) {
                    if (!questions) {
                      continue
                    }
                    for (let i = startTaskIndex; i < questions.length - 1; i++) {
                      const question = questions[i]
                      const { data, success } = QuestionBuilderSchema.safeParse(question)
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
                  if (state.completedCount === state.totalCount) {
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
              const { data: taskSchedule, success } = taskSchema.safeParse(taskItem)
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
    return createUIMessageStreamResponse({ stream })
  }
  return NextResponse.json({ error: `Invalid agent name ${agentName}` }, { status: 400 })
}
function handleQuestion({ question, question_writer, state }: { question: z.infer<typeof QuestionBuilderSchema>, question_writer: UIMessageStreamWriter, state: { totalCount: number, completedCount: number } }) {
  console.log('生成的题目:', question)
  question_writer.write({
    type: 'data-question',
    data: question
  })
  question_writer.write({
    type: 'message-metadata',
    messageMetadata: {
      totalCount: state.totalCount,
      completedCount: ++state.completedCount
    }
  })
}
