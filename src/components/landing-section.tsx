import { Rocket, Zap, BarChart3, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import FloatingEmojis from './floating-emojis';
import { motion } from 'framer-motion';

type LandingSectionProps = {
  onStart: () => void;
};

const features = [
  {
    icon: <Zap className="h-8 w-8 text-primary" />,
    title: 'Lightning Fast',
    description: 'Engaging quizzes that are quick to set up and even quicker to take.',
  },
  {
    icon: <BarChart3 className="h-8 w-8 text-primary" />,
    title: 'Progress Tracking',
    description: 'Monitor your progress with our dynamic status panel and progress bar.',
  },
  {
    icon: <Target className="h-8 w-8 text-primary" />,
    title: 'Smart Results',
    description: 'Get instant feedback and detailed results to improve your knowledge.',
  },
];

const LandingSection = ({ onStart }: LandingSectionProps) => {
  return (
    <div className="relative w-full max-w-5xl mx-auto p-4 text-center">
      <FloatingEmojis />
      <div className="flex justify-center items-center mb-6">
        <h1 className="text-5xl md:text-7xl font-extrabold text-white drop-shadow-lg">
          Quiz Master
        </h1>
        <span
          className="text-6xl md:text-8xl ml-4 animate-bounce"
          style={{ animationDuration: '1.5s' }}
        >
          <Rocket className="w-16 h-16 text-accent" />
        </span>
      </div>
      <p className="text-lg md:text-xl text-slate-300 max-w-2xl mx-auto mb-12">
        Create, share, and conquer quizzes like never before. Upload your own JSON quiz file and test your knowledge in a flash.
      </p>

      <div className="grid md:grid-cols-3 gap-6 mb-12">
        {features.map((feature, index) => (
          <Card key={index} className="glassmorphism text-white border-2 border-primary/20 hover:border-primary/50 transition-all duration-300 transform hover:-translate-y-2 group">
            <CardHeader>
              <motion.div 
                className="flex justify-center mb-4"
                whileHover={{ scale: 1.5, rotate: [0, 15, -15, 0] }}
                transition={{ duration: 0.5, type: "spring" }}
              >
                {feature.icon}
              </motion.div>
              <CardTitle>{feature.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-300">{feature.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Button onClick={onStart} size="lg" className="text-xl px-10 py-8 rounded-full glow-on-hover font-bold text-white transition-transform transform hover:scale-105">
        Get Started
      </Button>
    </div>
  );
};

export default LandingSection;
