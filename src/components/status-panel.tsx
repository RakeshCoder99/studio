"use client";

import { Check, X } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

type StatusPanelProps = {
  totalQuestions: number;
  userAnswers: Record<number, number>;
  currentQuestionIndex: number;
  onQuestionSelect: (index: number) => void;
};

const StatusPanel = ({ totalQuestions, userAnswers, currentQuestionIndex, onQuestionSelect }: StatusPanelProps) => {
  const answeredCount = Object.keys(userAnswers).length;
  const remainingCount = totalQuestions - answeredCount;

  return (
    <Card className="glassmorphism text-white border-primary/20 sticky top-8">
        <CardHeader>
            <CardTitle className="text-xl">Quiz Navigation</CardTitle>
            <CardDescription>Click a number to jump to a question.</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="flex justify-between mb-4 text-sm">
              <div className="flex items-center">
                <Check className="w-4 h-4 mr-1 text-green-400" /> Answered: {answeredCount}
              </div>
              <div className="flex items-center">
                <X className="w-4 h-4 mr-1 text-red-400" /> Remaining: {remainingCount}
              </div>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {Array.from({ length: totalQuestions }, (_, i) => (
                <button
                  key={i}
                  onClick={() => onQuestionSelect(i)}
                  aria-label={`Go to question ${i + 1}`}
                  className={cn(
                    'flex items-center justify-center w-10 h-10 rounded-md text-sm font-semibold transition-all duration-200 transform hover:scale-110',
                    {
                      'bg-accent text-white ring-2 ring-offset-2 ring-offset-background ring-white': i === currentQuestionIndex,
                      'bg-green-500/80 text-white': userAnswers[i] !== undefined && i !== currentQuestionIndex,
                      'bg-black/30 hover:bg-black/50': userAnswers[i] === undefined && i !== currentQuestionIndex,
                    }
                  )}
                >
                  {i + 1}
                </button>
              ))}
            </div>
        </CardContent>
    </Card>
  );
};

export default StatusPanel;
