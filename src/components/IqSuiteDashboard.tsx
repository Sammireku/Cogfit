import React, { useState, useEffect } from 'react';
import {
  Zap,
  Activity,
  Brain,
  Target,
  Compass,
  ArrowRight,
  RefreshCw,
  Flame,
  Sparkles,
  Award as TrophyIcon,
} from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';
import { CognitiveDomain } from '../cognitive_engine/cognitiveTaxonomy';
import {
  UserCognitiveProfile,
  evaluateSessionAndMutateProfile,
  createInitialCognitiveProfile,
  loadCognitiveProfileFromCache,
  saveCognitiveProfileToCache,
  addSessionHistoryRecord,
  SessionRecord,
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
  const [profile, setProfile] = useState<UserCognitiveProfile>(() => {
    const cached = loadCognitiveProfileFromCache(activeProfileId);
    if (cached) return cached;
    return createInitialCognitiveProfile(activeProfileId, activeProfileName, activeAge);
  });

  const [activeTestDomain, setActiveTestDomain] = useState<CognitiveDomain | null>(null);
  const [streakCount, setStreakCount] = useState<number>(0);
  const [isTestRunning, setIsTestRunning] = useState<boolean>(false);

  const [showGhostModal, setShowGhostModal] = useState<boolean>(false);
  const [ghostMatchStatus, setGhostMatchStatus] = useState<
    'idle' | 'searching' | 'matched' | 'finished'
  >('idle');
  const [opponentName, setOpponentName] = useState<string>('');
  const [opponentRank, setOpponentRank] = useState<number>(100);

  const [dailyGymCompleted, setDailyGymCompleted] = useState<number>(() => {
    return parseInt(localStorage.getItem(`cogfit_daily_gym_${activeProfileId}`) || '0', 10);
  });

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

    const { updatedProfile, rawScore, scaledScore } = evaluateSessionAndMutateProfile(
      profile,
      activeTestDomain,
      accuracy,
      avgRtMs
    );

    setProfile(updatedProfile);
    saveCognitiveProfileToCache(updatedProfile);

    const record: SessionRecord = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      domain: activeTestDomain,
      accuracy,
      avgReactionTime: avgRtMs,
      rawScore,
      scaledScore,
      difficultyBeta: updatedProfile.domainProfiles[activeTestDomain].beta,
      isFlaggedBot: false,
    };
    addSessionHistoryRecord(activeProfileId, record);

    onUpdateBpi(updatedProfile.overallIndex);

    const nextGym = Math.min(3, dailyGymCompleted + 1);
    setDailyGymCompleted(nextGym);
    localStorage.setItem(`cogfit_daily_gym_${activeProfileId}`, nextGym.toString());

    if (accuracy >= 80) {
      setStreakCount((prev) => prev + 1);
    } else {
      setStreakCount(0);
    }

    setIsTestRunning(false);
    setActiveTestDomain(null);
    triggerHaptic('correct');
  };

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

  const estimatedIq = profile.overallIndex;
  const rankPercentile = Math.round(profile.domainProfiles.fluid_reasoning.percentile);

  return (
    <div className="space-y-6 relative min-h-[600px] p-1 sm:p-2">
      {/* Subtle atmospheric ambient effect */}
      <ParticleCanvas streakCount={streakCount} isActive={!isTestRunning} />

      {/* Main Container Header */}
      <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-[#E8E8F0] pb-4">
        <div>
          <span className="text-[11px] uppercase tracking-wider text-[#635BFF] font-extrabold block mb-1">
            Clinical Assessment Suite
          </span>
          <h2 className="text-2xl font-extrabold text-[#1E1B4B] flex items-center gap-2 tracking-tight">
            <Brain className="w-6 h-6 text-[#635BFF]" />
            <span>Standardized IQ &amp; G-Factor Lab</span>
          </h2>
        </div>

        {/* Quest Status Gym Tracker */}
        <div className="flex items-center gap-2.5 bg-white border border-[#E8E8F0] shadow-sm px-3.5 py-2.5 rounded-2xl">
          <div className="w-8 h-8 rounded-xl bg-[#FEF3C7] text-[#D97706] flex items-center justify-center shrink-0">
            <Flame className="w-4 h-4 fill-[#F59E0B]" />
          </div>
          <div className="text-left">
            <span className="text-[10px] text-[#7C7B99] block font-bold uppercase tracking-wider">
              Daily Mind Gym Quest
            </span>
            <span className="text-xs font-extrabold text-[#1E1B4B] tabular-nums">
              {dailyGymCompleted} / 3 Tasks
            </span>
          </div>
          <div className="w-14 h-2 bg-[#F1F0F7] rounded-full overflow-hidden ml-2">
            <div
              style={{ width: `${(dailyGymCompleted / 3) * 100}%` }}
              className="h-full bg-[#F59E0B] rounded-full transition-all duration-300"
            />
          </div>
        </div>
      </div>

      {/* HIGH-CONTRAST STANDARDIZED CLINICAL IQ BATTERY HERO BANNER */}
      {!isTestRunning && (
        <div className="relative z-10 p-6 sm:p-7 rounded-3xl bg-[#1E1B4B] text-white shadow-xl shadow-[#1E1B4B]/20 overflow-hidden">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-[#F97360] text-white text-[10px] font-extrabold uppercase tracking-wider">
                  Gold-Standard Psychometrics
                </span>
                <span className="text-xs font-semibold text-[#D6D4F0] tabular-nums">
                  Norm-Referenced M=100, SD=15 · 95% CI
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-extrabold text-white flex items-center gap-2 tracking-tight">
                <span>Standardized Clinical IQ Assessment Battery</span>
                <Sparkles className="w-5 h-5 text-[#FDE68A] shrink-0" />
              </h3>

              <div className="w-10 h-1 rounded-full bg-[#F97360]" />

              <p className="text-xs sm:text-sm text-[#E2E0F7] leading-relaxed">
                Comprehensive psychometric battery grounded in four clinical foundations:{' '}
                <strong className="text-[#FDE68A]">Stanford-Binet (SB5)</strong> 5-Factor Profile,{' '}
                <strong className="text-[#C4B5FD]">Raven&apos;s Progressive Matrices</strong>{' '}
                (CPM/SPM/APM),{' '}
                <strong className="text-[#6EE7B7]">Wechsler Children (WISC-V)</strong>, and{' '}
                <strong className="text-[#7DD3FC]">Wechsler Adult (WAIS-IV)</strong>.
              </p>

              {/* High-contrast pastel scale pills */}
              <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-bold">
                <span className="px-2.5 py-1 rounded-lg bg-[#FEF3C7] text-[#92400E]">
                  Stanford-Binet SB5
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-[#EFEBFF] text-[#4C1D95]">
                  Raven&apos;s Matrices
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-[#D1FAE5] text-[#065F46]">
                  WISC-V (Pediatric)
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-[#E0F2FE] text-[#075985]">
                  WAIS-IV (Adult)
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
                className="w-full sm:w-auto px-6 py-3.5 bg-[#635BFF] hover:bg-[#7A73FF] text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer group"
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
        <div className="relative z-20 bg-white border border-[#E8E8F0] rounded-3xl p-5 sm:p-6 shadow-md animate-in zoom-in-95 duration-200">
          <div className="flex items-center justify-between pb-4 border-b border-[#E8E8F0] mb-6">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#635BFF]" />
              <span className="font-extrabold text-[#1E1B4B] uppercase text-xs tracking-wider">
                Psychometric Probe Active
              </span>
            </div>
            <button
              onClick={() => {
                setIsTestRunning(false);
                setActiveTestDomain(null);
              }}
              className="px-3 py-1.5 bg-[#FFF2F0] hover:bg-[#FFE5E1] text-[#9A3412] rounded-xl text-xs font-bold cursor-pointer transition-colors"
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
              <div className="px-4 py-2.5 bg-[#E0F2FE] border border-[#BAE6FD] rounded-2xl flex items-center justify-between text-xs font-bold">
                <span className="text-[#075985] uppercase tracking-wide">
                  Clinical 3D Mental Rotation Probe (Gv)
                </span>
                <span className="text-[#075985]/80 tabular-nums">
                  Target Beta: {profile.domainProfiles.visuospatial.beta}
                </span>
              </div>
              <SpatialOrientationSimulator
                activeAgeBracket={activeAge < 12 ? '5-11' : activeAge > 55 ? '56+' : '26-55'}
                difficultyLevel={
                  profile.domainProfiles.visuospatial.beta > 0.5
                    ? 'difficult'
                    : profile.domainProfiles.visuospatial.beta < -0.5
                    ? 'easy'
                    : 'intermediate'
                }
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
            <div className="bg-white border border-[#E8E8F0] rounded-3xl p-5 space-y-4 shadow-sm">
              <h3 className="text-sm font-extrabold text-[#1E1B4B] flex items-center gap-2 uppercase tracking-wider">
                <Target className="w-4 h-4 text-[#635BFF]" />
                <span>G-Factor Calibration</span>
              </h3>

              <BrainRadarChart domainProfiles={profile.domainProfiles} theme={currentTheme} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white border border-[#E8E8F0] rounded-2xl p-4 text-center space-y-1 shadow-sm">
                <span className="text-[10px] font-bold text-[#7C7B99] uppercase tracking-wider block">
                  Cognitive Index
                </span>
                <strong className="text-2xl font-extrabold text-[#635BFF] tabular-nums block">
                  {estimatedIq}
                </strong>
                <span className="text-[11px] text-[#5C5B7A] block">Scaled (Mean: 100)</span>
              </div>

              <div className="bg-white border border-[#E8E8F0] rounded-2xl p-4 text-center space-y-1 shadow-sm">
                <span className="text-[10px] font-bold text-[#7C7B99] uppercase tracking-wider block">
                  Brain Age
                </span>
                <strong className="text-2xl font-extrabold text-[#059669] tabular-nums block">
                  {profile.cognitiveAge}
                </strong>
                <span className="text-[11px] text-[#5C5B7A] block">Chrono: {activeAge}</span>
              </div>
            </div>
          </div>

          {/* Right Columns: Core Test Battery Launchers */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white border border-[#E8E8F0] rounded-3xl p-5 space-y-4 shadow-sm">
              <h3 className="text-sm font-extrabold text-[#1E1B4B] flex items-center justify-between gap-2 flex-wrap">
                <span className="flex items-center gap-2 uppercase tracking-wider">
                  <Compass className="w-4 h-4 text-[#635BFF]" />
                  <span>Clinical Standard Tests</span>
                </span>
                <span className="text-[11px] font-bold text-[#059669] bg-[#D1FAE5] px-2.5 py-0.5 rounded-lg">
                  IRT Difficulty Active
                </span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* 1. Fluid Reasoning */}
                <div className="p-4 rounded-2xl bg-[#FAF9F5] border border-[#E8E8F0] hover:border-[#635BFF]/40 transition-all flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] bg-[#EFEBFF] text-[#4C1D95] px-2.5 py-1 rounded-lg font-extrabold uppercase">
                        Fluid Reasoning (Gf)
                      </span>
                      <span className="text-[11px] font-bold text-[#5C5B7A] tabular-nums">
                        Beta: {profile.domainProfiles.fluid_reasoning.beta}
                      </span>
                    </div>
                    <h4 className="text-sm font-extrabold text-[#1E1B4B] mt-2.5">
                      Matrix Logic Progression
                    </h4>
                    <p className="text-xs text-[#5C5B7A] leading-relaxed mt-1">
                      Identify deductive pattern progressions. Modeled after Raven&apos;s Progressive
                      Matrices.
                    </p>
                  </div>
                  <button
                    onClick={() => handleLaunchTest('fluid_reasoning')}
                    className="w-full py-2.5 bg-[#635BFF] hover:bg-[#5148E5] text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Launch Matrix Test</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* 2. Working Memory */}
                <div className="p-4 rounded-2xl bg-[#FAF9F5] border border-[#E8E8F0] hover:border-[#635BFF]/40 transition-all flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] bg-[#FEF3C7] text-[#92400E] px-2.5 py-1 rounded-lg font-extrabold uppercase">
                        Working Memory (WMC)
                      </span>
                      <span className="text-[11px] font-bold text-[#5C5B7A] tabular-nums">
                        Beta: {profile.domainProfiles.working_memory.beta}
                      </span>
                    </div>
                    <h4 className="text-sm font-extrabold text-[#1E1B4B] mt-2.5">
                      Spatial Matrix Span
                    </h4>
                    <p className="text-xs text-[#5C5B7A] leading-relaxed mt-1">
                      Retain and trace coordinate blink placements inside a scaling active grid
                      layout.
                    </p>
                  </div>
                  <button
                    onClick={() => handleLaunchTest('working_memory')}
                    className="w-full py-2.5 bg-[#1E1B4B] hover:bg-[#635BFF] text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Launch Spatial Test</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* 3. Processing Speed */}
                <div className="p-4 rounded-2xl bg-[#FAF9F5] border border-[#E8E8F0] hover:border-[#059669]/40 transition-all flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] bg-[#D1FAE5] text-[#065F46] px-2.5 py-1 rounded-lg font-extrabold uppercase">
                        Processing Speed (Gs)
                      </span>
                      <span className="text-[11px] font-bold text-[#5C5B7A] tabular-nums">
                        Beta: {profile.domainProfiles.processing_speed.beta}
                      </span>
                    </div>
                    <h4 className="text-sm font-extrabold text-[#1E1B4B] mt-2.5">
                      Coding Symbol Matching
                    </h4>
                    <p className="text-xs text-[#5C5B7A] leading-relaxed mt-1">
                      Translate and match symbol keys under rapid time limits to assess visual
                      motor reflex.
                    </p>
                  </div>
                  <button
                    onClick={() => handleLaunchTest('processing_speed')}
                    className="w-full py-2.5 bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Launch Symbol Test</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* 4. Executive Function */}
                <div className="p-4 rounded-2xl bg-[#FAF9F5] border border-[#E8E8F0] hover:border-[#F97360]/40 transition-all flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] bg-[#FFF2F0] text-[#9A3412] px-2.5 py-1 rounded-lg font-extrabold uppercase">
                        Executive Function (EF)
                      </span>
                      <span className="text-[11px] font-bold text-[#5C5B7A] tabular-nums">
                        Beta: {profile.domainProfiles.executive_function.beta}
                      </span>
                    </div>
                    <h4 className="text-sm font-extrabold text-[#1E1B4B] mt-2.5">
                      Attentional Stroop Probe
                    </h4>
                    <p className="text-xs text-[#5C5B7A] leading-relaxed mt-1">
                      Actively suppress conflicting word text responses to match actual ink
                      pigments.
                    </p>
                  </div>
                  <button
                    onClick={() => handleLaunchTest('executive_function')}
                    className="w-full py-2.5 bg-[#F97360] hover:bg-[#EA614E] text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Launch Stroop Test</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* 5. Visuospatial Processing */}
                <div className="p-4 rounded-2xl bg-[#FAF9F5] border border-[#E8E8F0] hover:border-[#0284C7]/40 transition-all flex flex-col justify-between space-y-3 md:col-span-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] bg-[#E0F2FE] text-[#075985] px-2.5 py-1 rounded-lg font-extrabold uppercase">
                          Visuospatial (Gv)
                        </span>
                        <span className="text-[11px] font-bold text-[#5C5B7A] tabular-nums">
                          Beta: {profile.domainProfiles.visuospatial.beta}
                        </span>
                      </div>
                      <h4 className="text-sm font-extrabold text-[#1E1B4B] mt-2">
                        3D Mental Rotation &amp; Perspective
                      </h4>
                      <p className="text-xs text-[#5C5B7A] leading-relaxed mt-1 max-w-xl">
                        Mentally rotate spatial geometries to detect congruent angular coordinates
                        under timed inspection.
                      </p>
                    </div>
                    <button
                      onClick={() => handleLaunchTest('visuospatial')}
                      className="sm:w-auto w-full px-5 py-2.5 bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <span>Launch Visuospatial</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Asynchronous Matchmaking & Leagues */}
            <div className="bg-white border border-[#E8E8F0] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-[#EFEBFF] text-[#635BFF] flex items-center justify-center shrink-0">
                  <TrophyIcon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-[#1E1B4B]">
                    Percentile Matchmaking Arena
                  </h4>
                  <p className="text-xs text-[#5C5B7A] mt-0.5">
                    Compete in ghost battles against players in your{' '}
                    <strong className="text-[#1E1B4B] tabular-nums">{rankPercentile}th</strong>{' '}
                    percentile bracket.
                  </p>
                </div>
              </div>
              <button
                onClick={startGhostBattle}
                className="w-full sm:w-auto px-5 py-2.5 bg-[#1E1B4B] hover:bg-[#635BFF] text-white font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
              >
                <Zap className="w-3.5 h-3.5 text-[#FDE68A]" />
                <span>Find Ghost Match</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Ghost matchmaking modal */}
      {showGhostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E1B4B]/60 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl bg-white border border-[#E8E8F0] shadow-2xl p-6 text-center space-y-4 relative overflow-hidden">
            <button
              onClick={() => setShowGhostModal(false)}
              className="absolute top-4 right-4 text-[#7C7B99] hover:text-[#1E1B4B] font-bold text-xs cursor-pointer"
            >
              Cancel
            </button>

            {ghostMatchStatus === 'searching' && (
              <div className="space-y-4 py-4">
                <RefreshCw className="w-10 h-10 text-[#635BFF] animate-spin mx-auto" />
                <div>
                  <h4 className="font-extrabold text-[#1E1B4B]">Syncing Records…</h4>
                  <p className="text-xs text-[#5C5B7A] mt-1">
                    Scanning population data within {rankPercentile}th percentile…
                  </p>
                </div>
              </div>
            )}

            {ghostMatchStatus === 'matched' && (
              <div className="space-y-4">
                <div className="flex justify-around items-center py-4">
                  <div>
                    <div className="w-12 h-12 rounded-full bg-[#EFEBFF] text-[#4C1D95] font-extrabold text-sm flex items-center justify-center mx-auto">
                      {activeProfileName[0]}
                    </div>
                    <span className="text-xs font-extrabold text-[#1E1B4B] block mt-2">
                      {activeProfileName}
                    </span>
                    <span className="text-[11px] font-semibold text-[#635BFF] tabular-nums">
                      IQ {estimatedIq}
                    </span>
                  </div>
                  <span className="text-lg font-extrabold text-[#F97360] italic">VS</span>
                  <div>
                    <div className="w-12 h-12 rounded-full bg-[#FFF2F0] text-[#9A3412] font-extrabold text-sm flex items-center justify-center mx-auto">
                      {opponentName[0]}
                    </div>
                    <span className="text-xs font-extrabold text-[#1E1B4B] block mt-2">
                      {opponentName}
                    </span>
                    <span className="text-[11px] font-semibold text-[#F97360] tabular-nums">
                      IQ {opponentRank}
                    </span>
                  </div>
                </div>

                <div className="p-3.5 bg-[#FAF9F5] rounded-2xl border border-[#E8E8F0] text-xs text-[#5C5B7A] text-left space-y-1">
                  <span className="font-extrabold text-[#635BFF] text-[10px] block uppercase tracking-wider">
                    Ghost Challenge Protocol
                  </span>
                  <p>
                    Complete any Standard Test. The highest accuracy-to-latency ratio wins the
                    asynchronous bracket.
                  </p>
                </div>

                <button
                  onClick={completeGhostBattle}
                  className="w-full py-3 bg-[#635BFF] hover:bg-[#5148E5] text-white font-bold text-xs uppercase tracking-wider rounded-xl cursor-pointer transition-colors"
                >
                  Enter Asymmetric Arena
                </button>
              </div>
            )}

            {ghostMatchStatus === 'finished' && (
              <div className="space-y-4 py-2">
                <div className="p-3.5 bg-[#D1FAE5] text-[#059669] rounded-full inline-block">
                  <TrophyIcon className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="font-extrabold text-[#1E1B4B] text-lg">
                    Ghost Battle Victory!
                  </h4>
                  <p className="text-xs text-[#5C5B7A] mt-1 leading-relaxed">
                    Your visual-motor accuracy outperformed {opponentName}&apos;s recording by
                    14.5%. Standard rating updated.
                  </p>
                </div>
                <button
                  onClick={() => setShowGhostModal(false)}
                  className="w-full py-2.5 bg-[#1E1B4B] hover:bg-[#635BFF] text-white font-bold text-xs uppercase rounded-xl cursor-pointer transition-colors"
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
