import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { DeepPartial } from "ai";
import z from "zod";
import { roughExamDesign } from "@/app/v1/types/exam-design";

// 粗略考试设计渲染组件 - 支持部分数据
const RoughExamDesignRenderer = ({
  questionTypes,
}: {
  questionTypes: DeepPartial<z.infer<typeof roughExamDesign>["questionTypes"]>;
}) => (
  <div className="space-y-3">
    <h4 className="text-sm font-medium text-muted-foreground">题目类型分布</h4>
    <div className="space-y-2">
      {questionTypes?.map((type, index) => {
        if (!type) return null;
        return (
          <Card key={index} className="p-3">
            <CardContent className="p-0 flex items-center justify-between">
              <Badge variant="outline" className="text-xs">
                {type.form || "加载中..."}
              </Badge>
              <span className="text-sm font-medium">
                数量: {type.count || "加载中..."}
              </span>
            </CardContent>
          </Card>
        );
      }) || (
        <div className="text-sm text-muted-foreground">
          题目类型信息加载中...
        </div>
      )}
    </div>
  </div>
);
export default RoughExamDesignRenderer;
