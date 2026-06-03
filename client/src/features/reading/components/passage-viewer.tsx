'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/common/error-state';
import { ScoreDisplay } from '@/components/common/score-display';
import { cn } from '@/lib/utils';
import { ChevronLeft, Send, BookText } from 'lucide-react';
import { toast } from 'sonner';

interface Question { id: string; type: string; questionText: string; options?: string[]; correctAnswer: string; explanation: string; }
interface Passage { id: string; title: string; content: string; wordCount: number; difficulty: string; category: string; questions: Question[]; }

export function PassageViewer() {
  const [passage, setPassage] = useState<Passage | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.get<{ passage: Passage }>('/reading/passages/p1')
      .then((res) => {
        if (res.success && res.data) setPassage(res.data.passage);
        else setError(res.error?.message || '加载失败');
      })
      .catch(() => setError('网络错误'))
      .finally(() => setIsLoading(false));
  }, []);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    const ans = Object.entries(answers).map(([qid, a]) => ({ questionId: qid, answer: a }));
    const res = await api.post<Record<string, unknown>>('/reading/submit', { answers: ans });
    if (res.success && res.data) { setResult(res.data); toast.success('提交完成！'); }
    else toast.error('提交失败');
    setIsSubmitting(false);
  };

  if (isLoading) return <div className="space-y-4"><Skeleton className="h-40 w-full" /><Skeleton className="h-20 w-full" /></div>;
  if (error) return <ErrorState message={error} />;
  if (!passage) return null;

  if (result) {
    return (
      <div className="max-w-lg mx-auto space-y-6 text-center">
        <ScoreDisplay score={(result.band as number) || 0} size="lg" />
        <p className="text-sm text-muted-foreground">{result.feedback as string}</p>
        <p className="text-lg">正确: <span className="font-bold text-primary">{result.correct as number}</span> / {result.total as number}</p>
        <Button onClick={() => { setResult(null); setAnswers({}); }}>重新练习</Button>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Passage */}
      <Card className="lg:sticky lg:top-4 h-fit max-h-[80vh] overflow-y-auto">
        <CardHeader>
          <div className="flex items-center gap-2 flex-wrap">
            <Badge>{passage.difficulty}</Badge>
            <Badge variant="outline">{passage.wordCount} words</Badge>
          </div>
          <CardTitle>{passage.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm leading-relaxed whitespace-pre-wrap">{passage.content}</div>
        </CardContent>
      </Card>

      {/* Questions */}
      <div className="space-y-4">
        {passage.questions.map((q, i) => (
          <Card key={q.id}>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-primary">Q{i + 1}</span>
                <Badge variant="outline" className="text-xs">{q.type}</Badge>
              </div>
              <p className="text-sm font-medium mt-1">{q.questionText}</p>
            </CardHeader>
            <CardContent className="space-y-1">
              {(q.options || []).map((opt, j) => (
                <button
                  key={j}
                  onClick={() => setAnswers({ ...answers, [q.id]: opt })}
                  className={cn('w-full text-left p-2 rounded border text-sm transition-colors', answers[q.id] === opt ? 'border-primary bg-primary/10 font-medium' : 'hover:bg-muted/50')}
                >
                  {String.fromCharCode(65 + j)}. {opt}
                </button>
              ))}
            </CardContent>
          </Card>
        ))}
        <Button onClick={handleSubmit} disabled={isSubmitting || Object.keys(answers).length < passage.questions.length} className="w-full gap-2">
          <Send className="h-4 w-4" />{isSubmitting ? '提交中...' : '提交答案'}
        </Button>
      </div>
    </div>
  );
}
