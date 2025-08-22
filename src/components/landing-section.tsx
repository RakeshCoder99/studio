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
  const titleContainerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.3,
      },
    },
  };

  const titleWordVariants = {
    hidden: { opacity: 0, y: -30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: 'spring',
        stiffness: 100,
      },
    },
  };

  return (
    <div className="relative w-full max-w-5xl mx-auto p-4 text-center">
      <FloatingEmojis />
      <motion.div
        variants={titleContainerVariants}
        initial="hidden"
        animate="visible"
        className="flex justify-center items-center mb-6"
      >
        <h1 className="text-5xl md:text-7xl font-extrabold text-white drop-shadow-2xl [text-shadow:0_4px_8px_rgba(0,0,0,0.4)]">
          <motion.span variants={titleWordVariants} className="inline-block">Quiz</motion.span>{' '}
          <motion.span variants={titleWordVariants} className="inline-block">Master</motion.span>
        </h1>
        <motion.div
          animate={{ y: [0, -15, 0], rotate: [0, 5, -5, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          className="text-6xl md:text-8xl ml-2 md:ml-4"
        >
          <Rocket className="w-12 h-12 md:w-16 md:h-16 text-accent" />
        </motion.div>
      </motion.div>
      <motion.p 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8, duration: 0.8 }}
        className="text-base md:text-xl text-slate-300 max-w-2xl mx-auto mb-10 md:mb-12"
      >
        Create, share, and conquer quizzes like never before. Upload your own JSON quiz file and test your knowledge in a flash.
      </motion.p>

      <div className="grid md:grid-cols-3 gap-6 mb-12">
        {features.map((feature, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 + index * 0.2, duration: 0.5 }}
            className="flex"
          >
            <Card className="flex flex-col w-full glassmorphism text-white border-2 border-primary/20 hover:border-primary/50 transition-all duration-300 transform hover:-translate-y-2 group glow-on-hover">
              <CardHeader>
                <motion.div 
                  className="flex justify-center mb-4"
                  whileHover={{ scale: 1.5, rotate: [0, 15, -15, 0] }}
                  transition={{ duration: 0.5, type: "spring", stiffness: 200 }}
                >
                  {feature.icon}
                </motion.div>
                <CardTitle className="text-xl">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-300 text-sm md:text-base">{feature.description}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <Button onClick={onStart} size="lg" className="text-lg md:text-xl px-8 md:px-10 py-6 md:py-8 rounded-full glow-on-hover font-bold text-white transition-transform transform hover:scale-105">
        Get Started
      </Button>
    </div>
  );
};

export default LandingSection;
