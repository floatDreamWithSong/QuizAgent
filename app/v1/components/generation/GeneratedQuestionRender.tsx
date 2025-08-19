import { UIMessageV1 } from "@/app/v1/types/api";
import { QuestionUnion } from "@/app/v1/types/question";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, XCircle, Circle, Square, Minus, Lightbulb, BookOpen, Target, FileText, Edit3 } from "lucide-react";

// 单选题渲染组件
function SingleChoiceQuestion({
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
              <span className="text-blue-700 dark:text-blue-300 font-bold text-sm">{question.order}</span>
            </div>
            <Badge variant="secondary" className="bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-700">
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
              <span className="text-gray-700 dark:text-gray-300 flex-1">{option.content}</span>
            </div>
          ))}
        </div>
        
        <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border border-green-200 dark:border-green-700">
          <div className="flex items-center gap-3 text-green-700 dark:text-green-400">
            <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
            <span className="font-semibold">正确答案：</span>
            <Badge variant="secondary" className="bg-green-100 dark:bg-green-800/50 text-green-700 dark:text-green-300 border-green-300 dark:border-green-600">
              {question.answer}
            </Badge>
          </div>
        </div>
        
        <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-lg border border-amber-200 dark:border-amber-700">
          <div className="flex items-start gap-3">
            <Lightbulb className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <span className="font-semibold text-amber-700 dark:text-amber-400">解析：</span>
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

// 多选题渲染组件
function MultipleChoiceQuestion({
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
              <span className="text-purple-700 dark:text-purple-300 font-bold text-sm">{question.order}</span>
            </div>
            <Badge variant="secondary" className="bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-700">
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
              <span className="text-gray-700 dark:text-gray-300 flex-1">{option.content}</span>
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
              <span className="font-semibold text-amber-700 dark:text-amber-400">解析：</span>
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

// 判断题渲染组件
function JudgmentQuestion({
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
              <span className="text-orange-700 dark:text-orange-300 font-bold text-sm">{question.order}</span>
            </div>
            <Badge variant="secondary" className="bg-orange-100 dark:bg-orange-900/50 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-700">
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
              <span className="font-semibold text-amber-700 dark:text-amber-400">解析：</span>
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

// 填空题渲染组件
function FillInTheBlankQuestion({
  question,
}: {
  question: Extract<QuestionUnion, { form: "fill-in-the-blank" }>;
}) {
  return (
    <Card className="w-full mb-6 shadow-md hover:shadow-lg transition-all duration-300 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
      <CardHeader className="pb-4 bg-gradient-to-r from-teal-100 to-cyan-100 dark:from-teal-900/30 dark:to-cyan-900/30 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-teal-500/20 dark:bg-teal-400/20 rounded-full flex items-center justify-center">
              <span className="text-teal-700 dark:text-teal-300 font-bold text-sm">{question.order}</span>
            </div>
            <Badge variant="secondary" className="bg-teal-100 dark:bg-teal-900/50 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-700">
              填空题
            </Badge>
          </div>
          <Edit3 className="h-6 w-6 text-teal-600 dark:text-teal-400" />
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
              <span className="font-semibold">正确答案：</span>
              <div className="flex gap-2 flex-wrap mt-2">
                {question.answer.map((ans, index) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className="bg-green-100 dark:bg-green-800/50 text-green-700 dark:text-green-300 border-green-300 dark:border-green-600"
                  >
                    第{index + 1}空：{ans}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-lg border border-amber-200 dark:border-amber-700">
          <div className="flex items-start gap-3">
            <Lightbulb className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <span className="font-semibold text-amber-700 dark:text-amber-400">解析：</span>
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

// 简答题渲染组件
function ShortAnswerQuestion({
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
              <span className="text-indigo-700 dark:text-indigo-300 font-bold text-sm">{question.order}</span>
            </div>
            <Badge variant="secondary" className="bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-700">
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
              <span className="font-semibold text-amber-700 dark:text-amber-400">解析：</span>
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

export default function GeneratedQuestionRender({
  message,
}: {
  message: UIMessageV1;
}) {
  return (
    <div className="space-y-2">
      {message.parts.sort((a,b)=>{
        if(a.type === "data-question" && b.type === "data-question"){
          return (a.data as QuestionUnion).order - (b.data as QuestionUnion).order;
        }
        return 0;
      }).map((part) => {
        if (part.type === "data-question") {
          // 处理question类型的part
          const question = part.data as QuestionUnion;

          switch (question.form) {
            case "single-choice":
              return (
                <SingleChoiceQuestion
                  key={`question-${question.order}`}
                  question={question}
                />
              );
            case "multiple-choice":
              return (
                <MultipleChoiceQuestion
                  key={`question-${question.order}`}
                  question={question}
                />
              );
            case "judgment":
              return (
                <JudgmentQuestion
                  key={`question-${question.order}`}
                  question={question}
                />
              );
            case "fill-in-the-blank":
              return (
                <FillInTheBlankQuestion
                  key={`question-${question.order}`}
                  question={question}
                />
              );
            case "short-answer":
              return (
                <ShortAnswerQuestion
                  key={`question-${question.order}`}
                  question={question}
                />
              );
          }
        }
      })}
    </div>
  );
}
