import React, { useState, useEffect } from 'react';
import { Award, Zap, HelpCircle, Activity, RefreshCw } from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';
import { isPhysiologicallyImpossible } from '../cognitive_engine/irtEngine';

interface StroopTaskProps {
  difficultyBeta: number; // -3.0 to 3.0
  theme?: 'playful' | 'neumorphic' | 'highcontrast';
  onSessionFinish: (accuracy: number, avgRtMs: number) => void;
}

const COLOR_NAMES = ['RED', 'BLUE', 'GREEN', 'YELLOW', 'PURPLE'];
const COLOR_HEXES: Record<string, string> = {
  RED: '#ef4444',
  BLUE: '#3b82f6',
  GREEN: '#10b981',
  YELLOW: '#eab308',
  PURPLE: '#a855f7'
};

export const StroopTask: React.FC<StroopTaskProps> = ({
  difficultyBeta,
  theme = 'neumorphic',
  onSessionFinish
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [trialIndex, setTrialIndex] = useState<number>(0);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [reactionTimes, setReactionTimes] = useState<number[]>([]);
  const [startTime, setStartTime] = useState<number>(0);

  // Active Stimulus State
  const [wordText, setWordText] = useState<string>('');
  const [inkColorName, setInkColorName] = useState<string>('');
  const [options, setOptions] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  const generateTrial = (index: number) => {
    // Standard Stroop: color name and text might mismatch
    const textIdx = Math.floor(Math.random() * COLOR_NAMES.length);
    let colorIdx = Math.floor(Math.random() * COLOR_NAMES.length);

    // Increase mismatch rate based on difficulty
    const shouldMismatch = Math.random() < Math.max(0.6, 0.4 + (difficultyBeta + 3.0)/6.0);
    if (shouldMismatch && textIdx === colorIdx) {
      colorIdx = (colorIdx + 1) % COLOR_NAMES.length;
    }

    setWordText(COLOR_NAMES[textIdx]);
    setInkColorName(COLOR_NAMES[colorIdx]);

    // Choose options
    const shuffledOptions = [...COLOR_NAMES].sort(() => 0.5 - Math.random());
    setOptions(shuffledOptions);
    setFeedback(null);
    setStartTime(Date.now());
  };

  const handleStartGame = () => {
    triggerHaptic('correct');
    setIsPlaying(true);
    setTrialIndex(0);
    setCorrectCount(0);
    setReactionTimes([]);
    generateTrial(0);
  };

  const handleSelectOption = (colorSelected: string) => {
    if (feedback !== null) return;

    const rt = Date.now() - startTime;
    if (isPhysiologicallyImpossible(rt)) {
      triggerHaptic('error');
      setFeedback('🚫 Input rejected: physiological reaction limit (120ms).');
      return;
    }

    const isCorrect = colorSelected === inkColorName;
    const nextRt = [...reactionTimes, rt];
    setReactionTimes(nextRt);

    if (isCorrect) {
      triggerHaptic('tap');
      setCorrectCount(prev => prev + 1);
      setFeedback('✨ Resisted Interference!');
    } else {
      triggerHaptic('error');
      setFeedback('❌ INTERFERENCE FAILURE: read the word instead of color.');
    }

    setTimeout(() => {
      if (trialIndex + 1 < 15) { // 15 trials
        setTrialIndex(trialIndex + 1);
        generateTrial(trialIndex + 1);
      } else {
        // Session Complete
        const avgRt = nextRt.length > 0 ? nextRt.reduce((a, b) => a + b, 0) / nextRt.length : 900;
        const accuracy = Math.round(((isCorrect ? correctCount + 1 : correctCount) / 15) * 100);
        onSessionFinish(accuracy, avgRt);
        setIsPlaying(false);
      }
    }, 600);
  };

  return (
    <div className="space-y-4 max-w-xl mx-auto">
      {!isPlaying ? (
        <div className="text-center py-10 space-y-4 bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
          <div className="w-14 h-14 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto border border-amber-500/20 text-amber-400">
            <Activity className="w-8 h-8 animate-pulse" />
          </div>
          <div>
            <h4 className="text-lg font-black text-white">Executive Function (EF): Stroop Task</h4>
            <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed mt-1">
              Select the button matching the <span className="underline font-bold text-amber-400">INK COLOR</span> of the word, and actively suppress your reflex to read the word text. Tests attentional control.
            </p>
          </div>

          <button
            onClick={handleStartGame}
            className="px-8 py-3 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 text-slate-950 text-xs font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-md"
          >
            Launch Stroop Test
          </button>
        </div>
      ) : (
        <div className="space-y-6 py-4 text-center">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 bg-slate-950 p-2.5 rounded-xl border border-slate-850">
            <span>Inhibitory Control: <strong className="text-amber-400">{trialIndex + 1} / 15</strong></span>
            <span>Acc: <strong className="text-emerald-400">{Math.round((correctCount / Math.max(1, trialIndex)) * 100)}%</strong></span>
          </div>

          <p className="text-xs text-slate-400 italic">
            Focus only on the <span className="underline text-amber-400 font-bold">INK COLOR</span> of the word:
          </p>

          {/* Conflict Text word */}
          <div className="bg-slate-950 py-10 rounded-2xl border border-slate-800 flex items-center justify-center max-w-xs mx-auto shadow-inner">
            <span
              style={{
                color: COLOR_HEXES[inkColorName]
              }}
              className="text-4xl font-black tracking-widest animate-bounce select-none"
            >
              {wordText}
            </span>
          </div>

          {/* Buttons */}
          <div className="space-y-2">
            <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Tap the color of the ink:</span>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 max-w-sm mx-auto">
              {options.map((option) => {
                const isCorrectChoice = option === inkColorName;
                let btnColor = 'bg-slate-950 border-slate-800 hover:border-slate-700 text-white hover:bg-slate-900';

                if (feedback !== null) {
                  btnColor = isCorrectChoice ? 'border-emerald-500 bg-emerald-950/20 text-emerald-400 font-bold' : 'border-slate-800 opacity-40';
                }

                return (
                  <button
                    key={option}
                    disabled={feedback !== null}
                    onClick={() => handleSelectOption(option)}
                    className={`py-3.5 rounded-xl border text-xs font-mono font-bold uppercase transition-all cursor-pointer ${btnColor}`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Response Feedback */}
          <div className="h-6 flex items-center justify-center">
            {feedback && (
              <span className={`text-xs font-mono font-bold ${feedback.includes('❌') ? 'text-rose-400' : 'text-amber-400'}`}>
                {feedback}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
