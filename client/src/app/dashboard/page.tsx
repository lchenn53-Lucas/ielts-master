'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/stores/auth-store';
import { userApi } from '@/lib/api';
import type { DashboardData } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  BookOpen,
  Headphones,
  BookText,
  PenTool,
  Mic,
  Target,
  Calendar,
  TrendingUp,
} from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      const res = await userApi.getDashboard();
      if (res.success && res.data) {
        setDashboardData(res.data);
      }
      setIsLoading(false);
    };
    loadDashboard();
  }, []);

  const learningModules = [
    { name: '听力', icon: Headphones, progress: 0, color: 'bg-blue-500', href: '/listening' },
    { name: '阅读', icon: BookText, progress: 0, color: 'bg-green-500', href: '/reading' },
    { name: '写作', icon: PenTool, progress: 0, color: 'bg-purple-500', href: '/writing' },
    { name: '口语', icon: Mic, progress: 0, color: 'bg-orange-500', href: '/speaking' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          你好，{user?.name || '同学'} 👋
        </h1>
        <p className="text-muted-foreground mt-1">
          继续你的雅思学习之旅，今天也要加油！
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <Skeleton className="h-4 w-16 mb-2" />
                <Skeleton className="h-8 w-8" />
              </CardContent>
            </Card>
          ))
        ) : (
          <>
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">词汇量</p>
                <p className="text-2xl font-bold text-primary mt-1">
                  {dashboardData?.stats.wordsLearned || 0}
                </p>
                <p className="text-xs text-muted-foreground mt-1">已学习单词</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">作文</p>
                <p className="text-2xl font-bold text-primary mt-1">
                  {dashboardData?.stats.totalEssays || 0}
                </p>
                <p className="text-xs text-muted-foreground mt-1">已提交</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">模考</p>
                <p className="text-2xl font-bold text-primary mt-1">
                  {dashboardData?.stats.totalMockExams || 0}
                </p>
                <p className="text-xs text-muted-foreground mt-1">已完成</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">测评</p>
                <p className="text-2xl font-bold text-primary mt-1">
                  {dashboardData?.stats.totalAssessments || 0}
                </p>
                <p className="text-xs text-muted-foreground mt-1">已完成</p>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Exam Info & Target */}
      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Target className="w-5 h-5 text-primary" />
              目标分数
            </CardTitle>
          </CardHeader>
          <CardContent>
            {dashboardData?.examInfo.targetScore ? (
              <div className="flex items-end gap-3">
                <span className="text-4xl font-bold text-primary">
                  {dashboardData.examInfo.targetScore}
                </span>
                <span className="text-muted-foreground mb-1">/ 9.0</span>
                <Badge variant="secondary" className="mb-1">目标分数</Badge>
              </div>
            ) : (
              <p className="text-muted-foreground">尚未设置目标分数</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calendar className="w-5 h-5 text-primary" />
              考试倒计时
            </CardTitle>
          </CardHeader>
          <CardContent>
            {dashboardData?.examInfo.daysUntilExam !== null && dashboardData?.examInfo.daysUntilExam !== undefined ? (
              <div className="flex items-end gap-3">
                <span className="text-4xl font-bold text-primary">
                  {dashboardData.examInfo.daysUntilExam}
                </span>
                <span className="text-muted-foreground mb-1">天</span>
                {dashboardData.examInfo.daysUntilExam <= 30 && (
                  <Badge variant="destructive" className="mb-1">冲刺阶段</Badge>
                )}
              </div>
            ) : (
              <p className="text-muted-foreground">尚未设置考试日期</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Learning Modules */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <TrendingUp className="w-5 h-5 text-primary" />
            学习进度
          </CardTitle>
          <CardDescription>四大核心技能模块</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {learningModules.map((module) => (
            <div key={module.name} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <module.icon className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium">{module.name}</span>
                </div>
                <span className="text-sm text-muted-foreground">{module.progress}%</span>
              </div>
              <Progress value={module.progress} className="h-2" />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
