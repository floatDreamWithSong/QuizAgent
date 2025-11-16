"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import TokenChart, { TimeRange } from "../components/TokenChart";
import {
  User,
  Mail,
  Calendar,
  Coins,
  FileText,
  BookOpen,
  FileQuestion,
  TrendingUp,
  Edit,
} from "lucide-react";

// Mock用户数据
const mockUserData = {
  id: "100001",
  nickname: "测试用户",
  gender: "男",
  email: "10235101418@stu.ecnu.edu.cn",
  createdAt: "2025-6-15T10:00:00Z",
  avatar: null,
};

// Mock统计数据
const mockStats = {
  totalDocuments: 156,
  totalKnowledgePoints: 892,
  totalTokenConsumed: 245680,
  totalExportedPapers: 34,
};

// Mock账户余额
const mockBalance = {
  tokens: 50000,
  credits: 1200,
};

export default function AccountPage() {
  const [timeRange, setTimeRange] = useState<TimeRange>("7days");

  const getInitials = (name: string) => {
    return name.substring(0, 2).toUpperCase();
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">账户中心</h1>
        <p className="text-muted-foreground mt-2">查看和管理您的账户信息</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* 用户面板 */}
        <Card className="md:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <User className="size-5" />
                用户信息
              </CardTitle>
              <Button variant="outline" size="sm">
                <Edit className="mr-2 size-4" />
                编辑
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-start gap-6">
              <Avatar className="size-20">
                <AvatarFallback className="text-2xl">
                  {getInitials(mockUserData.nickname)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">用户ID</p>
                    <p className="font-medium">{mockUserData.id}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">昵称</p>
                    <p className="font-medium">{mockUserData.nickname}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">性别</p>
                    <p className="font-medium">{mockUserData.gender}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1 flex items-center gap-1">
                      <Mail className="size-3" />
                      邮箱
                    </p>
                    <p className="font-medium">{mockUserData.email}</p>
                  </div>
                  <div className="md:col-span-2">
                    <p className="text-sm text-muted-foreground mb-1 flex items-center gap-1">
                      <Calendar className="size-3" />
                      创建日期
                    </p>
                    <p className="font-medium">
                      {new Date(mockUserData.createdAt).toLocaleDateString("zh-CN", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 资产面板 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Coins className="size-5" />
              账户余额
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Token余额</p>
              <p className="text-2xl font-bold">{mockBalance.tokens.toLocaleString()}</p>
            </div>
            <Separator />
            <div>
              <p className="text-sm text-muted-foreground mb-1">积分</p>
              <p className="text-2xl font-bold">{mockBalance.credits.toLocaleString()}</p>
            </div>
          </CardContent>
        </Card>

        {/* Token消耗图表 */}
        <Card className="md:col-span-2 lg:col-span-3">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="size-5" />
                Token消耗趋势
              </CardTitle>
              <div className="flex gap-2">
                <Button
                  variant={timeRange === "today" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setTimeRange("today")}
                >
                  今日
                </Button>
                <Button
                  variant={timeRange === "7days" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setTimeRange("7days")}
                >
                  7日内
                </Button>
                <Button
                  variant={timeRange === "30days" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setTimeRange("30days")}
                >
                  1个月内
                </Button>
              </div>
            </div>
            <CardDescription>查看您的Token使用情况</CardDescription>
          </CardHeader>
          <CardContent>
            <TokenChart timeRange={timeRange} />
          </CardContent>
        </Card>

        {/* 总计面板 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="size-5" />
              总上传文档
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{mockStats.totalDocuments}</p>
            <p className="text-sm text-muted-foreground mt-2">个文档</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="size-5" />
              总解析知识点
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{mockStats.totalKnowledgePoints}</p>
            <p className="text-sm text-muted-foreground mt-2">个知识点</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Coins className="size-5" />
              总Token消耗
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{mockStats.totalTokenConsumed.toLocaleString()}</p>
            <p className="text-sm text-muted-foreground mt-2">tokens</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileQuestion className="size-5" />
              总导出试卷
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{mockStats.totalExportedPapers}</p>
            <p className="text-sm text-muted-foreground mt-2">份试卷</p>
          </CardContent>
        </Card>

        {/* 其他统计卡片 */}
        <Card>
          <CardHeader>
            <CardTitle>活跃度</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">本周使用</span>
                <Badge variant="secondary">活跃</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">本月登录</span>
                <span className="font-medium">28天</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>资源统计</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">私有资源</span>
                <span className="font-medium">45个</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">公开资源</span>
                <span className="font-medium">12个</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">共享资源</span>
                <span className="font-medium">8个</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}