'use server'

import { QuestionTypeInput, RelateKnowledgePointForQuestionInput } from "../tools/exam-design"
import { supabase, ExamDesignRow, QuestionTypeRow, QuestionKnowledgeRelationRow } from "../lib/supabase"

// 规划考试中题目类型和数量
export const createQuestionDesignForExamAction = async (sessionId: string, questionTypes: QuestionTypeInput) => {
  try {
    // 检查 sessionId 是否有效
    if (!sessionId || !sessionId.trim()) {
      console.error('[createQuestionDesignForExamAction] Invalid sessionId:', sessionId);
      return {
        success: false,
        error: 'Invalid session ID',
        data: null
      };
    }

    // 检查题目类型数据是否有效
    if (!questionTypes || !questionTypes.questionTypeList || questionTypes.questionTypeList.length === 0) {
      console.error('[createQuestionDesignForExamAction] No question types provided');
      return {
        success: false,
        error: 'No question types provided',
        data: null
      };
    }

    console.log(`[createQuestionDesignForExamAction] Creating exam design with ${questionTypes.questionTypeList.length} question types for session:`, sessionId);

    // 计算总题目数量
    const totalQuestions = questionTypes.questionTypeList.reduce((sum, qt) => sum + qt.count, 0);

    // 开始数据库事务
    const { data: examDesign, error: examError } = await supabase
      .from('exam_designs')
      .insert({
        session_id: sessionId,
        name: '考试设计',
        description: `包含${questionTypes.questionTypeList.length}种题目类型，共${totalQuestions}道题目`,
        total_questions: totalQuestions,
        status: 'designed'
      })
      .select('*')
      .single();

    if (examError) {
      console.error('[createQuestionDesignForExamAction] Error creating exam design:', examError);
      return {
        success: false,
        error: `Failed to create exam design: ${examError.message}`,
        data: null
      };
    }

    console.log('[createQuestionDesignForExamAction] Created exam design:', examDesign.id);

    // 插入题目类型数据
    const questionTypeInserts = questionTypes.questionTypeList.map(qt => ({
      exam_design_id: examDesign.id,
      question_type: qt.questionType.type,
      question_form: qt.questionType.form,
      count: qt.count
    }));

    const { data: questionTypeData, error: questionTypeError } = await supabase
      .from('question_types')
      .insert(questionTypeInserts)
      .select('*');

    if (questionTypeError) {
      console.error('[createQuestionDesignForExamAction] Error creating question types:', questionTypeError);
      
      // 回滚：删除已创建的考试设计
      await supabase
        .from('exam_designs')
        .delete()
        .eq('id', examDesign.id);
      
      return {
        success: false,
        error: `Failed to create question types: ${questionTypeError.message}`,
        data: null
      };
    }

    console.log('[createQuestionDesignForExamAction] Successfully created exam design with question types');

    return {
      success: true,
      error: null,
      data: {
        examDesign: examDesign as ExamDesignRow,
        questionTypes: questionTypeData as QuestionTypeRow[]
      }
    };

  } catch (error) {
    console.error('[createQuestionDesignForExamAction] Unexpected error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
      data: null
    };
  }
}

