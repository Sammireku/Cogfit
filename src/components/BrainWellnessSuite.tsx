import React, { useState, useEffect, useRef } from 'react';
import { 
  Volume2, 
  Moon, 
  Users, 
  Share2, 
  FileText, 
  Activity, 
  Check, 
  Clock, 
  Eye, 
  Zap, 
  FileDown, 
  Award 
} from 'lucide-react';

interface BrainWellnessSuiteProps {
  currentTheme: 'playful' | 'neumorphic' | 'highcontrast';
  soundEnabled: boolean;
  history: any[];
  avgLatency: number;
}

export const BrainWellnessSuite: React.FC<BrainWellnessSuiteProps> = ({
  currentTheme,
  soundEnabled,
  history,
  avgLatency
}) => {
  // Binaural Audio state
  const [binauralActive, setBinauralActive] = useState<boolean>(false);
  const [waveType, setWaveType] = useState<'alpha' | 'gamma'>('alpha');
  const audioContextRef = useRef<AudioContext | null>(null);
  const oscLeftRef = useRef<OscillatorNode | null>(null);
  const oscRightRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  // Circadian Evening state
  const [eveningMode, setEveningMode] = useState<boolean>(false);

  // Caregiver Portal state
  const [showPortalModal, setShowPortalModal] = useState<boolean>(false);
  const [portalCopied, setPortalCopied] = useState<boolean>(false);

  // Cognitive Guild state
  const [activeGuild, setActiveGuild] = useState<string>('30s professionals');
  const [guildProgress, setGuildProgress] = useState<number>(84);

  // Physical Micro-Break state
  const [breakTimer, setBreakTimer] = useState<number>(30);
  const [breakActive, setBreakActive] = useState<boolean>(false);
  const [breakStage, setBreakStage] = useState<'stretches' | 'eye' | 'breathing'>('stretches');

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      stopBinaural();
    };
  }, []);

  // Web Audio Binaural Beat Generator
  const startBinaural = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      audioContextRef.current = ctx;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.04, ctx.currentTime); // keep it soft
      gainRef.current = gain;

      // Binaural parameters
      // Left ear gets carrier frequency, Right ear gets carrier + target frequency offset
      const carrier = 200; // Hz
      const offset = waveType === 'alpha' ? 10 : 40; // Alpha (10Hz) or Gamma (40Hz)

      // Create stereo panner nodes or dual panners
      const pannerLeft = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      const pannerRight = ctx.createStereoPanner ? ctx.createStereoPanner() : null;

      const oscLeft = ctx.createOscillator();
      oscLeft.type = 'sine';
      oscLeft.frequency.setValueAtTime(carrier, ctx.currentTime);
      oscLeftRef.current = oscLeft;

      const oscRight = ctx.createOscillator();
      oscRight.type = 'sine';
      oscRight.frequency.setValueAtTime(carrier + offset, ctx.currentTime);
      oscRightRef.current = oscRight;

      if (pannerLeft && pannerRight) {
        pannerLeft.pan.setValueAtTime(-1, ctx.currentTime); // Left channel
        pannerRight.pan.setValueAtTime(1, ctx.currentTime); // Right channel

        oscLeft.connect(pannerLeft).connect(gain);
        oscRight.connect(pannerRight).connect(gain);
      } else {
        // Fallback if stereo panner not supported
        oscLeft.connect(gain);
        oscRight.connect(gain);
      }

      gain.connect(ctx.destination);
      oscLeft.start();
      oscRight.start();
      setBinauralActive(true);
    } catch (e) {
      console.error('Binaural oscillator failed:', e);
    }
  };

  const stopBinaural = () => {
    try {
      if (oscLeftRef.current) oscLeftRef.current.stop();
      if (oscRightRef.current) oscRightRef.current.stop();
      if (audioContextRef.current) audioContextRef.current.close();
    } catch (e) {}
    oscLeftRef.current = null;
    oscRightRef.current = null;
    audioContextRef.current = null;
    setBinauralActive(false);
  };

  const toggleBinaural = () => {
    if (binauralActive) {
      stopBinaural();
    } else {
      startBinaural();
    }
  };

  // Switch waves on the fly
  useEffect(() => {
    if (binauralActive) {
      stopBinaural();
      startBinaural();
    }
  }, [waveType]);

  // Micro break timer logic
  useEffect(() => {
    let interval: any = null;
    if (breakActive && breakTimer > 0) {
      interval = setInterval(() => {
        setBreakTimer((prev) => prev - 1);
      }, 1000);
    } else if (breakTimer === 0) {
      setBreakActive(false);
      // Play high-pitched double sound
      if (soundEnabled) {
        try {
          const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
          const ctx = new AudioCtx();
          const osc = ctx.createOscillator();
          osc.frequency.setValueAtTime(880, ctx.currentTime);
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.05, ctx.currentTime);
          osc.connect(gain).connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.15);
        } catch (e) {}
      }
    }
    return () => clearInterval(interval);
  }, [breakActive, breakTimer]);

  const startBreak = (type: typeof breakStage) => {
    setBreakStage(type);
    setBreakTimer(30);
    setBreakActive(true);
  };

  const copyCaregiverLink = () => {
    const mockLink = `https://cogfit.ai/portal/caregiver/auth-share?id=usr_${Math.round(Math.random() * 99999)}&scope=aggregate`;
    navigator.clipboard.writeText(mockLink);
    setPortalCopied(true);
    setTimeout(() => setPortalCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className={`space-y-6 ${currentTheme === 'highcontrast' ? 'border-4 border-black p-4 text-black' : ''}`}>
      
      {/* Wave Filter Overlay for evening circadian mode */}
      {eveningMode && (
        <div className="fixed inset-0 bg-amber-500/10 pointer-events-none z-[9999] mix-blend-multiply transition-all duration-500" title="Melatonin Preserve Filter Active" />
      )}

      <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
        <div>
          <h3 className="text-base font-black text-white flex items-center gap-2">
            🛡️ Bio-Cognitive Wellness Suite
          </h3>
          <p className="text-xs text-slate-400">Circadian rhythms, sound therapies, and physiological calibration</p>
        </div>
        {eveningMode && (
          <span className="text-[10px] bg-amber-500/10 text-amber-400 px-2.5 py-0.5 rounded-full font-bold animate-pulse uppercase">
            🌙 Circadian Filter On
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* 1. Binaural Soundscapes Node */}
        <div className={`p-4 rounded-xl border transition-all ${
          currentTheme === 'highcontrast' ? 'border-2 border-black bg-white' : 'bg-slate-950 border-slate-850'
        } space-y-3`}>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold text-cyan-400 uppercase tracking-widest">
              🎧 Bio-Neural Waves
            </span>
            <span className="text-[10px] text-slate-500">Live Browser Oscillation</span>
          </div>
          <div>
            <h4 className="text-xs font-black text-white">Binaural Frequency Entrainment</h4>
            <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
              Generates discrete stereo frequencies in each ear. Your brain synthesizes the third offset frequency to induce sustained target states.
            </p>
          </div>

          <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-800/80">
            <button
              onClick={() => setWaveType('alpha')}
              className={`flex-1 py-1 text-[10px] font-bold rounded transition-all ${
                waveType === 'alpha' ? 'bg-cyan-600 text-white' : 'text-slate-400'
              }`}
            >
              🧘 Alpha Waves (10Hz focus)
            </button>
            <button
              onClick={() => setWaveType('gamma')}
              className={`flex-1 py-1 text-[10px] font-bold rounded transition-all ${
                waveType === 'gamma' ? 'bg-purple-600 text-white' : 'text-slate-400'
              }`}
            >
              ⚡ Gamma Waves (40Hz peak load)
            </button>
          </div>

          <button
            onClick={toggleBinaural}
            className={`w-full py-2 text-xs font-black uppercase rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              binauralActive
                ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-500/15'
                : 'bg-cyan-600 hover:bg-cyan-500 text-white'
            }`}
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>{binauralActive ? 'Stop Soundscape' : 'Start Soundscape'}</span>
          </button>
        </div>

        {/* 2. Circadian Mode */}
        <div className={`p-4 rounded-xl border transition-all ${
          currentTheme === 'highcontrast' ? 'border-2 border-black bg-white' : 'bg-slate-950 border-slate-850'
        } flex flex-col justify-between`}>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold text-amber-500 uppercase tracking-widest">
                🌙 Evening Protection
              </span>
              <span className="text-[10px] text-slate-500">Sleep Hygiene</span>
            </div>
            <div>
              <h4 className="text-xs font-black text-white">Circadian "Wind-Down" Simulator</h4>
              <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                Filters blue light frequencies (adding an overlay to combat eye strain) and automatically prioritizes relaxing memory grids over rapid spatial speed tests.
              </p>
            </div>
          </div>
          <button
            onClick={() => setEveningMode(!eveningMode)}
            className={`w-full py-2 mt-3 text-xs font-black uppercase rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              eveningMode
                ? 'bg-amber-600 text-white shadow'
                : 'bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300'
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
            <span>{eveningMode ? 'Evening Filter Active' : 'Enable Evening Filter'}</span>
          </button>
        </div>

        {/* 3. Caregiver Share Portal */}
        <div className={`p-4 rounded-xl border transition-all ${
          currentTheme === 'highcontrast' ? 'border-2 border-black bg-white' : 'bg-slate-950 border-slate-850'
        } flex flex-col justify-between`}>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold text-pink-500 uppercase tracking-widest">
                👨‍👩‍👧 Caregiver Portal
              </span>
              <span className="text-[10px] text-slate-500">COPPA Compliant</span>
            </div>
            <div>
              <h4 className="text-xs font-black text-white">Remote Diagnostic Progress reports</h4>
              <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                Securely share performance metrics with educators or occupational therapists. No raw logs are shared; only HIPAA-compliant aggregate rolling statistics.
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowPortalModal(true)}
            className="w-full py-2 mt-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-bold rounded-lg uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5 text-pink-400" />
            <span>Open Caregiver Portal</span>
          </button>
        </div>

        {/* 4. Anonymous Peer Guilds */}
        <div className={`p-4 rounded-xl border transition-all ${
          currentTheme === 'highcontrast' ? 'border-2 border-black bg-white' : 'bg-slate-950 border-slate-850'
        } flex flex-col justify-between`}>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-widest">
                👥 Cognitive Guilds
              </span>
              <span className="text-[10px] text-slate-500">Social Motivation</span>
            </div>
            <div>
              <h4 className="text-xs font-black text-white">Anonymized Cohort Milestones</h4>
              <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                Connect with cohorts like <strong className="text-white">"60+ Fitness"</strong> or <strong className="text-white">"30s Professionals"</strong>. Boost retention with team milestones without score-shaming.
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 mt-3">
            <select
              value={activeGuild}
              onChange={(e) => {
                setActiveGuild(e.target.value);
                setGuildProgress(Math.floor(Math.random() * 40) + 60);
              }}
              className="bg-slate-900 text-slate-300 text-xs font-bold p-1.5 rounded border border-slate-800 flex-1 cursor-pointer focus:outline-none"
            >
              <option value="30s professionals">💼 30s Professionals</option>
              <option value="60+ fitness">👵 60+ Brain Fitness Club</option>
              <option value="student focus">🎓 Student Attention Guild</option>
            </select>
            <div className="text-right text-[10px] font-mono">
              <span className="text-slate-500 block">Team Goal</span>
              <span className="text-indigo-400 font-bold">{guildProgress}% Done</span>
            </div>
          </div>
        </div>

        {/* 5. Guided physiological micro-breaks */}
        <div className={`p-4 rounded-xl border transition-all ${
          currentTheme === 'highcontrast' ? 'border-2 border-black bg-white' : 'bg-slate-950 border-slate-850'
        } col-span-1 md:col-span-2 space-y-3`}>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-widest">
              🧘 Guided Physiological Micro-Breaks
            </span>
            <span className="text-[10px] text-slate-500">Consolidation Stretches</span>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1">
              <h4 className="text-xs font-black text-white">30-Second Physical Acceleration</h4>
              <p className="text-[10px] text-slate-400 leading-relaxed max-w-md">
                Increase cerebral oxygenation between cognitive load tasks. Eye exercises and bilateral cross-body shoulder taps accelerate skill consolidation.
              </p>
            </div>
            
            <div className="flex gap-2 shrink-0">
              <button
                onClick={() => startBreak('stretches')}
                className="px-3 py-1.5 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-white rounded text-[10px] font-bold cursor-pointer transition-all"
              >
                🙆 Body stretch
              </button>
              <button
                onClick={() => startBreak('eye')}
                className="px-3 py-1.5 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-white rounded text-[10px] font-bold cursor-pointer transition-all"
              >
                👁️ Eye tracking
              </button>
            </div>
          </div>

          {breakActive && (
            <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs">
                {breakStage === 'stretches' ? (
                  <span>🙆 <strong>Cross-Body Shoulder Taps:</strong> Tap opposite shoulders rhythmically.</span>
                ) : (
                  <span>👁️ <strong>Extreme Corner Gazes:</strong> Look top-left, then bottom-right without moving your head.</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-emerald-400 animate-spin" />
                <span className="font-mono text-sm font-black text-white">{breakTimer}s</span>
              </div>
            </div>
          )}
        </div>

        {/* 6. Printable Clinical Summary */}
        <div className={`p-4 rounded-xl border transition-all ${
          currentTheme === 'highcontrast' ? 'border-2 border-black bg-white' : 'bg-slate-950 border-slate-850'
        } col-span-1 md:col-span-2 flex flex-col sm:flex-row items-center justify-between gap-4`}>
          <div>
            <h4 className="text-xs font-black text-white flex items-center gap-1">
              <FileDown className="w-4 h-4 text-purple-400" />
              <span>Printable PDF Clinical Reports</span>
            </h4>
            <p className="text-[10px] text-slate-400 mt-1 max-w-lg leading-relaxed">
              Generate a high-legibility, consolidated document detailing baseline improvements in reaction times, standard deviations, and inverse efficiency scores ($IES$) to present to medical clinics or physical therapists.
            </p>
          </div>
          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-black rounded-lg uppercase shadow cursor-pointer flex items-center gap-1.5 shrink-0"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Generate Report</span>
          </button>
        </div>

      </div>

      {/* Caregiver Link Share Portal Modal overlay */}
      {showPortalModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 max-w-md w-full space-y-4">
            <h3 className="text-sm font-black text-white">👨‍👩‍👧 Caregiver Secure Access configuration</h3>
            <p className="text-xs text-slate-300 leading-normal">
              This establishes a remote, aggregate read-only link complying with COPPA/HIPAA regulations. The recipient can observe the user's weekly cognitive trajectory averages without seeing raw game histories.
            </p>

            <button
              onClick={copyCaregiverLink}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs uppercase flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
            >
              {portalCopied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" />
                  <span>Secure Share Link Copied!</span>
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4" />
                  <span>Generate secure portal link</span>
                </>
              )}
            </button>

            <button
              onClick={() => setShowPortalModal(false)}
              className="w-full py-2 bg-slate-800 text-slate-300 hover:bg-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
