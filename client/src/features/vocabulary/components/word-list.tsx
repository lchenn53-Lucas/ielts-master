'use client';

import { useEffect, useState } from 'react';
import { useVocabularyStore, getLevelLabel } from '../store';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { cn } from '@/lib/utils';
import { Search, BookOpen, Volume2, Star } from 'lucide-react';

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

function speakWord(word: string) {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = 'en-US';
    utterance.rate = 0.8;
    speechSynthesis.speak(utterance);
  }
}

export function WordList() {
  const { words, isLoading, error, fetchWords } = useVocabularyStore();
  const [search, setSearch] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<string | null>(null);

  useEffect(() => {
    fetchWords({ level: selectedLevel || undefined, search: search || undefined });
  }, [fetchWords, selectedLevel, search]);

  const handleSearch = (value: string) => {
    setSearch(value);
  };

  if (error) {
    return <ErrorState message={error} onRetry={() => fetchWords({ level: selectedLevel || undefined, search: search || undefined })} />;
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="搜索单词或释义..."
            className="pl-9"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          <Badge
            variant={selectedLevel === null ? 'default' : 'outline'}
            className="cursor-pointer"
            onClick={() => setSelectedLevel(null)}
          >
            全部
          </Badge>
          {LEVELS.map((level) => (
            <Badge
              key={level}
              variant={selectedLevel === level ? 'default' : 'outline'}
              className="cursor-pointer"
              onClick={() => setSelectedLevel(selectedLevel === level ? null : level)}
            >
              {level}
            </Badge>
          ))}
        </div>
      </div>

      {/* Word List */}
      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 10 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : words.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="没有找到单词"
          description={search ? `没有包含 "${search}" 的单词` : '该级别暂无单词数据'}
        />
      ) : (
        <div className="space-y-2">
          {words.map((word) => (
            <Card key={word.id} className="p-4 hover:bg-muted/50 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-lg font-semibold">{word.word}</span>
                    <button
                      onClick={() => speakWord(word.word)}
                      className="p-1 rounded hover:bg-muted transition-colors"
                    >
                      <Volume2 className="h-3.5 w-3.5 text-primary" />
                    </button>
                    {word.phonetic && (
                      <span className="text-sm text-muted-foreground">{word.phonetic}</span>
                    )}
                    <Badge variant="secondary" className="text-xs">
                      {word.partOfSpeech}
                    </Badge>
                  </div>
                  <p className="text-sm text-primary font-medium mt-1">{word.translation}</p>
                  {word.definition && (
                    <p className="text-xs text-muted-foreground mt-0.5">{word.definition}</p>
                  )}
                  {word.examples.length > 0 && (
                    <p className="text-xs italic text-muted-foreground mt-1 truncate">
                      {word.examples[0]}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2 ml-4 flex-shrink-0">
                  <Badge variant="outline" className="text-xs">
                    {word.level}
                  </Badge>
                  {word.familiarity ? (
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={cn(
                            'h-3 w-3',
                            star <= word.familiarity! ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'
                          )}
                        />
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
