import React from 'react';
import { z } from 'zod';
import { DeepPartial } from 'ai';
import { relateKnowledgePointForQuestionInputSchema, QuestionTypeInput } from '../tools/exam-design';
import { BasicKnowledgePoint, ExtendedKnowledgePoint } from '../tools/knowledge';

export interface EnhancedExamRelationDisplayProps {
  /** 知识点关联数据 */
  relationData: DeepPartial<z.infer<typeof relateKnowledgePointForQuestionInputSchema>>;
  /** 题型设计信息 */
  questionTypeDesign: QuestionTypeInput | null;
  /** 基础知识点信息 */
  knowledgePoints: BasicKnowledgePoint[];
  /** 扩展知识点信息 */
  extendedKnowledgePoints: ExtendedKnowledgePoint[];
}

const EnhancedExamRelationDisplay: React.FC<EnhancedExamRelationDisplayProps> = ({
  relationData,
  questionTypeDesign,
  knowledgePoints,
  extendedKnowledgePoints,
}) => {
  // 创建知识点映射以便快速查找
  const knowledgePointMap = React.useMemo(() => {
    const map = new Map<string, BasicKnowledgePoint & { difficulty?: string; weight?: string }>();
    
    // 添加基础知识点
    knowledgePoints.forEach(kp => {
      map.set(kp.kid, kp);
    });
    
    // 添加扩展信息
    extendedKnowledgePoints.forEach(ekp => {
      const existing = map.get(ekp.kid);
      if (existing && ekp.extra) {
        map.set(ekp.kid, {
          ...existing,
          difficulty: ekp.extra.difficulty,
          weight: ekp.extra.weight,
        });
      }
    });
    
    return map;
  }, [knowledgePoints, extendedKnowledgePoints]);

  // 创建题目类型映射
  const getQuestionTypeInfo = (questionOrder: number) => {
    if (!questionTypeDesign) return null;
    
    let currentCount = 0;
    for (const typeGroup of questionTypeDesign.questionTypeList) {
      if (questionOrder <= currentCount + typeGroup.count) {
        const orderInGroup = questionOrder - currentCount;
        return {
          ...typeGroup.questionType,
          orderInGroup,
          totalInGroup: typeGroup.count,
        };
      }
      currentCount += typeGroup.count;
    }
    return null;
  };

  const getDifficultyColor = (difficulty?: string) => {
    switch (difficulty) {
      case 'easy': return 'text-green-400';
      case 'medium': return 'text-yellow-400';
      case 'hard': return 'text-orange-400';
      case 'extreme': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getWeightColor = (weight?: string) => {
    switch (weight) {
      case 'low': return 'bg-gray-600/50';
      case 'medium': return 'bg-blue-600/50';
      case 'high': return 'bg-purple-600/50';
      case 'extreme': return 'bg-red-600/50';
      default: return 'bg-gray-500/50';
    }
  };

  return (
    <div className="space-y-4">
      <div className="text-lg font-semibold text-purple-300">题目知识点关联详情</div>
      
      {relationData?.relation?.map((item, index) => {
        const questionTypeInfo = getQuestionTypeInfo(item?.questionOrder || 0);
        
        return (
          <div key={index} className="p-4 bg-white/10 rounded-lg border border-purple-500/30">
            {/* 题目信息 */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-3">
                <div className="font-medium text-white text-lg">
                  第 {item?.questionOrder} 题
                </div>
                {questionTypeInfo && (
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-1 bg-blue-600/30 text-blue-200 text-xs rounded border border-blue-500/50">
                      {questionTypeInfo.type}
                    </span>
                    <span className="px-2 py-1 bg-green-600/30 text-green-200 text-xs rounded border border-green-500/50">
                      {questionTypeInfo.form}
                    </span>
                  </div>
                )}
              </div>
              <div className="text-sm text-purple-300 bg-purple-500/20 px-2 py-1 rounded">
                {item?.kids?.length || 0} 个知识点
              </div>
            </div>

            {/* 知识点详情 */}
            <div className="space-y-2">
              <div className="text-sm font-medium text-gray-300 mb-2">关联知识点：</div>
              {item?.kids?.map((kid, kidIndex) => {
                const kp = kid ? knowledgePointMap.get(kid) : undefined;
                
                return (
                  <div key={kidIndex} className="p-3 bg-gray-800/50 rounded border border-gray-600/50">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="text-purple-300 font-mono text-sm">{kid}</span>
                          {kp && (
                            <span className="text-white font-medium">{kp.name}</span>
                          )}
                        </div>
                        
                        {kp?.description && (
                          <p className="text-gray-300 text-sm mt-1">{kp.description}</p>
                        )}
                        
                        <div className="flex items-center space-x-4 mt-2">
                          {kp?.difficulty && (
                            <div className="flex items-center space-x-1">
                              <span className="text-xs text-gray-400">难度:</span>
                              <span className={`text-xs font-medium ${getDifficultyColor(kp.difficulty)}`}>
                                {kp.difficulty}
                              </span>
                            </div>
                          )}
                          
                          {kp?.weight && (
                            <div className="flex items-center space-x-1">
                              <span className="text-xs text-gray-400">权重:</span>
                              <span className={`text-xs px-2 py-0.5 rounded ${getWeightColor(kp.weight)} text-white`}>
                                {kp.weight}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* 统计信息 */}
      <div className="mt-4 p-4 bg-gray-700/50 rounded-lg space-y-2">
        <div className="text-sm text-gray-300">
          <span className="font-semibold">统计信息：</span>
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-400">总题目数：</span>
            <span className="text-white font-semibold ml-1">
              {relationData?.relation?.length || 0} 道
            </span>
          </div>
          <div>
            <span className="text-gray-400">涉及知识点：</span>
            <span className="text-white font-semibold ml-1">
              {[...new Set(relationData?.relation?.flatMap(r => r?.kids) || [])].length} 个
            </span>
          </div>
        </div>
        
        {questionTypeDesign && (
          <div className="mt-3 pt-3 border-t border-gray-600">
            <div className="text-sm text-gray-300 mb-2">题型分布：</div>
            <div className="flex flex-wrap gap-2">
              {questionTypeDesign.questionTypeList.map((typeGroup, index) => (
                <span key={index} className="px-2 py-1 bg-blue-600/20 text-blue-200 text-xs rounded border border-blue-500/30">
                  {typeGroup.questionType.type}({typeGroup.questionType.form}) × {typeGroup.count}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EnhancedExamRelationDisplay;
