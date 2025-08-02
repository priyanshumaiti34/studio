
'use server';
/**
 * @fileOverview A function to generate a general inspirational or witty quote using @google/generative-ai.
 *
 * - generateGeneralQuote - A function that generates a quote.
 * - GenerateGeneralQuoteInput - The input type (can specify theme).
 * - GenerateGeneralQuoteOutput - The return type containing the quote.
 */

import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from "@google/generative-ai";
import { API_KEY, IS_AI_CONFIGURED, LOW_MODEL_NAME } from '@/ai/config';
import { z } from 'zod';

const GenerateGeneralQuoteInputSchema = z.object({
  theme: z.string().optional().default('general').describe("The theme for the quote (e.g., 'inspiration', 'humor', 'technology', 'wisdom', 'code')."),
});
export type GenerateGeneralQuoteInput = z.infer<typeof GenerateGeneralQuoteInputSchema>;

const GenerateGeneralQuoteOutputSchema = z.object({
  quote: z.string().describe('The generated quote.'),
  author: z.string().optional().describe('The attributed author of the quote (can be "Anonymous" or AI-generated).'),
});
export type GenerateGeneralQuoteOutput = z.infer<typeof GenerateGeneralQuoteOutputSchema>;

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
  ],
  generationConfig: {
    responseMimeType: "application/json",
  }
}) : null;

const defaultQuotes = [
  { quote: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { quote: "Strive not to be a success, but rather to be of value.", author: "Albert Einstein" },
  { quote: "The mind is everything. What you think you become.", author: "Buddha" },
  { quote: "Keep your code clean and your coffee strong.", author: "A Developer" }
];

export async function generateGeneralQuote(input: GenerateGeneralQuoteInput): Promise<GenerateGeneralQuoteOutput> {
  if (!IS_AI_CONFIGURED || !model) {
    console.warn('AI not configured, returning default quote.');
    return defaultQuotes[Math.floor(Math.random() * defaultQuotes.length)];
  }

  const prompt = `
Generate a short, impactful quote.
Theme: ${input.theme}.
If the theme is 'general', it can be inspirational, witty, or thought-provoking.
If the theme is 'code' or 'technology', make it relevant to software development or tech.
The quote should be relatively concise.
Attribute an author if appropriate (can be a known figure or a general attribution like "A Wise Developer" or "Anonymous" if original and new).
Ensure the quote is fresh and not a common cliche.
Respond strictly in the following JSON format:
{
  "quote": "string",
  "author": "string (optional)"
}
`;

  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    const responseText = response.text();
    
    let parsedOutput: GenerateGeneralQuoteOutput;
    try {
      const cleanedResponseText = responseText.replace(/^```json\s*|```\s*$/g, '');
      parsedOutput = GenerateGeneralQuoteOutputSchema.parse(JSON.parse(cleanedResponseText));
    } catch (e) {
      console.error("Failed to parse AI JSON output for general quote:", e, "\nRaw AI response:", responseText);
      return defaultQuotes[Math.floor(Math.random() * defaultQuotes.length)];
    }
    return parsedOutput;

  } catch (error) {
    console.error("Error generating general quote with @google/generative-ai:", error);
    return defaultQuotes[Math.floor(Math.random() * defaultQuotes.length)];
  }
}
