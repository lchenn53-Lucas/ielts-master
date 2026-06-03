'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { ScoreDisplay } from '@/components/common/score-display';
import { FileText, Clock, ChevronRight } from 'lucide-react';

interface EssayItem {
  id: string;
  taskType: string;
  title: string;
  content: string;
  wordCount: number;
  submittedAt: string;
  reviews: { overallBand?: number }[];
}

export function EssayHistory() {
  const [essays, setEssays] = useState<EssayItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEssays = () => {
    setIsLoading(true);
    setError(null);
    api.get<{ essays: EssayItem[] }>('/writing/essays?limit=20')
      .then((res) => {
        if (res.success && res.data) setEssays(res.data.essays);
        else setError(res.error?.message || '加载失败');
      })
      .catch(() => setError('网络错误'))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => { fetchEssays(); }, []);

  if (isLoading) {
    return <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}</div>;
  }

  if (error) return <ErrorState message={error} onRetry={fetchEssays} />;

  if (essays.length === 0) {
    return (
      <EmptyState
        icon={FileText}
        title="还没有提交过作文"
        description="在「写作文」标签中开始你的第一篇 IELTS 写作练习"
      />
    );
  }

  return (
    <div className="space-y-3">
      {essays.map((essay) => (
        <Card key={essay.id} className="hover:bg-muted/30 transition-colors">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="flex-shrink-0">
              {essay.reviews?.[0]?.overallBand ? (
                <ScoreDisplay score={essay.reviews[0].overallBand} size="sm" showLabel={false} />
              ) : (
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <Badge variant="outline" className="text-xs">{essay.taskType}</Badge>
                <span className="text-xs text-muted-foreground">{essay.wordCount} words</span>
              </div>
              <p className="text-sm font-medium truncate">{essay.title}</p>
              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                <Clock className="h-3 w-3" />
                {new Date(essay.submittedAt).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
            <ChevronRight className="h-5 w-5 text-muted-foreground flex-shrink-0" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
