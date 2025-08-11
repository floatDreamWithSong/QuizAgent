import React from 'react';
import { z } from 'zod';
import { QuestionTypeInputSchema } from '../tools/exam-design';
import { DeepPartial } from 'ai';

export interface ExamDesignDisplayProps {
  /** 考试设计数据 */
  data: unknown;
}

const ExamDesignDisplay: React.FC<ExamDesignDisplayProps> = ({
  data,
}) => {
    const parsedData = data as DeepPartial<z.infer<typeof QuestionTypeInputSchema>>;
    return (
      <div className="space-y-3">
        <div className="text-lg font-semibold text-blue-300">题型设计方案</div>
        {parsedData?.questionTypeList?.map((item, index) => (
          <div key={index} className="p-3 bg-white/10 rounded-lg border border-blue-500/30">
            <div className="flex items-center justify-between">
              <div className="font-medium text-white">
                题型 {index + 1}
              </div>
              <div className="text-sm text-blue-300 bg-blue-500/20 px-2 py-1 rounded">
                {item?.count} 道题目
              </div>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-gray-300">题目类型:</span>
                <span className="ml-2 text-yellow-300 font-medium">
                  {item?.questionType?.type}
                </span>
              </div>
              <div>
                <span className="text-gray-300">表现形式:</span>
                <span className="ml-2 text-green-300 font-medium">
                  {item?.questionType?.form}
                </span>
              </div>
            </div>
          </div>
        ))}
        <div className="mt-4 p-3 bg-gray-700/50 rounded-lg">
          <div className="text-sm text-gray-300">
            总计: <span className="text-white font-semibold">
              {parsedData?.questionTypeList?.reduce((sum, item) => sum + (item?.count || 0), 0)} 道题目
            </span>
          </div>
        </div>
      </div>
    );
};

export default ExamDesignDisplay;
