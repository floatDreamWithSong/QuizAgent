import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { DeepPartial } from "ai";
import z from "zod";
import { refinedExamDesign } from "@/app/v1/types/exam-design";

// 精化考试设计渲染组件 - 支持部分数据
const RefinedExamDesignRenderer = ({
  refined,
}: {
  refined: DeepPartial<z.infer<typeof refinedExamDesign>["refined"]>;
}) => (
  <div className="space-y-3">
    <h4 className="text-sm font-medium text-muted-foreground">精化题目设计</h4>
    <div className="space-y-2">
      {refined?.map((item, index) => {
        if (!item) return null;
        return (
          <Card key={index} className="p-3">
            <CardContent className="p-0 space-y-2">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs">
                  题目 {item.order || "?"}
                </Badge>
                <Badge variant="secondary" className="text-xs">
                  {item.form || "加载中..."}
                </Badge>
                <Badge variant="secondary" className="text-xs">
                  {item.difficulty || "加载中..."}
                </Badge>
              </div>
              <div className="text-sm text-muted-foreground">
                <p>考察方式: {item.testType || "加载中..."}</p>
                <p>涉及知识点: {item.kids?.join(", ") || "加载中..."}</p>
              </div>
            </CardContent>
          </Card>
        );
      }) || (
        <div className="text-sm text-muted-foreground">
          精化题目信息加载中...
        </div>
      )}
    </div>
  </div>
);
export default RefinedExamDesignRenderer;
