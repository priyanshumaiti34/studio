
'use client';

import { useState, useRef, useEffect, type KeyboardEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bot, Send, User, X, Loader2, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { generalChatbotInteraction, type GeneralChatbotInput, type PreviousTurn } from '@/ai/flows/general-chatbot-interaction';
import { cn } from '@/lib/utils';

export interface ChatMessageUI {
  id: string;
  text: string;
  sender: 'user' | 'bot';
}

function parseMessageContent(text: string): string {
  let html = text;

  // 1. Minimal escape for security, but allow certain tags through.
  const UNSAFE_TAGS_REGEX = /<\/?(script|iframe|object|embed|style|link|meta|base)[^>]*>/gi;
  html = html.replace(UNSAFE_TAGS_REGEX, '');

  // Escape < and > that are not part of allowed tags
  html = html.replace(/&/g, '&amp;')
             .replace(/<(?!\/?(table|tr|th|td|code|strong|pre|b|i|em)\b)[^>]*>/g, (match) => {
                if (!/<\/?(table|tr|th|td|code|strong|pre|b|i|em)\b/.test(match)) {
                    return match.replace(/</g, '&lt;').replace(/>/g, '&gt;');
                }
                return match;
             });

  // 2. Markdown-like replacements
  // Bold: *text* or **text**
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*(.*?)\*/g, '<strong>$1</strong>');


  // Triple backticks for code blocks
  html = html.replace(/```(\w+)?\n([\s\S]*?)```/g, (match, lang, code) => {
    const languageClass = lang ? `language-${lang}` : '';
    // Escape HTML entities within the code block to prevent rendering as HTML
    const escapedCode = code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').trim();
    return `<pre><code class="${languageClass}">${escapedCode}</code></pre>`;
  });
  
  // Single backticks for inline code: `code`
  // This regex needs to be careful not to interfere with the triple backtick one.
  // It looks for single backticks not preceded or followed by other backticks.
  html = html.replace(/(^|[^`])`([^`]+?)`([^`]|$)/g, '$1<code>$2</code>$3');

  return html;
}


export function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessageUI[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);

  const initialBotGreetingId = 'initial-bot-greeting';
  const clearedBotGreetingId = 'cleared-bot-greeting';

  const toggleChat = () => {
    setIsOpen(!isOpen);
    if (!isOpen && messages.length === 0) {
      setMessages([{ id: initialBotGreetingId, text: "Hello! I'm Xenia. How can I help you with Soumyak's Code Golf game today?", sender: 'bot' }]);
    }
  };

  const closeChat = () => setIsOpen(false);

  const scrollToBottom = () => {
    if (viewportRef.current) {
      viewportRef.current.scrollTop = viewportRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    if (isOpen) {
      setTimeout(scrollToBottom, 50);
    }
  }, [messages, isOpen]);

  useEffect(() => {
    if (scrollAreaRef.current) {
      const viewportElement = scrollAreaRef.current.querySelector('div[style*="overflow: scroll;"]') as HTMLDivElement ||
                              scrollAreaRef.current.querySelector('div > div') as HTMLDivElement;
      if (viewportElement) {
        // @ts-ignore
        viewportRef.current = viewportElement;
      }
    }
  }, [isOpen, scrollAreaRef.current]);


  const handleSend = async () => {
    if (input.trim() === '' || isLoading) return;

    const userMessageText = input;
    setInput('');
    setIsLoading(true);

    const newUserMessageForUI: ChatMessageUI = { id: Date.now().toString(), text: userMessageText, sender: 'user' };
    setMessages(prev => [...prev, newUserMessageForUI]); 
    
    // Construct history for AI from messages *before* adding the current user message.
    const conversationalMessages = messages.filter(
      msg => msg.id !== initialBotGreetingId && msg.id !== clearedBotGreetingId
    );
    
    const uiHistoryWithNewMessage = [...conversationalMessages, newUserMessageForUI];

    // Build a valid, alternating history for the AI
    let historyForAI: PreviousTurn[] = [];
    let lastRole: 'user' | 'model' | null = null;

    uiHistoryWithNewMessage.forEach(msg => {
      const currentRole = msg.sender === 'user' ? 'user' : 'model';
      if (currentRole !== lastRole) {
        historyForAI.push({
          role: currentRole,
          parts: [{ text: msg.text }],
        });
        lastRole = currentRole;
      } else {
        // If roles are consecutive, merge with the last message.
        // This handles cases where UI might have consecutive bot messages.
        if (historyForAI.length > 0) {
          historyForAI[historyForAI.length - 1].parts[0].text += `\n${msg.text}`;
        }
      }
    });

    // The AI needs the full history *except* for the last user message, which is the prompt.
    const finalPrompt = historyForAI.pop()?.parts[0].text || userMessageText;

    console.log("[Chatbot.tsx] Sending to AI - User Message:", finalPrompt);
    console.log("[Chatbot.tsx] Sending to AI - History:", JSON.stringify(historyForAI, null, 2));


    const aiInput: GeneralChatbotInput = {
      message: finalPrompt,
      history: historyForAI.length > 0 ? historyForAI : undefined,
    };

    try {
      const aiResponse = await generalChatbotInteraction(aiInput);
      const botMessage: ChatMessageUI = { id: (Date.now() + 1).toString(), text: aiResponse.response, sender: 'bot' };
      setMessages(prev => [...prev, botMessage]);
    } catch (error: any) {
      console.error('[Chatbot.tsx] Error calling generalChatbotInteraction:', error);
      const errorMessageText = (error.message || "Sorry, an unexpected error occurred while I was trying to respond.");
      const errorMessage: ChatMessageUI = { id: (Date.now() + 1).toString(), text: errorMessageText, sender: 'bot' };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClearChat = () => {
    setMessages([{ id: clearedBotGreetingId, text: "Chat cleared! I'm Xenia, ready for new questions.", sender: 'bot' }]);
  };


  return (
    <>
      <motion.div
        className="fixed bottom-6 right-6 z-50"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 1, duration: 0.5, type: 'spring' }}
      >
        <Button
          onClick={toggleChat}
          size="lg"
          className="rounded-full w-16 h-16 shadow-xl bg-primary hover:bg-primary/90"
          aria-label="Toggle Chatbot Xenia"
        >
          <Bot className="h-7 w-7" />
        </Button>
      </motion.div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          >
            <div
              className="absolute inset-0 bg-black/60 backdrop-blur-md"
              onClick={closeChat}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y:10 }}
              transition={{ duration: 0.2, ease: "circOut" }}
              className="relative z-[101] w-full max-w-2xl bg-card border shadow-2xl rounded-xl flex flex-col"
              style={{ height: 'clamp(450px, 85vh, 750px)' }}
            >
              <header className="p-4 border-b flex items-center justify-between sticky top-0 bg-card/80 backdrop-blur-sm rounded-t-xl">
                <h3 className="text-lg font-semibold flex items-center">
                  <Bot size={22} className="mr-2.5 text-primary" /> Xenia
                </h3>
                <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" onClick={handleClearChat} aria-label="Clear chat log" className="text-muted-foreground hover:text-destructive">
                        <Trash2 className="h-5 w-5" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={closeChat} aria-label="Close chat" className="text-muted-foreground hover:text-foreground">
                        <X className="h-5 w-5" />
                    </Button>
                </div>
              </header>

              <ScrollArea className="flex-grow p-4" ref={scrollAreaRef}>
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    layout
                    className={cn(
                        "mb-3.5 flex",
                        msg.sender === 'user' ? 'justify-end' : 'justify-start'
                    )}
                  >
                    <div className={cn(
                        "p-3 rounded-lg max-w-[85%] break-words text-sm shadow-md",
                        msg.sender === 'user'
                          ? 'bg-primary text-primary-foreground rounded-br-none'
                          : 'bg-muted text-muted-foreground rounded-bl-none',
                        "chatbot-message-content" 
                      )}
                    >
                      {msg.sender === 'bot' && <Bot size={16} className="inline mr-2 mb-0.5 align-text-bottom text-primary/80" />}
                      {msg.sender === 'user' && <User size={16} className="inline mr-2 mb-0.5 align-text-bottom" />}
                       <span dangerouslySetInnerHTML={{ __html: parseMessageContent(msg.text) }} />
                    </div>
                  </motion.div>
                ))}
                 {isLoading && (
                  <motion.div layout className="flex justify-start mb-3">
                      <div className="p-3 rounded-lg bg-muted text-muted-foreground max-w-[85%] shadow-md">
                         <Loader2 className="h-5 w-5 animate-spin inline mr-2 align-text-bottom" /> Thinking...
                      </div>
                  </motion.div>
                )}
              </ScrollArea>

              <footer className="p-3 border-t bg-card/80 backdrop-blur-sm rounded-b-xl sticky bottom-0">
                <div className="flex gap-2 items-center">
                  <Textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Ask Xenia anything..."
                    className="flex-grow resize-none bg-background/70 rounded-lg border-input focus-visible:ring-primary focus-visible:ring-1 max-h-24 p-2.5 pr-3"
                    rows={1}
                    disabled={false} 
                  />
                  <Button onClick={handleSend} disabled={isLoading || input.trim() === ''} size="icon" className="h-10 w-10 rounded-lg bg-primary hover:bg-primary/90 shrink-0">
                    {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
                    <span className="sr-only">Send message</span>
                  </Button>
                </div>
              </footer>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
