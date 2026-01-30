"use client";

import { useState, useMemo } from "react";
import ResourceList, { Resource, ResourceType } from "../components/ResourceList";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Globe } from "lucide-react";
import { toast } from "sonner";

// Mock数据
const mockPublicResources: Resource[] = [
  {
    id: "1",
    title: "高等数学知识点集合",
    description: "包含微积分、线性代数等核心知识点，适合大学数学课程使用",
    type: "knowledge-points",
    author: "test user",
    createdAt: "2025-11-15T10:00:00Z",
    stats: {
      knowledgePointCount: 156,
    },
  },
  {
    id: "2",
    title: "计算机科学基础试题集",
    description: "涵盖数据结构、算法、操作系统等核心内容的试题集合",
    type: "exam-paper",
    author: "test user",
    createdAt: "2025-11-15T14:30:00Z",
    stats: {
      questionCount: 320,
    },
  },
  {
    id: "3",
    title: "物理实验报告模板集合",
    description: "包含力学、电磁学、光学等多个实验方向的原始资料",
    type: "document",
    author: "test user",
    createdAt: "2025-11-15T09:15:00Z",
    stats: {
      documentCount: 45,
    },
  },
  {
    id: "4",
    title: "英语语法知识点整理",
    description: "系统整理英语语法知识点，适合英语教学使用",
    type: "knowledge-points",
    author: "赵老师",
    createdAt: "2025-11-15T16:45:00Z",
    stats: {
      knowledgePointCount: 89,
    },
  },
  {
    id: "5",
    title: "历史课程资料包",
    description: "中国古代史、近现代史等课程相关文档资料",
    type: "document",
    author: "孙教授",
    createdAt: "2024-01-25T11:20:00Z",
    stats: {
      documentCount: 78,
    },
  },
  {
    id: "6",
    title: "化学实验试题集",
    description: "包含有机化学、无机化学实验相关试题",
    type: "exam-paper",
    author: "周老师",
    createdAt: "2024-01-28T13:10:00Z",
    stats: {
      questionCount: 245,
    },
  },
];

export default function PublicPage() {
  const [selectedType, setSelectedType] = useState<ResourceType | "all">("all");

  const filteredResources = useMemo(() => {
    if (selectedType === "all") {
      return mockPublicResources;
    }
    return mockPublicResources.filter((resource) => resource.type === selectedType);
  }, [selectedType]);

  const handleView = (resource: Resource) => {
    toast.info(`查看资源: ${resource.title}`);
  };

  const handleClone = (resource: Resource) => {
    toast.success(`已将 "${resource.title}" Clone到您的私人仓库`);
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Globe className="size-8" />
            公共资源库
          </h1>
          <p className="text-muted-foreground mt-2">
            浏览和克隆社区分享的优质教育资源
          </p>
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
        mode="public"
        onView={handleView}
        onClone={handleClone}
      />
    </div>
  );
}