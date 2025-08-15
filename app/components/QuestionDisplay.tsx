import z from "zod";
import { QuestionBuilderSchema } from "../tools/build-question";
import { QuestionType } from "../types";

export default function QuestionDisplay({ question }: { question: z.infer<typeof QuestionBuilderSchema> }) {
  const renderQuestionType = (type: keyof typeof QuestionType) => {
    const typeLabels = {
      [QuestionType.fillInTheBlank]: "填空题",
      [QuestionType.multipleChoice]: "多选题",
      [QuestionType.singleChoice]: "单选题",
      [QuestionType.judgment]: "判断题",
      [QuestionType.shortAnswer]: "简答题",
    };
    
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
        {typeLabels[type]}
      </span>
    );
  };

  const renderOptions = (options: Array<{ label: string; content: string }>, answer: string | string[], type: string) => {
    return (
      <div className="space-y-2 mt-3">
        {options.map((option, index) => {
          const isCorrect = type === QuestionType.singleChoice 
            ? option.label === answer
            : Array.isArray(answer) && answer.includes(option.label);
          
          return (
            <div
              key={index}
              className={`flex items-start space-x-3 p-3 rounded-lg border transition-colors ${
                isCorrect
                  ? 'border-green-300 bg-green-50 dark:bg-green-900/20'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
              }`}
            >
              <div className="flex-shrink-0 mt-1">
                {isCorrect ? (
                  <span className="text-green-600 dark:text-green-400 text-lg">✓</span>
                ) : (
                  <span className="text-gray-400 text-lg">○</span>
                )}
              </div>
              <div className="flex-1">
                <span className="font-medium text-gray-900 dark:text-gray-100">
                  {option.label}.
                </span>
                <span className="ml-2 text-gray-700 dark:text-gray-300">
                  {option.content}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderAnswer = (answer: string | string[] | boolean, type: string) => {
    switch (type) {
      case QuestionType.fillInTheBlank:
        return (
          <div className="mt-3">
            <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">答案：</div>
            <div className="flex flex-wrap gap-2">
              {Array.isArray(answer) && answer.map((ans, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-3 py-1 rounded-md text-sm font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
                >
                  {ans}
                </span>
              ))}
            </div>
          </div>
        );
      
      case QuestionType.multipleChoice:
        return (
          <div className="mt-3">
            <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">正确答案：</div>
            <div className="flex flex-wrap gap-2">
              {Array.isArray(answer) && answer.map((ans, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-3 py-1 rounded-md text-sm font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
                >
                  {ans}
                </span>
              ))}
            </div>
          </div>
        );
      
      case QuestionType.singleChoice:
        return (
          <div className="mt-3">
            <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">正确答案：</div>
            <span className="inline-flex items-center px-3 py-1 rounded-md text-sm font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
              {answer as string}
            </span>
          </div>
        );
      
      case QuestionType.judgment:
        return (
          <div className="mt-3">
            <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">正确答案：</div>
            <div className="flex items-center space-x-2">
              {answer ? (
                <>
                  <span className="text-green-600 dark:text-green-400 text-lg">✓</span>
                  <span className="text-green-700 dark:text-green-300 font-medium">正确</span>
                </>
              ) : (
                <>
                  <span className="text-red-600 dark:text-red-400 text-lg">✗</span>
                  <span className="text-red-700 dark:text-red-300 font-medium">错误</span>
                </>
              )}
            </div>
          </div>
        );
      
      case QuestionType.shortAnswer:
        return (
          <div className="mt-3">
            <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">参考答案：</div>
            <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
              <p className="text-gray-800 dark:text-gray-200">{answer as string}</p>
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
      {/* 题目头部 */}
      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
        <div className="flex items-center justify-between">
          {renderQuestionType(question.type as keyof typeof QuestionType)}
          <div className="text-xs text-gray-500 dark:text-gray-400">
            ID: {Math.random().toString(36).substr(2, 9)}
          </div>
        </div>
      </div>

      {/* 题目内容 */}
      <div className="p-6">
        {/* 题目描述 */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3">
            题目
          </h3>
          <div className="prose prose-gray dark:prose-invert max-w-none">
            <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
              {question.question}
            </p>
          </div>
        </div>

        {/* 选项（如果有） */}
        {('options' in question) && question.options && (
          <div className="mb-6">
            <h4 className="text-md font-medium text-gray-900 dark:text-gray-100 mb-3">
              选项
            </h4>
            {renderOptions(question.options, question.answer, question.type)}
          </div>
        )}

        {/* 答案 */}
        {renderAnswer(question.answer, question.type)}

        {/* 题目分析 */}
        <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
          <h4 className="text-md font-medium text-gray-900 dark:text-gray-100 mb-3">
            题目分析
          </h4>
          <div className="prose prose-gray dark:prose-invert max-w-none">
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
              {question.analysis}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}