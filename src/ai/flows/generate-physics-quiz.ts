'use server';
/**
 * @fileOverview A function to generate a physics quiz with 10 questions using @google/generative-ai.
 * Questions may include LaTeX for mathematical expressions.
 */

import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from "@google/generative-ai";
import { API_KEY, IS_AI_CONFIGURED, MODEL_NAME } from '@/ai/config';
import { z } from 'zod';
import type { QuizItem } from '@/config/levels';

const GeneratePhysicsQuizInputSchema = z.object({
  difficulty: z.enum(['easy', 'medium', 'hard']).default('hard').describe('The difficulty level of the physics question. For "hard", use LaTeX for expressions.'),
  topic: z.string().optional().describe('A specific physics topic. Use LaTeX for expressions.'),
});
export type GeneratePhysicsQuizInput = z.infer<typeof GeneratePhysicsQuizInputSchema>;

const QuizItemSchema = z.object({
  question: z.string().describe('The physics quiz question. Use LaTeX format for expressions, e.g., `$$F=ma$$` or `\\(E=mc^2\\)`'),
  options: z.array(z.string()).length(4).describe('Four multiple-choice options, potentially also using LaTeX.'),
  correctAnswerIndex: z.number().min(0).max(3).describe('The 0-based index of the correct answer.'),
  explanation: z.string().describe('A brief explanation, potentially using LaTeX.'),
});

const GeneratePhysicsQuizOutputSchema = z.object({
  questions: z.array(QuizItemSchema).length(10).describe('An array of 10 physics quiz questions with LaTeX.'),
});
export type GeneratePhysicsQuizOutput = z.infer<typeof GeneratePhysicsQuizOutputSchema>;

let genAI: GoogleGenerativeAI | null = null;
if (IS_AI_CONFIGURED && API_KEY) {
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
    responseMimeType: "application/json", // Important for structured output
  }
}) : null;

const fallbackPhysicsQuestions: QuizItem[] = Array(10).fill(null).map((_,i) => ({
  question: `Fallback Physics Question ${i+1}: A particle is confined to a 1D box of length L. What is its ground state energy using LaTeX? $$\\frac{h^2}{8mL^2}$$ vs $$\\frac{n^2\\pi^2\\hbar^2}{2mL^2}$$?`,
  options: ["$$\\frac{h^2}{8mL^2}$$ (using h)", "$$\\frac{\\pi^2\\hbar^2}{2mL^2}$$ (using h-bar, n=1)", "0", "$$\\infty$$"],
  correctAnswerIndex: 1,
  explanation: "The ground state energy (n=1) for a particle in a 1D box of length L is $$\\frac{n^2\\pi^2\\hbar^2}{2mL^2}$$. With n=1, it is $$\\frac{\\pi^2\\hbar^2}{2mL^2}$$."
}));

const MAX_RETRIES = 2; // Number of retries for AI generation
const RETRY_DELAY_MS = 2000; // Delay in milliseconds before retrying

