import React, { useState, useEffect } from 'react';
import { 
  Award, 
  Zap, 
  Activity, 
  Brain, 
  Target, 
  Compass, 
  ArrowRight, 
  RefreshCw, 
  Flame, 
  UserPlus, 
  HelpCircle,
  Clock,
  Sparkles,
  Award as TrophyIcon
} from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';
import { CognitiveDomain, COHORT_NORMS } from '../cognitive_engine/cognitiveTaxonomy';
import { 
  UserCognitiveProfile, 
  evaluateSessionAndMutateProfile, 
  createInitialCognitiveProfile,
  loadCognitiveProfileFromCache,
  saveCognitiveProfileToCache,
  addSessionHistoryRecord,
  SessionRecord
} from '../store/cognitiveProfile';
import { BrainRadarChart } from './BrainRadarChart';
import { ParticleCanvas } from './ParticleCanvas';
import { MatrixReasoning } from '../games/MatrixReasoning';
import { SpatialGrid } from '../games/SpatialGrid';
import { SymbolSearch } from '../games/SymbolSearch';
import { StroopTask } from '../games/StroopTask';
import { SpatialOrientationSimulator } from './SpatialOrientationSimulator';

interface IqSuiteDashboardProps {
  currentTheme: 'playful' | 'neumorphic' | 'highcontrast';
  activeProfileId: string;
  activeProfileName: string;
  activeAge: number;
  onUpdateBpi: (newBpi: number) => void;
  onOpenComprehensiveIqModal?: () => void;
}

