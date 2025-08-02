
'use client';

import React, { useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from '@/components/ui/input';
import { Send, Loader2, Wand2, CheckSquare, Milestone, ArrowRight, ArrowLeft, Terminal, Lightbulb } from 'lucide-react';
import type { LevelDetail as ConfigLevelDetail, QuizItem } from '@/config/levels';
import type { GeneratePuzzleRiddleOutput } from '@/ai/flows/generate-puzzle-riddle';
import { cn } from '@/lib/utils';
import katex from 'katex';

interface QuizQuestionRendererProps {
  content: string;
  className?: string;
}

export const QuizQuestionRenderer: React.FC<QuizQuestionRendererProps> = ({ content, className }) => {
  const parts = useMemo(() => {
    if (!content || typeof content !== 'string') return [<span key="empty"></span>];

    const combinedRegex = /(\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\))/g;
    const segments = content.split(combinedRegex);

    return segments.map((segment, index) => {
      if (!segment) return null;
      const isDisplayTex = segment.startsWith('$$') || segment.startsWith('\\[');
      const isInlineTex = segment.startsWith('\\(');

      if (isDisplayTex || isInlineTex) {
        try {
          const texContent = segment.substring(isDisplayTex ? 2 : 2, segment.length - (isDisplayTex ? 2 : 2));
          const html = katex.renderToString(texContent, {
            throwOnError: false,
            displayMode: isDisplayTex,
          });
          return <span key={`tex-${index}`} dangerouslySetInnerHTML={{ __html: html }} />;
        } catch (e) {
          console.error("KaTeX rendering error:", e, "for expression:", segment);
          return <span key={`error-${index}`} style={{ color: 'red', fontFamily: 'monospace' }}>{segment}</span>;
        }
      }
      return <span key={`text-${index}`}>{segment}</span>;
    }).filter(Boolean);
  }, [content]);

  return <div className={cn("inline-block leading-relaxed", className)}>{parts}</div>;
};


interface QuizPuzzleUIProps {
  levelDetail: ConfigLevelDetail;
  isChallengeCompleted: boolean;
  isLoading: boolean;
  multiQuizData: QuizItem[] | null;
  currentQuizQuestionIndex: number;
  setCurrentQuizQuestionIndex: (index: number) => void;
  quizAnswers: Array<number | undefined>;
  setQuizAnswers: (answers: Array<number | undefined>) => void;
  attemptedQuizQuestions: boolean[];
  setAttemptedQuizQuestions: (attempted: boolean[]) => void;
  selectedQuizOptionForCurrent: number | undefined;
  setSelectedQuizOptionForCurrent: (optionIndex: number | undefined) => void;
  handleSubmitQuizQuestion: () => void;
  handleFinalizeQuiz: () => void;
  quizScore: number | null;
  puzzleData: GeneratePuzzleRiddleOutput | null;
  puzzleAnswer: string;
  setPuzzleAnswer: (answer: string) => void;
  handlePuzzleSubmit: () => Promise<void>;
  feedbackMessage: { type: 'error' | 'info'; message: string } | null;
}

