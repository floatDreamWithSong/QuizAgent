import { UIMessageV1 } from "@/app/v1/types/api";
import { QuestionUnion } from "@/app/v1/types/question";
import SingleChoiceQuestion from "./SingleChoiceQuestion";
import MultipleChoiceQuestion from "./MultipleChoiceQuestion";
import JudgmentQuestion from "./JudgmentQuestion";
import FillInTheBlankQuestion from "./FillInTheBlankQuestion";
import ShortAnswerQuestion from "./ShortAnswerQuestion";

export default function GeneratedQuestionRender({
  message,
}: {
  message: UIMessageV1;
}) {
  return (
    <div className="space-y-2">
      {message.parts
        // .sort((a, b) => {
        //   if (a.type === "data-question" && b.type === "data-question") {
        //     return (
        //       (a.data as QuestionUnion).order - (b.data as QuestionUnion).order
        //     );
        //   }
        //   return 0;
        // })
        .map((part) => {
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
