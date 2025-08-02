
'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Play, Sparkles, Zap } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

interface GreetingClientProps {
  quote: string;
  author?: string;
}

const MotionButton = motion(Button);

interface SparkleData {
  id: string; // Unique ID for key prop
  top?: string;
  left?: string;
  bottom?: string;
  right?: string;
  size: number;
  colorClass: string;
  animation: {
    duration: number;
    repeatDelay: number;
    staggerDelay: number;
  };
}

const sparkleBaseVariants = {
  initial: { opacity: 0, scale: 0.3, rotate: 0 },
  animate: (custom: { animation: SparkleData['animation'], id: string }) => ({
    opacity: [0, 0.7, 0.5, 0],
    scale: [0.3, 1, 0.8, 0.3],
    rotate: [0, parseInt(custom.id.split('-')[1]) % 2 === 0 ? 45 : -45, 0], // Use ID for consistent rotation logic
    transition: {
      duration: custom.animation.duration,
      repeat: Infinity,
      repeatDelay: custom.animation.repeatDelay,
      delay: custom.animation.staggerDelay,
      ease: "circInOut"
    }
  }),
};

const GreetingClient: React.FC<GreetingClientProps> = ({ quote, author }) => {
  const router = useRouter();
  const [sparklesData, setSparklesData] = useState<SparkleData[]>([]);

  useEffect(() => {
    const generateSparkles = (count: number, type: 'top' | 'bottom'): SparkleData[] => {
      return Array.from({ length: count }, (_, i) => {
        const idSuffix = type === 'top' ? i : i + count;
        const sparkle: SparkleData = {
          id: `sparkle-${idSuffix}`,
          size: Math.random() * 12 + (type === 'top' ? 12 : 15),
          colorClass: type === 'top' ? 'text-yellow-400' : 'text-pink-400',
          animation: {
            duration: 2 + Math.random() * 1,
            repeatDelay: 0.5 + Math.random() * 0.5,
            staggerDelay: idSuffix * 0.2,
          }
        };
        if (type === 'top') {
          sparkle.top = `${Math.random() * 30}%`;
          sparkle.left = `${Math.random() * 90}%`;
        } else {
          sparkle.bottom = `${Math.random() * 30}%`;
          sparkle.right = `${Math.random() * 90}%`;
        }
        return sparkle;
      });
    };

    setSparklesData([...generateSparkles(5, 'top'), ...generateSparkles(5, 'bottom')]);
  }, []);

  const handleStartGame = () => {
    router.push('/levels');
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 25, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: 'spring',
        stiffness: 80,
        damping: 12,
      },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="p-6 md:p-10 bg-card rounded-xl shadow-2xl max-w-2xl mx-auto border relative overflow-hidden"
    >
      {sparklesData.map((sparkle) => (
        <motion.div
          key={sparkle.id}
          custom={{ animation: sparkle.animation, id: sparkle.id }}
          variants={sparkleBaseVariants}
          initial="initial"
          animate="animate"
          className={`absolute ${sparkle.colorClass}`}
          style={{
            top: sparkle.top,
            left: sparkle.left,
            bottom: sparkle.bottom,
            right: sparkle.right,
          }}
        >
          <Sparkles size={sparkle.size} />
        </motion.div>
      ))}

      <motion.h1
        variants={itemVariants}
        className="text-3xl md:text-5xl font-bold tracking-tight bg-gradient-to-r from-primary via-purple-500 to-pink-500 text-transparent bg-clip-text mb-4"
      >
        Welcome to Soumyak's Code Golf!
      </motion.h1>
      <motion.blockquote
        variants={itemVariants}
        className="text-lg md:text-xl text-muted-foreground mb-2 italic"
      >
        &ldquo;{quote}&rdquo;
      </motion.blockquote>
      {author && (
        <motion.p
          variants={itemVariants}
          className="text-md text-muted-foreground/80 mb-8 text-right"
        >
          &mdash; {author}
        </motion.p>
      )}
      <MotionButton
        variants={itemVariants}
        size="lg"
        onClick={handleStartGame}
        className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white font-semibold rounded-lg shadow-lg transition-all duration-300 ease-in-out transform hover:scale-105 group"
        whileHover={{
          scale: 1.08,
          boxShadow: "0px 8px 20px rgba(76, 175, 80, 0.5)",
          transition: { type: 'spring', stiffness: 300, damping: 10 }
        }}
        whileTap={{ scale: 0.95 }}
      >
        <Zap className="mr-2 h-5 w-5 transition-transform duration-300 group-hover:rotate-[15deg] group-hover:scale-110" />
        Start Challenges!
      </MotionButton>
    </motion.div>
  );
};

export default GreetingClient;
