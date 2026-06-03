'use client';

import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/common/error-state';
import { ScoreDisplay } from '@/components/common/score-display';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import { Play, Pause, RotateCcw, Send, Headphones, Clock } from 'lucide-react';
import { toast } from 'sonner';

interface Question { id: string; type: string; questionText: string; options?: string[]; correctAnswer: string; }
interface Section { id: string; title: string; script: string; sectionType: string; duration: number; questions: Question[]; }

function AudioPlayer({ script, onEnd }: { script: string; onEnd: () => void }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!isPlaying) return;
    const dur = 30000;
    const interval = setInterval(() => {
      setProgress((p) => { if (p >= 100) { setIsPlaying(false); onEnd(); return 100; } return p + (100 / (dur / 100)); });
    }, 100);
    return () => clearInterval(interval);
  }, [isPlaying, onEnd]);

  const togglePlay = () => {
    if (!isPlaying && progress === 0) {
      if ('speechSynthesis' in window) {
        const u = new SpeechSynthesisUtterance(script.replace(/\n/g, '. '));
        u.lang = 'en-US'; u.rate = 0.9;
        speechSynthesis.speak(u);
      }
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <div className="flex items-center gap-3">
      <Button variant="outline" size="icon" onClick={togglePlay}><Play className="h-4 w-4" /></Button>
      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
        <div className="h-full bg-primary transition-all" style={{ width: `${progress}%` }} />
      </div>
      <Button variant="ghost" size="icon" onClick={() => { setProgress(0); setIsPlaying(false); speechSynthesis.cancel(); }}>
        <RotateCcw className="h-4 w-4" />
      </Button>
    </div>
  );
}

export default function ListeningPage() {
  const [sections, setSections] = useState<Section[]>([]);
  const [section, setSection] = useState<Section | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.get<{ sections: Section[] }>('/listening/sections')
      .then((r) => { if (r.success && r.data) setSections(r.data.sections); else setError(r.error?.message || '加载失败'); })
      .catch(() => setError('网络错误'))
      .finally(() => setIsLoading(false));
  }, []);

  const selectSection = async (s: Section) => {
    const r = await api.get<{ section: Section }>(`/listening/sections/${s.id}`);
    if (r.success && r.data) { setSection(r.data.section); setAnswers({}); setResult(null); }
    else toast.error('加载失败');
  };

  const submit = async () => {
    const ans = Object.entries(answers).map(([k, v]) => ({ questionId: k, answer: v }));
    const r = await api.post('/listening/submit', { answers: ans });
    if (r.success && r.data) { setResult(r.data); toast.success('提交完成！'); }
    else toast.error('提交失败');
  };

  if (result && section) {
    return (
      <div className="space-y-6 max-w-lg mx-auto text-center">
        <PageHeader title="听力训练" description="分题型精听练习、变速播放、原文对照" />
        <ScoreDisplay score={(result.band as number) || 0} size="lg" />
        <p className="text-sm text-muted-foreground">{result.feedback as string}</p>
        <p>正确: <span className="font-bold text-primary">{result.correct as number}</span> / {result.total as number}</p>
        <Button onClick={() => { setResult(null); setAnswers({}); }}>重新练习</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="听力训练" description="分题型精听练习、变速播放、原文对照" />
      {!section ? (
        <>
          {isLoading ? <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}</div> :
           error ? <ErrorState message={error} /> :
            <div className="space-y-3">
              {sections.map((s) => (
                <Card key={s.id} className="hover:border-primary/50 transition-colors cursor-pointer" onClick={() => selectSection(s)}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div>
                      <p className="font-medium">{s.title}</p>
                      <p className="text-sm text-muted-foreground">{s.sectionType} · {s.questionCount} 题</p>
                    </div>
                    <Badge variant="secondary">{Math.floor(s.duration / 60)} 分钟</Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          }
        </>
      ) : (
        <div className="space-y-4 max-w-2xl mx-auto">
          <div className="flex items-center justify-between">
            <Button variant="ghost" onClick={() => setSection(null)}>← 返回列表</Button>
            <Badge>{section.sectionType}</Badge>
          </div>
          <Card>
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><Headphones className="h-4 w-4" />{section.title}</CardTitle></CardHeader>
            <CardContent><AudioPlayer script={section.script} onEnd={() => toast.info('播放完毕，请作答')} /></CardContent>
          </Card>
          {section.questions.map((q, i) => (
            <Card key={q.id}>
              <CardHeader className="pb-2"><p className="text-sm font-medium">Q{i + 1}. {q.questionText}</p></CardHeader>
              <CardContent className="space-y-1">
                {q.type === 'FillBlank' ? (
                  <input className="w-full p-2 rounded border text-sm" placeholder="输入你的答案..." value={answers[q.id] || ''} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })} />
                ) : (q.options || []).map((opt, j) => (
                  <button key={j} onClick={() => setAnswers({ ...answers, [q.id]: opt })} className={cn('w-full text-left p-2 rounded border text-sm', answers[q.id] === opt ? 'border-primary bg-primary/10' : 'hover:bg-muted/50')}>{String.fromCharCode(65 + j)}. {opt}</button>
                ))}
              </CardContent>
            </Card>
          ))}
          <Button onClick={submit} disabled={Object.keys(answers).length < section.questions.length} className="w-full gap-2"><Send className="h-4 w-4" />提交答案</Button>
        </div>
      )}
    </div>
  );
}
