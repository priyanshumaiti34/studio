
'use server';
/**
 * @fileOverview A function to generate a math quiz with 10 questions using @google/generative-ai.
 * Questions may include LaTeX for mathematical expressions.
 */

import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from "@google/generative-ai";
import { API_KEY, IS_AI_CONFIGURED, MODEL_NAME } from '@/ai/config';
import { z } from 'zod';
import type { QuizItem } from '@/config/levels';

const GenerateMathQuizInputSchema = z.object({
  difficulty: z.enum(['easy', 'medium', 'hard']).default('hard').describe('The difficulty level of the math questions. For "hard", choose advanced topics or tricky problem formulations. Use LaTeX for expressions.'),
  topic: z.string().optional().describe('A specific math topic (e.g., "Calculus", "Linear Algebra"). Use LaTeX for expressions.'),
});
export type GenerateMathQuizInput = z.infer<typeof GenerateMathQuizInputSchema>;

const QuizItemSchema = z.object({
  question: z.string().describe('The math quiz question. Use LaTeX format for mathematical expressions, e.g., `$$E=mc^2$$` or `\\(ax^2+bx+c=0\\)`.'),
  options: z.array(z.string()).length(4).describe('Four multiple-choice options, potentially also using LaTeX.'),
  correctAnswerIndex: z.number().min(0).max(3).describe('The 0-based index of the correct answer.'),
  explanation: z.string().describe('A brief explanation, potentially using LaTeX.'),
});

const GenerateMathQuizOutputSchema = z.object({
  questions: z.array(QuizItemSchema).length(10).describe('An array of 10 math quiz questions with LaTeX.'),
});
export type GenerateMathQuizOutput = z.infer<typeof GenerateMathQuizOutputSchema>;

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

const fallbackMathQuestions: QuizItem[] = Array(10).fill(null).map((_, i) => ({
  question: `Fallback Math Question ${i + 1}: What is the value of $$\\int_0^\\infty x e^{-x^2} dx$$?`,
  options: ["1/2", "1", "$$e/2$$", "$$\\infty$$"],
  correctAnswerIndex: 0,
  explanation: "Using u-substitution with $$u = -x^2$$, $$du = -2x dx$$. The integral becomes $$-1/2 \\int e^u du$$. Evaluated from 0 to $$-\\infty$$, this results in $$-1/2 (0 - 1) = 1/2$$."
}));

export async function generateMathQuiz(input: GenerateMathQuizInput): Promise<GenerateMathQuizOutput> {
  if (!IS_AI_CONFIGURED || !model) {
    console.warn('AI not configured for math quiz, returning 10 fallback questions.');
    return { questions: fallbackMathQuestions };
  }

  const topicInstruction = input.topic ? `The questions should be about: ${input.topic}.` : `The questions can be on a general math topic appropriate for the difficulty.`;

  const prompt = `
Generate 10 (ten) distinct ${input.difficulty} level multiple-choice mathematics quiz questions.
If difficulty is "hard", the questions must be TRICKY or cover ADVANCED topics.
${topicInstruction}
IMPORTANT: For all mathematical expressions, equations, or symbols in questions, options, and explanations, use LaTeX notation. For display math, use \`$$\...$$\`. For inline math, use \`\\(...\\)\`.

For each question, provide:
1. The question text, with math expressions in LaTeX.
2. Four distinct multiple-choice options, with math expressions in LaTeX if applicable.
3. The 0-based index of the correct answer.
4. A brief explanation detailing the solution steps or relevant concepts, using LaTeX for math if applicable.

Ensure your response strictly follows this JSON format:
{
  "questions": [
    {
      "question": "string (with LaTeX for math, e.g., 'What is $$\\sum_{n=1}^{\\infty} \\frac{1}{n^2}$$?')",
      "options": ["string (LaTeX option 1)", "string (LaTeX option 2)", "string (LaTeX option 3)", "string (LaTeX option 4)"],
      "correctAnswerIndex": number (0-3),
      "explanation": "string (with LaTeX for math)"
    }
  ]
}
`;

  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    const responseText = response.text();
    
    let parsedOutput: GenerateMathQuizOutput;
    try {
      const cleanedResponseText = responseText.replace(/^```json\s*|```\s*$/g, '');
      parsedOutput = GenerateMathQuizOutputSchema.parse(JSON.parse(cleanedResponseText));
      if (parsedOutput.questions.length !== 10) {
        console.warn(`AI generated ${parsedOutput.questions.length} math questions, expected 10. Returning fallbacks.`);
        return { questions: fallbackMathQuestions };
      }
    } catch (e) {
      console.error("Failed to parse AI JSON output for math quiz:", e, "\nRaw AI response:", responseText);
      return { questions: fallbackMathQuestions };
    }
    return parsedOutput;

  } catch (error) {
    console.error("Error generating math quiz with @google/generative-ai:", error);
    return { questions: fallbackMathQuestions };
  }
}
