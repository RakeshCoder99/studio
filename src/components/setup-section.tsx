"use client";

import { useState, useCallback, ChangeEvent, DragEvent } from 'react';
import { UploadCloud, FileJson, Timer, ToggleRight, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import type { QuizQuestion } from '@/types/quiz';

type SetupSectionProps = {
  onStartQuiz: (data: QuizQuestion[], settings: { duration: number, autoSubmit: boolean }) => void;
  onBack: () => void;
};

const SetupSection = ({ onStartQuiz, onBack }: SetupSectionProps) => {
  const [file, setFile] = useState<File | null>(null);
  const [duration, setDuration] = useState(10);
  const [autoSubmit, setAutoSubmit] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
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

  const handleStart = () => {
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

        onStartQuiz(data, { duration, autoSubmit });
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
        </CardHeader>
        <CardContent className="grid md:grid-cols-2 gap-8">
          {/* Left Column: Upload and Settings */}
          <div className="space-y-6">
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                isDragging ? 'border-accent bg-accent/20' : 'border-gray-500 hover:border-accent'
              }`}
            >
              <input type="file" id="file-upload" className="hidden" accept=".json" onChange={handleFileChange} />
              <label htmlFor="file-upload" className="cursor-pointer">
                <UploadCloud className="mx-auto h-12 w-12 text-gray-400" />
                <p className="mt-2 text-sm text-gray-300">
                  <span className="font-semibold text-accent">Drag & drop</span> your .json file here or click to browse.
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
                  onChange={(e) => setDuration(Math.max(1, parseInt(e.target.value, 10)))}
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
          </div>
          
          {/* Right Column: JSON Format Info */}
          <div>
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
        </CardContent>
        <div className="p-6 flex justify-end">
            <Button onClick={handleStart} size="lg" className="glow-on-hover font-bold text-white" disabled={!file}>
                Start Quiz
            </Button>
        </div>
      </Card>
    </div>
  );
};

export default SetupSection;