async function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function generatePhysicsQuiz(input: GeneratePhysicsQuizInput): Promise<GeneratePhysicsQuizOutput> {
  const validatedInput = GeneratePhysicsQuizInputSchema.safeParse(input);
  if (!validatedInput.success) {
    console.error("Invalid input for generatePhysicsQuiz:", validatedInput.error.flatten());
    return { questions: fallbackPhysicsQuestions };
  }
  
  const { difficulty, topic } = validatedInput.data;

  if (!IS_AI_CONFIGURED || !model) {
    console.warn('AI not configured for physics quiz, returning 10 fallback questions.');
    return { questions: fallbackPhysicsQuestions };
  }
  
  const topicInstruction = topic ? `The questions should be about: ${topic}.` : `The questions can be on a general physics topic appropriate for the difficulty and level (advanced high school or undergraduate).`;

  const prompt = `
You are an expert physics quiz generator.
Generate exactly 10 (ten) distinct ${difficulty} level multiple-choice physics quiz questions.
If difficulty is "hard", the questions must be TRICKY, conceptually deep, or require application of principles from ADVANCED topics.
${topicInstruction}

IMPORTANT: For all mathematical expressions, equations, or symbols in questions, options, and explanations, you MUST use LaTeX notation.
For display math (equations on their own line), use \`$$\...$$\`.
For inline math (math within a sentence), use \`\\(...\\)\`.
Ensure constants like Planck's constant (h or h-bar) are used correctly with LaTeX (e.g., \`\\hbar\`).

For each of the 10 questions, provide:
1. "question": The question text (string), with math/physics expressions in LaTeX.
2. "options": An array of four distinct multiple-choice option strings, with math/physics expressions in LaTeX if applicable.
3. "correctAnswerIndex": The 0-based numerical index (0-3) of the correct answer within the "options" array.
4. "explanation": A brief explanation string detailing the solution, relevant physical laws, or concepts, using LaTeX for math if applicable.

Your entire response MUST be a single JSON object conforming to the specified structure, with a root key "questions" containing an array of these 10 question objects. Do not include any text outside of this JSON object, no markdown formatting, no introductory sentences.
Example structure for a single question object:
{
  "question": "string (with LaTeX, e.g., 'What is the de Broglie wavelength \\(\\lambda\\) of an electron? Express using \\(h\\), \\(m\\), and \\(v\\).')",
  "options": ["string (LaTeX option 1)", "string (LaTeX option 2)", "string (LaTeX option 3)", "string (LaTeX option 4)"],
  "correctAnswerIndex": number (0-3),
  "explanation": "string (with LaTeX for math/physics)"
}
`;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      console.log(`Generating physics quiz, attempt ${attempt}/${MAX_RETRIES}...`);
      const result = await model.generateContent(prompt);
      const response = result.response;
      const responseText = response.text();
      
      const cleanedResponseText = responseText.replace(/^```json\s*|```\s*$/g, '').trim();

      if (!cleanedResponseText) {
        throw new Error("AI returned an empty response."); // Will be caught by outer catch
      }
      
      let parsedJson: any;
      try {
        parsedJson = JSON.parse(cleanedResponseText);
      } catch (e) {
        // This error means the text itself wasn't valid JSON
        console.error(`Attempt ${attempt}: Failed to parse JSON from AI response. Error: ${(e as Error).message}. Raw response preview: ${cleanedResponseText.substring(0, 200)}`);
        if (attempt < MAX_RETRIES) {
          console.log(`Waiting for ${RETRY_DELAY_MS}ms before retrying AI call...`);
          await delay(RETRY_DELAY_MS);
          continue; // Continue to next attempt for API call
        }
        throw new Error("Failed to parse AI JSON output after multiple attempts."); // Throw to outer catch for final fallback
      }
      
      const parsedOutput = GeneratePhysicsQuizOutputSchema.safeParse(parsedJson);

      if (!parsedOutput.success) {
         console.error(`Attempt ${attempt}: AI response failed Zod validation. Errors:`, parsedOutput.error.flatten(), "\nParsed JSON from AI:", JSON.stringify(parsedJson, null, 2).substring(0, 500));
         if (attempt < MAX_RETRIES) {
            console.log(`Waiting for ${RETRY_DELAY_MS}ms before retrying AI call...`);
            await delay(RETRY_DELAY_MS);
            continue; // Continue to next attempt for API call
         }
         throw new Error("AI response failed Zod validation after multiple attempts."); // Throw to outer catch
      }

      if (parsedOutput.data.questions.length !== 10) {
        console.warn(`Attempt ${attempt}: AI generated ${parsedOutput.data.questions.length} physics questions, expected 10.`);
        if (attempt < MAX_RETRIES) {
            console.log(`Waiting for ${RETRY_DELAY_MS}ms before retrying AI call...`);
            await delay(RETRY_DELAY_MS);
            continue; // Continue to next attempt for API call
        }
        throw new Error("AI generated incorrect number of questions after multiple attempts."); // Throw to outer catch
      }

      console.log("Successfully generated and validated 10 physics questions.");
      return parsedOutput.data;

    } catch (error) { // Catches errors from generateContent or those re-thrown from parsing/validation on last attempt
      console.error(`Attempt ${attempt}: Error during physics quiz generation:`, (error as Error).message);
      if (attempt === MAX_RETRIES) {
        console.error("All attempts to generate physics quiz failed. Returning fallback questions.");
        return { questions: fallbackPhysicsQuestions };
      }
      // Wait before the loop continues to the next attempt
      console.log(`Waiting for ${RETRY_DELAY_MS}ms before retrying AI call...`);
      await delay(RETRY_DELAY_MS);
    }
  }
  
  // Fallback if loop finishes unexpectedly (should be covered by MAX_RETRIES logic)
  console.error("Exhausted all retries for physics quiz generation. Returning fallback questions.");
  return { questions: fallbackPhysicsQuestions };
}