import { motion, useSpring, useTransform } from 'framer-motion';
import { Award, Repeat, CheckCircle, XCircle, Lightbulb, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import type { QuizQuestion } from '@/types/quiz';
import { cn } from '@/lib/utils';
import Confetti from './confetti';
import { useEffect, useState } from 'react';
import { generateExplanation } from '@/ai/flows/generate-explanation-flow';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from './ui/scroll-area';

type ResultsSectionProps = {
  score: number;
  totalQuestions: number;
  onRestart: () => void;
  quizData: QuizQuestion[];
  userAnswers: Record<number, number>;
};

const AnimatedNumber = ({ value }: { value: number }) => {
  const spring = useSpring(0, { mass: 0.8, stiffness: 75, damping: 15 });
  const display = useTransform(spring, (current) => Math.round(current));

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  return <motion.div>{display}</motion.div>;
};

const Explanation = ({ question }: { question: QuizQuestion }) => {
    const [explanation, setExplanation] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { toast } = useToast();
  
    const handleGetExplanation = async () => {
      if (isLoading) return;
      setIsLoading(true);
      setError(null);
      try {
        const result = await generateExplanation(question);
        setExplanation(result.explanation);
      } catch (err) {
        console.error('Failed to generate explanation:', err);
        setError('Could not load explanation.');
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Failed to generate explanation. Please try again.',
        });
      } finally {
        setIsLoading(false);
      }
    };
  
    if (explanation) {
      return (
         <div className="mt-2 p-3 bg-primary/20 rounded-md border border-primary/30">
            <p className="text-sm text-slate-200">{explanation}</p>
         </div>
      )
    }

    if (error) {
        return <p className="mt-2 text-sm text-red-400">{error}</p>
    }
  
    return (
      <Button
        size="sm"
        variant="outline"
        onClick={handleGetExplanation}
        disabled={isLoading}
        className="mt-3 bg-transparent hover:bg-white/10 text-white"
      >
        {isLoading ? (
          <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Please wait...</>
        ) : (
          <><Lightbulb className="mr-2 h-4 w-4" /> Show Explanation</>
        )}
      </Button>
    );
  };

const ResultsSection = ({ score, totalQuestions, onRestart, quizData, userAnswers }: ResultsSectionProps) => {
  const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;

  const getFeedback = () => {
    if (percentage === 100) return "Perfect Score! You're a true Quiz Master! 🏆";
    if (percentage >= 80) return 'Great job! You really know your stuff! 🎉';
    if (percentage >= 60) return 'Good effort! A little more practice and you\'ll be an expert. 👍';
    if (percentage >= 40) return 'Not bad, but there\'s room for improvement. Keep trying! 🤔';
    return 'Keep practicing! Every master was once a beginner. 🧠';
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-2xl mx-auto relative"
    >
      {percentage >= 80 && <Confetti />}
      <Card className="glassmorphism text-white border-primary/20 text-center">
        <CardHeader className="p-4 md:p-6">
          <motion.div
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ 
                delay: 0.2, 
                type: 'spring', 
                stiffness: 150,
                damping: 10
            }}
            whileHover={{ scale: 1.2, rotate: [0, 10, -10, 10, 0] }}
          >
            <Award className="mx-auto h-16 w-16 md:h-24 md:w-24 text-yellow-400" />
          </motion.div>
          <CardTitle className="text-2xl md:text-4xl font-bold mt-4">Quiz Complete!</CardTitle>
          <CardDescription className="text-slate-300 text-sm md:text-lg">{getFeedback()}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 p-4 md:p-6">
          <div className="flex flex-col sm:flex-row items-center justify-center sm:space-x-4 space-y-4 sm:space-y-0">
            <div className="p-4 sm:p-6 bg-black/30 rounded-lg w-full sm:w-auto">
              <div className="text-4xl sm:text-6xl font-extrabold text-accent">
                <AnimatedNumber value={score} />
              </div>
              <div className="text-xs sm:text-sm text-slate-400">Correct Answers</div>
            </div>
            <div className="text-3xl sm:text-5xl font-light text-slate-400 hidden sm:block">/</div>
            <div className="p-4 sm:p-6 bg-black/30 rounded-lg w-full sm:w-auto">
              <div className="text-4xl sm:text-6xl font-extrabold">{totalQuestions}</div>
              <div className="text-xs sm:text-sm text-slate-400">Total Questions</div>
            </div>
          </div>
          <div className="text-center">
            <p className="text-lg md:text-2xl font-bold">You scored <span className="text-accent">{percentage}%</span></p>
          </div>
          <Button onClick={onRestart} size="lg" className="w-full text-base md:text-lg py-6 md:py-7 glow-on-hover font-bold bg-primary hover:bg-primary/90">
            <Repeat className="mr-2" /> Restart Quiz
          </Button>
        </CardContent>
      </Card>

      <Accordion type="single" collapsible defaultValue="item-1" className="w-full mt-6">
        <AccordionItem value="item-1" className="glassmorphism text-white border-primary/20 rounded-lg px-4 md:px-6">
          <AccordionTrigger className="text-base md:text-lg hover:no-underline">Answer Review</AccordionTrigger>
          <AccordionContent>
            <ScrollArea className="h-72 pr-4">
              <div className="space-y-4 text-left">
                {quizData.map((question, index) => {
                  const userAnswer = userAnswers[index];
                  const isCorrect = userAnswer === question.answer;

                  return (
                    <div key={index} className="p-4 bg-black/20 rounded-lg">
                      <p className="font-bold mb-2 text-sm md:text-base">{index + 1}. {question.question}</p>
                      <ul className="space-y-2 text-sm md:text-base">
                        {question.options.map((option, optionIndex) => {
                          const isUserAnswer = userAnswer === optionIndex;
                          const isCorrectAnswer = question.answer === optionIndex;

                          return (
                            <li key={optionIndex}
                                className={cn("flex items-center p-2 rounded-md",
                                  isCorrectAnswer && 'bg-green-500/30',
                                  isUserAnswer && !isCorrectAnswer && 'bg-red-500/30',
                                  isUserAnswer && 'font-bold'
                                )}
                            >
                              {isUserAnswer && !isCorrectAnswer && <XCircle className="w-5 h-5 mr-2 text-red-400 flex-shrink-0" />}
                              {isCorrectAnswer && <CheckCircle className="w-5 h-5 mr-2 text-green-400 flex-shrink-0" />}
                              {!isUserAnswer && !isCorrectAnswer && <div className="w-5 h-5 mr-2 flex-shrink-0"/>}
                              {option}
                            </li>
                          )
                        })}
                      </ul>
                      {userAnswer === undefined && (
                          <p className="text-yellow-400 mt-2 font-semibold text-sm md:text-base">You did not answer this question.</p>
                      )}
                      <Explanation question={question} />
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

    </motion.div>
  );
};

export default ResultsSection;
