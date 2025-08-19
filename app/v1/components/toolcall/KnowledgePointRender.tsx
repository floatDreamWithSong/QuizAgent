import { Card, CardContent } from "@/components/ui/card";
import { DeepPartial } from "ai";
import { Badge } from "@/components/ui/badge";
import z from "zod";
import { buildBasicKnowledgePointSchema } from "@/app/v1/types";

// 知识点渲染组件 - 支持部分数据
const KnowledgePointRenderer = ({
  knowledgePoints,
}: {
  knowledgePoints: DeepPartial<
    z.infer<typeof buildBasicKnowledgePointSchema>
  >[];
}) => (
  <div className="space-y-3">
    <h4 className="text-sm font-medium text-muted-foreground">知识点列表</h4>
    <div className="space-y-2">
      {knowledgePoints.map((point, index) => (
        <Card key={index} className="p-3">
          <CardContent className="p-0 space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">
                {point.kid || "加载中..."}
              </Badge>
              <span className="font-medium text-sm">
                {point.name || "加载中..."}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              {point.description || "描述加载中..."}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  </div>
);
export default KnowledgePointRenderer;
