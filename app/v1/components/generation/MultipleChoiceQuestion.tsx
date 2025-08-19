import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Square, CheckCircle, Lightbulb } from "lucide-react";
import { QuestionUnion } from "@/app/v1/types/question";

// 多选题渲染组件
export default function MultipleChoiceQuestion({
  question,
}: {
  question: Extract<QuestionUnion, { form: "multiple-choice" }>;
}) {
  return (
    <Card className="w-full mb-6 shadow-md hover:shadow-lg transition-all duration-300 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
      <CardHeader className="pb-4 bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-purple-500/20 dark:bg-purple-400/20 rounded-full flex items-center justify-center">
              <span className="text-purple-700 dark:text-purple-300 font-bold text-sm">
                {question.order}
              </span>
            </div>
            <Badge
              variant="secondary"
              className="bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-700"
            >
              多选题
            </Badge>
          </div>
          <Square className="h-6 w-6 text-purple-600 dark:text-purple-400" />
        </div>
        <CardTitle className="text-xl font-semibold leading-relaxed text-gray-800 dark:text-gray-200 mt-3">
          {question.description}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-4">
        <div className="space-y-3">
          {question.options.map((option, index) => (
            <div
              key={index}
              className="flex items-center gap-4 p-4 rounded-lg border border-gray-200 dark:border-gray-600 hover:border-purple-300 dark:hover:border-purple-500 hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-all duration-200 cursor-pointer group"
            >
              <div className="w-5 h-5 rounded border-2 border-gray-300 dark:border-gray-500 group-hover:border-purple-400 dark:group-hover:border-purple-400 transition-colors flex-shrink-0" />
              <span className="text-sm font-semibold text-purple-600 dark:text-purple-400 w-6 text-center">
                {option.label}.
              </span>
              <span className="text-gray-700 dark:text-gray-300 flex-1">
                {option.content}
              </span>
            </div>
          ))}
        </div>

        <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border border-green-200 dark:border-green-700">
          <div className="flex items-center gap-3 text-green-700 dark:text-green-400">
            <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
            <span className="font-semibold">正确答案：</span>
            <div className="flex gap-2 flex-wrap">
              {question.answer.map((ans, index) => (
                <Badge
                  key={index}
                  variant="secondary"
                  className="bg-green-100 dark:bg-green-800/50 text-green-700 dark:text-green-300 border-green-300 dark:border-green-600"
                >
                  {ans}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-lg border border-amber-200 dark:border-amber-700">
          <div className="flex items-start gap-3">
            <Lightbulb className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <span className="font-semibold text-amber-700 dark:text-amber-400">
                解析：
              </span>
              <p className="text-amber-800 dark:text-amber-300 leading-relaxed mt-1">
                {question.analysis}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
