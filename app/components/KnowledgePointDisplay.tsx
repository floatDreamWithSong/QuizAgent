import React from 'react';
import { z } from 'zod';
import { createKnowledgeEntityInputSchema, extendKnowledgeEntityInputSchema } from '../tools/knowledge';
import { DeepPartial } from 'ai';

export interface KnowledgePointDisplayProps {
  /** 知识点数据 */
  data: unknown;
  /** 显示类型：创建或扩展 */
  type: 'create' | 'extend';
}

const KnowledgePointDisplay: React.FC<KnowledgePointDisplayProps> = ({
  data,
  type,
}) => {
  if (type === 'create') {
    const parsedData = data as DeepPartial<z.infer<typeof createKnowledgeEntityInputSchema>>;
    
    return (
      <div>
        {parsedData?.knowledgePoints?.map((item, index) => (
          <details open key={index} className="mb-2">
            <summary className="font-semibold text-blue-300 cursor-pointer">
              {item?.name}
            </summary>
            <div className="mt-1 pl-4">
              <p className="text-sm text-gray-300">
                <span className="font-medium">ID:</span> {item?.kid}
              </p>
              <p className="text-sm text-gray-300 mt-1">
                <span className="font-medium">描述:</span> {item?.description}
              </p>
            </div>
          </details>
        ))}
      </div>
    );
  }

  if (type === 'extend') {
    const parsedData = data as DeepPartial<z.infer<typeof extendKnowledgeEntityInputSchema>>;
    
    return (
      <div>
        {parsedData?.knowledgePoints?.map((item, index) => (
          <div key={index} className="mt-2 p-3 bg-white/10 rounded">
            <div className="font-semibold text-purple-300">
              知识点ID: {item?.kid}
            </div>
            {item?.extra ? (
              <div className="mt-1 text-sm">
                <span className="text-yellow-300">
                  难度: {item?.extra?.difficulty}
                </span>
                <span className="ml-4 text-blue-300">
                  权重: {item?.extra?.weight}
                </span>
              </div>
            ) : (
              <div className="mt-1 text-sm text-gray-400">
                清除考察信息
              </div>
            )}
          </div>
        ))}
      </div>
    );
  }

  return null;
};

export default KnowledgePointDisplay;
