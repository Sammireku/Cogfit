import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { AgeBracketKey, ProfileType, CognitiveIndexMatrix } from '../types/godot';
import { AGE_BRACKETS } from '../data/profiles';
import { 
  Sparkles, 
  Brain, 
  Target, 
  Clock, 
  Sun, 
  Moon, 
  Eye, 
  CheckCircle2, 
  ArrowRight, 
  Zap,
  Activity,
  Layers,
  Compass,
  Smile,
  Shield,
  Dribbble,
  HelpCircle
} from 'lucide-react';

export const OnboardingModal: React.FC = () => {
  const { profile, completeOnboarding } = useAuth();
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  // Demographic & Setup selections
  const [ageBracketKey, setAgeBracketKey] = useState<AgeBracketKey>('26-55');
  const [primaryFocus, setPrimaryFocus] = useState<'speed' | 'memory' | 'focus' | 'spatial'>('speed');
  const [dailyTargetMins, setDailyTargetMins] = useState<number>(10);
  const [themePreference, setThemePreference] = useState<'DARK' | 'LIGHT' | 'HIGH_CONTRAST' | 'SUNSET'>('DARK');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Diagnostic Interactive Game State
  const [diagnosticStage, setDiagnosticStage] = useState<'intro' | 'memory' | 'speed' | 'focus' | 'spatial' | 'flexibility' | 'calculating'>('intro');
  const [diagnosticScores, setDiagnosticScores] = useState<CognitiveIndexMatrix>({
    workingMemory: 600,
    processingSpeed: 600,
    focusAttention: 600,
    visuospatial: 600,
    cognitiveFlexibility: 600,
  });

  // Sound feedback synthesizer using AudioContext
  const playBeep = (freq: number, type: OscillatorType = 'sine', duration: number = 0.15) => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      // Audio context block safeguard
    }
  };

  // Stage 1 Game: Working Memory (Matrix sequence match)
  const [memorySequence, setMemorySequence] = useState<number[]>([1, 4, 8]);
  const [showMemoryFlash, setShowMemoryFlash] = useState(true);
  const [memorySelected, setMemorySelected] = useState<number[]>([]);
  const [memoryCompleted, setMemoryCompleted] = useState(false);

  useEffect(() => {
    if (diagnosticStage === 'memory') {
      setShowMemoryFlash(true);
      setMemorySelected([]);
      setMemoryCompleted(false);
      const timer = setTimeout(() => {
        setShowMemoryFlash(false);
        playBeep(440, 'triangle', 0.2);
      }, 1800);
      return () => clearTimeout(timer);
    }
  }, [diagnosticStage]);

  const handleMemoryTileClick = (idx: number) => {
    if (showMemoryFlash || memoryCompleted) return;
    if (memorySelected.includes(idx)) return;
    
    const nextSelected = [...memorySelected, idx];
    setMemorySelected(nextSelected);
    playBeep(523, 'sine', 0.08);

    if (nextSelected.length === memorySequence.length) {
      setMemoryCompleted(true);
      const isCorrect = nextSelected.every(id => memorySequence.includes(id));
      const finalScore = isCorrect ? 820 : 540;
      setDiagnosticScores(prev => ({ ...prev, workingMemory: finalScore }));
      playBeep(isCorrect ? 880 : 220, 'sine', 0.3);
      setTimeout(() => {
        setDiagnosticStage('speed');
      }, 1000);
    }
  };

  // Stage 2 Game: Processing Speed (Latency tap)
  const [speedState, setSpeedState] = useState<'idle' | 'waiting' | 'flash' | 'tapped'>('idle');
  const [speedStartTime, setSpeedStartTime] = useState(0);
  const [speedLatency, setSpeedLatency] = useState(0);
  const speedTimerRef = useRef<NodeJS.Timeout | null>(null);

  const startSpeedTest = () => {
    setSpeedState('waiting');
    playBeep(330, 'sawtooth', 0.1);
    const delay = 1000 + Math.random() * 2000;
    speedTimerRef.current = setTimeout(() => {
      setSpeedState('flash');
      setSpeedStartTime(Date.now());
      playBeep(880, 'sine', 0.15);
    }, delay);
  };

  const handleSpeedTap = () => {
    if (speedState === 'flash') {
      const latency = Date.now() - speedStartTime;
      setSpeedLatency(latency);
      setSpeedState('tapped');
      // Calculate BPI based on reaction speed
      const finalScore = Math.max(400, Math.min(990, Math.round(1000 - (latency - 100) * 0.8)));
      setDiagnosticScores(prev => ({ ...prev, processingSpeed: finalScore }));
      playBeep(1200, 'sine', 0.25);
      setTimeout(() => {
        setDiagnosticStage('focus');
      }, 1200);
    } else if (speedState === 'waiting') {
      if (speedTimerRef.current) clearTimeout(speedTimerRef.current);
      setSpeedState('idle');
      setDiagnosticScores(prev => ({ ...prev, processingSpeed: 450 }));
      alert("Too early! Tap only when the screen flashes yellow.");
    }
  };

  // Stage 3 Game: Inhibitory Focus (Stroop Match)
  const [stroopWord, setStroopWord] = useState('BLUE');
  const [stroopColor, setStroopColor] = useState('text-rose-500'); // Hex: RED
  const [stroopAnswer, setStroopAnswer] = useState(false); // Does spelling match color name? (No)

  const handleFocusAnswer = (choice: boolean) => {
    const isCorrect = choice === stroopAnswer;
    const finalScore = isCorrect ? 880 : 510;
    setDiagnosticScores(prev => ({ ...prev, focusAttention: finalScore }));
    playBeep(isCorrect ? 987 : 196, 'sine', 0.2);
    setDiagnosticStage('spatial');
  };

  // Stage 4 Game: Visuospatial Processing (Grid Axis Alignment)
  const [spatialTarget, setSpatialTarget] = useState<number>(3); // Symmetric pivot
  const [spatialSelected, setSpatialSelected] = useState<number | null>(null);

  const handleSpatialClick = (idx: number) => {
    setSpatialSelected(idx);
    const isCorrect = idx === spatialTarget;
    const finalScore = isCorrect ? 850 : 550;
    setDiagnosticScores(prev => ({ ...prev, visuospatial: finalScore }));
    playBeep(isCorrect ? 1046 : 220, 'sine', 0.2);
    setTimeout(() => {
      setDiagnosticStage('flexibility');
    }, 1000);
  };

  // Stage 5 Game: Cognitive Flexibility (Set Rule shifting)
  const [flexiRule, setFlexiRule] = useState<'EVEN' | 'RED'>('EVEN');
  const [flexiChoices, setFlexiChoices] = useState<{ id: number, label: string, isCorrect: boolean }[]>([
    { id: 1, label: '7', isCorrect: false },
    { id: 2, label: '4', isCorrect: true }, // Even
  ]);

  const handleFlexiClick = (choice: typeof flexiChoices[0]) => {
    const finalScore = choice.isCorrect ? 900 : 560;
    setDiagnosticScores(prev => ({ ...prev, cognitiveFlexibility: finalScore }));
    playBeep(choice.isCorrect ? 1174 : 180, 'sine', 0.25);
    setDiagnosticStage('calculating');
    
    setTimeout(() => {
      setStep(4); // Advance to theme selector
    }, 2000);
  };

  // Calculate Overall BPI based on matrix components
  const averageBPI = Math.round(
    (diagnosticScores.workingMemory +
      diagnosticScores.processingSpeed +
      diagnosticScores.focusAttention +
      diagnosticScores.visuospatial +
      diagnosticScores.cognitiveFlexibility) / 5
  );

  const handleFinishOnboarding = async () => {
    setIsSubmitting(true);
    try {
      const selectedConfig = AGE_BRACKETS[ageBracketKey];
      await completeOnboarding(
        selectedConfig.id,
        primaryFocus,
        dailyTargetMins,
        themePreference,
        diagnosticScores
      );
    } catch (err) {
      console.error('Failed finishing onboarding:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!profile || profile.onboardingCompleted) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-3 sm:p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full p-5 sm:p-7 shadow-2xl space-y-5 text-slate-100 max-h-[95vh] overflow-y-auto no-scrollbar">
        
        {/* Step progress bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-400 font-bold uppercase tracking-wider">
            <span>Stage {step} of 5</span>
            <span>
              {step === 1 && 'Cohort Calibration'}
              {step === 2 && 'Diagnostic Test'}
              {step === 3 && 'Core Focus Match'}
              {step === 4 && 'Accessibility Theme'}
              {step === 5 && 'Brain Mapping Complete'}
            </span>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-gradient-to-r from-blue-500 to-indigo-500 h-full transition-all duration-300"
              style={{ width: `${(step / 5) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* STEP 1: Age Demographic Calibration */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 text-white flex items-center justify-center mx-auto border border-blue-400/30 shadow-md">
                <Brain className="w-6 h-6" />
              </div>
              <h2 className="text-lg sm:text-xl font-black text-white">Age Cohort Alignment</h2>
              <p className="text-xs text-slate-400 leading-normal max-w-sm mx-auto">
                Cogfit calibrates game load, distraction parameters, and response limit timers precisely matching your age demographics.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
              {(Object.keys(AGE_BRACKETS) as AgeBracketKey[]).map((key) => {
                const b = AGE_BRACKETS[key];
                const isSelected = ageBracketKey === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setAgeBracketKey(key);
                      playBeep(330, 'sine', 0.08);
                    }}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      isSelected
                        ? 'bg-blue-600/15 border-blue-500 text-white ring-2 ring-blue-500/30'
                        : 'bg-slate-950 border-slate-850 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-xs text-blue-400 block">{b.name}</span>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />}
                    </div>
                    <span className="text-[10px] text-slate-400 block mt-1 leading-snug">
                      Focus: {b.targetFocus}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => {
                setStep(2);
                playBeep(440, 'sine', 0.12);
              }}
              className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-xl transition-all flex items-center justify-center gap-1.5 text-xs uppercase tracking-wider shadow-lg shadow-blue-500/20"
            >
              <span>Begin Cognitive Assessment</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* STEP 2: Interactive Diagnostic Assessment Game */}
        {step === 2 && (
          <div className="space-y-4">
            
            {/* Intro diagnostic display */}
            {diagnosticStage === 'intro' && (
              <div className="space-y-4 text-center">
                <div className="w-14 h-14 bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto border border-emerald-500/30 animate-pulse text-emerald-400">
                  <Activity className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-extrabold text-base text-white">Mini-Diagnostic Gameplay</h3>
                  <p className="text-xs text-slate-400 leading-normal max-w-xs mx-auto">
                    Take this 1-minute gamified assessment to compute your baseline **Cognitive Index Matrix** across 5 brain pillars.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setDiagnosticStage('memory');
                    playBeep(523, 'sine', 0.15);
                  }}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs uppercase tracking-wide transition-all"
                >
                  Start Assessment Game
                </button>
              </div>
            )}

            {/* Pillar A: Working Memory Diagnostic */}
            {diagnosticStage === 'memory' && (
              <div className="space-y-3 text-center">
                <span className="text-[10px] text-emerald-400 font-mono uppercase font-bold tracking-wider">
                  Pillar 1: Working Memory Test
                </span>
                <h4 className="text-sm font-bold text-white">Recall the Flipped Matrix Grid</h4>
                <p className="text-xs text-slate-400 leading-snug">
                  {showMemoryFlash ? "Memorize the glowing pink tiles now!" : "Click on the tiles that were glowing!"}
                </p>

                <div className="grid grid-cols-3 gap-2 max-w-[180px] mx-auto pt-2">
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((idx) => {
                    const isFlashed = memorySequence.includes(idx) && showMemoryFlash;
                    const isSelected = memorySelected.includes(idx);
                    return (
                      <button
                        key={idx}
                        onClick={() => handleMemoryTileClick(idx)}
                        className={`h-11 rounded-xl transition-all border ${
                          isFlashed 
                            ? 'bg-pink-500 border-pink-400 shadow-[0_0_12px_#ec4899]' 
                            : isSelected 
                            ? 'bg-blue-600 border-blue-400' 
                            : 'bg-slate-950 border-slate-800'
                        }`}
                      ></button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Pillar B: Processing Speed Test */}
            {diagnosticStage === 'speed' && (
              <div className="space-y-4 text-center">
                <span className="text-[10px] text-amber-400 font-mono uppercase font-bold tracking-wider">
                  Pillar 2: Processing Speed Test
                </span>
                <h4 className="text-sm font-bold text-white">Latency Reaction Trigger</h4>
                <p className="text-xs text-slate-400">
                  Tap the button as fast as humanly possible ONLY when it flashes **YELLOW**!
                </p>

                <div className="pt-2">
                  {speedState === 'idle' && (
                    <button
                      onClick={startSpeedTest}
                      className="w-full py-6 bg-slate-950 hover:bg-slate-900 text-slate-300 font-bold border border-slate-800 rounded-2xl uppercase tracking-wide text-xs"
                    >
                      Click to Arm Trigger
                    </button>
                  )}
                  {speedState === 'waiting' && (
                    <button
                      onClick={handleSpeedTap}
                      className="w-full py-6 bg-rose-950/40 text-rose-400 border border-rose-500/30 rounded-2xl text-xs uppercase animate-pulse cursor-pointer"
                    >
                      Wait for yellow flash...
                    </button>
                  )}
                  {speedState === 'flash' && (
                    <button
                      onClick={handleSpeedTap}
                      className="w-full py-10 bg-amber-400 text-slate-950 font-black rounded-2xl shadow-[0_0_20px_#f59e0b] text-sm animate-ping duration-150 cursor-pointer"
                    >
                      TAP NOW!!!
                    </button>
                  )}
                  {speedState === 'tapped' && (
                    <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-mono rounded-xl text-xs">
                      Latency Captured: <strong>{speedLatency} ms</strong>! (Fast)
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Pillar C: Inhibitory Focus Test */}
            {diagnosticStage === 'focus' && (
              <div className="space-y-4 text-center">
                <span className="text-[10px] text-rose-400 font-mono uppercase font-bold tracking-wider">
                  Pillar 3: Inhibitory Focus &amp; Attention
                </span>
                <h4 className="text-sm font-bold text-white">Stroop Color Interference</h4>
                <p className="text-xs text-slate-400 leading-snug">
                  Does the spelling match the font color name? (Ignore the distraction!)
                </p>

                <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 text-center flex flex-col justify-center items-center">
                  <span className="text-3xl font-black tracking-widest text-rose-500">
                    BLUE
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono mt-2 uppercase">
                    Font: RED | spelling: BLUE
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    onClick={() => handleFocusAnswer(true)}
                    className="py-3 bg-slate-950 border border-slate-800 hover:border-blue-500 rounded-xl font-bold text-xs"
                  >
                    Spelling Matches Color (YES)
                  </button>
                  <button
                    onClick={() => handleFocusAnswer(false)}
                    className="py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-xs"
                  >
                    No, spelling is different (NO)
                  </button>
                </div>
              </div>
            )}

            {/* Pillar D: Visuospatial Alignment */}
            {diagnosticStage === 'spatial' && (
              <div className="space-y-3 text-center">
                <span className="text-[10px] text-cyan-400 font-mono uppercase font-bold tracking-wider">
                  Pillar 4: Visuospatial Alignment
                </span>
                <h4 className="text-sm font-bold text-white">Mirror Axis Calibration</h4>
                <p className="text-xs text-slate-400">
                  Select the grid index that mirrors the glowing dot perfectly on the right.
                </p>

                <div className="flex items-center justify-center gap-6 pt-2">
                  <div className="space-y-1">
                    <span className="text-[9px] text-slate-500 font-mono">Source Grid</span>
                    <div className="grid grid-cols-3 gap-1.5 p-2 bg-slate-950 rounded-xl border border-slate-800">
                      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((id) => (
                        <div key={id} className={`w-6 h-6 rounded ${id === 5 ? 'bg-cyan-500' : 'bg-slate-900'}`}></div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[9px] text-slate-500 font-mono">Select Match</span>
                    <div className="grid grid-cols-3 gap-1.5 p-2 bg-slate-950 rounded-xl border border-slate-850">
                      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((id) => (
                        <button
                          key={id}
                          onClick={() => handleSpatialClick(id)}
                          className={`w-6 h-6 rounded text-[9px] font-mono transition-all ${
                            spatialSelected === id 
                              ? id === spatialTarget 
                                ? 'bg-emerald-500 text-slate-950 font-black' 
                                : 'bg-rose-500 text-white' 
                              : 'bg-slate-900 hover:bg-slate-800'
                          }`}
                        >
                          {id + 1}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Pillar E: Cognitive Flexibility rule match */}
            {diagnosticStage === 'flexibility' && (
              <div className="space-y-3 text-center">
                <span className="text-[10px] text-indigo-400 font-mono uppercase font-bold tracking-wider">
                  Pillar 5: Cognitive Flexibility Shifter
                </span>
                <h4 className="text-sm font-bold text-white">Task Rule Swapper</h4>
                <p className="text-xs text-slate-400">
                  Rapid rule shift: Tap the option that fulfills the target below.
                </p>

                <div className="p-4 bg-indigo-950/30 border border-indigo-500/30 rounded-2xl flex flex-col items-center">
                  <span className="text-xs text-indigo-400 font-mono uppercase font-bold">Rule: MATCH EVEN NUMBER</span>
                  <div className="flex items-center gap-3 mt-3">
                    {flexiChoices.map((choice) => (
                      <button
                        key={choice.id}
                        onClick={() => handleFlexiClick(choice)}
                        className="px-6 py-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-850 rounded-xl font-black text-sm text-white"
                      >
                        {choice.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Calculating Metrics screen */}
            {diagnosticStage === 'calculating' && (
              <div className="space-y-4 text-center py-6">
                <div className="w-14 h-14 bg-gradient-to-tr from-blue-600 to-indigo-500 text-white flex items-center justify-center rounded-2xl mx-auto border border-blue-400/30 animate-spin">
                  <Layers className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-extrabold text-white text-base">Processing Baseline Cognitive Matrix...</h4>
                  <p className="text-xs text-slate-500 font-mono">Analyzing reaction times, correct sequences &amp; flexibility shift rates...</p>
                </div>
              </div>
            )}

          </div>
        )}

        {/* STEP 3: Training Goal / Focus Selection */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-emerald-600/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/30">
                <Target className="w-6 h-6" />
              </div>
              <h2 className="text-lg sm:text-xl font-black text-white">Your Priority Cognitive Domain</h2>
              <p className="text-xs text-slate-400">
                Based on your lifespan path, choose your primary baseline improvement vector.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setPrimaryFocus('speed');
                  playBeep(440, 'sine', 0.08);
                }}
                className={`p-3.5 rounded-2xl border text-left transition-all ${
                  primaryFocus === 'speed'
                    ? 'bg-blue-600/15 border-blue-500 text-white'
                    : 'bg-slate-950 border-slate-850 text-slate-300 hover:border-slate-750'
                }`}
              >
                <Zap className="w-5 h-5 text-amber-400 mb-1.5" />
                <span className="font-extrabold text-xs block">Processing Agility</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Reaction-motor latency &amp; rapid speed</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPrimaryFocus('memory');
                  playBeep(440, 'sine', 0.08);
                }}
                className={`p-3.5 rounded-2xl border text-left transition-all ${
                  primaryFocus === 'memory'
                    ? 'bg-blue-600/15 border-blue-500 text-white'
                    : 'bg-slate-950 border-slate-850 text-slate-300 hover:border-slate-750'
                }`}
              >
                <Brain className="w-5 h-5 text-emerald-400 mb-1.5" />
                <span className="font-extrabold text-xs block">Working Memory</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">N-Back recall &amp; spatial retention</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPrimaryFocus('focus');
                  playBeep(440, 'sine', 0.08);
                }}
                className={`p-3.5 rounded-2xl border text-left transition-all ${
                  primaryFocus === 'focus'
                    ? 'bg-blue-600/15 border-blue-500 text-white'
                    : 'bg-slate-950 border-slate-850 text-slate-300 hover:border-slate-750'
                }`}
              >
                <Target className="w-5 h-5 text-rose-400 mb-1.5" />
                <span className="font-extrabold text-xs block">Inhibitory Control</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Focus attention &amp; suppression</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPrimaryFocus('spatial');
                  playBeep(440, 'sine', 0.08);
                }}
                className={`p-3.5 rounded-2xl border text-left transition-all ${
                  primaryFocus === 'spatial'
                    ? 'bg-blue-600/15 border-blue-500 text-white'
                    : 'bg-slate-950 border-slate-850 text-slate-300 hover:border-slate-750'
                }`}
              >
                <Compass className="w-5 h-5 text-cyan-400 mb-1.5" />
                <span className="font-extrabold text-xs block">Visuospatial Processing</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Mirror mapping &amp; spatial assembly</span>
              </button>
            </div>

            <button
              onClick={() => {
                setStep(4);
                playBeep(440, 'sine', 0.12);
              }}
              className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-xl text-xs uppercase tracking-wider"
            >
              Configure Display Settings
            </button>
          </div>
        )}

        {/* STEP 4: Accessibility Options & UI Themes */}
        {step === 4 && (
          <div className="space-y-4">
            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-amber-600/20 text-amber-400 flex items-center justify-center mx-auto border border-amber-500/30">
                <Sun className="w-6 h-6 animate-spin-slow" />
              </div>
              <h2 className="text-lg sm:text-xl font-black text-white">Visual Accessibility Options</h2>
              <p className="text-xs text-slate-400 leading-relaxed max-w-sm mx-auto">
                Select your preferred visual skin and daily cognitive commitment. Fully optimized for high legibility.
              </p>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="text-xs font-black text-slate-300 block mb-1.5 uppercase tracking-wider">Interface Skin</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setThemePreference('DARK');
                      playBeep(330, 'sine', 0.08);
                    }}
                    className={`p-3 rounded-xl border font-bold text-xs flex items-center gap-2 transition-all ${
                      themePreference === 'DARK'
                        ? 'bg-blue-600/15 text-blue-400 border-blue-500'
                        : 'bg-slate-950 text-slate-400 border-slate-850'
                    }`}
                  >
                    <Moon className="w-4 h-4 shrink-0" />
                    <span>Dark Minimalism</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setThemePreference('LIGHT');
                      playBeep(330, 'sine', 0.08);
                    }}
                    className={`p-3 rounded-xl border font-bold text-xs flex items-center gap-2 transition-all ${
                      themePreference === 'LIGHT'
                        ? 'bg-blue-600/15 text-blue-400 border-blue-500'
                        : 'bg-slate-950 text-slate-400 border-slate-850'
                    }`}
                  >
                    <Sun className="w-4 h-4 shrink-0 animate-pulse" />
                    <span>Clean High Contrast Light</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setThemePreference('HIGH_CONTRAST');
                      playBeep(330, 'sine', 0.08);
                    }}
                    className={`p-3 rounded-xl border font-bold text-xs flex items-center gap-2 transition-all col-span-2 ${
                      themePreference === 'HIGH_CONTRAST'
                        ? 'bg-blue-600/15 text-blue-400 border-blue-500'
                        : 'bg-slate-950 text-slate-400 border-slate-850'
                    }`}
                  >
                    <Eye className="w-4 h-4 shrink-0" />
                    <span>High Contrast Accessibility (Oversized fonts)</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-black text-slate-300 block mb-1.5 uppercase tracking-wider">Practice Commitment</label>
                <div className="grid grid-cols-3 gap-2">
                  {[5, 10, 15].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => {
                        setDailyTargetMins(mins);
                        playBeep(440, 'sine', 0.08);
                      }}
                      className={`py-2.5 px-2 rounded-xl border font-bold text-xs transition-all ${
                        dailyTargetMins === mins
                          ? 'bg-blue-600 text-white border-blue-500'
                          : 'bg-slate-950 text-slate-400 border-slate-850 hover:text-white'
                      }`}
                    >
                      {mins} min/day
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                setStep(5);
                playBeep(440, 'sine', 0.15);
              }}
              className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-xl text-xs uppercase tracking-wider"
            >
              Review Baseline Growth
            </button>
          </div>
        )}

        {/* STEP 5: Final Review & Sync with Firestore */}
        {step === 5 && (
          <div className="space-y-4 text-center">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500 to-indigo-500 text-slate-950 flex items-center justify-center mx-auto border border-emerald-400/30 animate-bounce">
              <Sparkles className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-white">Baseline Assessment Generated!</h2>
              <p className="text-xs text-slate-400">
                Your initial diagnostic metrics are configured. Sync with cloud completed.
              </p>
            </div>

            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-850 text-xs space-y-2.5 text-left font-mono">
              <div className="flex justify-between border-b border-slate-900 pb-1.5">
                <span className="text-slate-400">Demographic Track:</span>
                <span className="text-amber-400 font-bold">{AGE_BRACKETS[ageBracketKey].name}</span>
              </div>
              <div className="flex justify-between border-b border-slate-900 pb-1.5">
                <span className="text-slate-400">Improvement Target:</span>
                <span className="text-emerald-400 font-bold">{primaryFocus.toUpperCase()}</span>
              </div>
              <div className="flex justify-between border-b border-slate-900 pb-1.5">
                <span className="text-slate-400">Cognitive Flexibility:</span>
                <span className="text-indigo-400 font-bold">{diagnosticScores.cognitiveFlexibility} pts</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Initial Estimated BPI:</span>
                <span className="text-purple-400 font-bold">{averageBPI} Points</span>
              </div>
            </div>

            <button
              onClick={handleFinishOnboarding}
              disabled={isSubmitting}
              className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-xl transition-all flex items-center justify-center gap-1.5 text-xs uppercase tracking-wider shadow-lg disabled:opacity-50"
            >
              {isSubmitting ? (
                <span>Syncing Cloud Profile...</span>
              ) : (
                <>
                  <span>Initialize Brain Growth</span>
                  <CheckCircle2 className="w-4.5 h-4.5" />
                </>
              )}
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
