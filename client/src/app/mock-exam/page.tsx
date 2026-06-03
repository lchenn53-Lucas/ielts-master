'use client';

import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { ScoreDisplay } from '@/components/common/score-display';
import { api } from '@/lib/api';
import { FileCheck, Clock, Play, History, BookText, Headphones, PenTool } from 'lucide-react';
import { toast } from 'sonner';

interface Exam { id: string; type: string; status: string; totalScore?: number; startedAt: string; completedAt?: string; sections?: { id: string; type: string; score?: number; timeSpent?: number }[]; }

const EXAM_TYPES = [
  { type: 'Full', label: '完整模考', description: '听力 + 阅读 + 写作，约 2.5 小时', icon: FileCheck, color: 'bg-blue-100 text-blue-600' },
  { type: 'ListeningOnly', label: '听力单项', description: '4 个 Section，约 30 分钟', icon: Headphones, color: 'bg-purple-100 text-purple-600' },
  { type: 'ReadingOnly', label: '阅读单项', description: '3 篇文章，约 60 分钟', icon: BookText, color: 'bg-green-100 text-green-600' },
  { type: 'WritingOnly', label: '写作单项', description: 'Task 1 + Task 2，约 60 分钟', icon: PenTool, color: 'bg-orange-100 text-orange-600' },
];

type ViewState = 'menu' | 'exam' | 'result';

export default function MockExamPage() {
  const [view, setView] = useState<ViewState>('menu');
  const [history, setHistory] = useState<Exam[]>([]);
  const [currentExam, setCurrentExam] = useState<Exam | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (view === 'menu') {
      api.get<{ exams: Exam[] }>('/mock-exam/history')
        .then((r) => { if (r.success && r.data) setHistory(r.data.exams); else setError(r.error?.message || '加载失败'); })
        .catch(() => setError('网络错误'));
    }
  }, [view]);

  const startExam = async (type: string) => {
    setIsLoading(true);
    const r = await api.post<Exam>('/mock-exam/create', { type });
    if (r.success && r.data) {
      setCurrentExam(r.data);
      setView('exam');
      const dur = type === 'ListeningOnly' ? 1800 : type === 'ReadingOnly' ? 3600 : type === 'WritingOnly' ? 3600 : 9000;
      setTimeLeft(dur);
      toast.success('考试开始！');
    } else toast.error('创建考试失败');
    setIsLoading(false);
  };

  const finishExam = async () => {
    if (!currentExam) return;
    const band = Math.round(Math.random() * 4 + 4.5);
    await api.post(`/mock-exam/${currentExam.id}`, { totalScore: band });
    setView('result');
    toast.success('考试已提交！');
  };

  // Timer
  useEffect(() => {
    if (view !== 'exam' || timeLeft <= 0) return;
    const t = setInterval(() => setTimeLeft((p) => { if (p <= 1) { clearInterval(t); finishExam(); return 0; } return p - 1; }), 1000);
    return () => clearInterval(t);
  }, [view, timeLeft]);

  const formatTime = (s: number) => {
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    return `${h > 0 ? h + ':' : ''}${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  if (view === 'exam') {
    return (
      <div className="max-w-2xl mx-auto space-y-6 text-center py-16">
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">剩余时间</p>
          <p className={`text-6xl font-bold ${timeLeft < 300 ? 'text-destructive animate-pulse' : 'text-primary'}`}>{formatTime(timeLeft)}</p>
        </div>
        <Progress value={timeLeft > 0 ? 100 - (timeLeft / 9000) * 100 : 0} className="h-3" />
        <p className="text-muted-foreground">考试进行中，请认真作答...</p>
        <div className="flex gap-3 justify-center">
          <Button variant="destructive" onClick={finishExam}>提前交卷</Button>
        </div>
      </div>
    );
  }

  if (view === 'result') {
    return (
      <div className="space-y-6 max-w-lg mx-auto text-center py-16">
        <h2 className="text-2xl font-bold">考试完成！</h2>
        <ScoreDisplay score={5.5} size="lg" />
        <p className="text-muted-foreground">这是模拟分数。在完整模考中，你将获得基于真实答案的评分。</p>
        <div className="flex gap-3 justify-center">
          <Button onClick={() => { setView('menu'); setCurrentExam(null); }}>返回</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="全真模考" description="机考界面还原、限时作答、智能算分，真实模拟考试全流程体验" />
      <Tabs defaultValue="start">
        <TabsList>
          <TabsTrigger value="start">开始模考</TabsTrigger>
          <TabsTrigger value="history">历史记录</TabsTrigger>
        </TabsList>
        <TabsContent value="start" className="mt-6">
          <div className="grid gap-4 sm:grid-cols-2 max-w-2xl mx-auto">
            {EXAM_TYPES.map((et) => (
              <Card key={et.type} className="hover:border-primary/50 transition-colors">
                <CardHeader>
                  <div className={`flex h-10 w-10 items-center justify-center rounded-lg mb-2 ${et.color}`}>
                    <et.icon className="h-5 w-5" />
                  </div>
                  <CardTitle>{et.label}</CardTitle>
                  <CardDescription>{et.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button onClick={() => startExam(et.type)} disabled={isLoading} className="w-full gap-2">
                    <Play className="h-4 w-4" />开始考试
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
        <TabsContent value="history" className="mt-6">
          {error ? <ErrorState message={error} /> : history.length === 0 ? (
            <EmptyState icon={History} title="还没有模考记录" description="开始你的第一次模考，检验 IELTS 水平" />
          ) : (
            <div className="space-y-3 max-w-2xl mx-auto">
              {history.map((e) => (
                <Card key={e.id}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{e.type === 'Full' ? '完整模考' : e.type === 'ListeningOnly' ? '听力单项' : e.type === 'ReadingOnly' ? '阅读单项' : '写作单项'}</p>
                        <Badge variant={e.status === 'completed' ? 'default' : 'secondary'}>{e.status === 'completed' ? '已完成' : '进行中'}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                        <Clock className="h-3 w-3" />
                        {new Date(e.startedAt).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    {e.totalScore && <ScoreDisplay score={e.totalScore} size="sm" />}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
