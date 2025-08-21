'use server';
/**
 * @fileOverview A Quiz Generation AI flow.
 *
 * - generateQuiz - A function that generates a quiz on a given topic.
 * - GenerateQuizInput - The input type for the generateQuiz function.
 * - GenerateQuizOutput - The return type for the generateQuiz function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { generateImage } from './generate-image-flow';

const GenerateQuizInputSchema = z.object({
  topic: z.string().describe('The topic for the quiz.'),
  numberOfQuestions: z
    .number()
    .min(1)
    .max(10)
    .describe('The number of questions to generate.'),
});
export type GenerateQuizInput = z.infer<typeof GenerateQuizInputSchema>;

const QuizQuestionSchema = z.object({
  question: z.string().describe('The quiz question.'),
  options: z.array(z.string()).describe('An array of 4 multiple-choice options.'),
  answer: z.number().describe('The 0-based index of the correct option in the options array.'),
});

const GenerateQuizOutputSchema = z.object({
  questions: z.array(QuizQuestionSchema),
  imageUrl: z.string().optional().describe('URL of a generated header image for the quiz.'),
});
export type GenerateQuizOutput = z.infer<typeof GenerateQuizOutputSchema>;

export async function generateQuiz(
  input: GenerateQuizInput
): Promise<GenerateQuizOutput> {
  return generateQuizFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateQuizPrompt',
  input: { schema: GenerateQuizInputSchema },
  output: { schema: z.object({ questions: z.array(QuizQuestionSchema) }) },
  prompt: `You are an expert quiz creator. Generate a quiz with {{{numberOfQuestions}}} multiple-choice questions about the following topic: {{{topic}}}.
  Each question must have exactly 4 options.
  Ensure the 'answer' is the correct 0-based index of the option in the 'options' array.
  Your response must be in the requested JSON format. Do not include any markdown or other formatting in your response.`,
});

const generateQuizFlow = ai.defineFlow(
  {
    name: 'generateQuizFlow',
    inputSchema: GenerateQuizInputSchema,
    outputSchema: GenerateQuizOutputSchema,
  },
  async (input) => {
    // Generate quiz questions and image in parallel
    const [quizResult, imageResult] = await Promise.all([
      prompt(input),
      generateImage(input).catch(err => {
        console.error("Image generation failed, continuing without it.", err);
        return { imageUrl: '' }; // Fallback
      })
    ]);
    
    const { output } = quizResult;

    if (!output) {
      throw new Error("Quiz generation failed to produce output.");
    }
    
    return {
      questions: output.questions,
      imageUrl: imageResult.imageUrl,
    };
  }
);
