
"use client";

import { useState, useCallback, ChangeEvent, DragEvent } from 'react';
import { UploadCloud, FileJson, Timer, ToggleRight, ArrowLeft, Wand2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import type { QuizQuestion } from '@/types/quiz';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { generateQuiz } from '@/ai/flows/generate-quiz-flow';
import type { QuizStartData } from '@/app/page';

type SetupSectionProps = {
  onStartQuiz: (data: QuizStartData) => void;
  onBack: () => void;
};

const SetupSection = ({ onStartQuiz, onBack }: SetupSectionProps) => {
  const [file, setFile] = useState<File | null>(null);
  const [duration, setDuration] = useState(0);
  const [autoSubmit, setAutoSubmit] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [quizTopic, setQuizTopic] = useState('');
  const [numQuestions, setNumQuestions] = useState<number | ''>('');
  const [isGenerating, setIsGenerating] = useState(false);
  
  const { toast } = useToast();

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleDrop = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      if (e.dataTransfer.files[0].type === 'application/json') {
        setFile(e.dataTransfer.files[0]);
      } else {
        toast({
          variant: 'destructive',
          title: 'Invalid File Type',
          description: 'Please upload a valid .json file.',
        });
      }
    }
  }, [toast]);

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleStartWithFileUpload = () => {
    if (!file) {
      toast({
        variant: 'destructive',
        title: 'No File Selected',
        description: 'Please upload a quiz file to start.',
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result;
        if (typeof text !== 'string') throw new Error("File content is not readable");
        const data = JSON.parse(text);

        // Basic validation
        if (!Array.isArray(data) || data.some(q => !q.question || !q.options || q.answer === undefined)) {
            throw new Error("Invalid JSON structure");
        }

        onStartQuiz({ questions: data, settings: { duration, autoSubmit } });
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Invalid JSON',
          description: 'The uploaded file is not a valid quiz JSON. Please check the format.',
        });
      }
    };
    reader.readAsText(file);
  };

  const handleStartWithAIGeneration = async () => {
    if (!quizTopic) {
      toast({
        variant: 'destructive',
        title: 'Topic is empty',
        description: 'Please enter a topic for the quiz.',
      });
      return;
    }
    if (numQuestions === '' || numQuestions <= 0) {
      toast({
        variant: 'destructive',
        title: 'Invalid Number of Questions',
        description: 'Please enter a valid number of questions.',
      });
      return;
    }

    setIsGenerating(true);
    try {
      const data = await generateQuiz({ topic: quizTopic, numberOfQuestions: numQuestions });
      onStartQuiz({ 
        questions: data.questions, 
        imageUrl: data.imageUrl,
        settings: { duration, autoSubmit } 
      });
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'AI Generation Failed',
        description: 'Could not generate the quiz. Please try again.',
      });
    } finally {
      setIsGenerating(false);
    }
  };
  
  const handleNumberChange = (setter: (value: number) => void, min: number, max?: number) => (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === '') {
        setter(min);
        return;
    }
    let num = parseInt(value, 10);
    if (isNaN(num)) {
        num = min;
    }
    if (max !== undefined) {
        num = Math.min(max, num);
    }
    setter(Math.max(min, num));
  }

  const handleNumQuestionsChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === '') {
      setNumQuestions('');
      return;
    }
    let num = parseInt(value, 10);
    if (isNaN(num)) {
      num = 0;
    }
    num = Math.min(10, num);
    setNumQuestions(Math.max(0, num));
  }

  const tabs = [
    { id: "ai", label: "Generate with AI", icon: <Wand2 className="mr-2"/>, className: "data-[state=active]:bg-accent" },
    { id: "upload", label: "Upload File", icon: <UploadCloud className="mr-2"/>, className: "data-[state=active]:bg-primary" }
  ]

  return (
    <div className="w-full max-w-4xl mx-auto">
      <Card className="glassmorphism text-white border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center justify-between text-2xl">
            Quiz Setup
            <Button variant="ghost" size="icon" onClick={onBack}>
              <ArrowLeft />
            </Button>
          </CardTitle>
          <CardDescription className="text-slate-300">Choose how you want to create your quiz.</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="ai" className="w-full">
            <TabsList className="grid w-full grid-cols-2 md:w-auto md:inline-flex">
               {tabs.map((tab) => (
                 <TabsTrigger 
                    key={tab.id} 
                    value={tab.id}
                    className={tab.className}
                    >
                    {tab.icon}{tab.label}
                 </TabsTrigger>
               ))}
            </TabsList>
            <TabsContent value="ai" className="pt-6">
               <div className="grid md:grid-cols-2 gap-8 items-start">
                 <div className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="topic">Quiz Topic</Label>
                        <Input 
                          id="topic" 
                          placeholder="e.g., Solar System, React.js Hooks" 
                          value={quizTopic}
                          onChange={e => setQuizTopic(e.target.value)}
                          className="bg-transparent"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="num-questions">Number of Questions</Label>
                        <Input 
                          id="num-questions" 
                          type="number"
                          placeholder="e.g., 5"
                          value={numQuestions}
                          onChange={handleNumQuestionsChange}
                          min={0}
                          max={10}
                          className="w-full md:w-24 bg-transparent"
                        />
                    </div>
                     <div className="space-y-4">
                        <h3 className="text-lg font-semibold flex items-center"><Timer className="mr-2"/>Timer Settings</h3>
                        <div className="flex items-center justify-between">
                            <Label htmlFor="duration-ai">Quiz Duration (minutes)</Label>
                            <Input
                            id="duration-ai"
                            type="number"
                            value={duration}
                            onChange={handleNumberChange(setDuration, 0)}
                            min={0}
                            className="w-24 bg-transparent"
                            />
                        </div>
                        <div className="flex items-center justify-between">
                            <Label htmlFor="auto-submit-ai" className="flex items-center">
                                Auto-submit when time expires
                            </Label>
                            <Switch
                            id="auto-submit-ai"
                            checked={autoSubmit}
                            onCheckedChange={setAutoSubmit}
                            className="data-[state=checked]:bg-green-500"
                            />
                        </div>
                    </div>
                     <Button onClick={handleStartWithAIGeneration} size="lg" className="w-full glow-on-hover font-bold text-white bg-accent hover:bg-accent/90" disabled={isGenerating}>
                        {isGenerating ? <><Loader2 className="animate-spin mr-2"/>Generating...</> : <><Wand2 className="mr-2"/>Generate Quiz</>}
                    </Button>
                 </div>
                 <Card className="bg-black/30 text-gray-300 hidden md:block">
                    <CardHeader><CardTitle className="text-lg">Unleash the Power of AI</CardTitle></CardHeader>
                    <CardContent>
                      <p className="text-sm">
                        No quiz file? No problem! Just provide a topic, and our AI will generate a challenging and engaging quiz for you in seconds.
                      </p>
                       <p className="text-sm mt-4">
                        Perfect for quick study sessions, testing your knowledge on a new subject, or just having some fun!
                      </p>
                      <Wand2 className="w-24 h-24 mx-auto mt-8 text-accent opacity-20"/>
                    </CardContent>
                 </Card>
               </div>
            </TabsContent>
            <TabsContent value="upload" className="pt-6">
                <div className="grid md:grid-cols-2 gap-8 items-start">
                {/* Left Column: Upload and Settings */}
                <div className="space-y-6">
                    <div
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                        isDragging ? 'border-primary bg-primary/20' : 'border-gray-500 hover:border-primary'
                    }`}
                    >
                    <input type="file" id="file-upload" className="hidden" accept=".json" onChange={handleFileChange} />
                    <label htmlFor="file-upload" className="cursor-pointer">
                        <UploadCloud className="mx-auto h-12 w-12 text-gray-400" />
                        <p className="mt-2 text-sm text-gray-300">
                        <span className="font-semibold text-primary">Drag & drop</span> your .json file here or click to browse.
                        </p>
                        {file && (
                        <div className="mt-4 flex items-center justify-center text-green-400">
                            <FileJson className="h-5 w-5 mr-2" />
                            <span>{file.name}</span>
                        </div>
                        )}
                    </label>
                    </div>
                    
                    <div className="space-y-4">
                    <h3 className="text-lg font-semibold flex items-center"><Timer className="mr-2"/>Timer Settings</h3>
                    <div className="flex items-center justify-between">
                        <Label htmlFor="duration">Quiz Duration (minutes)</Label>
                        <Input
                        id="duration"
                        type="number"
                        value={duration}
                        onChange={handleNumberChange(setDuration, 0)}
                        min={0}
                        className="w-24 bg-transparent"
                        />
                    </div>
                    <div className="flex items-center justify-between">
                        <Label htmlFor="auto-submit" className="flex items-center">
                            Auto-submit when time expires
                        </Label>
                        <Switch
                        id="auto-submit"
                        checked={autoSubmit}
                        onCheckedChange={setAutoSubmit}
                        className="data-[state=checked]:bg-green-500"
                        />
                    </div>
                    </div>
                     <Button onClick={handleStartWithFileUpload} size="lg" className="w-full glow-on-hover font-bold text-white" disabled={!file}>
                        Start Quiz
                    </Button>
                </div>
                
                {/* Right Column: JSON Format Info */}
                <div className="hidden md:block">
                    <Card className="bg-black/30 text-gray-300">
                    <CardHeader>
                        <CardTitle className="text-lg">JSON Quiz Format</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm mb-4">Your JSON file should be an array of question objects:</p>
                        <pre className="bg-black/50 p-4 rounded-md text-xs overflow-x-auto">
                        <code>
{`[
  {
    "question": "What is the capital of France?",
    "options": ["Berlin", "Madrid", "Paris", "Rome"],
    "answer": 2
  },
  {
    "question": "Which planet is known as the Red Planet?",
    "options": ["Earth", "Mars", "Jupiter", "Venus"],
    "answer": 1
  }
]`}
                        </code>
                        </pre>
                        <p className="text-xs text-gray-400 mt-2">Note: `answer` is the 0-based index of the correct option.</p>
                    </CardContent>
                    </Card>
                </div>
                </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default SetupSection;
