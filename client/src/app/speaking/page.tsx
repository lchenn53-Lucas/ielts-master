'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/common/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScoreDisplay } from '@/components/common/score-display';
import { Mic, Clock, Play, Square, RotateCcw, Check, BookOpen } from 'lucide-react';
import { toast } from 'sonner';

const TOPICS = {
  1: [
    { title: 'Hometown', description: 'Describe your hometown. What do you like about it?', prompts: ['Where is your hometown located?', 'What is it known for?', 'Would you say it is a good place to live?'], tips: ['使用具体的地点和特征描述', '表达个人感受', '保持自然流畅'], sampleAnswer: 'I come from Hangzhou, a beautiful city in eastern China famous for West Lake. It\'s known for its natural scenery, rich cultural heritage, and thriving tech industry. I love the balance between tradition and modernity here.' },
    { title: 'Daily Routine', description: 'Describe your typical daily routine.', prompts: ['What time do you usually get up?', 'What do you do in the evening?', 'Has your routine changed over time?'], tips: ['使用时间状语丰富表达', '描述活动时加上原因', '用连接词使表达流畅'], sampleAnswer: 'I usually wake up at 7 a.m. and start my day with a short workout. After breakfast, I head to work or study. In the evening, I like to relax by reading or watching documentaries.' },
  ],
  2: [
    { title: 'A Memorable Journey', description: 'Describe a memorable journey you have taken. You should say: where you went, how you traveled, who you went with, and explain why it was memorable.', tips: ['1分钟准备时间记笔记', '按提示卡的顺序展开', '说满1-2分钟'], sampleAnswer: 'One of the most memorable journeys I\'ve taken was a trip to Yunnan province two years ago. I traveled by high-speed train with two close friends...' },
  ],
  3: [
    { title: 'Travel & Tourism', description: 'Discussion questions about travel and tourism.', prompts: ['How has tourism changed in your country in recent years?', 'What are the positive and negative effects of tourism?', 'Do you think people will travel more or less in the future?'], tips: ['扩展你的回答（原因+例子）', '使用比较和对比', '表达观点并支持'], sampleAnswer: 'Tourism in China has grown tremendously. More people are traveling both domestically and internationally, partly due to increased disposable income and better transportation infrastructure.' },
  ],
};

