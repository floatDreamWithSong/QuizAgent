import { UIMessageV1 } from "@/app/v1/types/api";

export const exportDoc = (message: UIMessageV1) => {
  const questionArr = message.parts.filter((part) => part.type === "data-question").map((part) => part.data)
}