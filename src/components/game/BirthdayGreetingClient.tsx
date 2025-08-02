
'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Play } from 'lucide-react';
import { useRouter } from 'next/navigation'; 

interface GreetingClientProps {
  quote: string;
  author?: string;
}

const MotionButton = motion(Button);

const GreetingClient: React.FC<GreetingClientProps> = ({ quote, author }) => {
  const router = useRouter();

  const handleStartGame = () => {
    router.push('/levels');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
      className="p-6 md:p-10 bg-card rounded-xl shadow-2xl max-w-2xl mx-auto border"
    >
      <motion.h1
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.2, type: 'spring', stiffness: 120 }}
        className="text-3xl md:text-5xl font-bold tracking-tight bg-gradient-to-r from-primary via-purple-500 to-pink-500 text-transparent bg-clip-text mb-4"
      >
        Welcome to Code Golf AI!
      </motion.h1>
      <motion.blockquote
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        className="text-lg md:text-xl text-muted-foreground mb-2 italic"
      >
        &ldquo;{quote}&rdquo;
      </motion.blockquote>
      {author && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="text-md text-muted-foreground/80 mb-8 text-right"
        >
          &mdash; {author}
        </motion.p>
      )}
      <MotionButton
        size="lg"
        onClick={handleStartGame}
        className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white font-semibold rounded-lg shadow-lg transition-all duration-300 ease-in-out transform hover:scale-105"
        whileHover={{ scale: 1.05, boxShadow: "0px 0px 15px rgba(0,255,0,0.5)" }}
        whileTap={{ scale: 0.95 }}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.8 }}
      >
        <Play className="mr-2 h-5 w-5" />
        Start Challenges!
      </MotionButton>
    </motion.div>
  );
};

export default GreetingClient;
