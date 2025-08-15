'use server'

import { BasicKnowledgePoint, ExtendedKnowledgePoint } from "../tools/knowledge";
import { supabase, KnowledgePointRow } from "../lib/supabase";

// 创建知识点实体
export async function createKnowledgeEntityAction(sessionId: string, knowledgePoints: BasicKnowledgePoint[]) {
  try {
    // 检查 sessionId 是否有效
    if (!sessionId || !sessionId.trim()) {
      console.error('[createKnowledgeEntityAction] Invalid sessionId:', sessionId);
      return {
        success: false,
        error: 'Invalid session ID',
        data: null
      };
    }

    // 检查知识点数据是否有效
    if (!knowledgePoints || knowledgePoints.length === 0) {
      console.error('[createKnowledgeEntityAction] No knowledge points provided');
      return {
        success: false,
        error: 'No knowledge points provided',
        data: null
      };
    }

    console.log(`[createKnowledgeEntityAction] Creating ${knowledgePoints.length} knowledge points for session:`, sessionId);

    // 准备插入数据，将BasicKnowledgePoint转换为数据库格式
    const insertData = knowledgePoints.map(kp => ({
      kid: kp.kid,
      name: kp.name,
      description: kp.description,
      session_id: sessionId,
      // difficulty 和 weight 在BasicKnowledgePoint中不存在，所以为null
      difficulty: null,
      weight: null
    }));

    // 插入到数据库
    const { data, error } = await supabase
      .from('knowledge_points')
      .insert(insertData)
      .select('*');

    if (error) {
      console.error('[createKnowledgeEntityAction] Supabase error:', error);
      return {
        success: false,
        error: `Database error: ${error.message}`,
        data: null
      };
    }

    console.log('[createKnowledgeEntityAction] Successfully created knowledge points:', data?.length);

    return {
      success: true,
      error: null,
      data: data as KnowledgePointRow[]
    };

  } catch (error) {
    console.error('[createKnowledgeEntityAction] Unexpected error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
      data: null
    };
  }
}

export async function extendKnowledgeEntityAction(sessionId: string, extendedKnowledgePoints: ExtendedKnowledgePoint[]) {
  try {
    // 检查 sessionId 是否有效
    if (!sessionId || !sessionId.trim()) {
      console.error('[extendKnowledgeEntityAction] Invalid sessionId:', sessionId);
      return {
        success: false,
        error: 'Invalid session ID',
        data: null
      };
    }

    // 检查扩展知识点数据是否有效
    if (!extendedKnowledgePoints || extendedKnowledgePoints.length === 0) {
      console.error('[extendKnowledgeEntityAction] No extended knowledge points provided');
      return {
        success: false,
        error: 'No extended knowledge points provided',
        data: null
      };
    }

    console.log(`[extendKnowledgeEntityAction] Extending ${extendedKnowledgePoints.length} knowledge points for session:`, sessionId);

    const results = [];
    const errors = [];

    // 逐个更新知识点
    for (const ekp of extendedKnowledgePoints) {
      try {
        // 准备更新数据
        const updateData: Partial<KnowledgePointRow> = {
          updated_at: new Date().toISOString(),
        };

        // 如果有扩展信息，则更新
        if (ekp.extra) {
          updateData.difficulty = ekp.extra.difficulty;
          updateData.weight = ekp.extra.weight;
        } else {
          // 如果extra为null，则清空difficulty和weight
          updateData.difficulty = null;
          updateData.weight = null;
        }

        // 更新数据库中的记录
        const { data, error } = await supabase
          .from('knowledge_points')
          .update(updateData)
          .eq('session_id', sessionId)
          .eq('kid', ekp.kid)
          .select('*');

        if (error) {
          console.error(`[extendKnowledgeEntityAction] Error updating kid ${ekp.kid}:`, error);
          errors.push({ kid: ekp.kid, error: error.message });
          continue;
        }

        if (!data || data.length === 0) {
          console.warn(`[extendKnowledgeEntityAction] No knowledge point found for kid ${ekp.kid} in session ${sessionId}`);
          errors.push({ kid: ekp.kid, error: 'Knowledge point not found' });
          continue;
        }

        results.push(data[0]);
        console.log(`[extendKnowledgeEntityAction] Successfully extended knowledge point ${ekp.kid}`);

      } catch (itemError) {
        console.error(`[extendKnowledgeEntityAction] Error processing kid ${ekp.kid}:`, itemError);
        errors.push({ 
          kid: ekp.kid, 
          error: itemError instanceof Error ? itemError.message : 'Unknown error' 
        });
      }
    }

    // 检查是否有错误
    if (errors.length > 0) {
      console.error('[extendKnowledgeEntityAction] Some knowledge points failed to update:', errors);
      
      if (results.length === 0) {
        // 全部失败
        return {
          success: false,
          error: `All knowledge points failed to update. Errors: ${JSON.stringify(errors)}`,
          data: null
        };
      } else {
        // 部分失败
        return {
          success: false,
          error: `Some knowledge points failed to update. Errors: ${JSON.stringify(errors)}`,
          data: results as KnowledgePointRow[]
        };
      }
    }

    console.log('[extendKnowledgeEntityAction] Successfully extended all knowledge points:', results.length);

    return {
      success: true,
      error: null,
      data: results as KnowledgePointRow[]
    };

  } catch (error) {
    console.error('[extendKnowledgeEntityAction] Unexpected error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
      data: null
    };
  }
}

// 查询会话的所有知识点
export async function getKnowledgePointsBySessionAction(sessionId: string) {
  try {
    // 检查 sessionId 是否有效
    if (!sessionId || !sessionId.trim()) {
      console.error('[getKnowledgePointsBySessionAction] Invalid sessionId:', sessionId);
      return {
        success: false,
        error: 'Invalid session ID',
        data: null
      };
    }

    console.log(`[getKnowledgePointsBySessionAction] Fetching knowledge points for session:`, sessionId);

    // 查询数据库
    const { data, error } = await supabase
      .from('knowledge_points')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('[getKnowledgePointsBySessionAction] Supabase error:', error);
      return {
        success: false,
        error: `Database error: ${error.message}`,
        data: null
      };
    }

    console.log('[getKnowledgePointsBySessionAction] Found knowledge points:', data?.length || 0);

    return {
      success: true,
      error: null,
      data: (data as KnowledgePointRow[]) || []
    };

  } catch (error) {
    console.error('[getKnowledgePointsBySessionAction] Unexpected error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
      data: null
    };
  }
}

// 为task scheduler使用的简化版本 - 直接返回知识点数组
export async function getSessionKnowledgePointAction(sessionId: string) {
  const result = await getKnowledgePointsBySessionAction(sessionId);
  if (result.success && result.data) {
    // 转换为简化的KnowledgePoint格式
    return result.data.map(kp => ({
      kid: kp.kid,
      name: kp.name,
      description: kp.description,
      difficulty: kp.difficulty,
      weight: kp.weight
    }));
  }
  return [];
}