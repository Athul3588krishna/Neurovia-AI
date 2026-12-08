import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ClipboardList, 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle2, 
  RotateCcw,
  Sparkles
} from 'lucide-react';
import { assessmentService } from '../services/assessmentService';

const QUESTIONS = [
  "Little interest or pleasure in doing things over the past 2 weeks?",
  "Feeling down, depressed, or hopeless?",
  "Trouble falling or staying asleep, or sleeping too much?",
  "Feeling tired or having little energy?",
  "Poor appetite or overeating?",
  "Feeling bad about yourself — or that you are a failure or have let yourself down?",
  "Trouble concentrating on things, such as reading or watching TV?",
  "Moving or speaking so slowly that other people could have noticed, or being fidgety/restless?",
  "Thoughts that you would be better off dead, or of hurting yourself in some way?"
];

const OPTIONS = [
  { label: "Not at all", value: 0 },
  { label: "Several days", value: 1 },
  { label: "More than half the days", value: 2 },
  { label: "Nearly every day", value: 3 }
];

const BehavioralPage = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState(Array(QUESTIONS.length).fill(null));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const handleSelectOption = (value) => {
    const updated = [...answers];
    updated[currentStep] = value;
    setAnswers(updated);
  };

  const totalScore = answers.reduce((sum, val) => sum + (val || 0), 0);

  const handleNext = () => {
    if (currentStep < QUESTIONS.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const response = await assessmentService.submitBehavioral({
        score: totalScore,
        phq9_answers: answers
      });
      setResult(response);
    } catch (err) {
      console.error("Submission failed:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isComplete = answers.every(a => a !== null);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      
      {/* Header Title */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-cyan-400 p-0.5 mb-3 shadow-lg shadow-indigo-500/20">
          <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
            <ClipboardList className="w-7 h-7 text-cyan-400" />
          </div>
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Psychometric Assessment</h1>
        <p className="text-xs text-slate-400 mt-1 max-w-lg mx-auto">
          Standardized PHQ-9 adapted clinical questionnaire evaluating emotional wellness and distress levels over the past fortnight.
        </p>
      </div>

      {!result ? (
        <div className="glass-card p-6 md:p-8 border-indigo-500/20 relative shadow-glass-glow">
          
          {/* Progress Bar */}
          <div className="mb-6">
            <div className="flex justify-between items-center text-xs font-semibold text-slate-300 mb-2">
              <span>Question {currentStep + 1} of {QUESTIONS.length}</span>
              <span className="text-cyan-400">{Math.round(((currentStep + 1) / QUESTIONS.length) * 100)}% Completed</span>
            </div>
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-300 rounded-full" 
                style={{ width: `${((currentStep + 1) / QUESTIONS.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Question Text */}
          <div className="my-8 min-h-[90px] flex items-center">
            <h3 className="text-lg font-medium text-slate-100 leading-snug">
              {QUESTIONS[currentStep]}
            </h3>
          </div>

          {/* Options Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
            {OPTIONS.map((opt) => {
              const isSelected = answers[currentStep] === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleSelectOption(opt.value)}
                  className={`p-4 rounded-xl text-xs font-medium text-left border transition-all flex items-center justify-between ${
                    isSelected
                      ? 'bg-indigo-600/30 border-cyan-400 text-white shadow-lg shadow-indigo-500/20 scale-[1.01]'
                      : 'bg-slate-900/60 border-white/10 text-slate-300 hover:border-white/20 hover:bg-slate-800/60'
                  }`}
                >
                  <span>{opt.label}</span>
                  {isSelected && <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between pt-4 border-t border-white/5">
            <button
              onClick={handlePrev}
              disabled={currentStep === 0}
              className="glass-button-secondary text-xs py-2.5 px-4 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ArrowLeft className="w-4 h-4" /> Previous
            </button>

            {currentStep < QUESTIONS.length - 1 ? (
              <button
                onClick={handleNext}
                disabled={answers[currentStep] === null}
                className="glass-button-primary text-xs py-2.5 px-5 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Next <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={!isComplete || isSubmitting}
                className="glass-button-primary text-xs py-2.5 px-6 disabled:opacity-40"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Calculating Severity...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    Submit Assessment <Sparkles className="w-4 h-4 text-cyan-300" />
                  </span>
                )}
              </button>
            )}
          </div>

        </div>
      ) : (
        /* Result Summary Card */
        <div className="glass-card p-8 border-indigo-500/30 relative overflow-hidden shadow-2xl animate-fadeIn space-y-6">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 text-cyan-400 mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-white">Assessment Complete</h2>
            <p className="text-xs text-slate-400 mt-1">Unified Psychometric Evaluation Report</p>
          </div>

          <div className="bg-slate-950/60 p-6 rounded-2xl border border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-4 text-center">
            <div>
              <span className="text-xs text-slate-400 uppercase tracking-wider block mb-1">Total PHQ-9 Score</span>
              <span className="text-3xl font-bold text-white font-mono">{result.score} <span className="text-xs text-slate-500 font-normal">/ 27</span></span>
            </div>
            <div>
              <span className="text-xs text-slate-400 uppercase tracking-wider block mb-1">Severity Classification</span>
              <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 border border-indigo-500/40 text-cyan-300 mt-1">
                {result.severity} Risk
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-3">AI Personal Recommendations</h4>
            <div className="space-y-2">
              {result.recommendations?.map((rec, i) => (
                <div key={i} className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-900/60 border border-white/5 text-xs text-slate-200">
                  <Sparkles className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  <span>{rec}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-white/5">
            <button
              onClick={() => {
                setResult(null);
                setAnswers(Array(QUESTIONS.length).fill(null));
                setCurrentStep(0);
              }}
              className="glass-button-secondary text-xs py-2.5"
            >
              <RotateCcw className="w-4 h-4" /> Retake Test
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="glass-button-primary text-xs py-2.5"
            >
              Return to Dashboard
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default BehavioralPage;
