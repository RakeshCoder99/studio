'use server';
/**
 * @fileOverview An AI flow to generate explanations for quiz answers.
 *
 * - generateExplanation - A function that generates an explanation for a given quiz question.
 * - GenerateExplanationInput - The input type for the generateExplanation function.
 * - GenerateExplanationOutput - The return type for the generateExplanation function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const QuizQuestionSchema = z.object({
  question: z.string().describe('The quiz question.'),
  options: z.array(z.string()).describe('An array of 4 multiple-choice options.'),
  answer: z.number().describe('The 0-based index of the correct option in the options array.'),
});

const GenerateExplanationInputSchema = QuizQuestionSchema;
export type GenerateExplanationInput = z.infer<
  typeof GenerateExplanationInputSchema
>;

const GenerateExplanationOutputSchema = z.object({
  explanation: z
    .string()
    .describe('A brief explanation of why the answer is correct.'),
});
export type GenerateExplanationOutput = z.infer<
  typeof GenerateExplanationOutputSchema
>;

export async function generateExplanation(
  input: GenerateExplanationInput
): Promise<GenerateExplanationOutput> {
  return generateExplanationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateExplanationPrompt',
  input: { schema: GenerateExplanationInputSchema },
  output: { schema: GenerateExplanationOutputSchema },
  prompt: `You are a helpful assistant. For the following multiple-choice question, explain why the correct answer is correct.
  Keep the explanation concise and easy to understand (around 2-3 sentences).

  Question: {{{question}}}
  Options: {{{JSONstringify options}}}
  Correct Answer Index: {{{answer}}}
  Correct Answer: {{{lookup options answer}}}
  
  Your response must be in the requested JSON format.`,
  template: {
    helpers: {
      JSONstringify: (obj: any) => JSON.stringify(obj),
      lookup: (arr: any[], index: number) => arr[index],
    },
  },
});

const generateExplanationFlow = ai.defineFlow(
  {
    name: 'generateExplanationFlow',
    inputSchema: GenerateExplanationInputSchema,
    outputSchema: GenerateExplanationOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
