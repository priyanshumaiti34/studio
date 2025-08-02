
/**
 * @fileOverview Central AI configuration using @google/generative-ai.
 */

import { env } from "process";

// IMPORTANT: Replace "YOUR_API_KEY_HERE" with your actual Google AI Studio API key.
// For production, it's strongly recommended to use environment variables.
const placeholderApiKey = "YOUR_API_KEY_HERE";
export const API_KEY = env.NEXT_PUBLIC_GEMINI_API_KEY || placeholderApiKey ; // hardcode the api key for testing purposes
export const MODEL_NAME = "gemini-2.5-flash-preview-05-20"; // Centralized model name, updated
export const LOW_MODEL_NAME ="gemini-2.0-flash"


export const IS_AI_CONFIGURED = API_KEY && API_KEY.trim() !== "";

if (!IS_AI_CONFIGURED) {
  console.warn(
    "WARNING: Gemini API Key is not configured, is a placeholder, or is empty in src/ai/config.ts.",
    "Generative AI features will use fallbacks or may not work until a valid API key is provided."
  );
} else {
  console.log(`AI configuration appears valid. Using model: ${MODEL_NAME}.`);
}
