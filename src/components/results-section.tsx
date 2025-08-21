import { motion } from 'framer-motion';
import { Award, Repeat } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

type ResultsSectionProps = {
  score: number;
  totalQuestions: number;
  onRestart: () => void;
};

const ResultsSection = ({ score, totalQuestions, onRestart }: ResultsSectionProps) => {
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
      className="w-full max-w-2xl"
    >
      <Card className="glassmorphism text-white border-primary/20 text-center">
        <CardHeader>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1, rotate: 360 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 150 }}
          >
            <Award className="mx-auto h-24 w-24 text-yellow-400" />
          </motion.div>
          <CardTitle className="text-4xl font-bold mt-4">Quiz Complete!</CardTitle>
          <CardDescription className="text-slate-300 text-lg">{getFeedback()}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-center space-x-4">
            <div className="p-8 bg-black/30 rounded-lg">
              <div className="text-6xl font-extrabold text-accent">{score}</div>
              <div className="text-sm text-slate-400">Correct Answers</div>
            </div>
            <div className="text-5xl font-light text-slate-400">/</div>
            <div className="p-8 bg-black/30 rounded-lg">
              <div className="text-6xl font-extrabold">{totalQuestions}</div>
              <div className="text-sm text-slate-400">Total Questions</div>
            </div>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold">You scored <span className="text-accent">{percentage}%</span></p>
          </div>
          <Button onClick={onRestart} size="lg" className="w-full text-lg py-7 glow-on-hover font-bold bg-red-600 hover:bg-red-700">
            <Repeat className="mr-2" /> Restart Quiz
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default ResultsSection;
