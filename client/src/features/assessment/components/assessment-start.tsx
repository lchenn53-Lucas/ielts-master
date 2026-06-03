'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BarChart3, BookText, Headphones } from 'lucide-react';

export function AssessmentStart({ onStart }: { onStart: (type: string) => void }) {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 ring-1 ring-primary/20">
          <BarChart3 className="h-8 w-8 text-primary" />
        </div>
        <h2 className="text-2xl font-bold mb-2">AI 能力测评</h2>
        <p className="text-muted-foreground">选择一项测评类型，开始评估你的当前水平</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="hover:border-primary/50 transition-colors cursor-pointer" onClick={() => onStart('Reading')}>
          <CardHeader>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 mb-2">
              <BookText className="h-5 w-5 text-blue-600" />
            </div>
            <CardTitle className="text-lg">阅读理解测评</CardTitle>
            <CardDescription>10 道阅读理解题，涵盖 TFNG、选择题和填空题。用时约 15 分钟。</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full">开始测评</Button>
          </CardContent>
        </Card>
        <Card className="hover:border-primary/50 transition-colors cursor-pointer opacity-60">
          <CardHeader>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 mb-2">
              <Headphones className="h-5 w-5 text-purple-600" />
            </div>
            <CardTitle className="text-lg">听力理解测评</CardTitle>
            <CardDescription>10 道听力理解题。即将上线，敬请期待。</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full" disabled>即将上线</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
