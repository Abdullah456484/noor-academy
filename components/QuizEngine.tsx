import React, { useState, useEffect } from 'react';
import { QuizQuestion, QuizAttempt, Category, Difficulty } from '../types';
import { Check, X, AlertCircle, Clock, ArrowRight, Loader2 } from 'lucide-react';
import * as Progress from '@radix-ui/react-progress'; // Using raw CSS instead to save deps

interface QuizEngineProps {
  questions: QuizQuestion[];
  config: { category: Category; difficulty: Difficulty };
  onComplete: (attempt: QuizAttempt) => void;
  onExit: () => void;
}

export const QuizEngine: React.FC<QuizEngineProps> = ({ questions, config, onComplete, onExit }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);
  const [timer, setTimer] = useState(0); // Seconds elapsed
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      if (!isFinished) {
        setTimer(t => t + 1);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [isFinished]);

  const currentQuestion = questions[currentIndex];

  const handleOptionSelect = (option: string) => {
    if (showExplanation) return; // Prevent changing after selection
    setSelectedOption(option);
  };

  const handleSubmitAnswer = () => {
    if (!selectedOption) return;
    setShowExplanation(true);
    if (selectedOption === currentQuestion.correctAnswer) {
      setScore(s => s + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setShowExplanation(false);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = () => {
    setIsFinished(true);
    const calculatedPercentage = Math.round(((score + (selectedOption === currentQuestion.correctAnswer ? 1 : 0)) / questions.length) * 100);

    const attempt: QuizAttempt = {
      id: crypto.randomUUID(),
      date: Date.now(),
      category: config.category,
      difficulty: config.difficulty,
      score: calculatedPercentage,
      totalQuestions: questions.length,
      accuracy: calculatedPercentage
    };
    
    // Small delay to show UI then complete
    setTimeout(() => onComplete(attempt), 500);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = ((currentIndex + 1) / questions.length) * 100;

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 tracking-wider uppercase bg-emerald-100 dark:bg-emerald-900/50 px-2 py-1 rounded">
            {config.category} • {config.difficulty}
          </span>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white mt-2">
            Question {currentIndex + 1} <span className="text-slate-400 dark:text-slate-500 font-normal">/ {questions.length}</span>
          </h2>
        </div>
        <div className="flex items-center text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-800 px-3 py-1 rounded-full shadow-sm border dark:border-slate-700">
          <Clock className="w-4 h-4 mr-2" />
          <span className="font-mono font-medium">{formatTime(timer)}</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full mb-8">
        <div 
          className="bg-emerald-500 h-2 rounded-full transition-all duration-500 ease-out" 
          style={{ width: `${progress}%` }} 
        />
      </div>

      {/* Question Card */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="p-8 border-b border-slate-100 dark:border-slate-700">
          <p className="text-lg md:text-xl font-medium text-slate-800 dark:text-slate-100 leading-relaxed">
            {currentQuestion.question}
          </p>
        </div>

        <div className="p-8 bg-slate-50/50 dark:bg-slate-900/50 space-y-3">
          {currentQuestion.options.map((option, idx) => {
            let stateClass = "border-slate-200 dark:border-slate-600 hover:border-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/20";
            let icon = null;

            if (showExplanation) {
              if (option === currentQuestion.correctAnswer) {
                stateClass = "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30 ring-1 ring-emerald-500";
                icon = <Check className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />;
              } else if (option === selectedOption) {
                stateClass = "border-red-500 bg-red-50 dark:bg-red-900/30 ring-1 ring-red-500";
                icon = <X className="w-5 h-5 text-red-600 dark:text-red-400" />;
              } else {
                stateClass = "opacity-50 border-slate-200 dark:border-slate-700";
              }
            } else if (selectedOption === option) {
              stateClass = "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 ring-1 ring-emerald-500 shadow-sm";
            }

            return (
              <button
                key={idx}
                onClick={() => handleOptionSelect(option)}
                disabled={showExplanation}
                className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex items-center justify-between text-slate-700 dark:text-slate-200 ${stateClass}`}
              >
                <span className="font-medium">{option}</span>
                {icon}
              </button>
            );
          })}
        </div>

        {/* Footer / Explanation */}
        <div className="p-6 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex-1">
            {showExplanation && (
              <div className="bg-blue-50 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 p-4 rounded-lg text-sm flex items-start animate-fade-in border border-blue-100 dark:border-blue-800">
                <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" />
                <p>
                  <span className="font-bold block mb-1">Explanation:</span>
                  {currentQuestion.explanation}
                </p>
              </div>
            )}
          </div>
          
          <div className="flex gap-3">
            <button onClick={onExit} className="px-4 py-2 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 font-medium text-sm">
              Exit
            </button>
            {!showExplanation ? (
              <button
                onClick={handleSubmitAnswer}
                disabled={!selectedOption}
                className="px-6 py-2 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Submit Answer
              </button>
            ) : (
              <button
                onClick={handleNext}
                className="flex items-center px-6 py-2 bg-slate-900 dark:bg-slate-700 text-white rounded-lg font-medium hover:bg-slate-800 dark:hover:bg-slate-600 transition-colors"
              >
                {currentIndex === questions.length - 1 ? "Finish" : "Next Question"}
                <ArrowRight className="w-4 h-4 ml-2" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};