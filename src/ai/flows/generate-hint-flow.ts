'use server';
/**
 * @fileOverview An AI flow to generate hints for quiz questions.
 *
 * - generateHint - A function that generates a hint for a given quiz question.
 * - GenerateHintInput - The input type for the generateHint function.
 * - GenerateHintOutput - The return type for the generateHint function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const QuizQuestionSchema = z.object({
  question: z.string().describe('The quiz question.'),
  options: z.array(z.string()).describe('An array of 4 multiple-choice options.'),
  answer: z.number().describe('The 0-based index of the correct option in the options array.'),
});

export type GenerateHintInput = z.infer<typeof QuizQuestionSchema>;

const GenerateHintOutputSchema = z.object({
  hint: z
    .string()
    .describe('A helpful hint that guides the user to the correct answer without revealing it directly.'),
});
export type GenerateHintOutput = z.infer<typeof GenerateHintOutputSchema>;

export async function generateHint(
  input: GenerateHintInput
): Promise<GenerateHintOutput> {
  return generateHintFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateHintPrompt',
  input: { schema: QuizQuestionSchema },
  output: { schema: GenerateHintOutputSchema },
  prompt: `You are a helpful quiz assistant. For the following multiple-choice question, provide a subtle hint that helps the user figure out the correct answer. 

The hint should not give away the answer directly. It should be a single sentence that gently nudges them in the right direction.

Question: {{{question}}}
Options: 
- {{{options.[0]}}}
- {{{options.[1]}}}
- {{{options.[2]}}}
- {{{options.[3]}}}
Correct Answer is at index {{{answer}}}: {{{lookup options answer}}}
  
Your response must be in the requested JSON format.`,
  template: {
    helpers: {
      lookup: (arr: any[], index: number) => arr[index],
    },
  },
});

const generateHintFlow = ai.defineFlow(
  {
    name: 'generateHintFlow',
    inputSchema: QuizQuestionSchema,
    outputSchema: GenerateHintOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
