
"use client";

import { useState } from 'react';
import type { QuizQuestion } from '@/types/quiz';
import LandingSection from '@/components/landing-section';
import SetupSection from '@/components/setup-section';
import QuizSection from '@/components/quiz-section';
import ResultsSection from '@/components/results-section';
import { cn } from '@/lib/utils';

export type QuizStartData = {
  questions: QuizQuestion[];
  imageUrl?: string;
  settings: {
    duration: number;
    autoSubmit: boolean;
  };
}

export default function Home() {
  const [appState, setAppState] = useState<'landing' | 'setup' | 'quiz' | 'results'>('landing');
  const [quizData, setQuizData] = useState<QuizQuestion[] | null>(null);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [timerSettings, setTimerSettings] = useState({ duration: 10, autoSubmit: true });
  const [finalScore, setFinalScore] = useState<number>(0);
  const [quizImageUrl, setQuizImageUrl] = useState<string | undefined>(undefined);
  const [activeTab, setActiveTab] = useState('ai');


  const handleGetStarted = () => {
    setAppState('setup');
  };

  const handleBackToLanding = () => {
    setAppState('landing');
    resetQuizState();
  };

  const handleQuizStart = (data: QuizStartData) => {
    setQuizData(data.questions);
    setTimerSettings(data.settings);
    setQuizImageUrl(data.imageUrl);
    setUserAnswers({});
    setAppState('quiz');
  };

  const calculateScore = (finalAnswers: Record<number, number>) => {
    if (!quizData) return 0;
    let score = 0;
    quizData.forEach((question, index) => {
      if (finalAnswers[index] === question.answer) {
        score++;
      }
    });
    return score;
  };

  const handleQuizFinish = (finalAnswers: Record<number, number>) => {
    setUserAnswers(finalAnswers);
    const score = calculateScore(finalAnswers);
    setFinalScore(score);
    setAppState('results');
  };

  const resetQuizState = () => {
    setQuizData(null);
    setUserAnswers({});
    setTimerSettings({ duration: 10, autoSubmit: true });
    setFinalScore(0);
    setQuizImageUrl(undefined);
  }

  const handleRestart = () => {
    resetQuizState();
    setAppState('landing');
  };

  const renderSection = () => {
    switch (appState) {
      case 'landing':
        return <LandingSection onStart={handleGetStarted} />;
      case 'setup':
        return <SetupSection onStartQuiz={handleQuizStart} onBack={handleBackToLanding} onTabChange={setActiveTab} />;
      case 'quiz':
        if (!quizData) {
          // Fallback in case of invalid state
          setAppState('setup');
          return null;
        }
        return (
          <QuizSection
            quizData={quizData}
            timerSettings={timerSettings}
            onQuizFinish={handleQuizFinish}
            initialAnswers={userAnswers}
            imageUrl={quizImageUrl}
          />
        );
      case 'results':
        return <ResultsSection 
                  score={finalScore} 
                  totalQuestions={quizData?.length || 0} 
                  onRestart={handleRestart}
                  quizData={quizData || []}
                  userAnswers={userAnswers}
                />;
      default:
        return <LandingSection onStart={handleGetStarted} />;
    }
  };

  return (
    <main className={cn(
      "flex min-h-screen w-full flex-col items-center justify-center p-4 sm:p-8 transition-colors duration-700",
      appState === 'setup' && activeTab === 'ai' && 'bg-gradient-to-br from-accent via-blue-900 to-purple-900 animated-gradient-fast',
      appState === 'setup' && activeTab === 'upload' && 'bg-gradient-to-br from-primary via-indigo-900 to-violet-900 animated-gradient-fast',
      appState !== 'setup' && 'bg-gradient-to-br from-violet-900 via-blue-900 to-purple-900 animated-gradient',
      )}>
      {renderSection()}
    </main>
  );
}
