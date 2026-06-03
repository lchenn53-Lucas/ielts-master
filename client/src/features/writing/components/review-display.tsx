'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ScoreDisplay } from '@/components/common/score-display';
import { PenTool } from 'lucide-react';

const CRITERIA = [
  { key: 'taskAchievement', label: '任务完成度 (TA)', color: 'bg-blue-500' },
  { key: 'coherence', label: '连贯与衔接 (CC)', color: 'bg-green-500' },
  { key: 'lexicalResource', label: '词汇丰富度 (LR)', color: 'bg-purple-500' },
  { key: 'grammarAccuracy', label: '语法准确性 (GRA)', color: 'bg-orange-500' },
];

export function ReviewDisplay({ data, onNewEssay }: { data: Record<string, unknown>; onNewEssay: () => void }) {
  const review = (data.reviews as Record<string, unknown>[])?.find(() => true) || {};
  const overallBand = (review.overallBand as number) || 0;

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Overall Score */}
      <Card>
        <CardContent className="pt-6 text-center">
          <h2 className="text-xl font-bold mb-2">AI 评分结果</h2>
          <div className="flex justify-center mb-4">
            <ScoreDisplay score={overallBand} size="lg" />
          </div>
          <Badge variant={overallBand >= 7 ? 'default' : 'secondary'} className="text-sm">
            {overallBand >= 8 ? '🏆 优秀' : overallBand >= 7 ? '👍 良好' : overallBand >= 6 ? '📚 合格' : '📝 需要更多练习'}
          </Badge>
        </CardContent>
      </Card>

      {/* Criteria Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">评分细则</CardTitle>
          <CardDescription>IELTS 写作四项评分标准</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {CRITERIA.map((criterion) => {
            const score = (review[criterion.key] as number) || 0;
            const pct = Math.round((score / 9) * 100);
            return (
              <div key={criterion.key} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span>{criterion.label}</span>
                  <span className="font-semibold">{score.toFixed(1)} / 9.0</span>
                </div>
                <Progress value={pct} className="h-2" />
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* AI Feedback */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">AI 反馈建议</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="whitespace-pre-wrap text-sm text-muted-foreground leading-relaxed">
            {review.feedback as string || '暂无反馈'}
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-center gap-3">
        <Button onClick={onNewEssay} className="gap-2">
          <PenTool className="h-4 w-4" />
          写新的作文
        </Button>
      </div>
    </div>
  );
}
