
'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal, Loader2, Brain, Lightbulb } from 'lucide-react';
import type { LevelDetail as ConfigLevelDetail } from '@/config/levels';
import type { EvaluateCodeOutput } from '@/ai/flows/evaluate-code-flow';
import { PrismAsyncLight as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import java from 'react-syntax-highlighter/dist/esm/languages/prism/java';

SyntaxHighlighter.registerLanguage('java', java);

interface CodingChallengeUIProps {
  levelDetail: ConfigLevelDetail;
  code: string;
  setCode: (code: string) => void;
  handleCodingSubmit: () => Promise<void>;
  isLoading: boolean;
  isChallengeCompleted: boolean;
  evaluationResult: EvaluateCodeOutput | null;
  submittedCodeForDisplay: string | null;
}

export function CodingChallengeUI({
  levelDetail,
  code,
  setCode,
  handleCodingSubmit,
  isLoading,
isChallengeCompleted,
  evaluationResult,
  submittedCodeForDisplay,
}: CodingChallengeUIProps) {

  // Condition to show feedback: evaluation result exists AND it has either feedback text or error details.
  const showFeedback = evaluationResult && ((evaluationResult.feedback && evaluationResult.feedback.trim() !== '') || (evaluationResult.errorDetails && evaluationResult.errorDetails.trim() !== ''));

  return (
    <>
      <Textarea
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder="Write your Java code here..."
        className="min-h-[300px] lg:min-h-[400px] font-mono text-sm bg-gray-900 text-gray-50 p-4 border border-gray-700 rounded-md shadow-sm focus-visible:ring-1 focus-visible:ring-purple-500 selection:bg-purple-700 selection:text-gray-50 caret-pink-500 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-600 dark:caret-pink-400"
        disabled={isLoading || isChallengeCompleted}
        aria-label="Java code input area"
      />
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button 
          onClick={handleCodingSubmit} 
          disabled={isLoading || !code.trim() || isChallengeCompleted} 
          size="lg" 
          className="bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white"
        >
          {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Evaluating...</> : <><Brain className="mr-2 h-4 w-4" /> Evaluate with AI</>}
        </Button>
      </div>

    
      {showFeedback && (
        <Alert 
          className={`mt-8 shadow-md ${evaluationResult.isCorrect ? 'border-green-500 bg-green-50 dark:bg-green-900/30' : 'border-red-500 bg-red-50 dark:bg-red-900/30'}`}
        >
          <Terminal className={`h-5 w-5 ${evaluationResult.isCorrect ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`} />
          <AlertTitle className={`font-semibold ${evaluationResult.isCorrect ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}`}>
            Evaluation Result (Score: {evaluationResult.score}/100)
          </AlertTitle>
          <AlertDescription className="mt-1 space-y-3">
            {evaluationResult.feedback && (
              <div className="whitespace-pre-wrap text-sm">{evaluationResult.feedback}</div>
            )}
            {submittedCodeForDisplay && (
              <div>
                <p className="text-xs font-semibold mb-1 text-muted-foreground">Your Submitted Code ({evaluationResult.charCount} chars):</p>
                <SyntaxHighlighter 
                  language="java" 
                  style={atomDark} 
                  customStyle={{ maxHeight: '200px', overflowY: 'auto', borderRadius: '0.375rem', fontSize: '0.8rem' }} 
                  wrapLongLines={true}
                >
                  {submittedCodeForDisplay}
                </SyntaxHighlighter>
              </div>
            )}
            {evaluationResult.errorDetails && (
              <p className="mt-2 font-mono text-xs bg-red-100 dark:bg-red-800/50 p-2 rounded">
                Details: {evaluationResult.errorDetails}
              </p>
            )}
            {!evaluationResult.isCorrect && evaluationResult.hint && (
               <div className="mt-4 p-3 border border-blue-500 bg-blue-50 dark:bg-blue-900/30 rounded-md">
                  <Lightbulb className="h-5 w-5 inline mr-2 text-blue-600 dark:text-blue-400" />
                  <span className="font-semibold text-blue-700 dark:text-blue-300">Hint: </span>
                  <span className="whitespace-pre-wrap text-sm">{evaluationResult.hint}</span>
              </div>
            )}
          </AlertDescription>
        </Alert>
      )}
    </>
  );
}
