
'use client';

import LevelSelector from '@/components/layout/LevelSelector';
import { Button } from '@/components/ui/button';
import { useProgress } from '@/components/providers/progress-provider';
import { getTotalLevelsCount, codeGolfLevels } from '@/config/levels';
import { RefreshCw, BarChart3, Medal, Code } from 'lucide-react'; // Added Code import
import { Suspense } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"


export default function LevelsPage() {
  const { resetProgress, userStats, getTotalCompletedLevels, getCurrentSetInfo } = useProgress();
  
  const currentSet = codeGolfLevels.find(set => set.id === userStats.currentSetId);
  const completedOverall = getTotalCompletedLevels();
  const totalOverall = getTotalLevelsCount();
  const overallProgressPercent = totalOverall > 0 ? (completedOverall / totalOverall) * 100 : 0;
  
  const currentSetInfo = getCurrentSetInfo();

  return (
    <div className="container mx-auto py-8">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight bg-gradient-to-r from-primary via-purple-500 to-pink-500 text-transparent bg-clip-text">
            {currentSet ? currentSet.name : "Select Challenge"}
            </h1>
            {currentSet && <p className="text-muted-foreground mt-1">{currentSet.description}</p>}
        </div>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" className="w-full sm:w-auto">
                <RefreshCw className="mr-2 h-4 w-4" /> Reset All Progress
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete all your
                level progress and reset your scores and current set.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={resetProgress} className="bg-destructive hover:bg-destructive/90">
                Yes, reset everything
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

      </div>

      <div className="mb-8 p-4 bg-muted/50 rounded-lg grid grid-cols-1 md:grid-cols-3 gap-4 text-center md:text-left">
        <div>
            <h3 className="text-sm font-medium text-muted-foreground flex items-center justify-center md:justify-start"><Medal className="mr-2 h-5 w-5 text-yellow-500"/>Total Points</h3>
            <p className="text-2xl font-bold text-primary">{userStats.totalPoints}</p>
        </div>
        <div>
            <h3 className="text-sm font-medium text-muted-foreground flex items-center justify-center md:justify-start"><BarChart3 className="mr-2 h-5 w-5 text-blue-500"/>Levels Cracked</h3>
            <p className="text-2xl font-bold text-primary">{completedOverall} / {totalOverall}</p>
        </div>
         {currentSetInfo && (
            <div>
                <h3 className="text-sm font-medium text-muted-foreground flex items-center justify-center md:justify-start"><Code className="mr-2 h-5 w-5 text-green-500"/>Current Set Progress</h3>
                <p className="text-2xl font-bold text-primary">{currentSetInfo.completedInSet} / {currentSetInfo.levelsInSet}</p>
                 <p className="text-xs text-muted-foreground">Overall: {overallProgressPercent.toFixed(0)}%</p>
            </div>
        )}
      </div>
      
      <Suspense fallback={<div className="text-center text-lg font-semibold p-10">Loading challenges...</div>}>
        {currentSet ? (
          <LevelSelector currentLevelSet={currentSet} />
        ) : (
          <div className="text-center text-lg text-muted-foreground p-10">Could not load current set. Please try resetting progress.</div>
        )}
      </Suspense>
    </div>
  );
}

