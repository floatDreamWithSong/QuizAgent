import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { CheckCircle, XCircle, Lightbulb } from "lucide-react";
import { QuestionUnion } from "@/app/v1/types/question";

// 判断题渲染组件
export default function JudgmentQuestion({
  question,
}: {
  question: Extract<QuestionUnion, { form: "judgment" }>;
}) {
  return (
    <Card className="w-full mb-6 shadow-md hover:shadow-lg transition-all duration-300 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
      <CardHeader className="pb-4 bg-gradient-to-r from-orange-100 to-red-100 dark:from-orange-900/30 dark:to-red-900/30 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-orange-500/20 dark:bg-orange-400/20 rounded-full flex items-center justify-center">
              <span className="text-orange-700 dark:text-orange-300 font-bold text-sm">
                {question.order}
              </span>
            </div>
            <Badge
              variant="secondary"
              className="bg-orange-100 dark:bg-orange-900/50 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-700"
            >
              判断题
            </Badge>
          </div>
          <CheckCircle className="h-6 w-6 text-orange-600 dark:text-orange-400" />
        </div>
        <CardTitle className="text-xl font-semibold leading-relaxed text-gray-800 dark:text-gray-200 mt-3">
          {question.description}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-4">
        <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border border-green-200 dark:border-green-700">
          <div className="flex items-center gap-3 text-green-700 dark:text-green-400">
            {question.answer ? (
              <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
            ) : (
              <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
            )}
            <span className="font-semibold">正确答案：</span>
            <Badge
              variant="secondary"
              className={`${
                question.answer
                  ? "bg-green-100 dark:bg-green-800/50 text-green-700 dark:text-green-300 border-green-300 dark:border-green-600"
                  : "bg-red-100 dark:bg-red-800/50 text-red-700 dark:text-red-300 border-red-300 dark:border-red-600"
              }`}
            >
              {question.answer ? "正确" : "错误"}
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
