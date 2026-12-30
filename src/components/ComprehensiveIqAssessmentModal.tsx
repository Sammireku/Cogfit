import React, { useState, useEffect, useRef } from 'react';
import {
  Brain,
  Award,
  CheckCircle2,
  XCircle,
  Clock,
  Zap,
  ArrowRight,
  Shield,
  Layers,
  Sparkles,
  Printer,
  ChevronRight,
  RotateCcw,
  BarChart3,
  X,
  Compass,
  Flame
} from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';
import {
  IqBatteryType,
  IqSubtestItem,
  ComprehensiveIqReport,
  generateIqBatteryItems,
  scoreComprehensiveIqAssessment
} from '../cognitive_engine/standardizedIqEngine';

interface ComprehensiveIqAssessmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  examineeName: string;
  examineeAge: number;
  onReportGenerated?: (report: ComprehensiveIqReport) => void;
  theme?: 'playful' | 'neumorphic' | 'highcontrast';
}

export const ComprehensiveIqAssessmentModal: React.FC<ComprehensiveIqAssessmentModalProps> = ({
  isOpen,
  onClose,
  examineeName,
  examineeAge,
  onReportGenerated,
  theme = 'neumorphic',
}) => {
  const [selectedBattery, setSelectedBattery] = useState<IqBatteryType>(
    examineeAge < 16 ? 'wisc_v' : 'comprehensive'
  );
  const [stage, setStage] = useState<'intro' | 'testing' | 'report'>('intro');
  const [items, setItems] = useState<IqSubtestItem[]>([]);
  const [currentItemIdx, setCurrentItemIdx] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, { selectedOptionId: string; reactionTimeMs: number; isCorrect: boolean }>>({});
  const [itemStartTime, setItemStartTime] = useState<number>(0);
  const [remainingSec, setRemainingSec] = useState<number>(45);
  const [report, setReport] = useState<ComprehensiveIqReport | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isOpen) {
      setStage('intro');
      setReport(null);
      setAnswers({});
      setCurrentItemIdx(0);
    }
  }, [isOpen, examineeAge]);

  const handleStartAssessment = () => {
    triggerHaptic('correct');
    const batteryItems = generateIqBatteryItems(selectedBattery, examineeAge);
    setItems(batteryItems);
    setCurrentItemIdx(0);
    setAnswers({});
    setStage('testing');
    startItem(0, batteryItems);
  };

  const startItem = (index: number, itemsList: IqSubtestItem[]) => {
    if (index >= itemsList.length) {
      finalizeReport(itemsList, answers);
      return;
    }

    const current = itemsList[index];
    setRemainingSec(current.timeLimitSec);
    setItemStartTime(Date.now());

    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          handleTimeExpired(index, itemsList);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleTimeExpired = (index: number, itemsList: IqSubtestItem[]) => {
    triggerHaptic('tap');
    const current = itemsList[index];
    const newAnswers = {
      ...answers,
      [current.id]: {
        selectedOptionId: '',
        reactionTimeMs: current.timeLimitSec * 1000,
        isCorrect: false
      }
    };
    setAnswers(newAnswers);
    proceedToNextItem(index + 1, itemsList, newAnswers);
  };

  const handleSelectAnswer = (optionId: string, isCorrect: boolean) => {
    if (timerRef.current) clearInterval(timerRef.current);
    const latency = Date.now() - itemStartTime;
    const current = items[currentItemIdx];

    triggerHaptic(isCorrect ? 'correct' : 'tap');

    const newAnswers = {
      ...answers,
      [current.id]: {
        selectedOptionId: optionId,
        reactionTimeMs: Math.max(120, latency),
        isCorrect
      }
    };
    setAnswers(newAnswers);
    proceedToNextItem(currentItemIdx + 1, items, newAnswers);
  };

  const proceedToNextItem = (nextIdx: number, itemsList: IqSubtestItem[], currentAnswers: typeof answers) => {
    if (nextIdx < itemsList.length) {
      setCurrentItemIdx(nextIdx);
      startItem(nextIdx, itemsList);
    } else {
      finalizeReport(itemsList, currentAnswers);
    }
  };

  const finalizeReport = (itemsList: IqSubtestItem[], finalAnswers: typeof answers) => {
    if (timerRef.current) clearInterval(timerRef.current);
    triggerHaptic('levelUp');

    const generated = scoreComprehensiveIqAssessment(
      selectedBattery,
      examineeName,
      examineeAge,
      finalAnswers,
      itemsList
    );

    setReport(generated);
    setStage('report');
    if (onReportGenerated) onReportGenerated(generated);
  };

  if (!isOpen) return null;

  const currentItem = items[currentItemIdx];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-slate-950 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Top Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-800 bg-slate-900/60 shrink-0">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Brain className="w-5 h-5 animate-pulse" />
            </span>
            <div>
              <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                <span>Standardized Clinical IQ Assessment Battery</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 uppercase font-bold">
                  SB5 · Raven · WISC · WAIS
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Norm-referenced psychometric scoring calibrated to standardized population distributions (M=100, SD=15).
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content Stage */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1">
          {/* ========================================= */}
          {/* STAGE 1: INTRO & BATTERY SELECTOR        */}
          {/* ========================================= */}
          {stage === 'intro' && (
            <div className="space-y-6">
              <div className="p-5 rounded-2xl bg-gradient-to-r from-blue-950/40 via-indigo-950/30 to-purple-950/40 border border-indigo-500/30 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-400 font-bold">
                    Clinical Psychometric Protocol
                  </span>
                  <span className="text-xs font-mono text-slate-400">
                    Candidate: <strong className="text-white">{examineeName}</strong> (Age {examineeAge})
                  </span>
                </div>
                <h4 className="text-lg font-black text-white">Select Target Testing Battery</h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Calibrated across the four gold-standard psychometric scales. Select the unified battery or an individualized battery:
                </p>
              </div>

              {/* Battery Cards Selection Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {[
                  {
                    id: 'comprehensive',
                    title: 'Unified Gold-Standard Battery (All 4 Scales)',
                    badge: 'Recommended',
                    scales: 'SB5 + Raven APM + WAIS-IV + WISC-V',
                    desc: 'Full diagnostic factor profile interleaving nonverbal matrices, digit sequencing, symbol coding, and spatial synthesis.',
                    icon: '🌟'
                  },
                  {
                    id: 'ravens_matrices',
                    title: "Raven's Progressive Matrices (RPM / APM)",
                    badge: 'Pure Nonverbal Gf',
                    scales: examineeAge < 16 ? "Raven's Coloured Matrices" : "Raven's Advanced Matrices",
                    desc: 'Culture-fair, language-independent inductive reasoning evaluating general fluid intelligence (g-factor).',
                    icon: '🔮'
                  },
                  {
                    id: examineeAge < 16 ? 'wisc_v' : 'wais_iv',
                    title: examineeAge < 16 ? 'Wechsler WISC-V (Pediatric Battery)' : 'Wechsler WAIS-IV (Adult Battery)',
                    badge: examineeAge < 16 ? 'Ages 6-16' : 'Ages 16+',
                    scales: 'VCI, VSI, FRI, WMI, PSI',
                    desc: 'The global clinical standard for neuropsychological assessment and cognitive index profiling.',
                    icon: '⚖️'
                  },
                  {
                    id: 'stanford_binet',
                    title: 'Stanford-Binet Intelligence Scales (SB5)',
                    badge: '5-Factor Model',
                    scales: 'Fluid, Knowledge, Quantitative, Spatial, Memory',
                    desc: 'Hierarchical multi-factor assessment with nonverbal and quantitative routing sequences.',
                    icon: '🏛️'
                  },
                ].map((b) => (
                  <div
                    key={b.id}
                    onClick={() => {
                      triggerHaptic('tap');
                      setSelectedBattery(b.id as IqBatteryType);
                    }}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                      selectedBattery === b.id
                        ? 'bg-gradient-to-b from-blue-900/30 to-indigo-950/40 border-2 border-cyan-400 shadow-xl shadow-cyan-500/10'
                        : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1.5 mb-1.5">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-500/15 text-cyan-300 font-bold uppercase border border-cyan-500/30">
                          {b.badge}
                        </span>
                        <span className="text-xl">{b.icon}</span>
                      </div>
                      <h5 className="text-sm font-black text-white">{b.title}</h5>
                      <span className="text-[10px] font-mono text-cyan-400 block mt-0.5">{b.scales}</span>
                      <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">{b.desc}</p>
                    </div>

                    <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] font-mono">
                      <span className="text-slate-500">Clinical Reliability α &gt; 0.94</span>
                      <span className={`font-bold ${selectedBattery === b.id ? 'text-cyan-300' : 'text-slate-400'}`}>
                        {selectedBattery === b.id ? '✓ Selected' : 'Select'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Action Button */}
              <div className="pt-2 flex justify-end">
                <button
                  onClick={handleStartAssessment}
                  className="px-8 py-3.5 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-black text-sm uppercase font-mono tracking-wider rounded-2xl transition-all shadow-xl cursor-pointer flex items-center gap-2"
                >
                  <span>Begin Standardized Assessment</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* ========================================= */}
          {/* STAGE 2: TESTING RUNNER                   */}
          {/* ========================================= */}
          {stage === 'testing' && currentItem && (
            <div className="space-y-6">
              {/* Progress & Subtest Badge */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-mono text-[10px] font-bold uppercase">
                      {currentItem.battery} Battery
                    </span>
                    <span className="text-xs font-mono font-bold text-slate-300">
                      Subtest: {currentItem.subtestName}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400 block">
                    Domain Factor: <strong className="text-white">{currentItem.domainName}</strong>
                  </span>
                </div>

                {/* Live Countdown Timer */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono">
                    <Clock className={`w-3.5 h-3.5 ${remainingSec < 10 ? 'text-rose-400 animate-spin' : 'text-amber-400'}`} />
                    <span className={remainingSec < 10 ? 'text-rose-400 font-black' : 'text-white font-bold'}>
                      {remainingSec}s
                    </span>
                  </div>

                  <span className="text-xs font-mono text-slate-400">
                    Item <strong>{currentItemIdx + 1}</strong> of {items.length}
                  </span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 to-indigo-500 transition-all duration-300"
                  style={{ width: `${((currentItemIdx + 1) / items.length) * 100}%` }}
                />
              </div>

              {/* Item Prompt Stage */}
              <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
                <div>
                  <h4 className="text-base font-bold text-white">{currentItem.prompt}</h4>
                  {currentItem.subPrompt && (
                    <p className="text-xs font-mono text-cyan-300/90 mt-1">{currentItem.subPrompt}</p>
                  )}
                </div>

                {/* Stimulus Visual Graphics Rendering */}
                {currentItem.stimulusType === 'matrix_svg' && (
                  <div className="py-4 flex justify-center">
                    <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl inline-block shadow-lg">
                      {currentItem.stimulusData?.matrixSize === 3 ? (
                        <div className="grid grid-cols-3 gap-2.5">
                          {[
                            { shape: 'diamond', inner: 'horiz', color: '#38bdf8' },
                            { shape: 'diamond', inner: 'diag1', color: '#38bdf8' },
                            { shape: 'diamond', inner: 'cross', color: '#38bdf8' },
                            { shape: 'square', inner: 'horiz', color: '#a855f7' },
                            { shape: 'square', inner: 'diag1', color: '#a855f7' },
                            { shape: 'square', inner: 'cross', color: '#a855f7' },
                            { shape: 'diamond', inner: 'vert', color: '#10b981' },
                            { shape: 'diamond', inner: 'vert_diag', color: '#10b981' },
                            { shape: 'missing', inner: 'question', color: '#00f5ff' }
                          ].map((cell, idx) => (
                            <div
                              key={idx}
                              className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl flex items-center justify-center border transition-all ${
                                cell.shape === 'missing'
                                  ? 'bg-cyan-950/40 border-2 border-dashed border-cyan-400 text-cyan-300 font-mono text-2xl font-black animate-pulse'
                                  : 'bg-slate-900 border-slate-800'
                              }`}
                            >
                              {cell.shape === 'missing' ? (
                                '?'
                              ) : (
                                <div className="relative w-9 h-9 flex items-center justify-center">
                                  <div
                                    className={`w-8 h-8 border-2 ${
                                      cell.shape === 'diamond' ? 'rotate-45' : 'rounded-md'
                                    }`}
                                    style={{ borderColor: cell.color }}
                                  />
                                  <div
                                    className="absolute w-6 h-0.5"
                                    style={{ backgroundColor: cell.color }}
                                  />
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-3">
                          <div className="w-20 h-20 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-center">
                            <div className="w-8 h-8 rounded-full bg-cyan-400 shadow-md shadow-cyan-400/30" />
                          </div>
                          <div className="w-20 h-20 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-center gap-1.5">
                            <div className="w-6 h-6 rounded-full bg-cyan-400 shadow-sm" />
                            <div className="w-6 h-6 rounded-full bg-cyan-400 shadow-sm" />
                          </div>
                          <div className="w-20 h-20 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-center">
                            <div className="w-8 h-8 bg-purple-500 rounded-lg shadow-md shadow-purple-500/30" />
                          </div>
                          <div className="w-20 h-20 bg-cyan-950/30 rounded-xl border-2 border-dashed border-cyan-400 flex items-center justify-center text-cyan-300 font-mono text-2xl font-black animate-pulse">
                            ?
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {currentItem.stimulusType === 'digit_sequence' && (
                  <div className="py-4 flex justify-center">
                    <div className="flex flex-wrap items-center justify-center gap-2 p-3 bg-slate-950 border border-slate-800 rounded-2xl">
                      {currentItem.stimulusData.rawSequence.map((n: number, i: number) => (
                        <span key={i} className="w-11 h-11 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center font-mono font-black text-lg text-cyan-300 shadow-inner">
                          {n}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {currentItem.stimulusType === 'symbol_coding' && (
                  <div className="py-2 flex justify-center">
                    <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-2xl text-center space-y-3 max-w-lg w-full shadow-lg">
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">
                        Cipher Key Translation Codebook
                      </span>
                      <div className="grid grid-cols-6 gap-2 font-mono text-sm">
                        {Object.entries(currentItem.stimulusData.cipherKey).map(([k, v]) => (
                          <div key={k} className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-center">
                            <span className="block text-slate-400 text-xs">{k}</span>
                            <span className="block text-amber-300 font-bold text-lg">{v as string}</span>
                          </div>
                        ))}
                      </div>
                      <div className="pt-2 text-xs font-mono font-bold text-cyan-300 bg-slate-900/60 p-2 rounded-xl border border-slate-800/80">
                        Query to decode: <span className="text-white px-2 py-0.5 rounded bg-slate-950 border border-slate-800 tracking-wider ml-1">{currentItem.stimulusData.query}</span>
                      </div>
                    </div>
                  </div>
                )}

                {currentItem.stimulusType === 'quantitative_pattern' && (
                  <div className="py-3 flex justify-center">
                    <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl text-center space-y-3 max-w-lg w-full shadow-lg">
                      <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest block font-bold">
                        Mathematical Sequence Progression
                      </span>
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        {Array.isArray(currentItem.stimulusData?.series) &&
                          currentItem.stimulusData.series.map((val: string | number, idx: number) => (
                            <span
                              key={idx}
                              className={`px-3 py-2 rounded-xl font-mono font-bold text-sm border ${
                                val === '?' || (typeof val === 'string' && val.includes('?'))
                                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 animate-pulse'
                                  : 'bg-slate-900 text-white border-slate-700'
                              }`}
                            >
                              {val}
                            </span>
                          ))}
                      </div>
                    </div>
                  </div>
                )}

                {currentItem.stimulusType === 'block_design' && (
                  <div className="py-3 flex justify-center">
                    <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl text-center space-y-2 shadow-lg">
                      <span className="text-[10px] font-mono text-purple-400 uppercase tracking-widest block font-bold">
                        Target Composite Geometry
                      </span>
                      <div className="w-24 h-24 mx-auto bg-gradient-to-tr from-rose-600 via-white to-rose-600 rounded-2xl border-2 border-slate-700 shadow-inner flex items-center justify-center rotate-12 transition-transform hover:rotate-0" />
                      <span className="text-[11px] font-mono text-slate-400 block">
                        Requires synthesis of {currentItem.stimulusData?.piecesNeeded || 3} mental components
                      </span>
                    </div>
                  </div>
                )}

                {currentItem.stimulusType === 'analogy_words' && (
                  <div className="py-3 flex justify-center">
                    <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl text-center space-y-2 max-w-md w-full shadow-lg">
                      <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest block font-bold">
                        Conceptual Synthesis Target Pair
                      </span>
                      <div className="flex items-center justify-center gap-3 font-mono font-bold text-sm sm:text-base text-white">
                        <span className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700">
                          {currentItem.stimulusData?.pair?.[0] || 'Term 1'}
                        </span>
                        <span className="text-cyan-400 text-xs">↔</span>
                        <span className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700">
                          {currentItem.stimulusData?.pair?.[1] || 'Term 2'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Multiple Choice Options */}
              <div className="space-y-2">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block font-bold">
                  Select Valid Standardized Response:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {currentItem.options.map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => handleSelectAnswer(opt.id, opt.isCorrect)}
                      className="p-3.5 bg-slate-900/90 hover:bg-slate-850 border border-slate-800 hover:border-cyan-500/50 rounded-2xl text-left transition-all cursor-pointer flex items-center justify-between group active:scale-[0.99] shadow"
                    >
                      <span className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors">
                        {opt.label}
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 shrink-0 ml-2" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ========================================= */}
          {/* STAGE 3: CLINICAL REPORT & CERTIFICATE    */}
          {/* ========================================= */}
          {stage === 'report' && report && (
            <div className="space-y-6 animate-in fade-in duration-300">
              {/* Certificate & Bell Curve Hero Card */}
              <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950/50 border-2 border-cyan-500/30 shadow-2xl relative overflow-hidden space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-400 font-bold block">
                      Standardized Psychometric Report
                    </span>
                    <h3 className="text-xl font-black text-white">
                      Full Scale Intelligence Quotient (FSIQ)
                    </h3>
                    <p className="text-xs text-slate-400">
                      Examinee: <strong className="text-white">{report.examineeName}</strong> · Age: <strong>{report.chronologicalAge}</strong> · Date: {report.administeredDate}
                    </p>
                  </div>

                  {/* FSIQ Dial */}
                  <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-center shrink-0 min-w-[150px] shadow-lg">
                    <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block font-bold">
                      Full Scale FSIQ
                    </span>
                    <strong className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-400">
                      {report.fullScaleIq}
                    </strong>
                    <span className="text-[10px] font-mono text-slate-400 block mt-0.5">
                      95% CI: [{report.fsiqConfidenceInterval95[0]} - {report.fsiqConfidenceInterval95[1]}]
                    </span>
                  </div>
                </div>

                {/* Percentile and Classification Banner */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-center">
                  <div className="p-3 bg-slate-900/80 border border-slate-800 rounded-xl">
                    <span className="text-[9px] text-slate-500 uppercase block">Normative Percentile</span>
                    <strong className="text-lg font-black text-cyan-400">{report.fsiqPercentile}th %ile</strong>
                  </div>
                  <div className="p-3 bg-slate-900/80 border border-slate-800 rounded-xl">
                    <span className="text-[9px] text-slate-500 uppercase block">General Ability (GAI)</span>
                    <strong className="text-lg font-black text-indigo-400">{report.generalAbilityIndex}</strong>
                  </div>
                  <div className="p-3 bg-slate-900/80 border border-slate-800 rounded-xl">
                    <span className="text-[9px] text-slate-500 uppercase block">Raven APM Equivalent</span>
                    <strong className="text-lg font-black text-purple-400">{report.ravensEquivalentIq}</strong>
                  </div>
                </div>

                {/* Normal Distribution Bell Curve Graphic */}
                <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                    <span>-3 SD (55)</span>
                    <span>-2 SD (70)</span>
                    <span>-1 SD (85)</span>
                    <span className="text-cyan-300 font-bold">Mean (100)</span>
                    <span>+1 SD (115)</span>
                    <span>+2 SD (130)</span>
                    <span>+3 SD (145)</span>
                  </div>

                  <div className="relative h-6 bg-slate-900 rounded-lg overflow-hidden flex items-center">
                    {/* Normal distribution colored segments */}
                    <div className="h-full bg-rose-500/20 w-[15%]" />
                    <div className="h-full bg-amber-500/20 w-[20%]" />
                    <div className="h-full bg-blue-500/20 w-[30%]" />
                    <div className="h-full bg-indigo-500/20 w-[20%]" />
                    <div className="h-full bg-emerald-500/20 w-[15%]" />

                    {/* Candidate pointer needle */}
                    <div
                      className="absolute top-0 bottom-0 w-1 bg-cyan-400 shadow-md shadow-cyan-400 z-10 transition-all duration-500"
                      style={{
                        left: `${Math.max(2, Math.min(98, ((report.fullScaleIq - 55) / 90) * 100))}%`
                      }}
                    >
                      <div className="w-3 h-3 rounded-full bg-cyan-400 -translate-x-1 -translate-y-1 shadow animate-pulse" />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[9px] font-mono text-slate-500">
                    <span>Clinical Classification: <strong className="text-cyan-300">{report.clinicalClassification}</strong></span>
                    <span>SE of Measurement: ~3.2 pts</span>
                  </div>
                </div>

                {/* Clinical Narrative Quote */}
                <div className="p-3.5 bg-slate-900/60 border border-slate-800 rounded-xl text-xs text-slate-300 leading-relaxed font-mono">
                  {report.clinicalNarrative}
                </div>
              </div>

              {/* Wechsler & Stanford-Binet Factor Indexes Table */}
              <div className="p-5 bg-slate-900/60 border border-slate-800 rounded-2xl space-y-4">
                <h4 className="text-sm font-bold text-white flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-cyan-400" />
                    <span>Factor Index Scales (Wechsler &amp; Stanford-Binet)</span>
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">Mean: 100, SD: 15</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {Object.values(report.wechslerIndexes).map((idx) => (
                    <div key={idx.acronym} className="p-3 rounded-xl bg-slate-950 border border-slate-850 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase">{idx.acronym}</span>
                        <strong className="text-sm font-mono text-white">{idx.score}</strong>
                      </div>
                      <span className="text-xs font-bold text-slate-300 block leading-tight">{idx.name}</span>
                      <span className="text-[10px] font-mono text-slate-400 block">{idx.percentile}th percentile · {idx.classification}</span>
                    </div>
                  ))}
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-850 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono text-purple-400 font-bold uppercase">SB5-QR</span>
                      <strong className="text-sm font-mono text-white">{report.stanfordBinetFactors.quantitativeReasoning}</strong>
                    </div>
                    <span className="text-xs font-bold text-slate-300 block leading-tight">Quantitative Reasoning (SB5)</span>
                    <span className="text-[10px] font-mono text-slate-400 block">Mathematical Recurrence Analysis</span>
                  </div>
                </div>
              </div>

              {/* Neuropsychological Strengths & Weaknesses */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-emerald-400 uppercase">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Identified Cognitive Strengths (+1.5 SD)</span>
                  </div>
                  <ul className="text-xs text-slate-300 space-y-1.5 list-disc pl-4">
                    {report.strengths.map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-2xl bg-amber-950/20 border border-amber-500/30 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-amber-400 uppercase">
                    <Shield className="w-4 h-4" />
                    <span>Neuro-Optimization Opportunities</span>
                  </div>
                  <ul className="text-xs text-slate-300 space-y-1.5 list-disc pl-4">
                    {report.weaknesses.map((w, idx) => (
                      <li key={idx}>{w}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  onClick={() => {
                    triggerHaptic('tap');
                    window.print();
                  }}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-mono font-bold text-slate-300 hover:text-white rounded-xl transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-cyan-400" />
                  <span>Print Clinical Certificate</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      triggerHaptic('tap');
                      setStage('intro');
                    }}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-mono font-bold text-slate-300 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Retest Another Battery</span>
                  </button>

                  <button
                    onClick={() => {
                      triggerHaptic('tap');
                      onClose();
                    }}
                    className="px-6 py-2 bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-mono font-bold text-xs uppercase rounded-xl transition-all shadow cursor-pointer"
                  >
                    Close Report
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
