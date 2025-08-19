import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Target, CheckCircle, Lightbulb } from "lucide-react";
import { QuestionUnion } from "@/app/v1/types/question";
import { Badge } from "@/components/ui/badge";

// 单选题渲染组件
export default function SingleChoiceQuestion({
  question,
}: {
  question: Extract<QuestionUnion, { form: "single-choice" }>;
}) {
  return (
    <Card className="w-full mb-6 shadow-md hover:shadow-lg transition-all duration-300 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
      <CardHeader className="pb-4 bg-gradient-to-r from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-500/20 dark:bg-blue-400/20 rounded-full flex items-center justify-center">
              <span className="text-blue-700 dark:text-blue-300 font-bold text-sm">
                {question.order}
              </span>
            </div>
            <Badge
              variant="secondary"
              className="bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-700"
            >
              单选题
            </Badge>
          </div>
          <Target className="h-6 w-6 text-blue-600 dark:text-blue-400" />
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
              className="flex items-center gap-4 p-4 rounded-lg border border-gray-200 dark:border-gray-600 hover:border-blue-300 dark:hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all duration-200 cursor-pointer group"
            >
              <div className="w-5 h-5 rounded-full border-2 border-gray-300 dark:border-gray-500 group-hover:border-blue-400 dark:group-hover:border-blue-400 transition-colors flex-shrink-0" />
              <span className="text-sm font-semibold text-blue-600 dark:text-blue-400 w-6 text-center">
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
            <Badge
              variant="secondary"
              className="bg-green-100 dark:bg-green-800/50 text-green-700 dark:text-green-300 border-green-300 dark:border-green-600"
            >
              {question.answer}
            </Badge>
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
