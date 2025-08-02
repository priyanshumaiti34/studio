'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useProgress } from '@/components/providers/progress-provider';
import type { EvaluateCodeOutput } from '@/ai/flows/evaluate-code-flow';
import type { GenerateCricketQuizOutput } from '@/ai/flows/generate-cricket-quiz';
import type { GenerateMathQuizOutput } from '@/ai/flows/generate-math-quiz';
import type { GeneratePhysicsQuizOutput } from '@/ai/flows/generate-physics-quiz';
import type { GeneratePuzzleRiddleOutput } from '@/ai/flows/generate-puzzle-riddle';
import { evaluateCode } from '@/ai/flows/evaluate-code-flow';
import { generateCricketQuiz } from '@/ai/flows/generate-cricket-quiz';
import { generateMathQuiz } from '@/ai/flows/generate-math-quiz';
import { generatePhysicsQuiz } from '@/ai/flows/generate-physics-quiz';
import { generatePuzzleRiddle } from '@/ai/flows/generate-puzzle-riddle';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Terminal, ChevronLeft, ChevronRight, Loader2, Lightbulb, Milestone } from 'lucide-react';
import type { LevelDetail as ConfigLevelDetail, QuizItem } from '@/config/levels';
import { useToast } from '@/hooks/use-toast';
import { codeGolfLevels } from '@/config/levels';
import { AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { cn } from '@/lib/utils';
import { CodingChallengeUI } from './CodingChallengeUI';
import { QuizPuzzleUI, QuizQuestionRenderer } from './QuizPuzzleUI';


interface CodeChallengeClientProps {
  levelDetail: ConfigLevelDetail;
  setId: string;
  levelId: string;
}

export default function CodeChallengeClient({
  levelDetail,
  setId,
  levelId,
}: CodeChallengeClientProps) {
  const router = useRouter();
  const { progress, updateLevelProgress, advanceToNextSet } = useProgress();
  const { toast } = useToast();

  // State for coding challenges
  const [code, setCode] = useState('');
  const [evaluationResult, setEvaluationResult] = useState<EvaluateCodeOutput | null>(null);
  const [submittedCodeForDisplay, setSubmittedCodeForDisplay] = useState<string | null>(null);

  // State for quiz challenges (10 questions)
  const [multiQuizData, setMultiQuizData] = useState<QuizItem[] | null>(null);
  const [currentQuizQuestionIndex, setCurrentQuizQuestionIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Array<number | undefined>>(new Array(10).fill(undefined));
  const [attemptedQuizQuestions, setAttemptedQuizQuestions] = useState<boolean[]>(new Array(10).fill(false));
  const [quizScore, setQuizScore] = useState<number | null>(null);
  const [selectedQuizOptionForCurrent, setSelectedQuizOptionForCurrent] = useState<number | undefined>(undefined);

  // State for puzzle challenges
  const [puzzleData, setPuzzleData] = useState<GeneratePuzzleRiddleOutput | null>(null);
  const [puzzleAnswer, setPuzzleAnswer] = useState('');

  // Common state
  const [isLoading, setIsLoading] = useState(false); // For AI calls
  const [isContentLoading, setIsContentLoading] = useState(true); // For initial content load
  const [showSetCompleteDialog, setShowSetCompleteDialog] = useState(false);
  const [isLastLevelOfGame, setIsLastLevelOfGame] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<{type: 'error' | 'info', message: string} | null>(null);

  const currentSet = codeGolfLevels.find(s => s.id === setId);
  const currentLevelIndexInSet = currentSet?.levels.findIndex(l => l.id === levelId) ?? -1;
  const levelsInThisSet = currentSet?.levels.length ?? 0;
  const isLastLevelOfCurrentSet = currentLevelIndexInSet === levelsInThisSet - 1;

  const loadChallengeContent = useCallback(async () => {
    if (!levelDetail) return;
    setIsContentLoading(true);
    setFeedbackMessage(null);
    // setEvaluationResult(null);
    setSubmittedCodeForDisplay(null);
    setMultiQuizData(null);
    setQuizScore(null);
    setCurrentQuizQuestionIndex(0);
    setSelectedQuizOptionForCurrent(undefined);
    setQuizAnswers(new Array(10).fill(undefined));
    setAttemptedQuizQuestions(new Array(10).fill(false));
    setPuzzleData(null);
    setPuzzleAnswer('');
    
    const savedProgress = progress[setId]?.[levelId];

    try {
      const difficultyToFetch = levelDetail.difficulty || 'medium';
      if (levelDetail.challengeType.startsWith('quiz_') && levelDetail.quizItemCount === 10) {
        let generatedQuiz: GenerateCricketQuizOutput | GenerateMathQuizOutput | GeneratePhysicsQuizOutput | null = null;
        if (levelDetail.challengeType === 'quiz_cricket') {
          generatedQuiz = await generateCricketQuiz({ difficulty: difficultyToFetch, topic: levelDetail.quizTopic });
        } else if (levelDetail.challengeType === 'quiz_math') {
          generatedQuiz = await generateMathQuiz({ difficulty: difficultyToFetch, topic: levelDetail.quizTopic });
        } else if (levelDetail.challengeType === 'quiz_physics') {
          generatedQuiz = await generatePhysicsQuiz({ difficulty: difficultyToFetch, topic: levelDetail.quizTopic });
        }
        if (generatedQuiz && generatedQuiz.questions && generatedQuiz.questions.length === 10) {
          setMultiQuizData(generatedQuiz.questions);
        } else {
           console.error("AI did not return 10 quiz questions or an error occurred:", generatedQuiz);
           setFeedbackMessage({type: 'error', message: 'Failed to load all quiz questions from AI. Default fallbacks may be shown if available.'});
           const fallbackQuestions = levelDetail.quizItems || []; // Use pre-defined fallbacks if AI fails
           if(fallbackQuestions.length === 10){
                setMultiQuizData(fallbackQuestions);
           } else {
                setMultiQuizData(null); // No valid questions
           }
        }
      } else if (levelDetail.challengeType === 'puzzle_riddle') {
        setPuzzleData(await generatePuzzleRiddle({ difficulty: difficultyToFetch, type: levelDetail.puzzleType || 'riddle', topic: levelDetail.quizTopic }));
        if(savedProgress?.answer) setPuzzleAnswer(String(savedProgress.answer));
      } else if (levelDetail.challengeType === 'java_coding') {
        setCode(savedProgress?.code || levelDetail.starterCode || '');
      }
    } catch (error) {
      console.error("Failed to load challenge content:", error);
      const errorMsg = (error instanceof Error) ? error.message : "An unknown error occurred.";
      setFeedbackMessage({type: 'error', message: `Error loading content: ${errorMsg}. AI might be offline or misconfigured.`});
      toast({ title: "Error Loading Challenge", description: `Could not load content: ${errorMsg}.`, variant: "destructive" });
      if (levelDetail.challengeType.startsWith('quiz_')) {
        const fallbackQuestions = levelDetail.quizItems || [];
        if(fallbackQuestions.length === 10){
            setMultiQuizData(fallbackQuestions);
        } else {
            setMultiQuizData(null);
        }
      }
    }
    setIsContentLoading(false);
  }, [levelDetail, progress, setId, levelId, toast]);


  useEffect(() => {
    loadChallengeContent();
    const overallSetIndex = codeGolfLevels.findIndex(s => s.id === setId);
    const isLastSet = overallSetIndex === codeGolfLevels.length - 1;
    setIsLastLevelOfGame(isLastSet && isLastLevelOfCurrentSet);
  }, [loadChallengeContent, setId, levelId, isLastLevelOfCurrentSet]);


  const handleCodingSubmit = async () => {
    if (!levelDetail || levelDetail.challengeType !== 'java_coding') return;
    setIsLoading(true);
    setEvaluationResult(null); // Clear previous results first
    setSubmittedCodeForDisplay(code);
    setFeedbackMessage(null);
    // We optimistically update progress with the code, score/completion will be updated after evaluation
    updateLevelProgress(setId, levelId, { code: code });

    try {
      const result = await evaluateCode({
        problemDescription: levelDetail.description,
        userCode: code,
        language: 'java',
        criteria: levelDetail.tags,
      });

      let processedResult = { ...result }; // Shallow copy to allow modification
      console.log("Evaluation Result in CodingChallengeClient:", JSON.stringify(processedResult, null))

      // If a hint exists, append it to the main feedback string.
      // This helps ensure the hint is displayed even if the UI component primarily shows the 'feedback' field.
      // Newlines (\n\n) are used for separation, assuming the rendering component handles them (e.g., with CSS white-space: pre-line).
      if (processedResult.hint) {
        const baseFeedback = (processedResult.feedback || "").trim(); // Ensure feedback is a string and trimmed
        processedResult.feedback = `${baseFeedback}${baseFeedback ? '\n\n' : ''}Hint: ${processedResult.hint}`;
      }
      
      setEvaluationResult(processedResult);
      updateLevelProgress(setId, levelId, {
        completed: processedResult.isCorrect,
        score: processedResult.score,
      });

      if (processedResult.isCorrect) {
        toast({ title: "Correct!", description: `Score: ${processedResult.score}/100. Well done!`, variant: "default", duration: 3000 });
        if (isLastLevelOfCurrentSet) setShowSetCompleteDialog(true);
      } else {
        toast({ 
            title: "Try Again", 
            description: `Score: ${processedResult.score}/100. Check detailed feedback ${processedResult.hint ? 'and hint ' : ''}below.`, 
            variant: "destructive", 
            duration: 5000 
        });
      }
    } catch (error) {
      console.error("Failed to evaluate code in client:", error);
      const errorMessage = (error instanceof Error) ? error.message : "An unknown error occurred during evaluation.";
      
      let errorFeedbackObj: EvaluateCodeOutput = {
        score: 0,
        feedback: `Error during code evaluation: ${errorMessage}. This might be a network issue or a problem with the AI service.`,
        isCorrect: false,
        charCount: code.length,
        errorDetails: "Evaluation service failed. Please check your connection and ensure the AI configuration is correct. Raw error: " + errorMessage.substring(0,100),
        hint: "The AI evaluator seems to be having trouble. Try checking the problem constraints again, simplifying your approach, or ensure your code is valid and complete for compilation."
      };

      // Append the predefined hint to the feedback for this error object as well
      // (The hint for evaluation errors is part of errorFeedbackObj.hint)
      const baseFeedback = errorFeedbackObj.feedback.trim(); // errorFeedbackObj.feedback is guaranteed to be a string here
      errorFeedbackObj.feedback = `${baseFeedback}\n\nHint: ${errorFeedbackObj.hint}`;
      // Note: errorFeedbackObj.hint will still exist as a separate field but is now also part of the feedback string.
      
      setEvaluationResult(errorFeedbackObj);
      toast({ 
          title: "Evaluation Error", 
          description: "Something went wrong. Check feedback area below for details and a hint.", 
          variant: "destructive" 
      });
    }
    setIsLoading(false);
  };

  const handleQuizOptionSelect = (optionIndex: number) => {
    setSelectedQuizOptionForCurrent(optionIndex);
  };

  const handleSubmitQuizQuestion = () => {
    if (selectedQuizOptionForCurrent === undefined || !multiQuizData || currentQuizQuestionIndex >= multiQuizData.length) return;

    const newAnswers = [...quizAnswers];
    newAnswers[currentQuizQuestionIndex] = selectedQuizOptionForCurrent;
    setQuizAnswers(newAnswers);

    const newAttempted = [...attemptedQuizQuestions];
    newAttempted[currentQuizQuestionIndex] = true;
    setAttemptedQuizQuestions(newAttempted);
    // Selected option remains visible with feedback in QuizPuzzleUI
  };

  const handleFinalizeQuiz = () => {
    if (!multiQuizData) return;
    let correctCount = 0;
    multiQuizData.forEach((item, index) => {
      if (quizAnswers[index] === item.correctAnswerIndex) {
        correctCount++;
      }
    });
    const finalScore = Math.round((correctCount / multiQuizData.length) * 100);
    setQuizScore(finalScore);
    updateLevelProgress(setId, levelId, {
      completed: true, // Mark as completed once finalized
      score: finalScore,
      answer: JSON.stringify(quizAnswers) // Optionally store all answers
    });
    toast({ title: "Quiz Finished!", description: `You scored ${finalScore}/100.`, variant: finalScore > 60 ? "default" : "destructive" });
    if (isLastLevelOfCurrentSet) {
      setShowSetCompleteDialog(true);
    }
  };

  const handlePuzzleSubmit = async () => {
    if (!levelDetail || levelDetail.challengeType !== 'puzzle_riddle' || !puzzleData || !puzzleAnswer) return;
    setIsLoading(true);
    setFeedbackMessage(null);
    try {
      // For puzzle submission, the result contains feedback and hint which is handled by QuizPuzzleUI's display logic for puzzleData.
      // So, we don't need to merge them into puzzleData.feedback here, as QuizPuzzleUI might display them separately.
      const result = await generatePuzzleRiddle({
        puzzleContext: puzzleData.puzzle,
        userAnswer: puzzleAnswer,
        difficulty: levelDetail.difficulty,
        type: levelDetail.puzzleType || 'riddle'
      });
      setPuzzleData(prev => ({ ...prev, isCorrect: result.isCorrect, feedback: result.feedback, solutionHint: result.solutionHint || prev?.solutionHint }));
      updateLevelProgress(setId, levelId, { answer: puzzleAnswer });

      if (result.isCorrect) {
        const score = 100;
        updateLevelProgress(setId, levelId, { completed: true, score: score });
        toast({ title: "Correct!", description: result.feedback || "Well done!", variant: "default" });
        if (isLastLevelOfCurrentSet) setShowSetCompleteDialog(true);
      } else {
        toast({ title: "Not Quite", description: result.feedback || "Try a different answer.", variant: "destructive" });
      }
    } catch (error) {
      console.error("Failed to verify puzzle answer:", error);
      const errorMsg = (error instanceof Error) ? error.message : "An unknown error occurred.";
      setFeedbackMessage({type: 'error', message: `Error verifying answer: ${errorMsg}`});
      toast({ title: "Verification Error", description: "Could not verify your answer.", variant: "destructive" });
    }
    setIsLoading(false);
  };


  const navigateLevels = (direction: 'next' | 'prev') => {
    if (!currentSet || currentLevelIndexInSet === -1) return;
    let nextSetId = setId;
    let nextLevelId = '';

    if (direction === 'next') {
      if (currentLevelIndexInSet < levelsInThisSet - 1) {
        nextLevelId = currentSet.levels[currentLevelIndexInSet + 1].id;
      } else {
        const overallSetIndex = codeGolfLevels.findIndex(s => s.id === setId);
        if (overallSetIndex < codeGolfLevels.length - 1) {
          advanceToNextSet(); // This updates userStats.currentSetId
          nextSetId = codeGolfLevels[overallSetIndex + 1].id;
          nextLevelId = codeGolfLevels[overallSetIndex + 1].levels[0].id;
        } else {
          router.push('/game-complete');
          return;
        }
      }
    } else { // prev
      if (currentLevelIndexInSet > 0) {
        nextLevelId = currentSet.levels[currentLevelIndexInSet - 1].id;
      } else {
        const overallSetIndex = codeGolfLevels.findIndex(s => s.id === setId);
        if (overallSetIndex > 0) {
          nextSetId = codeGolfLevels[overallSetIndex - 1].id;
          const prevSet = codeGolfLevels[overallSetIndex - 1];
          nextLevelId = prevSet.levels[prevSet.levels.length - 1].id;
        } else {
          return; // Already at the first challenge of the first set
        }
      }
    }
    router.push(`/levels/${nextSetId}/${nextLevelId}`);
  };

  const handleNextAction = () => navigateLevels('next');
  const handlePreviousLevel = () => navigateLevels('prev');

  if (isContentLoading || !levelDetail) {
    return <div className="flex justify-center items-center min-h-[calc(100vh-20rem)]"><Loader2 className="h-12 w-12 animate-spin text-primary" /><p className="ml-4 text-lg">Loading Challenge...</p></div>;
  }

  const currentLevelProgress = progress[setId]?.[levelId];
  const isChallengeCompleted = currentLevelProgress?.completed || false;
  const isFirstChallengeOfGame = codeGolfLevels.findIndex(s => s.id === setId) === 0 && currentLevelIndexInSet === 0;

  const renderChallengeSpecificUI = () => {
    switch (levelDetail.challengeType) {
      case 'java_coding':
        return (
          <CodingChallengeUI
            levelDetail={levelDetail}
            code={code}
            setCode={setCode}
            handleCodingSubmit={handleCodingSubmit}
            isLoading={isLoading}
            isChallengeCompleted={isChallengeCompleted}
            evaluationResult={evaluationResult} // This now contains feedback with the hint appended
            submittedCodeForDisplay={submittedCodeForDisplay}
          />
        );
      case 'quiz_cricket':
      case 'quiz_math':
      case 'quiz_physics':
        return (
          <QuizPuzzleUI
            levelDetail={levelDetail}
            isChallengeCompleted={isChallengeCompleted}
            isLoading={isLoading}
            multiQuizData={multiQuizData}
            currentQuizQuestionIndex={currentQuizQuestionIndex}
            setCurrentQuizQuestionIndex={setCurrentQuizQuestionIndex}
            quizAnswers={quizAnswers}
            attemptedQuizQuestions={attemptedQuizQuestions}
            selectedQuizOptionForCurrent={selectedQuizOptionForCurrent}
            setSelectedQuizOptionForCurrent={setSelectedQuizOptionForCurrent}
            handleQuizOptionSelect={handleQuizOptionSelect}
            handleSubmitQuizQuestion={handleSubmitQuizQuestion}
            handleFinalizeQuiz={handleFinalizeQuiz}
            quizScore={quizScore}
            puzzleData={null} 
            puzzleAnswer=""   
            setPuzzleAnswer={() => {}} 
            handlePuzzleSubmit={async () => {}} 
            feedbackMessage={feedbackMessage} 
          />
        );
       case 'puzzle_riddle':
        return (
          <QuizPuzzleUI
            levelDetail={levelDetail}
            isChallengeCompleted={isChallengeCompleted}
            isLoading={isLoading}
            puzzleData={puzzleData}
            puzzleAnswer={puzzleAnswer}
            setPuzzleAnswer={setPuzzleAnswer}
            handlePuzzleSubmit={handlePuzzleSubmit}
            multiQuizData={null} 
            currentQuizQuestionIndex={0} 
            setCurrentQuizQuestionIndex={() => {}} 
            quizAnswers={[]} 
            attemptedQuizQuestions={[]} 
            selectedQuizOptionForCurrent={undefined} 
            setSelectedQuizOptionForCurrent={setSelectedQuizOptionForCurrent}
            handleQuizOptionSelect={() => {}} 
            handleSubmitQuizQuestion={() => {}} 
            handleFinalizeQuiz={() => {}} 
            quizScore={null} 
            feedbackMessage={feedbackMessage}
          />
        );
      default:
        return <p>Unknown challenge type. Please check configuration.</p>;
    }
  };

  return (
    <div className="container mx-auto p-4 max-w-4xl">
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{levelDetail.title}</h1>
             <Badge variant="outline" className="whitespace-nowrap text-xs sm:text-sm">
                Set {codeGolfLevels.findIndex(s => s.id === setId) + 1} / Level {currentLevelIndexInSet + 1} of {levelsInThisSet}
             </Badge>
        </div>
        <div className="text-muted-foreground whitespace-pre-line text-sm sm:text-base">
            <QuizQuestionRenderer content={levelDetail.description} />
        </div>
         <Badge variant="secondary" className={`mt-2 w-fit ${levelDetail.difficulty === 'easy' ? 'bg-green-100 text-green-800 dark:bg-green-700 dark:text-green-100' : levelDetail.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-600 dark:text-yellow-100' : 'bg-red-100 text-red-800 dark:bg-red-700 dark:text-red-100'}`}>
            {levelDetail.difficulty === 'hard' ? 'Tricky' : levelDetail.difficulty.charAt(0).toUpperCase() + levelDetail.difficulty.slice(1)}
        </Badge>
      </div>

      {renderChallengeSpecificUI()}
      
       {/* This generic feedbackMessage Alert is for non-evaluation related feedback (e.g., loading errors) */}
       {feedbackMessage && !evaluationResult && !(puzzleData?.feedback) && !(multiQuizData && attemptedQuizQuestions[currentQuizQuestionIndex] && levelDetail.challengeType.startsWith('quiz_')) && (
         <Alert variant={feedbackMessage.type === 'error' ? 'destructive' : 'default'} className="mt-6">
           <AlertTitle>{feedbackMessage.type === 'error' ? 'Error' : 'Info'}</AlertTitle>
           <AlertDescription>{feedbackMessage.message}</AlertDescription>
         </Alert>
       )}
       

      <div className="mt-8 flex flex-wrap items-center gap-3">
        {!isFirstChallengeOfGame && (
            <Button onClick={handlePreviousLevel} variant="secondary" className="mr-auto">
                <ChevronLeft className="mr-2 h-4 w-4" /> Previous Challenge
            </Button>
        )}
        {isChallengeCompleted && (
          <Button onClick={handleNextAction} variant="default" className={`bg-green-600 hover:bg-green-700 text-white ${isFirstChallengeOfGame ? 'ml-auto' : ''}`}>
            {isLastLevelOfGame ? 'Finish Game' : isLastLevelOfCurrentSet ? 'Next Set' : 'Next Challenge'} <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>

       <div className="mt-6 text-sm text-muted-foreground">
        Status: {isChallengeCompleted ?
            <span className="font-semibold text-green-600">Completed (Score: {currentLevelProgress?.score ?? quizScore ?? 'N/A'})</span> :
            <span className="font-semibold text-yellow-600">Not yet completed</span>}
      </div>

      <AlertDialog open={showSetCompleteDialog} onOpenChange={setShowSetCompleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Set Complete!</AlertDialogTitle>
            <AlertDialogDescription>
              Congratulations! You've successfully completed all challenges in this set.
              {isLastLevelOfGame ? " You've finished all sets!" : " Ready for the next set of challenges?"}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={handleNextAction}>
              {isLastLevelOfGame ? "View Final Score" : "Proceed to Next Set"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}