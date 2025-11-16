"use client";

import { useState, useMemo } from "react";
import ResourceList, { Resource, ResourceType } from "../components/ResourceList";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Database, Upload, Search } from "lucide-react";
import { toast } from "sonner";

// Mock数据
const mockPrivateResources: Resource[] = [
  {
    id: "p1",
    title: "我的数学课程资料",
    description: "个人整理的数学课程相关文档和知识点",
    type: "document",
    author: "我",
    createdAt: "2025-11-15T08:00:00Z",
    visibility: "private",
    stats: {
      documentCount: 1,
    },
  },
  {
    id: "p2",
    title: "数据结构知识点",
    description: "数据结构与算法相关知识点整理",
    type: "knowledge-points",
    author: "我",
    createdAt: "2025-11-15T10:30:00Z",
    visibility: "private",
    stats: {
      knowledgePointCount: 67,
    },
  },
  {
    id: "p3",
    title: "期末考试试题集",
    description: "为期末考试准备的试题集合",
    type: "exam-paper",
    author: "我",
    createdAt: "2025-11-16T14:20:00Z",
    visibility: "shared",
    stats: {
      questionCount: 23,
    },
  },
  {
    id: "p4",
    title: "编程实践资料",
    description: "编程课程相关的实践资料和代码示例",
    type: "document",
    author: "我",
    createdAt: "2025-11-16T09:15:00Z",
    visibility: "private",
    stats: {
      documentCount: 28,
    },
  },
  {
    id: "p5",
    title: "操作系统知识点",
    description: "操作系统核心概念和知识点总结",
    type: "knowledge-points",
    author: "我",
    createdAt: "2025-11-16T11:45:00Z",
    visibility: "public",
    stats: {
      knowledgePointCount: 45,
    },
  },
  {
    id: "p6",
    title: "期中考试试卷",
    description: "期中考试相关试题",
    type: "exam-paper",
    author: "我",
    createdAt: "2025-11-16T16:00:00Z",
    visibility: "private",
    stats: {
      questionCount: 80,
    },
  },
];

export default function DataPage() {
  const [resources, setResources] = useState<Resource[]>(mockPrivateResources);
  const [selectedType, setSelectedType] = useState<ResourceType | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [resourceToDelete, setResourceToDelete] = useState<Resource | null>(null);

  const filteredResources = useMemo(() => {
    let filtered = resources;

    // 按类型筛选
    if (selectedType !== "all") {
      filtered = filtered.filter((resource) => resource.type === selectedType);
    }

    // 按搜索关键词筛选
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (resource) =>
          resource.title.toLowerCase().includes(query) ||
          resource.description.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [resources, selectedType, searchQuery]);

  const handleView = (resource: Resource) => {
    toast.info(`查看资源: ${resource.title}`);
  };

  const handleEdit = (resource: Resource) => {
    toast.info(`编辑资源: ${resource.title}`);
  };

  const handleShare = (resource: Resource) => {
    toast.success(`已将 "${resource.title}" 分享到公共资源库`);
  };

  const handleDeleteClick = (resource: Resource) => {
    setResourceToDelete(resource);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (resourceToDelete) {
      setResources((prev) => prev.filter((r) => r.id !== resourceToDelete.id));
      toast.success(`已删除资源: ${resourceToDelete.title}`);
      setResourceToDelete(null);
    }
    setDeleteDialogOpen(false);
  };

  const handleUpload = () => {
    toast.info("上传新资源功能（仅UI展示）");
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Database className="size-8" />
            我的资源库
          </h1>
          <p className="text-muted-foreground mt-2">
            管理您的私有教育资源
          </p>
        </div>
        <Button onClick={handleUpload} size="lg">
          <Upload className="mr-2 size-4" />
          上传新资源
        </Button>
      </div>

      <div className="flex gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="搜索资源..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={selectedType} onValueChange={(value) => setSelectedType(value as ResourceType | "all")}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="筛选资源类型" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部类型</SelectItem>
            <SelectItem value="document">原始资料</SelectItem>
            <SelectItem value="knowledge-points">知识点集合</SelectItem>
            <SelectItem value="exam-paper">试题集</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <ResourceList
        resources={filteredResources}
        mode="data"
        onView={handleView}
        onEdit={handleEdit}
        onDelete={handleDeleteClick}
        onShare={handleShare}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              您确定要删除资源 &quot;{resourceToDelete?.title}&quot; 吗？此操作无法撤销。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}