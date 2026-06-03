'use client';

import { useEffect } from 'react';
import { useVocabularyStore, getLevelLabel } from '../store';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { BandIndicator } from '@/components/common/score-display';
import { cn } from '@/lib/utils';
import {
  ChevronLeft, ChevronRight, Star, BookOpen, Volume2,
} from 'lucide-react';
import { toast } from 'sonner';

const FAMILIARITY_LABELS = ['', '不认识', '模糊', '知道', '熟悉', '已掌握'];
const FAMILIARITY_COLORS = ['', 'bg-red-100', 'bg-orange-100', 'bg-yellow-100', 'bg-blue-100', 'bg-green-100'];

function speakWord(word: string) {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = 'en-US';
    utterance.rate = 0.8;
    speechSynthesis.speak(utterance);
  }
}

export function WordCard() {
  const {
    reviewWords, currentIndex, isFlipped, isLoading, error,
    fetchReviewWords, reviewWord, flipCard, nextCard, prevCard,
  } = useVocabularyStore();

  useEffect(() => {
    fetchReviewWords();
  }, [fetchReviewWords]);

  if (isLoading) {
    return (
      <Card className="max-w-lg mx-auto">
        <CardContent className="p-8 space-y-4">
          <Skeleton className="h-8 w-1/2 mx-auto" />
          <Skeleton className="h-4 w-1/3 mx-auto" />
          <Skeleton className="h-20 w-full mt-8" />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchReviewWords} />;
  }

  if (reviewWords.length === 0) {
    return (
      <EmptyState
        icon={BookOpen}
        title="暂无需要复习的单词"
        description="开始学习新单词后，系统会根据间隔重复算法提醒你复习"
      />
    );
  }

  const currentWord = reviewWords[currentIndex];
  if (!currentWord) return null;

  return (
    <div className="max-w-lg mx-auto space-y-6">
      {/* Progress indicator */}
      <div className="text-center text-sm text-muted-foreground">
        第 {currentIndex + 1} / {reviewWords.length} 个单词
      </div>

      {/* Flashcard */}
      <Card
        className={cn(
          'cursor-pointer transition-all duration-300 min-h-[280px] select-none',
          'hover:shadow-lg hover:border-primary/30'
        )}
        onClick={flipCard}
      >
        <CardContent className="p-8 flex flex-col items-center justify-center min-h-[280px]">
          {!isFlipped ? (
            /* Front: Word */
            <>
              <div className="flex items-center gap-3 mb-2">
                <h2 className="text-3xl font-bold tracking-tight">{currentWord.word}</h2>
                <button
                  onClick={(e) => { e.stopPropagation(); speakWord(currentWord.word); }}
                  className="p-2 rounded-full hover:bg-muted transition-colors"
                >
                  <Volume2 className="h-5 w-5 text-primary" />
                </button>
              </div>
              {currentWord.phonetic && (
                <p className="text-muted-foreground text-lg mb-2">{currentWord.phonetic}</p>
              )}
              <Badge variant="secondary" className="mb-4">
                {currentWord.partOfSpeech} · {currentWord.level} ({getLevelLabel(currentWord.level)})
              </Badge>
              <p className="text-sm text-muted-foreground text-center">点击翻转查看释义</p>
            </>
          ) : (
            /* Back: Meaning */
            <>
              <h3 className="text-2xl font-bold text-primary mb-2">{currentWord.translation}</h3>
              {currentWord.definition && (
                <p className="text-muted-foreground text-center mb-4">{currentWord.definition}</p>
              )}
              {currentWord.examples.length > 0 && (
                <div className="w-full mt-2 space-y-2">
                  {currentWord.examples.map((ex, i) => (
                    <p key={i} className="text-sm italic text-muted-foreground border-l-2 border-primary/30 pl-3">
                      {ex}
                    </p>
                  ))}
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Familiarity Rating */}
      {isFlipped && (
        <div className="flex justify-center gap-2 flex-wrap">
          {[1, 2, 3, 4, 5].map((rating) => (
            <Button
              key={rating}
              variant="outline"
              size="sm"
              className={cn(
                'gap-1 transition-colors',
                FAMILIARITY_COLORS[rating],
                currentWord.familiarity === rating && 'ring-2 ring-primary'
              )}
              onClick={async (e) => {
                e.stopPropagation();
                await reviewWord(currentWord.id, rating);
                toast.success(`已标记为「${FAMILIARITY_LABELS[rating]}」`);
              }}
            >
              <Star className={cn('h-3.5 w-3.5', rating <= (currentWord.familiarity || 0) ? 'fill-yellow-400 text-yellow-400' : '')} />
              {FAMILIARITY_LABELS[rating]}
            </Button>
          ))}
        </div>
      )}

      {/* Navigation */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={prevCard} disabled={currentIndex === 0}>
          <ChevronLeft className="h-4 w-4 mr-1" />
          上一个
        </Button>
        <Button variant="outline" onClick={nextCard} disabled={currentIndex >= reviewWords.length - 1}>
          下一个
          <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </div>
    </div>
  );
}
