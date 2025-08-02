
'use server';
/**
 * @fileOverview A function to generate puzzles or riddles and verify answers using @google/generative-ai.
 *
 * - generatePuzzleRiddle - Generates a puzzle/riddle or verifies a user's answer.
 * - GeneratePuzzleRiddleInput - The input type.
 * - GeneratePuzzleRiddleOutput - The return type.
 */

import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from "@google/generative-ai";
import { API_KEY, IS_AI_CONFIGURED, MODEL_NAME } from '@/ai/config';
import { z } from 'zod';

const GeneratePuzzleRiddleInputSchema = z.object({
  difficulty: z.enum(['easy', 'medium', 'hard']).default('hard').describe('The difficulty level of the puzzle or riddle. For "hard", it should be very tricky, multi-layered, or require non-obvious lateral thinking.'),
  type: z.enum(['riddle', 'logic_puzzle', 'word_puzzle']).default('riddle').describe('The type of puzzle to generate.'),
  topic: z.string().optional().describe('An optional theme or topic for the puzzle/riddle (e.g., "abstract concepts", "paradoxes", "science").'),
  
  puzzleContext: z.string().optional().describe('The original puzzle/riddle text, if verifying an answer.'),
  userAnswer: z.string().optional().describe('The user\'s proposed answer to the puzzle/riddle.'),
});
export type GeneratePuzzleRiddleInput = z.infer<typeof GeneratePuzzleRiddleInputSchema>;

const GeneratePuzzleRiddleOutputSchema = z.object({
  puzzle: z.string().optional().describe('The generated puzzle or riddle text. This is omitted if userAnswer is provided for verification. For "hard", this should be complex or subtle.'),
  solutionHint: z.string().optional().describe('A hint or the actual solution to the puzzle/riddle. For "hard" puzzles, a cryptic hint might be better than the full solution initially. This is omitted if userAnswer is provided for verification.'),
  isCorrect: z.boolean().optional().describe('If userAnswer was provided, this indicates if the answer is correct. Omitted if only generating.'),
  feedback: z.string().optional().describe('Feedback on the userAnswer (e.g., "Correct!", "Close, but not quite.", "Incorrect, think about..."). Omitted if only generating.'),
});
export type GeneratePuzzleRiddleOutput = z.infer<typeof GeneratePuzzleRiddleOutputSchema>;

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

const fallbackHardRiddle: Omit<GeneratePuzzleRiddleOutput, "isCorrect" | "feedback"> = {
  puzzle: "I have cities, but no houses. I have mountains, but no trees. I have water, but no fish. What am I?",
  solutionHint: "A map. (This is a hard fallback riddle)"
};
const fallbackEasyRiddle: Omit<GeneratePuzzleRiddleOutput, "isCorrect" | "feedback"> = {
  puzzle: "What has to be broken before you can use it?",
  solutionHint: "An egg."
};

export async function generatePuzzleRiddle(input: GeneratePuzzleRiddleInput): Promise<GeneratePuzzleRiddleOutput> {
  if (!IS_AI_CONFIGURED || !model) {
    console.warn('AI not configured for puzzles/riddles, returning fallback.');
    if (input.userAnswer && input.puzzleContext) {
      const isCorrect = input.userAnswer.toLowerCase().includes("map") || input.userAnswer.toLowerCase().includes("egg"); 
      return {
        isCorrect: isCorrect, 
        feedback: `AI offline. Basic check: your answer was ${isCorrect ? 'likely correct for one of the fallbacks' : 'not recognized against fallbacks'}.`
      };
    }
    return input.difficulty === 'hard' ? fallbackHardRiddle : fallbackEasyRiddle;
  }

  let prompt: string;

  if (input.userAnswer && input.puzzleContext) {
    // Verification mode
    prompt = `
You are given a puzzle/riddle and a user's answer.
Puzzle/Riddle: ${input.puzzleContext}
User's Answer: ${input.userAnswer}
Your task is to:
1. Determine if the userAnswer isCorrect for the given puzzleContext. Be flexible with phrasing if the core idea is correct, especially for abstract riddles.
2. Provide feedback on the answer. If correct, confirm. If incorrect, gently guide or explain why, perhaps offering a subtle hint if the difficulty was 'hard'.

Respond strictly in the following JSON format, omitting 'puzzle' and 'solutionHint':
{
  "isCorrect": boolean,
  "feedback": "string"
}
`;
  } else {
    // Generation mode
    const topicInstruction = input.topic ? `The theme should be related to: ${input.topic}. For "hard" difficulty, consider abstract topics or paradoxes.` : '';
    prompt = `
You are a master of puzzles and riddles, specializing in creating challenging and thought-provoking ones.
Your task is to generate a ${input.difficulty} level ${input.type}.
If difficulty is "hard", the ${input.type} must be TRICKY, requiring significant lateral thinking, multiple steps of logic, or a deep understanding of nuanced concepts. The solution should not be obvious. The puzzle should be genuinely challenging for someone who enjoys such puzzles.
${topicInstruction}
Provide:
1. The 'puzzle' text (the riddle or puzzle itself).
2. A 'solutionHint' (this could be the direct answer, or for "hard" puzzles, a cryptic hint to guide thinking without giving it away).

Respond strictly in the following JSON format, omitting 'isCorrect' and 'feedback':
{
  "puzzle": "string",
  "solutionHint": "string"
}
Ensure the puzzle is solvable and appropriate for the difficulty. Make "hard" ones genuinely challenging and not reliant on obscure trivia unless the topic implies it.
`;
  }

  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    const responseText = response.text();
    
    let parsedOutput: Partial<GeneratePuzzleRiddleOutput>;
    try {
      const cleanedResponseText = responseText.replace(/^```json\s*|```\s*$/g, '');
      parsedOutput = JSON.parse(cleanedResponseText);
      if (input.userAnswer && input.puzzleContext) {
        return GeneratePuzzleRiddleOutputSchema.pick({isCorrect: true, feedback: true}).parse(parsedOutput);
      } else {
        return GeneratePuzzleRiddleOutputSchema.pick({puzzle: true, solutionHint: true}).parse(parsedOutput);
      }
    } catch (e) {
      console.error("Failed to parse AI JSON output for puzzle/riddle:", e, "\nRaw AI response:", responseText);
      if (input.userAnswer) return { isCorrect: false, feedback: "Error processing your answer with AI." };
      return input.difficulty === 'hard' ? fallbackHardRiddle : fallbackEasyRiddle;
    }

  } catch (error) {
    console.error("Error processing puzzle/riddle with @google/generative-ai:", error);
    if (input.userAnswer) return { isCorrect: false, feedback: "AI service error. Could not verify answer." };
    return input.difficulty === 'hard' ? fallbackHardRiddle : fallbackEasyRiddle;
  }
}
