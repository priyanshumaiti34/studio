import CodeChallengeClient from '@/components/game/CodeChallengeClient';
import { codeGolfLevels, LevelDetail as ConfigLevelDetail, SetDetail } from '@/config/levels'; // Assuming SetDetail type for clarity if available
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

// Define types for set and level if not already clearly defined in '@/config/levels'
// For example:
// interface SetDetail {
//   id: string;
//   name: string;
//   levels: ConfigLevelDetail[];
// }
// interface ConfigLevelDetail {
//   id: string;
//   title: string;
//   challengeType: string;
//   difficulty: string;
//   // ... other properties
// }


export async function generateStaticParams() {
  const params: { setId: string, levelId: string }[] = [];
  codeGolfLevels.forEach(set => {
    set.levels.forEach(level => {
      params.push({ setId: set.id, levelId: level.id });
    });
  });
  return params;
}

interface LevelPageProps {
  params: {
    setId: string;
    levelId: string;
  };
}

export default function LevelPage({ params }: LevelPageProps) {
  const { setId, levelId } = params;
  const currentSet = codeGolfLevels.find(s => s.id === setId);
  const currentLevel = currentSet?.levels.find(l => l.id === levelId);

  if (!currentSet || !currentLevel) {
    notFound();
  }

  // At this point, currentSet and currentLevel are guaranteed to be defined.
  return (
    <Suspense fallback={<div className="flex justify-center items-center min-h-[calc(100vh-10rem)]"><div className="text-center p-10 text-xl font-semibold">Loading Challenge...</div></div>}>
      <CodeChallengeClient
        levelDetail={currentLevel} // currentLevel is guaranteed non-null
        setId={setId}
        levelId={levelId}
      />
    </Suspense>
  );
}

export function generateMetadata({ params }: LevelPageProps) {
  const { setId, levelId } = params;
  const currentSet = codeGolfLevels.find(s => s.id === setId);
  const currentLevel = currentSet?.levels.find(l => l.id === levelId);

  if (!currentLevel || !currentSet) { // If level or set is not found
    return {
      title: 'Challenge Not Found - Code Golf AI',
      description: 'The requested programming challenge could not be found.',
    };
  }

  // If we reach here, both currentSet and currentLevel are defined.
  // The redundant `if(set)` check is removed.
  return {
    title: `${currentLevel.title} | ${currentSet.name} - Code Golf AI`,
    description: `Solve the ${currentLevel.title} challenge in the ${currentSet.name} set. Type: ${currentLevel.challengeType}. Difficulty: ${currentLevel.difficulty}.`,
  };
}