import { QuestionForm } from "../types";

export const getQuestionFormName = (form: QuestionForm) => {
  switch (form) {
    case "single-choice":
      return "单选题";
    case "multiple-choice":
      return "多选题";
    case "judgment":
      return "判断题";
    case "fill-in-the-blank":
      return "填空题";
    case "short-answer":
      return "简答题";
    default:
      return "未知";
  }
};