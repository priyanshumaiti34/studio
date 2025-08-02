
'use server';
/**
 * @fileOverview A function to generate a birthday quote using @google/generative-ai.
 *
 * - generateBirthdayQuote - A function that generates a birthday quote.
 * - GenerateBirthdayQuoteInput - The input type.
 * - GenerateBirthdayQuoteOutput - The return type containing the quote.
 */

import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from "@google/generative-ai";
import { API_KEY, IS_AI_CONFIGURED, LOW_MODEL_NAME } from '@/ai/config';
import { z } from 'zod';

const GenerateBirthdayQuoteInputSchema = z.object({
  name: z.string().optional().default('Soumyak').describe("The name of the person for whom the quote is generated."),
});
export type GenerateBirthdayQuoteInput = z.infer<typeof GenerateBirthdayQuoteInputSchema>;

const GenerateBirthdayQuoteOutputSchema = z.object({
  quote: z.string().describe('The generated birthday quote.'),
});
export type GenerateBirthdayQuoteOutput = z.infer<typeof GenerateBirthdayQuoteOutputSchema>;

let genAI: GoogleGenerativeAI | null = null;
if (IS_AI_CONFIGURED && API_KEY) {
  genAI = new GoogleGenerativeAI(API_KEY);
}

const model = genAI ? genAI.getGenerativeModel({ 
  model: LOW_MODEL_NAME,
  safetySettings: [
    { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
    { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
    { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
    { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
  ]
}) : null;

export async function generateBirthdayQuote(input: GenerateBirthdayQuoteInput): Promise<GenerateBirthdayQuoteOutput> {
  if (!IS_AI_CONFIGURED || !model) {
    console.warn('AI not configured, returning default birthday quote.');
    const fallbacks = [
        "Wishing you a fantastic birthday, Soumyak! May your day be filled with joy and your code with brilliance.",
        "Happy Birthday, Soumyak! May your algorithms be efficient and your bugs be few.",
        "To Soumyak on your special day: May your stack never overflow and your commits always be meaningful!"
    ];
    return { quote: fallbacks[Math.floor(Math.random() * fallbacks.length)] };
  }

  const prompt = `Generate a unique, fresh, short, witty, and fun birthday quote for ${input.name || 'Soumyak'}.
It should be suitable for a tech enthusiast who enjoys coding.
The quote should be celebratory and encouraging.
VERY IMPORTANT: Ensure the quote is significantly different and unique each time this prompt is used. Do not repeat previous quotes. If you have generated a quote for "Soumyak" before with a similar theme, try a completely different angle or style.
Respond with ONLY the quote itself, no extra text or quotation marks unless they are part of the quote. Example: "Happy Birthday, [Name]! May your code be as elegant as your solutions."`;

  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();
    let finalQuote = text.trim();
    if (finalQuote.startsWith('"') && finalQuote.endsWith('"')) {
      finalQuote = finalQuote.substring(1, finalQuote.length - 1);
    }
    return { quote: finalQuote };
  } catch (error) {
    console.error("Error generating birthday quote with @google/generative-ai:", error);
    const fallbacks = [
        "Happy Birthday, Soumyak! May your code always compile and your bugs be ever so shallow!",
        "To Soumyak on your birthday: May your stacks never overflow and your queries always be performant!",
        "Cheers to Soumyak! Wishing you a birthday full of successful deployments and happy users."
    ];
    return { quote: fallbacks[Math.floor(Math.random() * fallbacks.length)] };
  }
}
