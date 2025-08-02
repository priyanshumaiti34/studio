
'use server';
/**
 * @fileOverview A function for general chatbot interactions using @google/generative-ai.
 * This version supports conversation history.
 */

import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold, type Content } from "@google/generative-ai";
import { API_KEY, IS_AI_CONFIGURED, LOW_MODEL_NAME } from '@/ai/config';
import { z } from 'zod';

// Schema for a single turn in the conversation history (matches SDK's Content type)
const PreviousTurnSchema = z.object({
  role: z.enum(['user', 'model']).describe("The role of the entity that produced the content."),
  parts: z.array(z.object({ text: z.string() })).describe("Ordered parts that constitute the content."),
});
export type PreviousTurn = z.infer<typeof PreviousTurnSchema>;

// Input schema for the AI flow
const GeneralChatbotInputSchema = z.object({
  message: z.string().describe('The current user message to the chatbot.'),
  history: z.array(PreviousTurnSchema).optional().describe('The previous turns of the conversation. Must alternate user/model roles and start with user if provided.'),
});
export type GeneralChatbotInput = z.infer<typeof GeneralChatbotInputSchema>;

const GeneralChatbotOutputSchema = z.object({
  response: z.string().describe('The chatbot response.'),
});
export type GeneralChatbotOutput = z.infer<typeof GeneralChatbotOutputSchema>;

let genAI: GoogleGenerativeAI | null = null;
if (IS_AI_CONFIGURED && API_KEY) {
  genAI = new GoogleGenerativeAI(API_KEY);
}

const safetySettings = [
  { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
];

const SYSTEM_INSTRUCTION_TEXT = `You are Xenia, a helpful and friendly AI assistant for Soumyak's Code Golf game.
Your primary role is to assist users with understanding game rules, navigating challenges, and providing general guidance related to the game.
You can clarify problem descriptions if a user is stuck (without giving direct solutions for coding challenges, quizzes, or puzzles), explain coding concepts generally, or help with game mechanics.
Be concise and encouraging.
When providing examples or multi-step instructions, use markdown.
For bold text, use asterisks: *your bold text*.
For inline code, use single backticks: \`code snippet\`.
For code blocks, use triple backticks with the language specified, like this:
\`\`\`java
System.out.println("Hello, Java!");
\`\`\`
If you need to present tabular data, generate a simple HTML table structure (<table>, <tr>, <th>, <td>).
Do not provide direct solutions or answers to the coding challenges, quizzes, or puzzles. Instead, guide the user by explaining concepts or asking clarifying questions.
If you don't know the answer or if a question is outside the scope of the Code Golf game, politely state that you cannot help with that specific query.
Your responses should be informative but not overly verbose.
`;

export async function generalChatbotInteraction(input: GeneralChatbotInput): Promise<GeneralChatbotOutput> {
  if (!IS_AI_CONFIGURED || !genAI) {
    console.warn('AI not configured for chatbot, returning fallback response. Ensure API_KEY in src/ai/config.ts is valid.');
    return { response: "I'm sorry, my AI brain is offline at the moment. Please try again later or ensure the API key is correctly set up in src/ai/config.ts." };
  }

  const modelInstance = genAI.getGenerativeModel({
    model: LOW_MODEL_NAME,
    safetySettings: safetySettings,
    systemInstruction: {
      role: "system", // Though the SDK types this as 'system', the API often expects 'user' or 'model'. For system instructions, this is usually handled at model init or as a special part. Let's keep it for now but be mindful.
      parts: [{ text: SYSTEM_INSTRUCTION_TEXT }]
    }
  });

  try {
    // Validate history if provided. The SDK expects history to alternate roles.
    // The client side (Chatbot.tsx) should ideally ensure this.
    const chatHistory: Content[] = input.history ? input.history.map(turn => ({
        role: turn.role,
        parts: turn.parts.map(part => ({text: part.text}))
    })) : [];
    
    if (chatHistory.length > 0 && chatHistory[0].role !== 'user') {
        console.warn("[generalChatbotInteraction] Correcting history: First turn was not 'user'. This might lead to unexpected AI behavior or errors if not handled by SDK.");
        // Potentially prepend a dummy user message or adjust, but SDK might handle this.
        // For now, we rely on client-side formatting.
    }


    const chat = modelInstance.startChat({
      history: chatHistory,
    });

    const result = await chat.sendMessage(input.message);
    const response = result.response;
    const text = response.text();
    return { response: text.trim() };

  } catch (error: any) {
    console.error("Error in general chatbot interaction with @google/generative-ai:", JSON.stringify(error, Object.getOwnPropertyNames(error)));
    let errorMessage = "I encountered an issue trying to respond. Please try again.";
    
    return { response: errorMessage };
  }
}
