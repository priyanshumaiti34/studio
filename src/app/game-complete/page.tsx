
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useProgress } from '@/components/providers/progress-provider';
import { useRouter } from 'next/navigation';
import { Award, Home, RefreshCw, Trophy } from 'lucide-react';
import { motion } from 'framer-motion';
import { codeGolfLevels, getTotalLevelsCount } from '@/config/levels'; 

export default function GameCompletePage() {
  const router = useRouter();
  const { userStats, getTotalCompletedLevels, resetProgress } = useProgress();

  const totalScore = userStats.totalPoints;
  const completedChallenges = getTotalCompletedLevels();
  const totalChallenges = getTotalLevelsCount();

  const averageScore = completedChallenges > 0 ? (totalScore / completedChallenges).toFixed(2) : "0.00";

  const handlePlayAgain = () => {
    resetProgress(); // This will reset to set1
    router.push('/levels');
  };

  const handleGoHome = () => {
    router.push('/');
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col items-center justify-center min-h-[calc(100vh-12rem)] py-10 px-4"
    >
      <Card className="w-full max-w-md shadow-2xl border-primary bg-card">
        <CardHeader className="text-center">
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <Trophy className="mx-auto h-16 w-16 text-yellow-500 mb-4" />
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-primary via-purple-500 to-pink-500 text-transparent bg-clip-text">
              Congratulations!
            </CardTitle>
            <CardDescription className="text-lg text-muted-foreground mt-2">
              {completedChallenges === totalChallenges ? "Incredible! You've conquered all challenges!" : "Fantastic effort! You've completed the game."}
            </CardDescription>
          </motion.div>
        </CardHeader>
        <CardContent className="space-y-4">
          <motion.div
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="p-4 bg-muted/50 rounded-lg space-y-2"
          >
            <p className="text-sm font-medium flex justify-between">Challenges Completed: <span className="font-bold text-primary">{completedChallenges} / {totalChallenges}</span></p>
            <p className="text-sm font-medium flex justify-between">Total Score: <span className="font-bold text-primary">{totalScore}</span></p>
            <p className="text-sm font-medium flex justify-between">Average Score per Challenge: <span className="font-bold text-primary">{averageScore}</span></p>
          </motion.div>
        </CardContent>
        <CardFooter className="flex flex-col sm:flex-row gap-3 pt-6">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 0.5 }} className="w-full">
            <Button onClick={handlePlayAgain} className="w-full bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white shadow-md">
              <RefreshCw className="mr-2 h-4 w-4" /> Play Again
            </Button>
          </motion.div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7, duration: 0.5 }} className="w-full">
            <Button onClick={handleGoHome} variant="outline" className="w-full shadow-sm">
              <Home className="mr-2 h-4 w-4" /> Go Home
            </Button>
          </motion.div>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
