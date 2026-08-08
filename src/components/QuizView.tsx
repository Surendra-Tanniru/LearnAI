import React, { useState } from 'react';
import { ArchitectureTopic } from '../types';
import { HelpCircle, CheckCircle2, XCircle, RefreshCw, Award } from 'lucide-react';

interface QuizViewProps {
  topic: ArchitectureTopic;
  darkMode: boolean;
}

export const QuizView: React.FC<QuizViewProps> = ({ topic, darkMode }) => {
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState<boolean>(false);

  const questions = topic.quizQuestions;

  const handleSelectOption = (questionId: string, optionId: string) => {
    if (submitted) return;
    setUserAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const calculateScore = () => {
    let score = 0;
    questions.forEach((q) => {
      const chosenOptionId = userAnswers[q.id];
      const correctOption = q.options.find((o) => o.isCorrect);
      if (chosenOptionId && correctOption && chosenOptionId === correctOption.id) {
        score++;
      }
    });
    return score;
  };

  const handleReset = () => {
    setUserAnswers({});
    setSubmitted(false);
  };

  const score = calculateScore();

  return (
    <div className="flex-1 p-6 flex flex-col gap-6 overflow-y-auto">
      {/* Header & Score Banner */}
      <div className={`p-4 rounded-xl border flex items-center justify-between gap-4 flex-wrap ${
        darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-sm'
      }`}>
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-sky-500/10 text-sky-400 border border-sky-500/20">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-sky-400">
              Architecture Knowledge Verification
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              Test your understanding of {topic.title}
            </p>
          </div>
        </div>

        {submitted ? (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-sky-500/10 text-sky-400 border border-sky-500/20 font-bold text-xs">
              <Award className="w-4 h-4" />
              <span>Score: {score} / {questions.length}</span>
            </div>
            <button
              onClick={handleReset}
              className="px-3 py-1.5 rounded-md bg-slate-900 border border-slate-700 text-slate-200 hover:bg-slate-700 text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retake Quiz</span>
            </button>
          </div>
        ) : (
          <button
            onClick={() => setSubmitted(true)}
            disabled={Object.keys(userAnswers).length === 0}
            className={`px-4 py-2 rounded-md text-xs font-bold transition shadow-md ${
              Object.keys(userAnswers).length > 0
                ? 'bg-sky-400 hover:bg-sky-300 text-slate-950 shadow-sky-400/20'
                : 'bg-slate-700 text-slate-400 cursor-not-allowed'
            }`}
          >
            Submit Answers
          </button>
        )}
      </div>

      {/* Questions List */}
      <div className="space-y-6">
        {questions.map((q, qIdx) => {
          const selectedOptionId = userAnswers[q.id];

          return (
            <div
              key={q.id}
              className={`p-5 rounded-xl border space-y-4 transition ${
                darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-sm'
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-md bg-sky-500/10 text-sky-400 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 border border-sky-500/20">
                  Q{qIdx + 1}
                </span>
                <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-snug">
                  {q.question}
                </h3>
              </div>

              {/* Options */}
              <div className="space-y-2">
                {q.options.map((option) => {
                  const isSelected = selectedOptionId === option.id;
                  let optionStyle = darkMode
                    ? 'bg-slate-900/60 border-slate-700 text-slate-300 hover:border-slate-500'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300';

                  if (submitted) {
                    if (option.isCorrect) {
                      optionStyle = 'bg-emerald-950/80 border-emerald-500 text-emerald-300 font-medium';
                    } else if (isSelected && !option.isCorrect) {
                      optionStyle = 'bg-rose-950/80 border-rose-500 text-rose-300 font-medium';
                    }
                  } else if (isSelected) {
                    optionStyle = 'bg-sky-500/10 border-sky-400 text-sky-300 font-semibold ring-1 ring-sky-400/40';
                  }

                  return (
                    <button
                      key={option.id}
                      onClick={() => handleSelectOption(q.id, option.id)}
                      className={`w-full text-left p-3.5 rounded-lg border text-xs transition flex items-start gap-3 ${optionStyle}`}
                    >
                      <div className="mt-0.5 shrink-0">
                        {submitted && option.isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : submitted && isSelected && !option.isCorrect ? (
                          <XCircle className="w-4 h-4 text-rose-400" />
                        ) : (
                          <div
                            className={`w-4 h-4 rounded-full border flex items-center justify-center transition ${
                              isSelected
                                ? 'border-sky-400 bg-sky-400'
                                : 'border-slate-500'
                            }`}
                          >
                            {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-slate-950" />}
                          </div>
                        )}
                      </div>

                      <div className="flex-1 space-y-1">
                        <div>{option.text}</div>
                        {submitted && isSelected && (
                          <p className="text-[11px] text-slate-400 mt-1 italic">
                            {option.explanation}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
