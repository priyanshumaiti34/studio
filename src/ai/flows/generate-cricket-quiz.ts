
'use server';
/**
 * @fileOverview A function to generate a cricket quiz with 10 questions using @google/generative-ai.
 */

import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from "@google/generative-ai";
import { API_KEY, IS_AI_CONFIGURED, MODEL_NAME } from '@/ai/config';
import { z } from 'zod';
import type { QuizItem } from '@/config/levels'; 

const GenerateCricketQuizInputSchema = z.object({
  difficulty: z.enum(['easy', 'medium', 'hard']).default('hard').describe('The difficulty level of the quiz questions. For "hard", make them tricky and require deeper knowledge.'),
  topic: z.string().optional().describe('A specific topic within cricket. If not provided, choose a general topic.'),
});
export type GenerateCricketQuizInput = z.infer<typeof GenerateCricketQuizInputSchema>;

const QuizItemSchema = z.object({
  question: z.string().describe('The quiz question.'),
  options: z.array(z.string()).length(4).describe('Four multiple-choice options.'),
  correctAnswerIndex: z.number().min(0).max(3).describe('The 0-based index of the correct answer.'),
  explanation: z.string().describe('A brief explanation for the correct answer.'),
});

const GenerateCricketQuizOutputSchema = z.object({
  questions: z.array(QuizItemSchema).length(10).describe('An array of 10 cricket quiz questions.'),
});
export type GenerateCricketQuizOutput = z.infer<typeof GenerateCricketQuizOutputSchema>;

let genAI: GoogleGenerativeAI | null = null;
if (IS_AI_CONFIGURED && API_KEY && API_KEY !== "YOUR_API_KEY_HERE") {
  genAI = new GoogleGenerativeAI(API_KEY);
}

const model = genAI ? genAI.getGenerativeModel({ 
  model: MODEL_NAME,
  safetySettings: [
    { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
    { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
    { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
    { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
  ],
  generationConfig: {
    responseMimeType: "application/json",
  }
}) : null;

const fallbackCricketQuestions: QuizItem[] = Array(10).fill(null).map((_, i) => ({
  question: `Fallback Cricket Question ${i + 1}: Who captained India in the 2011 World Cup Final?`,
  options: ["MS Dhoni", "Sachin Tendulkar", "Virat Kohli", "Yuvraj Singh"],
  correctAnswerIndex: 0,
  explanation: "MS Dhoni captained India to victory in the 2011 Cricket World Cup."
}));


export async function generateCricketQuiz(input: GenerateCricketQuizInput): Promise<GenerateCricketQuizOutput> {
  if (!IS_AI_CONFIGURED || !model) {
    console.warn('AI not configured for cricket quiz, returning 10 fallback questions.');
    return { questions: fallbackCricketQuestions };
  }

  const topicInstruction = input.topic ? `The questions should be about: ${input.topic}.` : `The questions can be about any general cricket topic (history, rules, famous players, tournaments, statistics, obscure facts).`;

  const prompt = `
Generate 10 (ten) distinct ${input.difficulty} level multiple-choice cricket quiz questions.
If difficulty is "hard", the questions must be TRICKY, nuanced, or require deep, specific cricket knowledge. The options should also be very plausible distractors.
${topicInstruction}
For each question, provide the question text, 4 distinct plausible options, the 0-based index of the correct answer, and a brief, insightful explanation for the correct answer.
Ensure your response strictly follows this JSON format:
{
  "questions": [
    {
      "question": "string",
      "options": ["string", "string", "string", "string"],
      "correctAnswerIndex": number (0-3),
      "explanation": "string"
    }
  ]
}
The questions should be clear and unambiguous. Options should be relevant to cricket.
For "hard" difficulty, aim for questions that would challenge a knowledgeable cricket fan.
`;

  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    const responseText = response.text();
    
    let parsedOutput: GenerateCricketQuizOutput;
    try {
      const cleanedResponseText = responseText.replace(/^```json\s*|```\s*$/g, '');
      parsedOutput = GenerateCricketQuizOutputSchema.parse(JSON.parse(cleanedResponseText));
      if (parsedOutput.questions.length !== 10) {
        console.warn(`AI generated ${parsedOutput.questions.length} cricket questions, expected 10. Returning fallbacks.`);
        return { questions: fallbackCricketQuestions };
      }
    } catch (e) {
      console.error("Failed to parse AI JSON output for cricket quiz:", e, "\nRaw AI response:", responseText);
      return { questions: fallbackCricketQuestions };
    }
    return parsedOutput;

  } catch (error) {
    console.error("Error generating cricket quiz with @google/generative-ai:", error);
    return { questions: fallbackCricketQuestions };
  }
}
