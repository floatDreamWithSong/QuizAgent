import { DeepPartial } from "ai";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  buildBasicKnowledgePointSchema,
  extendKnowledgePointSchema,
} from "@/app/v1/types";
import { roughExamDesign, refinedExamDesign } from "@/app/v1/types/exam-design";
import {
  createKnowledgeEntityInputSchema,
  extendKnowledgeEntityInputSchema,
} from "@/app/v1/tools/knowledge";
import KnowledgePointRenderer from "./KnowledgePointRender";
import ExtendedKnowledgePointRenderer from "./ExtendedKnowledgePointRenderer";
import RoughExamDesignRenderer from "./RoughExamDesignRenderer";
import RefinedExamDesignRenderer from "./RefinedExamDesignRenderer";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { UIMessageV1 } from "../../types/api";
import { LoaderCircle } from "lucide-react";

export default function ToolCallInputRender({
  message,
}: {
  message: UIMessageV1;
}) {
  return (
    <div className="space-y-4">
      {message.parts.map((part, index) => {
        const partType = part.type;

        // 检查是否是工具调用类型
        if (!partType.startsWith("tool-")) {
          return null;
        }

        // 获取工具输入数据，使用 DeepPartial 支持部分数据
        const toolInput = "input" in part ? part.input : null;
        // 渲染对应的组件
        switch (partType) {
          case "tool-createKnowledgeEntity": {
            const data = toolInput as DeepPartial<
              z.infer<typeof createKnowledgeEntityInputSchema>
            >;
            return (
              <Card key={index}>
                <CardHeader className="pb-3">
                  {part.state === "input-streaming" && (
                    <LoaderCircle className="animate-spin" />
                  )}
                  <CardTitle className="text-base">
                    {partType.replace("tool-", "")}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <KnowledgePointRenderer
                    knowledgePoints={
                      (data?.knowledgePoints?.filter(Boolean) ||
                        []) as DeepPartial<
                        z.infer<typeof buildBasicKnowledgePointSchema>
                      >[]
                    }
                  />
                </CardContent>
              </Card>
            );
          }
          case "tool-extendKnowledgeEntity": {
            const data = toolInput as DeepPartial<
              z.infer<typeof extendKnowledgeEntityInputSchema>
            >;
            return (
              <Card key={index}>
                <CardHeader className="pb-3">
                  {part.state === "input-streaming" && (
                    <LoaderCircle className="animate-spin" />
                  )}
                  <CardTitle className="text-base">
                    {partType.replace("tool-", "")}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ExtendedKnowledgePointRenderer
                    knowledgePoints={
                      (data?.knowledgePoints?.filter(Boolean) ||
                        []) as DeepPartial<
                        z.infer<typeof extendKnowledgePointSchema>
                      >[]
                    }
                  />
                </CardContent>
              </Card>
            );
          }
          case "tool-roughDesignExam": {
            const data = toolInput as DeepPartial<
              z.infer<typeof roughExamDesign>
            >;
            return (
              <Card key={index}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">
                    {partType.replace("tool-", "")}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <RoughExamDesignRenderer
                    questionTypes={data?.questionTypes || []}
                  />
                </CardContent>
              </Card>
            );
          }
          case "tool-refinedDesignExam": {
            const data = toolInput as DeepPartial<
              z.infer<typeof refinedExamDesign>
            >;
            return (
              <Card key={index}>
                <CardHeader className="pb-3">
                  {part.state === "input-streaming" && (
                    <LoaderCircle className="animate-spin" />
                  )}
                  <CardTitle className="text-base">
                    {partType.replace("tool-", "")}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <RefinedExamDesignRenderer refined={data?.refined || []} />
                </CardContent>
              </Card>
            );
          }
          case "tool-startExamDesign":
          case "tool-startQuestionGeneration": {
            return (
              <Card key={index}>
                <CardHeader className="pb-3">
                  {part.state === "input-streaming" && (
                    <LoaderCircle className="animate-spin" />
                  )}
                  <CardTitle className="text-base">
                    {partType.replace("tool-", "")}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-muted-foreground">
                    {partType === "tool-startExamDesign"
                      ? "切换到考试设计师模式"
                      : "切换到任务调度器模式"}
                  </div>
                </CardContent>
              </Card>
            );
          }
          default:
            console.warn(`未知的工具类型: ${partType}`);
            return (
              <Alert variant="destructive" className="mt-4">
                <AlertTitle>未知的工具类型</AlertTitle>
                <AlertDescription>{partType}</AlertDescription>
              </Alert>
            );
        }
      })}
    </div>
  );
}
