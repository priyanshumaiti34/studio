
'use client';

import type { LevelSet, LevelDetail } from '@/config/levels';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, Lock, Zap, CodeIcon, PuzzleIcon, HelpCircleIcon, BrainIcon, Wand2 } from 'lucide-react'; // Added Wand2
import { useProgress } from '@/components/providers/progress-provider';
import { motion } from 'framer-motion';

interface LevelSelectorProps {
  currentLevelSet: LevelSet;
}

const difficultyBadgeClasses: Record<string, string> = {
  easy: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 border-green-300 dark:border-green-700',
  medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200 border-yellow-300 dark:border-yellow-700',
  hard: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 border-red-300 dark:border-red-700',
  tricky: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200 border-purple-300 dark:border-purple-700',
};

const challengeTypeIcons: Record<LevelDetail['challengeType'], React.ElementType> = {
  java_coding: CodeIcon,
  quiz_cricket: HelpCircleIcon, 
  quiz_math: HelpCircleIcon,
  quiz_physics: HelpCircleIcon,
  puzzle_riddle: PuzzleIcon,
};

const challengeTypeLabels: Record<LevelDetail['challengeType'], string> = {
  java_coding: 'Java Code',
  quiz_cricket: 'Cricket Quiz',
  quiz_math: 'Math Quiz',
  quiz_physics: 'Physics Quiz',
  puzzle_riddle: 'Puzzle/Riddle',
};


export default function LevelSelector({ currentLevelSet }: LevelSelectorProps) {
  const { progress } = useProgress();
  
  const isLevelUnlocked = (level: LevelDetail, levelIndex: number): boolean => {
  
    
    // First level of a set is always unlocked
    if (levelIndex === 0) return true; 
    
    const previousLevelId = currentLevelSet.levels[levelIndex - 1].id;
    return progress[currentLevelSet.id]?.[previousLevelId]?.completed || false;
  };

  return (
    <div className="w-full space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {currentLevelSet.levels.map((level, index) => {
            const levelProgress = progress[currentLevelSet.id]?.[level.id];
            const isCompleted = levelProgress?.completed;
            const unlocked = isLevelUnlocked(level, index);
            const TypeIcon = challengeTypeIcons[level.challengeType] || BrainIcon;

            const isTrickyQuizOrPuzzle = (level.challengeType.startsWith('quiz_') || level.challengeType === 'puzzle_riddle') && level.difficulty === 'hard';

            return (
                <motion.div
                key={level.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="h-full"
                >
                <Card className={`h-full flex flex-col transition-all hover:shadow-lg dark:hover:shadow-primary/20 
                    ${isCompleted ? 'border-green-500 ring-1 ring-green-500/70' : 'border-border'}
                    ${!unlocked ? 'bg-muted/50 opacity-70 cursor-not-allowed' : 'bg-card hover:border-primary/30'}`}
                >
                    <CardHeader className="pb-3">
                    <div className="flex justify-between items-start mb-1.5">
                        <CardTitle className={`text-xl font-semibold ${!unlocked ? 'text-muted-foreground' : 'text-card-foreground'}`}>{level.title}</CardTitle>
                        {unlocked && isCompleted && <CheckCircle2 className="h-6 w-6 text-green-500 flex-shrink-0" />}
                        {!unlocked && <Lock className="h-5 w-5 text-muted-foreground flex-shrink-0" />}
                    </div>
                     <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                        {isTrickyQuizOrPuzzle ? (
                             <Badge variant="outline" className={`text-xs px-2 py-0.5 ${difficultyBadgeClasses['tricky']} flex items-center`}>
                                <Wand2 className="mr-1 h-3 w-3" /> Tricky
                            </Badge>
                        ) : (
                            <Badge variant="outline" className={`text-xs px-2 py-0.5 ${difficultyBadgeClasses[level.difficulty] || 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'}`}>
                            {level.difficulty.charAt(0).toUpperCase() + level.difficulty.slice(1)}
                            </Badge>
                        )}
                        <Badge variant="outline" className="text-xs px-2 py-0.5 flex items-center border-primary/30">
                            <TypeIcon className="mr-1 h-3 w-3 text-primary/80" /> {challengeTypeLabels[level.challengeType]}
                        </Badge>
                     </div>
                    </CardHeader>
                    <CardContent className="flex-grow pt-2 pb-4">
                    <p className={`text-sm ${!unlocked ? 'text-muted-foreground/70' : 'text-muted-foreground'} line-clamp-3`}>{level.description}</p>
                    {level.tags && level.tags.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                        {level.tags.map(tag => (
                            <Badge key={tag} variant="secondary" className="text-xs font-normal">{tag}</Badge>
                        ))}
                        </div>
                    )}
                    </CardContent>
                    <CardFooter className="pt-0">
                    {unlocked ? (
                        <Button asChild className="w-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm hover:shadow-md">
                        <Link href={`/levels/${currentLevelSet.id}/${level.id}`}>
                            <Zap className="mr-2 h-4 w-4" />
                            {isCompleted ? 'Review Challenge' : 'Start Challenge'}
                        </Link>
                        </Button>
                    ) : (
                        <Button className="w-full" disabled>
                            <Lock className="mr-2 h-4 w-4" /> Locked
                        </Button>
                    )}
                    </CardFooter>
                </Card>
                </motion.div>
            );
            })}
        </div>
    </div>
  );
}