export default function SpeakingPage() {
  const [selectedPart, setSelectedPart] = useState<1 | 2 | 3>(1);
  const [topicIdx, setTopicIdx] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [timeLeft, setTimeLeft] = useState(120);
  const [prepPhase, setPrepPhase] = useState(false);
  const [prepTime, setPrepTime] = useState(60);
  const [showSample, setShowSample] = useState(false);
  const [selfRating, setSelfRating] = useState<Record<string, number>>({});

  const topic = TOPICS[selectedPart]?.[topicIdx];
  if (!topic) return null;

  const startRecording = () => {
    if (selectedPart === 2) { setPrepPhase(true); setPrepTime(60); const t = setInterval(() => setPrepTime((p) => { if (p <= 1) { clearInterval(t); setPrepPhase(false); setIsRecording(true); setTimeLeft(120); return 0; } return p - 1; }), 1000); return; }
    setIsRecording(true); setTimeLeft(selectedPart === 1 ? 60 : 180);
  };

  const stopRecording = () => { setIsRecording(false); toast.success('录音已停止'); };
  const reset = () => { setIsRecording(false); setTimeLeft(120); setPrepPhase(false); setPrepTime(60); setShowSample(false); };

  return (
    <div className="space-y-6">
      <PageHeader title="口语训练" description="话题卡片、模拟练习、自我评估，自信开口流利表达" />
      <Tabs defaultValue="practice">
        <TabsList>
          <TabsTrigger value="practice">模拟练习</TabsTrigger>
          <TabsTrigger value="topics">话题库</TabsTrigger>
        </TabsList>
        <TabsContent value="practice" className="mt-6">
          <div className="max-w-2xl mx-auto space-y-6">
            {/* Part Selector */}
            <div className="flex gap-2">
              {[1, 2, 3].map((p) => (
                <Button key={p} variant={selectedPart === p ? 'default' : 'outline'} onClick={() => { setSelectedPart(p as 1|2|3); setTopicIdx(0); reset(); }}>
                  Part {p}: {p === 1 ? 'Introduction' : p === 2 ? 'Long Turn' : 'Discussion'}
                </Button>
              ))}
            </div>

            {/* Topic Card */}
            <Card className="border-2 border-dashed">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><BookOpen className="h-5 w-5" />{topic.title}</CardTitle>
                <CardDescription>{topic.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {topic.prompts?.map((pr, i) => <p key={i} className="text-sm">• {pr}</p>)}
                <div className="flex flex-wrap gap-2 mt-3">
                  {topic.tips.map((t, i) => <Badge key={i} variant="secondary" className="text-xs">{t}</Badge>)}
                </div>
              </CardContent>
            </Card>

            {/* Timer / Recorder */}
            <div className="text-center space-y-3">
              {prepPhase ? (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">准备时间 (记笔记)</p>
                  <p className="text-5xl font-bold text-blue-500">{prepTime}s</p>
                </div>
              ) : isRecording ? (
                <div className="space-y-2">
                  <p className="text-5xl font-bold text-red-500">{timeLeft}s</p>
                  <Button variant="destructive" size="lg" onClick={stopRecording}><Square className="h-4 w-4 mr-2" />停止</Button>
                </div>
              ) : (
                <Button size="lg" onClick={startRecording} className="gap-2"><Play className="h-4 w-4" />开始练习</Button>
              )}
              <Button variant="ghost" size="sm" onClick={reset}><RotateCcw className="h-3 w-3 mr-1" />重置</Button>
            </div>

            {/* Self Evaluation */}
            <Card>
              <CardHeader><CardTitle className="text-base">自我评估</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-2 gap-3">
                {['fluency', 'vocabulary', 'grammar', 'pronunciation'].map((c) => (
                  <div key={c} className="space-y-1">
                    <p className="text-xs text-muted-foreground capitalize">{c === 'fluency' ? '流利度' : c === 'vocabulary' ? '词汇' : c === 'grammar' ? '语法' : '发音'}</p>
                    <div className="flex gap-1">{[1,2,3,4,5,6,7,8,9].map((s) => (
                      <button key={s} onClick={() => setSelfRating({ ...selfRating, [c]: s })} className={`w-6 h-6 rounded text-xs ${(selfRating[c] || 0) >= s ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>{s}</button>
                    ))}</div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Sample Answer */}
            <div className="text-center">
              <Button variant="outline" onClick={() => setShowSample(!showSample)}>{showSample ? '隐藏' : '查看'}参考答案</Button>
              {showSample && (
                <Card className="mt-3 bg-muted/30"><CardContent className="p-4 text-sm text-left leading-relaxed">{topic.sampleAnswer}</CardContent></Card>
              )}
            </div>

            {/* Navigate Topics */}
            <div className="flex justify-between">
              <Button variant="outline" disabled={topicIdx === 0} onClick={() => { setTopicIdx(topicIdx - 1); reset(); }}>上一个话题</Button>
              <Button variant="outline" disabled={topicIdx >= (TOPICS[selectedPart]?.length || 1) - 1} onClick={() => { setTopicIdx(topicIdx + 1); reset(); }}>下一个话题</Button>
            </div>
          </div>
        </TabsContent>
        <TabsContent value="topics" className="mt-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries(TOPICS).flatMap(([part, topics]) =>
              topics.map((t, i) => (
                <Card key={`${part}-${i}`} className="hover:border-primary/50 transition-colors">
                  <CardHeader>
                    <Badge variant="outline" className="w-fit">Part {part}</Badge>
                    <CardTitle className="text-base">{t.title}</CardTitle>
                    <CardDescription>{t.description}</CardDescription>
                  </CardHeader>
                </Card>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
