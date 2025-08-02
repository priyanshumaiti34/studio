
'use server';
/**
 * @fileOverview A function to evaluate code submissions using @google/generative-ai.
 *
 * - evaluateCode - Evaluates the user's code.
 * - EvaluateCodeInput - The input type for code evaluation.
 * - EvaluateCodeOutput - The return type for code evaluation.
 */

import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from "@google/generative-ai";
import { API_KEY, IS_AI_CONFIGURED, MODEL_NAME } from '@/ai/config';
import { z } from 'zod';

const EvaluateCodeInputSchema = z.object({
  problemDescription: z.string().describe('The description of the coding problem.'),
  userCode: z.string().describe('The code submitted by the user.'),
  language: z.string().default('java').describe('The programming language of the code (e.g., "java", "javascript").'),
  criteria: z.array(z.string()).optional().describe('Specific criteria for evaluation like correctness, efficiency, style.'),
});
export type EvaluateCodeInput = z.infer<typeof EvaluateCodeInputSchema>;

const EvaluateCodeOutputSchema = z.object({
  score: z.number().min(0).max(100).describe('A score from 0 to 100 for the code, based on correctness and adherence to problem constraints.'),
  feedback: z.string().describe('Detailed feedback on the code. If correct, provide encouraging feedback and affirm correctness. If incorrect, explain *why* it is incorrect (syntax, logic, unmet requirements), provide specific examples from the user\'s code where the error occurs, and offer actionable suggestions for fixing the errors. Guide the user towards a correct solution.'),
  isCorrect: z.boolean().describe('Whether the code correctly solves the problem according to the description and constraints.'),
  charCount: z.number().describe('The character count of the user code (informational).'),
  errorDetails: z.string().optional().describe('If there are syntax or logical errors that prevent correct execution, describe them here concisely. This can supplement the main feedback. Otherwise, this can be omitted.'),
  hint: z.string().optional().describe('A concise, actionable hint to guide the user if their code is incorrect and they are stuck after seeing the main feedback. This should be different from the detailed feedback. Omit if the code is correct.'),
});
export type EvaluateCodeOutput = z.infer<typeof EvaluateCodeOutputSchema>;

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
    responseMimeType: "application/json", 
  }
}) : null;

export async function evaluateCode(input: EvaluateCodeInput): Promise<EvaluateCodeOutput> {
  const charCount = input.userCode.length;
  if (!IS_AI_CONFIGURED || !model) {
    console.warn(`AI not configured for code evaluation (language: ${input.language}), returning fallback response.`);
    return {
      score: 0,
      feedback: `AI evaluation is currently unavailable. Unable to score your ${input.language} submission. Your code length is ${charCount} characters. Please ensure your Gemini API key is correctly set up in src/ai/config.ts.`,
      isCorrect: false,
      charCount: charCount,
      errorDetails: "AI evaluator offline. Check API key.",
      hint: "Ensure your API key is configured in src/ai/config.ts and is valid.",
    };
  }

  const criteriaString = input.criteria ? `\nAdditional Criteria:\n- ${input.criteria.join('\n- ')}` : '';

  const prompt = `
You are an expert programming judge. Evaluate the following ${input.language} code based on the problem description.
Problem Description:
${input.problemDescription}

User's ${input.language} Code (length: ${charCount} characters):
\`\`\`${input.language}
${input.userCode}
\`\`\`

Evaluation Criteria:
1.  Correctness: Does the code solve the problem accurately as described?
2.  Adherence to Constraints: Does it follow any implicit or explicit constraints?
${criteriaString}

Your tasks:
- Determine if the code isCorrect.
- Provide a score from 0 to 100.
- Provide detailed 'feedback':
    - If CORRECT: Confirm correctness, mention strengths.
    - If INCORRECT: Clearly explain *why* (logic, syntax, unmet requirements). Pinpoint errors in user's code. Provide actionable SUGGESTIONS to fix errors. Guide the user.
- If specific errors, populate 'errorDetails' concisely.
- If INCORRECT, provide a 'hint': a concise, actionable tip (distinct from the main 'feedback') to guide the user if they are stuck. This hint should offer a specific pointer or suggest a different approach. Omit 'hint' if the code is correct.
- The 'charCount' is ${charCount}, include this value in your JSON output.

Respond strictly in the following JSON format:
{
  "score": number (0-100),
  "feedback": "string",
  "isCorrect": boolean,
  "charCount": number (must be ${charCount}),
  "errorDetails": "string (optional, for specific code errors beyond general feedback)",
  "hint": "string (optional, only if isCorrect is false and a useful, distinct hint can be given)"
}

Focus on functional correctness. Assume standard library functions are allowed unless specified otherwise.
For Java: Assume code is a snippet for a main method or class. Focus on logic.
Do not compile/run; perform static analysis and logical review.
Be pedagogical for incorrect solutions. Make suggestions clear and actionable.
A hint should be a small nudge, not the full solution. For example, if a loop condition is wrong, a hint might be "Double-check your loop termination condition."
`;

  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    const responseText = response.text();
    
    let parsedOutput: EvaluateCodeOutput;
    try {
      const cleanedResponseText = responseText.replace(/^```json\s*|```\s*$/g, '');
      parsedOutput = EvaluateCodeOutputSchema.parse(JSON.parse(cleanedResponseText));
    } catch (e) {
      console.error("Failed to parse AI JSON output for code evaluation:", e, "\nRaw AI response:", responseText);
      const fallbackFeedback = `The AI evaluator provided a response, but it wasn't in the expected format. This might be a temporary issue with the AI service or the response structure. Raw response (first 200 chars): ${responseText.substring(0, 200)}...`;
      return {
          score: 0,
          feedback: fallbackFeedback,
          isCorrect: false,
          charCount,
          errorDetails: "Invalid JSON format from AI. The AI's response structure was unexpected. Raw: " + responseText.substring(0,100),
          hint: "The AI's response was not formatted correctly. This might be a temporary issue."
      };
    }

    // Ensure feedback is not empty for incorrect answers
    if (!parsedOutput.isCorrect && !(parsedOutput.feedback || '').trim()) {
        parsedOutput.feedback = "The AI determined the code is incorrect but did not provide specific feedback. Please review the problem description and your logic carefully.";
    }

    const finalOutput: EvaluateCodeOutput = { 
        ...parsedOutput, 
        charCount: charCount, 
        hint: parsedOutput.isCorrect ? undefined : parsedOutput.hint 
    };
    return finalOutput;

  } catch (error) {
    console.error("Error evaluating code with @google/generative-ai:", error);
    let errorMessage = "An unknown error occurred during AI evaluation.";
    if (error instanceof Error) {
        errorMessage = error.message;
    }
    
    return {
      score: 0,
      feedback: `Error during AI evaluation: ${errorMessage}. Please check your API key, internet connection, or try again. If the problem persists, the AI service might be temporarily unavailable.`,
      isCorrect: false,
      charCount: charCount,
      errorDetails: `AI evaluation service failed. Details: ${errorMessage.substring(0,100)}...`,
      hint: "The AI evaluation service encountered an error. You might want to check your internet connection or try again later.",
    };
  }
}
