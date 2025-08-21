"use client";

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart3, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type StatusPanelProps = {
  totalQuestions: number;
  userAnswers: Record<number, number>;
  currentQuestionIndex: number;
  onQuestionSelect: (index: number) => void;
};

const StatusPanel = ({ totalQuestions, userAnswers, currentQuestionIndex, onQuestionSelect }: StatusPanelProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const answeredCount = Object.keys(userAnswers).length;
  const remainingCount = totalQuestions - answeredCount;

  const panelVariants = {
    open: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 30 } },
    closed: { opacity: 0, y: 100, transition: { duration: 0.2 } },
  };

  return (
    <>
      <Button
        size="icon"
        className="fixed bottom-5 left-5 z-50 rounded-full w-14 h-14 shadow-lg bg-accent hover:bg-accent/80 text-white"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle status panel"
      >
        <BarChart3 className="w-6 h-6" />
      </Button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            variants={panelVariants}
            initial="closed"
            animate="open"
            exit="closed"
            className="fixed bottom-24 left-5 z-40 w-72 p-4 rounded-lg shadow-2xl glassmorphism border-primary/20 text-white"
          >
            <h3 className="font-bold text-lg mb-2">Quiz Summary</h3>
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
                  className={cn(
                    'flex items-center justify-center w-10 h-10 rounded-md text-sm font-semibold transition-all duration-200 transform hover:scale-110',
                    {
                      'bg-accent text-white ring-2 ring-white': i === currentQuestionIndex,
                      'bg-green-500/80 text-white': userAnswers[i] !== undefined && i !== currentQuestionIndex,
                      'bg-red-500/70 text-white': userAnswers[i] === undefined && i !== currentQuestionIndex,
                    }
                  )}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default StatusPanel;