// 将题目与知识点进行关联
export const relateKnowledgePointForQuestionAction = async (sessionId: string, relation: RelateKnowledgePointForQuestionInput) => {
  try {
    // 检查 sessionId 是否有效
    if (!sessionId || !sessionId.trim()) {
      console.error('[relateKnowledgePointForQuestionAction] Invalid sessionId:', sessionId);
      return {
        success: false,
        error: 'Invalid session ID',
        data: null
      };
    }

    // 检查关联数据是否有效
    if (!relation || !relation.relation || relation.relation.length === 0) {
      console.error('[relateKnowledgePointForQuestionAction] No relation data provided');
      return {
        success: false,
        error: 'No relation data provided',
        data: null
      };
    }

    console.log(`[relateKnowledgePointForQuestionAction] Creating ${relation.relation.length} question-knowledge relations for session:`, sessionId);

    // 查找该会话的考试设计
    const { data: examDesign, error: examError } = await supabase
      .from('exam_designs')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (examError) {
      console.error('[relateKnowledgePointForQuestionAction] Error finding exam design:', examError);
      return {
        success: false,
        error: `Failed to find exam design: ${examError.message}`,
        data: null
      };
    }

    if (!examDesign) {
      console.error('[relateKnowledgePointForQuestionAction] No exam design found for session:', sessionId);
      return {
        success: false,
        error: 'No exam design found for this session',
        data: null
      };
    }

    // 验证知识点是否存在
    const allKids = [...new Set(relation.relation.flatMap(r => r.kids))];
    const { data: existingKnowledgePoints, error: kpError } = await supabase
      .from('knowledge_points')
      .select('kid')
      .eq('session_id', sessionId)
      .in('kid', allKids);

    if (kpError) {
      console.error('[relateKnowledgePointForQuestionAction] Error validating knowledge points:', kpError);
      return {
        success: false,
        error: `Failed to validate knowledge points: ${kpError.message}`,
        data: null
      };
    }

    const existingKids = new Set(existingKnowledgePoints?.map(kp => kp.kid) || []);
    const missingKids = allKids.filter(kid => !existingKids.has(kid));

    if (missingKids.length > 0) {
      console.error('[relateKnowledgePointForQuestionAction] Missing knowledge points:', missingKids);
      return {
        success: false,
        error: `Knowledge points not found: ${missingKids.join(', ')}`,
        data: null
      };
    }

    // 删除已存在的关联关系
    await supabase
      .from('question_knowledge_relations')
      .delete()
      .eq('exam_design_id', examDesign.id);

    // 插入新的关联关系
    const relationInserts = relation.relation.map(r => ({
      exam_design_id: examDesign.id,
      question_order: r.questionOrder,
      knowledge_point_kids: r.kids,
      session_id: sessionId
    }));

    const { data: relationData, error: relationError } = await supabase
      .from('question_knowledge_relations')
      .insert(relationInserts)
      .select('*');

    if (relationError) {
      console.error('[relateKnowledgePointForQuestionAction] Error creating relations:', relationError);
      return {
        success: false,
        error: `Failed to create question-knowledge relations: ${relationError.message}`,
        data: null
      };
    }

    console.log('[relateKnowledgePointForQuestionAction] Successfully created question-knowledge relations');

    return {
      success: true,
      error: null,
      data: relationData as QuestionKnowledgeRelationRow[]
    };

  } catch (error) {
    console.error('[relateKnowledgePointForQuestionAction] Unexpected error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
      data: null
    };
  }
}

// 获取会话的题目设计信息
export async function getSessionQuestionesAction(sessionId: string) {
  try {
    // 检查 sessionId 是否有效
    if (!sessionId || !sessionId.trim()) {
      console.error('[getSessionQuestionesAction] Invalid sessionId:', sessionId);
      return [];
    }

    console.log(`[getSessionQuestionesAction] Fetching question designs for session:`, sessionId);

    // 查询该会话的考试设计
    const { data: examDesign, error: examError } = await supabase
      .from('exam_designs')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (examError || !examDesign) {
      console.log('[getSessionQuestionesAction] No exam design found for session:', sessionId);
      return [];
    }

    // 查询题目类型
    const { data: questionTypes, error: qtError } = await supabase
      .from('question_types')
      .select('*')
      .eq('exam_design_id', examDesign.id);

    if (qtError) {
      console.error('[getSessionQuestionesAction] Error fetching question types:', qtError);
      return [];
    }

    // 查询题目与知识点的关联关系
    const { data: relations, error: relError } = await supabase
      .from('question_knowledge_relations')
      .select('*')
      .eq('exam_design_id', examDesign.id);

    if (relError) {
      console.error('[getSessionQuestionesAction] Error fetching relations:', relError);
      return [];
    }

    // 组合数据
    const result = {
      examDesign,
      questionTypes: questionTypes || [],
      relations: relations || []
    };

    console.log('[getSessionQuestionesAction] Successfully fetched question design data');
    return result;

  } catch (error) {
    console.error('[getSessionQuestionesAction] Unexpected error:', error);
    return [];
  }
}

// 导出 getKnowledgePointsRelatedQuestionTypeAction (修复导入错误)
export const getKnowledgePointsRelatedQuestionTypeAction = getSessionQuestionesAction;