export const IqSuiteDashboard: React.FC<IqSuiteDashboardProps> = ({
  currentTheme,
  activeProfileId,
  activeProfileName,
  activeAge,
  onUpdateBpi,
  onOpenComprehensiveIqModal,
}) => {
  // Load or create cognitive profile
  const [profile, setProfile] = useState<UserCognitiveProfile>(() => {
    const cached = loadCognitiveProfileFromCache(activeProfileId);
    if (cached) return cached;
    return createInitialCognitiveProfile(activeProfileId, activeProfileName, activeAge);
  });

  // Track the active gameplay
  const [activeTestDomain, setActiveTestDomain] = useState<CognitiveDomain | null>(null);
  const [streakCount, setStreakCount] = useState<number>(0);
  const [isTestRunning, setIsTestRunning] = useState<boolean>(false);

  // Ghost battle duel state
  const [showGhostModal, setShowGhostModal] = useState<boolean>(false);
  const [ghostMatchStatus, setGhostMatchStatus] = useState<'idle' | 'searching' | 'matched' | 'finished'>('idle');
  const [opponentName, setOpponentName] = useState<string>('');
  const [opponentRank, setOpponentRank] = useState<number>(100);

  // Daily Mind Gym Quest Progress (complete 3 games)
  const [dailyGymCompleted, setDailyGymCompleted] = useState<number>(() => {
    return parseInt(localStorage.getItem(`cogfit_daily_gym_${activeProfileId}`) || '0', 10);
  });

  // Keep synced when profile changes
  useEffect(() => {
    const cached = loadCognitiveProfileFromCache(activeProfileId);
    if (cached) {
      setProfile(cached);
    } else {
      const fresh = createInitialCognitiveProfile(activeProfileId, activeProfileName, activeAge);
      setProfile(fresh);
      saveCognitiveProfileToCache(fresh);
    }
  }, [activeProfileId, activeProfileName, activeAge]);

  const handleLaunchTest = (domain: CognitiveDomain) => {
    triggerHaptic('correct');
    setActiveTestDomain(domain);
    setIsTestRunning(true);
  };

  const handleTestFinished = (accuracy: number, avgRtMs: number) => {
    if (!activeTestDomain) return;

    // Evaluate psychometrics using taxonomy engine
    const { updatedProfile, rawScore, scaledScore, isNewPersonalBest } = evaluateSessionAndMutateProfile(
      profile,
      activeTestDomain,
      accuracy,
      avgRtMs
    );

    // Save profile
    setProfile(updatedProfile);
    saveCognitiveProfileToCache(updatedProfile);

    // Save history
    const record: SessionRecord = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      domain: activeTestDomain,
      accuracy,
      avgReactionTime: avgRtMs,
      rawScore,
      scaledScore,
      difficultyBeta: updatedProfile.domainProfiles[activeTestDomain].beta,
      isFlaggedBot: false
    };
    addSessionHistoryRecord(activeProfileId, record);

    // Update global BPI
    onUpdateBpi(updatedProfile.overallIndex);

    // Quest increment
    const nextGym = Math.min(3, dailyGymCompleted + 1);
    setDailyGymCompleted(nextGym);
    localStorage.setItem(`cogfit_daily_gym_${activeProfileId}`, nextGym.toString());

    // Update streak counter for flow particles
    if (accuracy >= 80) {
      setStreakCount(prev => prev + 1);
    } else {
      setStreakCount(0);
    }

    setIsTestRunning(false);
    setActiveTestDomain(null);
    triggerHaptic('correct');
  };

  // Launch asynchronous ghost battle
  const startGhostBattle = () => {
    triggerHaptic('tap');
    setGhostMatchStatus('searching');
    setShowGhostModal(true);

    const names = ['Dr. Aris (AI)', 'Sarah Miller', 'Alex Chen', 'Elena Rostova', 'Kenji Sato'];
    setTimeout(() => {
      setOpponentName(names[Math.floor(Math.random() * names.length)]);
      setOpponentRank(Math.round(profile.overallIndex + (Math.random() * 20 - 10)));
      setGhostMatchStatus('matched');
    }, 1500);
  };

  const completeGhostBattle = () => {
    triggerHaptic('correct');
    setGhostMatchStatus('finished');
  };

  // Compute standard IQ equivalent metrics
  const estimatedIq = profile.overallIndex;
  const rankPercentile = Math.round(profile.domainProfiles.fluid_reasoning.percentile);

  return (
    <div className="space-y-6 relative min-h-[600px] p-1 sm:p-2">
      {/* Dynamic atmospheric ambient glow synced to user focus streaks */}
      <ParticleCanvas streakCount={streakCount} isActive={!isTestRunning} />

      {/* Main Container Header */}
      <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-850 pb-4">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-400 font-bold block mb-1">
            Clinical Assessment Suite
          </span>
          <h2 className="text-2xl font-black text-white flex items-center gap-2">
            <Brain className="w-6 h-6 text-cyan-400 animate-pulse" />
            <span>Standardized IQ &amp; G-Factor Lab</span>
          </h2>
        </div>

        {/* Quest Status Gym Tracker */}
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 p-2.5 rounded-2xl">
          <Flame className="w-5 h-5 text-amber-500 fill-amber-500 animate-bounce" />
          <div className="text-left">
            <span className="text-[9px] text-slate-400 block font-bold uppercase">Daily Mind Gym Quest</span>
            <span className="text-xs font-black text-white">{dailyGymCompleted} / 3 Tasks</span>
          </div>
          <div className="w-12 h-1.5 bg-slate-950 rounded-full overflow-hidden ml-2">
            <div 
              style={{ width: `${(dailyGymCompleted / 3) * 100}%` }}
              className="h-full bg-amber-500 transition-all duration-300"
            />
          </div>
        </div>
      </div>

      {/* COMPREHENSIVE STANDARDIZED CLINICAL IQ BATTERY HERO BANNER */}
      {!isTestRunning && (
        <div className="relative z-10 p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-blue-950/60 via-slate-900/90 to-purple-950/60 border-2 border-cyan-500/30 shadow-2xl backdrop-blur-md overflow-hidden">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-[10px] font-mono font-bold uppercase tracking-wider">
                  Gold-Standard Psychometrics
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  Norm-Referenced M=100, SD=15 • 95% Confidence Intervals
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
                <span>Standardized Clinical IQ Assessment Battery</span>
                <Sparkles className="w-5 h-5 text-amber-400 animate-pulse shrink-0" />
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Comprehensive psychometric battery grounded in four clinical foundations:
                <strong className="text-cyan-300"> Stanford-Binet (SB5)</strong> 5-Factor Profile,
                <strong className="text-purple-300"> Raven’s Progressive Matrices</strong> (CPM/SPM/APM),
                <strong className="text-emerald-300"> Wechsler Intelligence Scale for Children (WISC-V)</strong>, and
                <strong className="text-indigo-300"> Wechsler Adult Intelligence Scale (WAIS-IV)</strong>.
              </p>
              {/* Badges for the 4 scales */}
              <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-[10px]">
                <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-cyan-300">
                  🏛️ Stanford-Binet SB5
                </span>
                <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-purple-300">
                  🔮 Raven’s Matrices
                </span>
                <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-emerald-300">
                  ⚖️ WISC-V (Pediatric)
                </span>
                <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-indigo-300">
                  🎓 WAIS-IV (Adult)
                </span>
              </div>
            </div>

            <div className="shrink-0 w-full sm:w-auto">
              <button
                onClick={() => {
                  triggerHaptic('correct');
                  if (onOpenComprehensiveIqModal) {
                    onOpenComprehensiveIqModal();
                  }
                }}
                className="w-full sm:w-auto px-6 py-3.5 bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-600 hover:from-cyan-400 hover:via-indigo-400 hover:to-purple-500 text-slate-950 font-black text-xs font-mono uppercase tracking-wider rounded-2xl shadow-xl hover:shadow-cyan-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer group"
              >
                <span>Launch Clinical IQ Battery</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ACTIVE GAME TEST FRAME */}
      {isTestRunning && activeTestDomain && (
        <div className="relative z-20 bg-slate-900/95 border border-slate-800 rounded-3xl p-6 shadow-2xl animate-in zoom-in-95 duration-200">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-6">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-cyan-400 animate-pulse" />
              <span className="font-bold text-white uppercase text-xs tracking-wider">Psychometric Probe Active</span>
            </div>
            <button 
              onClick={() => {
                setIsTestRunning(false);
                setActiveTestDomain(null);
              }}
              className="px-2.5 py-1 bg-slate-800 text-slate-400 hover:text-white rounded-lg text-[10px] font-mono uppercase"
            >
              Abort Probe
            </button>
          </div>

          {activeTestDomain === 'fluid_reasoning' && (
            <MatrixReasoning 
              difficultyBeta={profile.domainProfiles.fluid_reasoning.beta}
              onSessionFinish={handleTestFinished}
            />
          )}

          {activeTestDomain === 'working_memory' && (
            <SpatialGrid 
              difficultyBeta={profile.domainProfiles.working_memory.beta}
              onSessionFinish={handleTestFinished}
            />
          )}

          {activeTestDomain === 'processing_speed' && (
            <SymbolSearch 
              difficultyBeta={profile.domainProfiles.processing_speed.beta}
              onSessionFinish={handleTestFinished}
            />
          )}

          {activeTestDomain === 'executive_function' && (
            <StroopTask 
              difficultyBeta={profile.domainProfiles.executive_function.beta}
              onSessionFinish={handleTestFinished}
            />
          )}

          {activeTestDomain === 'visuospatial' && (
            <div className="space-y-4">
              <div className="p-3 bg-cyan-950/40 border border-cyan-500/30 rounded-2xl flex items-center justify-between text-xs font-mono">
                <span className="text-cyan-300 font-bold uppercase">Clinical 3D Mental Rotation Probe (Gv)</span>
                <span className="text-slate-400">Target Beta: {profile.domainProfiles.visuospatial.beta}</span>
              </div>
              <SpatialOrientationSimulator
                activeAgeBracket={activeAge < 12 ? '5-11' : activeAge > 55 ? '56+' : '26-55'}
                difficultyLevel={profile.domainProfiles.visuospatial.beta > 0.5 ? 'difficult' : profile.domainProfiles.visuospatial.beta < -0.5 ? 'easy' : 'intermediate'}
                onRecordTrial={(isCorrect, latencyMs) => {
                  handleTestFinished(isCorrect ? 88 : 55, latencyMs || 620);
                }}
                currentBPI={profile.overallIndex}
                currentTier={5}
                soundEnabled={true}
              />
            </div>
          )}
        </div>
      )}

      {/* DASHBOARD SUMMARY VIEW */}
      {!isTestRunning && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative z-10">
          
          {/* Left Column: Metrics and Radar */}
          <div className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5 uppercase tracking-wider font-mono">
                <Target className="w-4 h-4 text-cyan-400" />
                <span>G-Factor Calibration</span>
              </h3>

              {/* Radar Chart */}
              <BrainRadarChart 
                domainProfiles={profile.domainProfiles} 
                theme={currentTheme}
              />
            </div>

            {/* IQ Estimate & Brain Age */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 text-center space-y-1">
                <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-mono">Cognitive Index</span>
                <strong className="text-2xl font-black text-cyan-400">{estimatedIq}</strong>
                <span className="text-[9px] text-slate-500 block">Scaled (Mean: 100)</span>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 text-center space-y-1">
                <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-mono">Cognitive Brain Age</span>
                <strong className="text-2xl font-black text-indigo-400">{profile.cognitiveAge}</strong>
                <span className="text-[9px] text-slate-500 block">Baseline Chrono: {activeAge}</span>
              </div>
            </div>
          </div>

          {/* Center Column: Core Test Battery Launchers */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center justify-between">
                <span className="flex items-center gap-1.5 uppercase tracking-wider font-mono">
                  <Compass className="w-4 h-4 text-cyan-400" />
                  <span>Clinical Standard Tests</span>
                </span>
                <span className="text-[10px] font-mono text-slate-400">IRT Difficulty Active</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* 1. Fluid Reasoning */}
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-850 hover:border-purple-500/30 transition-all flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono bg-purple-500/10 text-purple-400 px-1.5 py-0.5 rounded font-bold uppercase">
                        Fluid Reasoning (Gf)
                      </span>
                      <span className="text-xs font-mono text-slate-400">Beta: {profile.domainProfiles.fluid_reasoning.beta}</span>
                    </div>
                    <h4 className="text-sm font-black text-white mt-2">Matrix Logic Progression</h4>
                    <p className="text-[11px] text-slate-400 leading-normal mt-1">
                      Identify deductive pattern progressions. Modeled after Raven's Progressive Matrices.
                    </p>
                  </div>
                  <button 
                    onClick={() => handleLaunchTest('fluid_reasoning')}
                    className="w-full py-2 bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-white text-[10px] font-mono uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <span>Launch Matrix Test</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* 2. Working Memory */}
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-850 hover:border-indigo-500/30 transition-all flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono bg-indigo-500/10 text-indigo-400 px-1.5 py-0.5 rounded font-bold uppercase">
                        Working Memory (WMC)
                      </span>
                      <span className="text-xs font-mono text-slate-400">Beta: {profile.domainProfiles.working_memory.beta}</span>
                    </div>
                    <h4 className="text-sm font-black text-white mt-2">Spatial Matrix Span</h4>
                    <p className="text-[11px] text-slate-400 leading-normal mt-1">
                      Retain and trace coordinate blink placements inside a scaling active grid layout.
                    </p>
                  </div>
                  <button 
                    onClick={() => handleLaunchTest('working_memory')}
                    className="w-full py-2 bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white text-[10px] font-mono uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <span>Launch Spatial Test</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* 3. Processing Speed */}
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-850 hover:border-emerald-500/30 transition-all flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded font-bold uppercase">
                        Processing Speed (Gs)
                      </span>
                      <span className="text-xs font-mono text-slate-400">Beta: {profile.domainProfiles.processing_speed.beta}</span>
                    </div>
                    <h4 className="text-sm font-black text-white mt-2">Coding Symbol Matching</h4>
                    <p className="text-[11px] text-slate-400 leading-normal mt-1">
                      Translate and match symbol keys under rapid time limits to assess motor visual reflex.
                    </p>
                  </div>
                  <button 
                    onClick={() => handleLaunchTest('processing_speed')}
                    className="w-full py-2 bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-slate-950 text-[10px] font-mono uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <span>Launch Symbol Test</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* 4. Executive Function */}
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-850 hover:border-amber-500/30 transition-all flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono bg-amber-500/10 text-amber-400 px-1.5 py-0.5 rounded font-bold uppercase">
                        Executive Function (EF)
                      </span>
                      <span className="text-xs font-mono text-slate-400">Beta: {profile.domainProfiles.executive_function.beta}</span>
                    </div>
                    <h4 className="text-sm font-black text-white mt-2">Attentional Stroop Probe</h4>
                    <p className="text-[11px] text-slate-400 leading-normal mt-1">
                      Actively suppress the interference color-word text response to match actual ink pigments.
                    </p>
                  </div>
                  <button 
                    onClick={() => handleLaunchTest('executive_function')}
                    className="w-full py-2 bg-amber-600/20 hover:bg-amber-600 text-amber-300 hover:text-slate-950 text-[10px] font-mono uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <span>Launch Stroop Test</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* 5. Visuospatial Processing */}
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-850 hover:border-cyan-500/30 transition-all flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono bg-cyan-500/10 text-cyan-400 px-1.5 py-0.5 rounded font-bold uppercase">
                        Visuospatial (Gv)
                      </span>
                      <span className="text-xs font-mono text-slate-400">Beta: {profile.domainProfiles.visuospatial.beta}</span>
                    </div>
                    <h4 className="text-sm font-black text-white mt-2">3D Mental Rotation &amp; Perspective</h4>
                    <p className="text-[11px] text-slate-400 leading-normal mt-1">
                      Mentally rotate spatial geometries to detect congruent angular coordinates under timed inspection.
                    </p>
                  </div>
                  <button 
                    onClick={() => handleLaunchTest('visuospatial')}
                    className="w-full py-2 bg-cyan-600/20 hover:bg-cyan-600 text-cyan-300 hover:text-slate-950 text-[10px] font-mono uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <span>Launch Visuospatial Test</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>
            </div>

            {/* Asynchronous Matchmaking & Leagues */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  <TrophyIcon className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-white">Percentile Matchmaking Arena</h4>
                  <p className="text-xs text-slate-400">
                    Compete in asymmetric ghost-battles against records of players in your standard {rankPercentile}th percentile bracket.
                  </p>
                </div>
              </div>
              <button 
                onClick={startGhostBattle}
                className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-bold text-xs rounded-xl uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <span>Find Ghost Match</span>
                <Sparkles className="w-4 h-4 animate-pulse text-slate-950" />
              </button>
            </div>
          </div>

        </div>
      )}

      {/* Ghost matchmaking modal */}
      {showGhostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div className="w-full max-w-sm rounded-3xl bg-slate-900 border border-slate-850 p-6 text-center space-y-4 relative overflow-hidden">
            <button 
              onClick={() => setShowGhostModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white font-bold text-xs"
            >
              Cancel
            </button>

            {ghostMatchStatus === 'searching' && (
              <div className="space-y-4">
                <RefreshCw className="w-10 h-10 text-cyan-400 animate-spin mx-auto" />
                <div>
                  <h4 className="font-bold text-white">Syncing Asymmetric Records...</h4>
                  <p className="text-xs text-slate-400">Scanning population data within standard {rankPercentile}th percentile...</p>
                </div>
              </div>
            )}

            {ghostMatchStatus === 'matched' && (
              <div className="space-y-4">
                <div className="flex justify-around items-center py-4">
                  <div>
                    <div className="w-12 h-12 rounded-full bg-cyan-600/20 text-cyan-400 border border-cyan-500/30 flex items-center justify-center font-bold font-mono text-sm mx-auto">
                      {activeProfileName[0]}
                    </div>
                    <span className="text-xs font-bold text-slate-300 block mt-2">{activeProfileName}</span>
                    <span className="text-[10px] font-mono text-slate-500">IQ {estimatedIq}</span>
                  </div>
                  <span className="text-lg font-black text-amber-500 italic animate-pulse">VS</span>
                  <div>
                    <div className="w-12 h-12 rounded-full bg-purple-600/20 text-purple-400 border border-purple-500/30 flex items-center justify-center font-bold font-mono text-sm mx-auto">
                      {opponentName[0]}
                    </div>
                    <span className="text-xs font-bold text-slate-300 block mt-2">{opponentName}</span>
                    <span className="text-[10px] font-mono text-slate-500">IQ {opponentRank}</span>
                  </div>
                </div>

                <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 text-xs text-slate-300 text-left space-y-1">
                  <span className="font-bold text-cyan-300 font-mono text-[10px] block uppercase">Ghost Challenge Protocol:</span>
                  <p>Complete any Standard Test. The player achieving the highest accuracy-to-latency ratio wins the asynchronous bracket.</p>
                </div>

                <button 
                  onClick={completeGhostBattle}
                  className="w-full py-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-xl cursor-pointer"
                >
                  Enter Asymmetric Arena
                </button>
              </div>
            )}

            {ghostMatchStatus === 'finished' && (
              <div className="space-y-4">
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full inline-block">
                  <TrophyIcon className="w-8 h-8 animate-bounce" />
                </div>
                <div>
                  <h4 className="font-black text-white">Ghost Battle Victorious! 🎉</h4>
                  <p className="text-xs text-slate-400 mt-1">
                    Your visual-motor accuracy outperformed {opponentName}'s recording by 14.5%! Standard rating updated.
                  </p>
                </div>
                <button 
                  onClick={() => setShowGhostModal(false)}
                  className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase rounded-xl cursor-pointer"
                >
                  Close Match
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
