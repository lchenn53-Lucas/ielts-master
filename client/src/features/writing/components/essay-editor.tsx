'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/common/error-state';
import { toast } from 'sonner';
import { Send, Clock, FileText } from 'lucide-react';
import { ReviewDisplay } from './review-display';

const essaySchema = z.object({
  taskType: z.enum(['Task1', 'Task2']),
  title: z.string().min(1, '请选择作文题目'),
  content: z.string().min(10, '内容不能为空'),
});

type Prompt = { id: string; type: string; title: string; description: string };

export function EssayEditor() {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [selectedPrompt, setSelectedPrompt] = useState<Prompt | null>(null);
  const [wordCount, setWordCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<unknown>(null);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({
    resolver: zodResolver(essaySchema),
    defaultValues: { taskType: 'Task2' as const, title: '', content: '' },
  });

  const content = watch('content');
  const taskType = watch('taskType');

  useEffect(() => {
    setWordCount(content.split(/\s+/).filter(Boolean).length);
  }, [content]);

  useEffect(() => {
    setIsLoading(true);
    setError(null);
    api.get<{ prompts: Prompt[] }>('/writing/prompts')
      .then((res) => {
        if (res.success && res.data) setPrompts(res.data.prompts);
        else setError(res.error?.message || '加载失败');
      })
      .catch(() => setError('网络错误'))
      .finally(() => setIsLoading(false));
  }, []);

  const selectPrompt = (prompt: Prompt) => {
    setSelectedPrompt(prompt);
    setValue('taskType', prompt.type as 'Task1' | 'Task2');
    setValue('title', prompt.title);
  };

  const onSubmit = async (data: { taskType: string; title: string; content: string }) => {
    setIsSubmitting(true);
    try {
      const res = await api.post('/writing/essays', data);
      if (res.success) {
        setResult(res.data);
        toast.success('作文提交成功！AI 评分已完成');
      } else {
        toast.error(res.error?.message || '提交失败');
      }
    } catch {
      toast.error('提交失败，请重试');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (result) {
    return <ReviewDisplay data={result as Record<string, unknown>} onNewEssay={() => { setResult(null); setSelectedPrompt(null); setValue('content', ''); setValue('title', ''); }} />;
  }

  const minWords = taskType === 'Task1' ? 150 : 250;
  const typeLabel = taskType === 'Task1' ? '图表描述' : '议论文';

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Prompt Selector */}
      <div className="lg:col-span-1 space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <FileText className="h-4 w-4" />
              选择题目
            </CardTitle>
            <CardDescription>选择一个 IELTS 写作题目开始练习</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 max-h-96 overflow-y-auto">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)
            ) : error ? (
              <ErrorState message={error} />
            ) : (
              <div className="space-y-2">
                <div className="flex gap-2 mb-2">
                  <Badge variant={taskType === 'Task1' ? 'default' : 'outline'} className="cursor-pointer" onClick={() => { setValue('taskType', 'Task1'); setSelectedPrompt(null); }}>
                    Task 1
                  </Badge>
                  <Badge variant={taskType === 'Task2' ? 'default' : 'outline'} className="cursor-pointer" onClick={() => { setValue('taskType', 'Task2'); setSelectedPrompt(null); }}>
                    Task 2
                  </Badge>
                </div>
                {prompts.filter((p) => p.type === taskType).map((p) => (
                  <Card
                    key={p.id}
                    className={`p-3 cursor-pointer transition-colors ${selectedPrompt?.id === p.id ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'}`}
                    onClick={() => selectPrompt(p)}
                  >
                    <p className="text-sm font-medium line-clamp-2">{p.title}</p>
                    <p className="text-xs text-muted-foreground mt-1">{p.description}</p>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Essay Editor */}
      <div className="lg:col-span-2">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">写作文</CardTitle>
                <div className="flex items-center gap-3">
                  <Badge variant="secondary">{typeLabel}</Badge>
                  <div className="flex items-center gap-1 text-sm">
                    <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className={wordCount < minWords ? 'text-destructive font-semibold' : 'text-green-600 font-semibold'}>
                      {wordCount} / {minWords} words
                    </span>
                  </div>
                </div>
              </div>
              {wordCount < minWords && (
                <p className="text-xs text-destructive">⚠️ 还需 {minWords - wordCount} 个词达到最低要求</p>
              )}
            </CardHeader>
            <CardContent className="space-y-4">
              {selectedPrompt ? (
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-sm font-medium">{selectedPrompt.title}</p>
                  <p className="text-xs text-muted-foreground mt-1">{selectedPrompt.description}</p>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">请先从左侧选择一个题目</p>
              )}

              <div className="space-y-2">
                <textarea
                  {...register('content')}
                  className="w-full min-h-[300px] p-4 rounded-lg border bg-background resize-y focus:outline-none focus:ring-2 focus:ring-primary/20 font-mono text-sm"
                  placeholder={`开始写你的 ${typeLabel} 作文...\n\n${taskType === 'Task1' ? '建议结构：\n1. Introduction - 改写题目\n2. Overview - 总体趋势/特征\n3. Body Paragraph 1 - 细节数据\n4. Body Paragraph 2 - 更多对比' : '建议结构：\n1. Introduction - 背景 + 观点\n2. Body Paragraph 1 - 论点一 + 例子\n3. Body Paragraph 2 - 论点二 + 例子\n4. Conclusion - 总结观点'}`}
                />
                {errors.content && <p className="text-sm text-destructive">{errors.content.message}</p>}
              </div>
            </CardContent>
          </Card>

          <Button type="submit" disabled={isSubmitting || wordCount < 10 || !selectedPrompt} className="w-full gap-2">
            <Send className="h-4 w-4" />
            {isSubmitting ? '提交中...' : '提交作文，获取 AI 评分'}
          </Button>
        </form>
      </div>
    </div>
  );
}
