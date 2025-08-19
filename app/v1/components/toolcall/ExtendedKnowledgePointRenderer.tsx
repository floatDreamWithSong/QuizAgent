import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { DeepPartial } from "ai";
import z from "zod";
import { extendKnowledgePointSchema } from "@/app/v1/types";

// 扩展知识点渲染组件 - 支持部分数据
const ExtendedKnowledgePointRenderer = ({
  knowledgePoints,
}: {
  knowledgePoints: DeepPartial<z.infer<typeof extendKnowledgePointSchema>>[];
}) => (
  <div className="space-y-3">
    <h4 className="text-sm font-medium text-muted-foreground">
      扩展知识点信息
    </h4>
    <div className="space-y-2">
      {knowledgePoints.map((point, index) => (
        <Card key={index} className="p-3">
          <CardContent className="p-0 space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">
                {point.kid || "加载中..."}
              </Badge>
              <div className="flex gap-2">
                <Badge variant="secondary" className="text-xs">
                  难度: {point.difficulty || "加载中..."}
                </Badge>
                <Badge variant="secondary" className="text-xs">
                  权重: {point.weight || "加载中..."}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  </div>
);
export default ExtendedKnowledgePointRenderer;
