"use client";

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, Copy, Edit, Trash2, Share2, FileText, BookOpen, FileQuestion } from "lucide-react";

export type ResourceType = "document" | "knowledge-points" | "exam-paper";

export interface Resource {
  id: string;
  title: string;
  description: string;
  type: ResourceType;
  author: string;
  createdAt: string;
  visibility?: "private" | "public" | "shared";
  stats?: {
    documentCount?: number;
    knowledgePointCount?: number;
    questionCount?: number;
  };
}

interface ResourceListProps {
  resources: Resource[];
  mode: "public" | "data";
  onView?: (resource: Resource) => void;
  onClone?: (resource: Resource) => void;
  onEdit?: (resource: Resource) => void;
  onDelete?: (resource: Resource) => void;
  onShare?: (resource: Resource) => void;
}

const getResourceTypeLabel = (type: ResourceType): string => {
  switch (type) {
    case "document":
      return "原始资料";
    case "knowledge-points":
      return "知识点集合";
    case "exam-paper":
      return "试题集";
    default:
      return "未知";
  }
};

const getResourceTypeIcon = (type: ResourceType) => {
  switch (type) {
    case "document":
      return <FileText className="size-4" />;
    case "knowledge-points":
      return <BookOpen className="size-4" />;
    case "exam-paper":
      return <FileQuestion className="size-4" />;
  }
};

const getVisibilityLabel = (visibility?: string): string => {
  switch (visibility) {
    case "private":
      return "私有";
    case "public":
      return "公开";
    case "shared":
      return "共享";
    default:
      return "未知";
  }
};

export default function ResourceList({
  resources,
  mode,
  onView,
  onClone,
  onEdit,
  onDelete,
  onShare,
}: ResourceListProps) {
  const handleView = (resource: Resource) => {
    onView?.(resource);
  };

  const handleClone = (resource: Resource) => {
    onClone?.(resource);
  };

  const handleEdit = (resource: Resource) => {
    onEdit?.(resource);
  };

  const handleDelete = (resource: Resource) => {
    onDelete?.(resource);
  };

  const handleShare = (resource: Resource) => {
    onShare?.(resource);
  };

  return (
    <div className="space-y-4">
      {resources.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          暂无资源
        </div>
      ) : (
        resources.map((resource) => (
          <Card key={resource.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <CardTitle className="text-lg">{resource.title}</CardTitle>
                    <Badge variant="outline" className="gap-1">
                      {getResourceTypeIcon(resource.type)}
                      {getResourceTypeLabel(resource.type)}
                    </Badge>
                    {mode === "data" && resource.visibility && (
                      <Badge variant="secondary">
                        {getVisibilityLabel(resource.visibility)}
                      </Badge>
                    )}
                  </div>
                  <CardDescription className="mt-2">
                    {resource.description}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                <div>
                  <span className="font-medium">作者：</span>
                  {resource.author}
                </div>
                <div>
                  <span className="font-medium">创建时间：</span>
                  {new Date(resource.createdAt).toLocaleDateString("zh-CN")}
                </div>
                {resource.stats && (
                  <>
                    {resource.stats.documentCount !== undefined && (
                      <div>
                        <span className="font-medium">文档数：</span>
                        {resource.stats.documentCount}
                      </div>
                    )}
                    {resource.stats.knowledgePointCount !== undefined && (
                      <div>
                        <span className="font-medium">知识点数：</span>
                        {resource.stats.knowledgePointCount}
                      </div>
                    )}
                    {resource.stats.questionCount !== undefined && (
                      <div>
                        <span className="font-medium">题目数：</span>
                        {resource.stats.questionCount}
                      </div>
                    )}
                  </>
                )}
              </div>
            </CardContent>
            <CardFooter className="flex gap-2">
              {mode === "public" ? (
                <>
                  <Button variant="outline" size="sm" onClick={() => handleView(resource)}>
                    <Eye className="mr-2 size-4" />
                    查看
                  </Button>
                  <Button variant="default" size="sm" onClick={() => handleClone(resource)}>
                    <Copy className="mr-2 size-4" />
                    Clone到私人仓库
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="outline" size="sm" onClick={() => handleView(resource)}>
                    <Eye className="mr-2 size-4" />
                    查看
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleEdit(resource)}>
                    <Edit className="mr-2 size-4" />
                    编辑
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleShare(resource)}>
                    <Share2 className="mr-2 size-4" />
                    分享
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(resource)}
                  >
                    <Trash2 className="mr-2 size-4" />
                    删除
                  </Button>
                </>
              )}
            </CardFooter>
          </Card>
        ))
      )}
    </div>
  );
}

