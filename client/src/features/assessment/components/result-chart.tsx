'use client';

import { useAssessmentStore } from '../store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScoreDisplay } from '@/components/common/score-display';
import { RotateCcw, BarChart3 } from 'lucide-react';

export function ResultChart() {
  const { result, reset } = useAssessmentStore();
  if (!result) return null;

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <Card>
        <CardContent className="pt-6 text-center">
          <h2 className="text-xl font-bold mb-2">测评完成！</h2>
          <div className="flex justify-center mb-3">
            <ScoreDisplay score={result.band} size="lg" />
          </div>
          <Badge variant={result.band >= 7 ? 'default' : 'secondary'} className="text-sm mb-3">
            {result.band >= 8 ? '🏆 优秀' : result.band >= 7 ? '👍 良好' : result.band >= 6 ? '📚 合格' : '📝 需要更多练习'}
          </Badge>
          <p className="text-sm text-muted-foreground">{result.feedback}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            成绩详情
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-3xl font-bold text-primary">{result.correct}</p>
              <p className="text-xs text-muted-foreground">正确</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-destructive">{result.total - result.correct}</p>
              <p className="text-xs text-muted-foreground">错误</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-blue-500">{result.total}</p>
              <p className="text-xs text-muted-foreground">总计</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-center">
        <Button onClick={reset} className="gap-2">
          <RotateCcw className="h-4 w-4" />
          重新测评
        </Button>
      </div>
    </div>
  );
}
