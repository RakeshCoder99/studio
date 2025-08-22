
"use client";

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle, Lightbulb, Loader2, Volume2 } from 'lucide-react';
import type { QuizQuestion } from '@/types/quiz';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import StatusPanel from './status-panel';
import Image from 'next/image';
import { generateAudio } from '@/ai/flows/generate-audio-flow';
import { generateHint } from '@/ai/flows/generate-hint-flow';
import { useToast } from '@/hooks/use-toast';

type QuizSectionProps = {
  quizData: QuizQuestion[];
  timerSettings: { duration: number; autoSubmit: boolean };
  onQuizFinish: (finalAnswers: Record<number, number>) => void;
  initialAnswers: Record<number, number>;
  imageUrl?: string;
};

const AudioPlayer = ({ text }: { text: string }) => {
    const [audioUrl, setAudioUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const audioRef = useRef<HTMLAudioElement>(null);
    const { toast } = useToast();
  
    const handlePlayAudio = async () => {
      if (audioUrl) {
        audioRef.current?.play();
        return;
      }
      if (isLoading) return;
  
      setIsLoading(true);
      try {
        const result = await generateAudio(text);
        setAudioUrl(result.audioUrl);
      } catch (err) {
        console.error('Failed to generate audio:', err);
        toast({
          variant: 'destructive',
          title: 'Audio Error',
          description: 'Could not generate audio for this question.',
        });
      } finally {
        setIsLoading(false);
      }
    };
  
    useEffect(() => {
      if (audioUrl && audioRef.current) {
        audioRef.current.play();
      }
    }, [audioUrl]);
  
    return (
      <div>
        <Button onClick={handlePlayAudio} variant="ghost" size="icon" disabled={isLoading} className="text-white hover:text-accent">
          {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Volume2 className="w-5 h-5" />}
        </Button>
        {audioUrl && <audio ref={audioRef} src={audioUrl} className="hidden" />}
      </div>
    );
  };

const HintViewer = ({ question }: { question: QuizQuestion }) => {
  const [hint, setHint] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showHintDialog, setShowHintDialog] = useState(false);
  const { toast } = useToast();

  const handleGetHint = async () => {
    if (isLoading) return;
    setIsLoading(true);

    try {
      const result = await generateHint(question);
      setHint(result.hint);
      setShowHintDialog(true);
    } catch (error) {
      console.error('Failed to generate hint:', error);
      toast({
        variant: 'destructive',
        title: 'Hint Error',
        description: 'Could not generate a hint for this question.',
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <Button onClick={handleGetHint} variant="ghost" size="icon" disabled={isLoading} className="text-white hover:text-accent">
        {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Lightbulb className="w-5 h-5" />}
      </Button>
      <AlertDialog open={showHintDialog} onOpenChange={setShowHintDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center"><Lightbulb className="mr-2 text-yellow-400"/> Here's a Hint!</AlertDialogTitle>
            <AlertDialogDescription className="text-lg text-slate-300 pt-4">
              {hint}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction>Got it, thanks!</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

const QuizSection = ({ quizData, timerSettings, onQuizFinish, initialAnswers, imageUrl }: QuizSectionProps) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>(initialAnswers);
  const [timeLeft, setTimeLeft] = useState(timerSettings.duration * 60);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          if (timerSettings.autoSubmit) {
            onQuizFinish(userAnswers);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timerSettings.autoSubmit, onQuizFinish, userAnswers]);

  const handleAnswerSelect = (answerIndex: string) => {
    setUserAnswers((prev) => ({
      ...prev,
      [currentQuestionIndex]: parseInt(answerIndex, 10),
    }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < quizData.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const handleSubmit = () => {
    onQuizFinish(userAnswers);
  };
  
  const progress = ((Object.keys(userAnswers).length) / quizData.length) * 100;
  const timerPercentage = (timeLeft / (timerSettings.duration * 60)) * 100;

  const getTimerColor = () => {
    if (timerPercentage < 10) return 'bg-red-600';
    if (timerPercentage < 30) return 'bg-yellow-500';
    return 'bg-primary';
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`;
  };

  const currentQuestion = quizData[currentQuestionIndex];

  return (
    <div className="w-full flex flex-col-reverse lg:grid lg:grid-cols-4 gap-8 items-start">
      <div className="lg:col-span-3 w-full">
        <Card className="glassmorphism text-white border-primary/20 w-full overflow-hidden">
          {imageUrl && (
              <div className="relative w-full h-32 md:h-48">
                  <Image
                      src={imageUrl}
                      alt="Quiz Header"
                      layout="fill"
                      objectFit="cover"
                      className="opacity-50"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
              </div>
          )}
          <CardHeader className="pt-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-4 gap-4">
              <CardTitle className="text-xl md:text-3xl">Question {currentQuestionIndex + 1} of {quizData.length}</CardTitle>
              <div className="text-base md:text-lg font-semibold bg-black/30 px-4 py-2 rounded-lg self-start sm:self-center">{formatTime(timeLeft)}</div>
            </div>
            <Progress value={progress} className="w-full [&>div]:bg-accent" />
            <div className="h-1.5 w-full bg-black/20 rounded-full mt-2">
              <div
                className={`h-1.5 rounded-full transition-all duration-500 ${getTimerColor()}`}
                style={{ width: `${timerPercentage}%` }}
              />
            </div>
          </CardHeader>
          <CardContent>
            <AnimatePresence mode="wait">
              <motion.div
                key={currentQuestionIndex}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex items-start gap-2 md:gap-4 mb-6">
                  <CardDescription className="text-lg md:text-2xl text-white flex-grow">{currentQuestion.question}</CardDescription>
                  <div className="flex items-center">
                    <HintViewer question={currentQuestion} />
                    <AudioPlayer text={currentQuestion.question} />
                  </div>
                </div>
                <RadioGroup
                  value={userAnswers[currentQuestionIndex]?.toString()}
                  onValueChange={handleAnswerSelect}
                  className="space-y-3 md:space-y-4"
                >
                  {currentQuestion.options.map((option, index) => (
                    <motion.div 
                      key={index}
                      whileTap={{ scale: 0.97 }}
                    >
                      <RadioGroupItem value={index.toString()} id={`option-${index}`} className="hidden" />
                      <Label
                        htmlFor={`option-${index}`}
                        className={`flex items-center p-3 md:p-4 rounded-lg cursor-pointer transition-all w-full border-2 text-sm md:text-base ${
                          userAnswers[currentQuestionIndex] === index
                            ? 'border-accent bg-accent/20'
                            : 'border-transparent bg-black/20 hover:bg-black/40'
                        }`}
                      >
                         <span className={`w-5 h-5 md:w-6 md:h-6 rounded-full border-2 mr-4 flex-shrink-0 ${userAnswers[currentQuestionIndex] === index ? 'border-accent' : 'border-gray-500'}`}>
                             {userAnswers[currentQuestionIndex] === index && <motion.div initial={{scale:0}} animate={{scale:1}} className="w-full h-full rounded-full bg-accent" />}
                         </span>
                        {option}
                      </Label>
                    </motion.div>
                  ))}
                </RadioGroup>
              </motion.div>
            </AnimatePresence>
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button onClick={handlePrev} disabled={currentQuestionIndex === 0} variant="outline" className="bg-transparent hover:bg-white/10">
              <ArrowLeft className="mr-2 h-4 w-4" /> Previous
            </Button>
            {currentQuestionIndex === quizData.length - 1 ? (
              <Button onClick={handleSubmit} className="bg-primary hover:bg-primary/90 glow-on-hover">
                <CheckCircle className="mr-2 h-4 w-4" /> Submit Quiz
              </Button>
            ) : (
              <Button onClick={handleNext}>
                Next <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            )}
          </CardFooter>
        </Card>
      </div>
       <div className="lg:col-span-1 w-full">
          <StatusPanel
            totalQuestions={quizData.length}
            userAnswers={userAnswers}
            currentQuestionIndex={currentQuestionIndex}
            onQuestionSelect={setCurrentQuestionIndex}
          />
       </div>
    </div>
  );
};

export default QuizSection;
