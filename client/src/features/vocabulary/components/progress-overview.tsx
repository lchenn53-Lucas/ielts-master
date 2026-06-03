'use client';

import { useEffect } from 'react';
import { useVocabularyStore, getLevelLabel } from '../store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { BookOpen, TrendingUp, Brain, Target } from 'lucide-react';

const LEVEL_COLORS: Record<string, string> = {
  A1: 'bg-emerald-500',
  A2: 'bg-green-500',
  B1: 'bg-blue-500',
  B2: 'bg-indigo-500',
  C1: 'bg-purple-500',
  C2: 'bg-pink-500',
};

export function ProgressOverview() {
  const { progress, isLoading, error, fetchProgress } = useVocabularyStore();

  useEffect(() => {
    fetchProgress();
  }, [fetchProgress]);

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-4 w-20" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-16" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchProgress} />;
  }

  if (!progress) return null;

  const percentage = progress.totalWords > 0
    ? Math.round((progress.learnedWords / progress.totalWords) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              总词汇量
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{progress.totalWords}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Brain className="h-4 w-4" />
              已掌握
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-green-500">{progress.learnedWords}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              掌握率
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-blue-500">{percentage}%</p>
            <Progress value={percentage} className="mt-2 h-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Target className="h-4 w-4" />
              待复习
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-orange-500">{progress.reviewCount || 0}</p>
          </CardContent>
        </Card>
      </div>

      {/* By Level */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">各级别掌握情况</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {progress.wordsByLevel.map((item) => {
            const pct = item.count > 0 ? Math.round((item.learned / item.count) * 100) : 0;
            return (
              <div key={item.level} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${LEVEL_COLORS[item.level] || 'bg-gray-400'}`} />
                    <span className="font-medium">{item.level}</span>
                    <span className="text-muted-foreground">
                      ({getLevelLabel(item.level)})
                    </span>
                  </div>
                  <span className="text-muted-foreground">
                    {item.learned} / {item.count}
                  </span>
                </div>
                <Progress
                  value={pct}
                  className="h-2.5"
                />
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Empty state when no words */}
      {progress.totalWords === 0 && (
        <EmptyState
          icon={BookOpen}
          title="暂无词汇数据"
          description="请先运行数据填充脚本以导入雅思核心词汇"
        />
      )}
    </div>
  );
}
