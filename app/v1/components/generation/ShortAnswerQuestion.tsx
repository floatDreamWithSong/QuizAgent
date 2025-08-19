import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { FileText, CheckCircle, Lightbulb } from "lucide-react";
import { QuestionUnion } from "@/app/v1/types/question";

// 简答题渲染组件
export default function ShortAnswerQuestion({
  question,
}: {
  question: Extract<QuestionUnion, { form: "short-answer" }>;
}) {
  return (
    <Card className="w-full mb-6 shadow-md hover:shadow-lg transition-all duration-300 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
      <CardHeader className="pb-4 bg-gradient-to-r from-indigo-100 to-blue-100 dark:from-indigo-900/30 dark:to-blue-900/30 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-500/20 dark:bg-indigo-400/20 rounded-full flex items-center justify-center">
              <span className="text-indigo-700 dark:text-indigo-300 font-bold text-sm">
                {question.order}
              </span>
            </div>
            <Badge
              variant="secondary"
              className="bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-700"
            >
              简答题
            </Badge>
          </div>
          <FileText className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
        </div>
        <CardTitle className="text-xl font-semibold leading-relaxed text-gray-800 dark:text-gray-200 mt-3">
          {question.description}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-4">
        <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border border-green-200 dark:border-green-700">
          <div className="flex items-start gap-3 text-green-700 dark:text-green-400">
            <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <span className="font-semibold">参考答案：</span>
              <div className="mt-3 p-4 bg-green-100 dark:bg-green-800/30 rounded-lg border border-green-300 dark:border-green-600">
                <p className="text-green-800 dark:text-green-300 leading-relaxed">
                  {question.answer}
                </p>
              </div>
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
