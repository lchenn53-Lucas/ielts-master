'use client';

import { useAssessmentStore } from '../store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ChevronLeft, ChevronRight, Send } from 'lucide-react';
import { cn } from '@/lib/utils';

export function QuestionCard() {
  const { questions, currentIndex, answers, answerQuestion, nextQuestion, prevQuestion, jumpToQuestion, submitAssessment } = useAssessmentStore();
  const question = questions[currentIndex];
  if (!question) return null;

  const progress = Math.round(((currentIndex + 1) / questions.length) * 100);
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      {/* Progress bar & Question Navigator */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">第 {currentIndex + 1} / {questions.length} 题</span>
          <span className="text-muted-foreground">已答 {answeredCount}/{questions.length}</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Question Navigator Grid */}
      <div className="flex flex-wrap gap-1.5">
        {questions.map((q, i) => (
          <button
            key={q.id}
            onClick={() => jumpToQuestion(i)}
            className={cn(
              'w-7 h-7 rounded text-xs font-medium transition-colors',
              i === currentIndex ? 'bg-primary text-primary-foreground' :
              answers[q.id] ? 'bg-green-100 text-green-700 border border-green-300' :
              'bg-muted text-muted-foreground hover:bg-muted/80'
            )}
          >
            {i + 1}
          </button>
        ))}
      </div>

      {/* Passage (for reading) */}
      {question.passage && (
        <Card className="bg-muted/30">
          <CardContent className="p-4">
            <div className="text-sm leading-relaxed whitespace-pre-wrap">{question.passage}</div>
          </CardContent>
        </Card>
      )}

      {/* Question */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Badge variant="secondary">{question.difficulty}</Badge>
            <CardTitle className="text-base">{question.questionText}</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          {question.options.map((opt, i) => (
            <button
              key={i}
              onClick={() => answerQuestion(question.id, opt)}
              className={cn(
                'w-full text-left p-3 rounded-lg border transition-colors text-sm',
                answers[question.id] === opt
                  ? 'border-primary bg-primary/10 font-medium'
                  : 'hover:bg-muted/50'
              )}
            >
              <span className="font-semibold mr-2">{String.fromCharCode(65 + i)}.</span>
              {opt}
            </button>
          ))}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={prevQuestion} disabled={currentIndex === 0}>
          <ChevronLeft className="h-4 w-4 mr-1" />上一题
        </Button>
        {currentIndex < questions.length - 1 ? (
          <Button onClick={nextQuestion}>下一题<ChevronRight className="h-4 w-4 ml-1" /></Button>
        ) : (
          <Button onClick={submitAssessment} className="gap-2">
            <Send className="h-4 w-4" />提交测评
          </Button>
        )}
      </div>
    </div>
  );
}
