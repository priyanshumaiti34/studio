
'use client';

import type { ReactNode } from 'react';
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { codeGolfLevels, getTotalSetsCount, LevelSet } from '@/config/levels';

export interface LevelProgress {
  completed: boolean;
  score?: number; 
  code?: string; // For coding challenges
  answer?: string | number; // For quiz/puzzle answers
  attempts?: number;
}

// Store progress per set and level: Record<setId, Record<levelId, LevelProgress>>
type OverallProgress = Record<string, Record<string, LevelProgress>>;

interface UserStats {
  currentSetId: string;
  totalPoints: number;
}

interface ProgressContextType {
  progress: OverallProgress;
  userStats: UserStats;
  updateLevelProgress: (
    setId: string,
    levelId: string,
    data: Partial<LevelProgress>
  ) => void;
  resetProgress: () => void;
  getCurrentSetLevels: () => LevelSet | undefined;
  advanceToNextSet: () => boolean; // Returns true if advanced, false if last set
  getTotalCompletedLevels: () => number;
  getSetProgressDetails: (setId: string) => { completedInSet: number; totalInSet: number; setScore: number };
  getCurrentSetInfo: () => { currentSetIndex: number; totalSets: number; setName: string; completedInSet: number; levelsInSet: number } | null;
}

const ProgressContext = createContext<ProgressContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY_PROGRESS = 'codeGolfAiProgress_v2';
const LOCAL_STORAGE_KEY_STATS = 'codeGolfAiStats_v2';

const initialSetId = codeGolfLevels[0]?.id || 'set1';

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<OverallProgress>({});
  const [userStats, setUserStats] = useState<UserStats>({
    currentSetId: initialSetId,
    totalPoints: 0,
  });
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    try {
      const storedProgress = localStorage.getItem(LOCAL_STORAGE_KEY_PROGRESS);
      if (storedProgress) {
        setProgress(JSON.parse(storedProgress));
      }
      const storedStats = localStorage.getItem(LOCAL_STORAGE_KEY_STATS);
      if (storedStats) {
        const parsedStats = JSON.parse(storedStats);
         // Ensure currentSetId is valid, otherwise reset to first set
        if (!codeGolfLevels.find(set => set.id === parsedStats.currentSetId)) {
          parsedStats.currentSetId = initialSetId;
        }
        setUserStats(parsedStats);
      } else {
         setUserStats({ currentSetId: initialSetId, totalPoints: 0 });
      }
    } catch (error) {
      console.error('Failed to load progress from localStorage:', error);
      setProgress({});
      setUserStats({ currentSetId: initialSetId, totalPoints: 0 });
    }
    setIsInitialized(true);
  }, []);

  useEffect(() => {
    if (isInitialized) { 
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY_PROGRESS, JSON.stringify(progress));
        localStorage.setItem(LOCAL_STORAGE_KEY_STATS, JSON.stringify(userStats));
      } catch (error) {
        console.error('Failed to save progress to localStorage:', error);
      }
    }
  }, [progress, userStats, isInitialized]);

  const updateLevelProgress = useCallback((
    setId: string,
    levelId: string,
    data: Partial<LevelProgress>
  ) => {
    setProgress((prev) => {
      const updatedSetProgress = {
        ...(prev[setId] || {}),
        [levelId]: {
          ...(prev[setId]?.[levelId] || { completed: false, attempts: 0 }), 
          ...data,
          attempts: (prev[setId]?.[levelId]?.attempts || 0) + 1,
        },
      };
      const newProgress = { ...prev, [setId]: updatedSetProgress };
      
      // Update total points if score is part of data and level is completed
      if (data.completed && typeof data.score === 'number') {
        // Calculate points change: only add points if it's a new completion or a better score
        const oldLevelProgress = prev[setId]?.[levelId];
        const oldScore = oldLevelProgress?.completed ? (oldLevelProgress.score || 0) : 0;
        const scoreDiff = data.score - oldScore;

        if (!oldLevelProgress?.completed || scoreDiff > 0) {
             setUserStats(s => ({ ...s, totalPoints: s.totalPoints + (data.score || 0) - oldScore }));
        } else if (!oldLevelProgress?.completed) { // First time completion
            setUserStats(s => ({ ...s, totalPoints: s.totalPoints + (data.score || 0) }));
        }
      }
      return newProgress;
    });
  }, []);

  const resetProgress = useCallback(() => {
    setProgress({});
    setUserStats({ currentSetId: initialSetId, totalPoints: 0 });
    try {
      localStorage.removeItem(LOCAL_STORAGE_KEY_PROGRESS);
      localStorage.removeItem(LOCAL_STORAGE_KEY_STATS);
    } catch (error) {
      console.error('Failed to remove progress from localStorage:', error);
    }
  }, []);
  
  const getCurrentSetLevels = useCallback(() => {
    return codeGolfLevels.find(set => set.id === userStats.currentSetId);
  }, [userStats.currentSetId]);

  const advanceToNextSet = useCallback(() => {
    const currentSetIndex = codeGolfLevels.findIndex(set => set.id === userStats.currentSetId);
    if (currentSetIndex < codeGolfLevels.length - 1) {
      const nextSetId = codeGolfLevels[currentSetIndex + 1].id;
      setUserStats(prev => ({ ...prev, currentSetId: nextSetId }));
      return true;
    }
    return false; // Already on the last set or set not found
  }, [userStats.currentSetId]);

  const getTotalCompletedLevels = useCallback(() => {
    let count = 0;
    Object.values(progress).forEach(set => {
      Object.values(set).forEach(level => {
        if (level.completed) count++;
      });
    });
    return count;
  }, [progress]);

  const getSetProgressDetails = useCallback((setId: string) => {
    const setProgressData = progress[setId] || {};
    let completedInSet = 0;
    let setScore = 0;
    const setConfig = codeGolfLevels.find(s => s.id === setId);
    const totalInSet = setConfig ? setConfig.levels.length : 0;

    Object.values(setProgressData).forEach(level => {
      if (level.completed) {
        completedInSet++;
        setScore += level.score || 0;
      }
    });
    return { completedInSet, totalInSet, setScore };
  }, [progress]);
  
  const getCurrentSetInfo = useCallback(() => {
    const currentSet = codeGolfLevels.find(set => set.id === userStats.currentSetId);
    if (!currentSet) return null;
    const currentSetIndex = codeGolfLevels.findIndex(set => set.id === userStats.currentSetId);
    const { completedInSet, totalInSet } = getSetProgressDetails(userStats.currentSetId);
    
    return {
        currentSetIndex,
        totalSets: getTotalSetsCount(),
        setName: currentSet.name,
        completedInSet,
        levelsInSet: totalInSet,
    };
  }, [userStats.currentSetId, getSetProgressDetails]);


  return (
    <ProgressContext.Provider
      value={{
        progress,
        userStats,
        updateLevelProgress,
        resetProgress,
        getCurrentSetLevels,
        advanceToNextSet,
        getTotalCompletedLevels,
        getSetProgressDetails,
        getCurrentSetInfo,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const context = useContext(ProgressContext);
  if (context === undefined) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return context;
}
