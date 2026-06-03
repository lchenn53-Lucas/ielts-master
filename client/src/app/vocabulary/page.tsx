'use client';

import { PageHeader } from '@/components/common/page-header';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { WordCard } from '@/features/vocabulary/components/word-card';
import { WordList } from '@/features/vocabulary/components/word-list';
import { ProgressOverview } from '@/features/vocabulary/components/progress-overview';
import { BookOpen, List, LayoutDashboard } from 'lucide-react';

export default function VocabularyPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="词汇语法"
        description="雅思核心词汇，结合遗忘曲线科学复习，高效扩展词汇量"
      />
      <Tabs defaultValue="flashcard">
        <TabsList>
          <TabsTrigger value="flashcard" className="gap-1.5">
            <BookOpen className="h-4 w-4" />
            闪卡学习
          </TabsTrigger>
          <TabsTrigger value="list" className="gap-1.5">
            <List className="h-4 w-4" />
            单词列表
          </TabsTrigger>
          <TabsTrigger value="progress" className="gap-1.5">
            <LayoutDashboard className="h-4 w-4" />
            学习进度
          </TabsTrigger>
        </TabsList>
        <TabsContent value="flashcard" className="mt-6">
          <WordCard />
        </TabsContent>
        <TabsContent value="list" className="mt-6">
          <WordList />
        </TabsContent>
        <TabsContent value="progress" className="mt-6">
          <ProgressOverview />
        </TabsContent>
      </Tabs>
    </div>
  );
}
