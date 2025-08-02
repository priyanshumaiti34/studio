
import { generateBirthdayQuote } from '@/ai/flows/generate-birthday-quote';
import GreetingClient from '@/components/game/GreetingClient';
import { IS_AI_CONFIGURED } from '@/ai/config'; // Import new config

export default async function HomePage() {
  let quoteText = "Happy Birthday, Soumyak! May your code compile flawlessly and your algorithms run efficiently today!"; 
  let quoteAuthor: string | undefined = "The Game Master"; 

  if (IS_AI_CONFIGURED) { // Check if AI is configured before attempting to call
    try {
      const quoteResult = await generateBirthdayQuote({ name: "Soumyak" });
      quoteText = quoteResult.quote;
      quoteAuthor = "AI Oracle"; 
    } catch (error) {
      console.error("Failed to generate birthday quote:", error);
      // Fallback to default quote and author already set
    }
  } else {
    console.warn("AI not configured, using default birthday quote for homepage.");
  }


  return (
    <div className="flex flex-1 flex-col items-center justify-center text-center px-4">
      <GreetingClient quote={quoteText} author={quoteAuthor} />
    </div>
  );
}