export function QuizPuzzleUI({
  levelDetail,
  isChallengeCompleted,
  isLoading,
  multiQuizData,
  currentQuizQuestionIndex,
  setCurrentQuizQuestionIndex,
  quizAnswers,
  setQuizAnswers,
  attemptedQuizQuestions,
  setAttemptedQuizQuestions,
  selectedQuizOptionForCurrent,
  setSelectedQuizOptionForCurrent,
  handleSubmitQuizQuestion,
  handleFinalizeQuiz,
  quizScore,
  puzzleData,
  puzzleAnswer,
  setPuzzleAnswer,
  handlePuzzleSubmit,
  feedbackMessage,
}: QuizPuzzleUIProps) {

  const allQuizQuestionsAttempted = useMemo(() => {
    return multiQuizData ? attemptedQuizQuestions.length === multiQuizData.length && attemptedQuizQuestions.every(attempt => attempt === true) : false;
  }, [attemptedQuizQuestions, multiQuizData]);

  useEffect(() => {
    setSelectedQuizOptionForCurrent(quizAnswers[currentQuizQuestionIndex]);
  }, [currentQuizQuestionIndex, quizAnswers, setSelectedQuizOptionForCurrent]);

  const currentQuestion = multiQuizData ? multiQuizData[currentQuizQuestionIndex] : null;

  if (levelDetail.challengeType.startsWith('quiz_')) {
    if (!multiQuizData || multiQuizData.length === 0 || !currentQuestion) {
      return <p className="text-center text-muted-foreground py-10">Loading quiz questions or current question is unavailable. Ensure AI features are configured. If this persists, the AI might be having trouble generating the content or the level configuration is incorrect.</p>;
    }
    
    const isCurrentQuizQuestionAttempted = attemptedQuizQuestions[currentQuizQuestionIndex];
    const isCurrentQuestionCorrect = quizAnswers[currentQuizQuestionIndex] === currentQuestion.correctAnswerIndex;

    return (
      <div key={`quiz-question-${currentQuizQuestionIndex}`}> {/* Key to help React re-render */}
        <div className="flex flex-col items-center mb-6 gap-4">
          {allQuizQuestionsAttempted && !isChallengeCompleted && (
            <Button onClick={handleFinalizeQuiz} size="lg" className="w-full sm:w-auto bg-green-600 hover:bg-green-700 text-white shadow-md">
              <CheckSquare className="mr-2 h-4 w-4" /> Finalize Quiz & View Score
            </Button>
          )}
          <div className="flex flex-wrap justify-center gap-2 mb-4 p-2 rounded-md bg-muted/30 w-full">
            {multiQuizData.map((_, index) => (
              <Button
                key={`qnav-${index}`}
                variant={currentQuizQuestionIndex === index ? "default" : "outline"}
                size="sm"
                onClick={() => setCurrentQuizQuestionIndex(index)}
                className={cn("w-9 h-9 p-0 text-xs sm:w-10 sm:h-10 sm:text-sm rounded-md",
                  attemptedQuizQuestions[index] && (quizAnswers[index] === multiQuizData[index].correctAnswerIndex ? "bg-green-200 dark:bg-green-700 border-green-500 hover:bg-green-300 dark:hover:bg-green-600 text-green-800 dark:text-green-100" : "bg-red-200 dark:bg-red-700 border-red-500 hover:bg-red-300 dark:hover:bg-red-600 text-red-800 dark:text-red-100"),
                  isChallengeCompleted && !(attemptedQuizQuestions[index]) && "opacity-60 cursor-not-allowed"
                )}
                disabled={(isChallengeCompleted && !attemptedQuizQuestions[index]) || isLoading}
              >
                {index + 1}
              </Button>
            ))}
          </div>
        </div>

        <div className="mb-4 p-4 border rounded-md bg-card shadow">
          <p className="text-sm text-muted-foreground mb-2">Question {currentQuizQuestionIndex + 1} of {multiQuizData.length}</p>
          <div className="text-base md:text-lg font-medium min-h-[3em]">
            <QuizQuestionRenderer content={currentQuestion.question} />
          </div>
        </div>

        <RadioGroup
          value={selectedQuizOptionForCurrent !== undefined && currentQuestion.options[selectedQuizOptionForCurrent] ? currentQuestion.options[selectedQuizOptionForCurrent] : ""}
          onValueChange={(value) => {
            const selectedIdx = currentQuestion.options.indexOf(value);
            setSelectedQuizOptionForCurrent(selectedIdx);
          }}
          className="space-y-3 mb-4"
          disabled={isChallengeCompleted || isLoading || isCurrentQuizQuestionAttempted}
        >
          {currentQuestion.options.map((option, index) => (
            <Label key={`opt-${index}-${currentQuizQuestionIndex}`} htmlFor={`option-${index}-${levelDetail.id}-${currentQuizQuestionIndex}`} className={cn("flex items-start space-x-3 p-3.5 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer has-[:disabled]:opacity-70 has-[:disabled]:cursor-not-allowed", selectedQuizOptionForCurrent === index && "bg-primary/10 border-primary ring-2 ring-primary", "flex-1 text-sm md:text-base")}>
              <RadioGroupItem value={option} id={`option-${index}-${levelDetail.id}-${currentQuizQuestionIndex}`} disabled={isChallengeCompleted || isLoading || isCurrentQuizQuestionAttempted} className="mt-0.5" />
              <QuizQuestionRenderer content={option} className="flex-1" />
            </Label>
          ))}
        </RadioGroup>

        {!isChallengeCompleted && !isCurrentQuizQuestionAttempted && (
          <Button onClick={handleSubmitQuizQuestion} disabled={isLoading || selectedQuizOptionForCurrent === undefined} className="mb-4 w-full sm:w-auto shadow-sm">
            <Send className="mr-2 h-4 w-4" /> Submit Answer for Question {currentQuizQuestionIndex + 1}
          </Button>
        )}

        {isCurrentQuizQuestionAttempted && (
          <Alert variant={isCurrentQuestionCorrect ? 'default' : 'destructive'} className={`mt-4 mb-6 shadow-md ${isCurrentQuestionCorrect ? 'border-green-500 bg-green-50 dark:bg-green-900/30' : 'border-red-500 bg-red-50 dark:bg-red-900/30'}`}>
            <AlertTitle className={isCurrentQuestionCorrect ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}>
              {isCurrentQuestionCorrect ? 'Correct!' : 'Incorrect.'}
              {quizAnswers[currentQuizQuestionIndex] !== undefined && !isCurrentQuestionCorrect && currentQuestion.options[currentQuestion.correctAnswerIndex] && (
                <span className="block mt-1 text-sm"> Correct answer: <QuizQuestionRenderer content={currentQuestion.options[currentQuestion.correctAnswerIndex]} /></span>
              )}
            </AlertTitle>
            <AlertDescription className="mt-2">
              <span className="font-semibold">Explanation:</span> <QuizQuestionRenderer content={currentQuestion.explanation} />
            </AlertDescription>
          </Alert>
        )}

        {!isChallengeCompleted && isCurrentQuizQuestionAttempted && (
          <div className="flex justify-between mt-2 mb-6 gap-3">
            <Button onClick={() => setCurrentQuizQuestionIndex(i => Math.max(0, i - 1))} disabled={currentQuizQuestionIndex === 0 || isLoading} variant="outline" className="flex-1 sm:flex-none">
              <ArrowLeft className="mr-2 h-4 w-4" /> Previous Question
            </Button>
            <Button onClick={() => setCurrentQuizQuestionIndex(i => Math.min(multiQuizData.length - 1, i + 1))} disabled={currentQuizQuestionIndex === multiQuizData.length - 1 || isLoading} variant="outline" className="flex-1 sm:flex-none">
              Next Question <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        )}

        {isChallengeCompleted && quizScore !== null && (
          <Alert className="mt-6 border-blue-500 bg-blue-50 dark:bg-blue-900/30 shadow-md">
            <Milestone className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <AlertTitle className="font-semibold text-blue-700 dark:text-blue-300">Quiz Completed!</AlertTitle>
            <AlertDescription>Your final score for this quiz is: {quizScore}/100.</AlertDescription>
          </Alert>
        )}
      </div>
    );
  } else if (levelDetail.challengeType === 'puzzle_riddle') {
    if (!puzzleData) return <p className="text-center text-muted-foreground py-10">Loading puzzle... Ensure AI features are configured. If this persists, the AI might be having trouble generating the content.</p>;
    return (
      <>
        <div className="mb-4 p-6 border rounded-lg bg-muted/30 shadow-sm">
          <p className="text-lg font-medium text-foreground">{puzzleData.puzzle}</p>
        </div>
        <Input
          type="text"
          value={puzzleAnswer}
          onChange={(e) => setPuzzleAnswer(e.target.value)}
          placeholder="Your answer here..."
          className="mb-4 text-base shadow-sm"
          disabled={isLoading || isChallengeCompleted}
        />
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={handlePuzzleSubmit} disabled={isLoading || !puzzleAnswer.trim() || isChallengeCompleted} size="lg" className="bg-purple-600 hover:bg-purple-700 text-white shadow-md">
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />} Submit Answer
          </Button>
        </div>

        {feedbackMessage && !puzzleData.feedback && (
          <Alert variant={feedbackMessage.type === 'error' ? 'destructive' : 'default'} className="mt-6">
            <AlertTitle>{feedbackMessage.type === 'error' ? 'Error' : 'Info'}</AlertTitle>
            <AlertDescription>{feedbackMessage.message}</AlertDescription>
          </Alert>
        )}
        {puzzleData.feedback && (
          <Alert className={`mt-6 shadow-md ${puzzleData.isCorrect ? 'border-green-500 bg-green-50 dark:bg-green-900/30' : 'border-red-500 bg-red-50 dark:bg-red-900/30'}`}>
            <Terminal className={`h-5 w-5 ${puzzleData.isCorrect ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`} />
            <AlertTitle className={`font-semibold ${puzzleData.isCorrect ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}`}>
              {puzzleData.isCorrect ? 'Correct!' : 'Not Quite...'}
            </AlertTitle>
            <AlertDescription>{puzzleData.feedback}</AlertDescription>
            {puzzleData.isCorrect === false && puzzleData.solutionHint && (
              <div className="mt-4 p-3 border border-blue-500 bg-blue-50 dark:bg-blue-900/30 rounded-md">
                <Lightbulb className="h-5 w-5 inline mr-2 text-blue-600 dark:text-blue-400" />
                <span className="font-semibold text-blue-700 dark:text-blue-300">Hint: </span>
                <span className="whitespace-pre-wrap text-sm">{puzzleData.solutionHint}</span>
              </div>
            )}
          </Alert>
        )}
      </>
    );
  }
  return <p>Unsupported challenge type for QuizPuzzleUI.</p>;
}
