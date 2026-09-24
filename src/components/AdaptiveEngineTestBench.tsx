import React, { useState } from 'react';
import { ProfileType, GameTrialResult, AgeBracketKey } from '../types/godot';
import { AGE_BRACKETS } from '../data/profiles';
import { GLOBAL_STATE_MANAGER_GDSCRIPT } from '../data/godotCode';
import { GodotCodeViewer } from './GodotCodeViewer';
import { Cpu, Zap, Activity, AlertTriangle, TrendingUp, TrendingDown, RefreshCw, BarChart2 } from 'lucide-react';

interface AdaptiveEngineTestBenchProps {
  activeAgeBracket: AgeBracketKey;
  setActiveAgeBracket: (bracket: AgeBracketKey) => void;
  bpi: number;
  tier: number;
  history: GameTrialResult[];
  onRecordTrial: (isCorrect: boolean, latencyMs: number) => void;
  onResetEngine: () => void;
}

export const AdaptiveEngineTestBench: React.FC<AdaptiveEngineTestBenchProps> = ({
  activeAgeBracket,
  setActiveAgeBracket,
  bpi,
  tier,
  history,
  onRecordTrial,
  onResetEngine,
}) => {
  const profile = AGE_BRACKETS[activeAgeBracket];
  const [simLatency, setSimLatency] = useState<number>(850);

  // Compute calculated metrics
  const totalTrials = history.length;
  const correctTrials = history.filter((h) => h.isCorrect).length;
  const successRate = totalTrials > 0 ? (correctTrials / totalTrials) * 100 : 100;
  const avgLatency =
    totalTrials > 0
      ? Math.round(history.reduce((acc, curr) => acc + curr.reactionTimeMs, 0) / totalTrials)
      : 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <span className="text-xs font-semibold text-blue-400 tracking-wider uppercase">
              Section B: Singleton Engine Harness
            </span>
            <h2 className="text-2xl font-bold text-white mt-1">
              GlobalStateManager.gd Adaptive Difficulty &amp; Cognitive Profile Test Harness
            </h2>
            <p className="text-sm text-slate-400 mt-1 max-w-3xl">
              Simulate cognitive trials, latency spikes, and accuracy streaks to inspect live state mapping,
              rolling Brain Performance Index (BPI) formulas, and automatic difficulty tier adjustments.
            </p>
          </div>

          <button
            onClick={onResetEngine}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl transition-colors border border-slate-700 shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset History</span>
          </button>
        </div>

        {/* Live Singleton Metrics Dashboard */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 pt-6">
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <span className="text-[11px] text-slate-400 font-medium block">Active Profile</span>
            <span className="text-base font-bold text-white mt-1 block truncate">{profile.name}</span>
            <span className="text-[10px] text-slate-500 mt-0.5 block">{profile.ageRange}</span>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <span className="text-[11px] text-slate-400 font-medium block">BPI Index</span>
            <span className="text-2xl font-black font-mono text-emerald-400 mt-1 block">
              {Math.round(bpi)}
            </span>
            <span className="text-[10px] text-slate-500 mt-0.5 block">Scale 100 - 1000</span>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <span className="text-[11px] text-slate-400 font-medium block">Difficulty Tier</span>
            <span className="text-2xl font-black font-mono text-blue-400 mt-1 block">
              Tier {tier} <span className="text-xs text-slate-500 font-normal">/ 10</span>
            </span>
            <span className="text-[10px] text-slate-500 mt-0.5 block">Dynamic Auto-Scaling</span>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <span className="text-[11px] text-slate-400 font-medium block">Success Rate</span>
            <span className="text-2xl font-black font-mono text-amber-400 mt-1 block">
              {Math.round(successRate)}%
            </span>
            <span className="text-[10px] text-slate-500 mt-0.5 block">
              {correctTrials} / {totalTrials} Trials
            </span>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <span className="text-[11px] text-slate-400 font-medium block">Avg Latency</span>
            <span className="text-2xl font-black font-mono text-purple-400 mt-1 block">
              {avgLatency} <span className="text-xs font-normal text-slate-500">ms</span>
            </span>
            <span className="text-[10px] text-slate-500 mt-0.5 block">Reaction Speed</span>
          </div>
        </div>
      </div>

      {/* Simulator Control Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl lg:col-span-1">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-400" />
            Simulate Trial Feed
          </h3>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Reaction Latency Simulator: <span className="text-blue-400 font-mono font-bold">{simLatency} ms</span>
              </label>
              <input
                type="range"
                min="300"
                max="3000"
                step="50"
                value={simLatency}
                onChange={(e) => setSimLatency(Number(e.target.value))}
                className="w-full accent-blue-500 bg-slate-800 rounded-lg h-2 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
                <span>300ms (Fast)</span>
                <span>1500ms (Medium)</span>
                <span>3000ms (Spike)</span>
              </div>
            </div>

            <div className="pt-2 space-y-2">
              <button
                onClick={() => onRecordTrial(true, simLatency)}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 shadow"
              >
                <TrendingUp className="w-4 h-4" />
                <span>Simulate SUCCESS Trial ({simLatency}ms)</span>
              </button>

              <button
                onClick={() => onRecordTrial(false, simLatency)}
                className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 shadow"
              >
                <TrendingDown className="w-4 h-4" />
                <span>Simulate ERROR Trial ({simLatency}ms)</span>
              </button>
            </div>
          </div>

          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800/80 space-y-2 text-xs">
            <span className="font-bold text-slate-200 block">GDScript Scaling Rules:</span>
            <ul className="text-slate-400 space-y-1 text-[11px] list-disc pl-4">
              <li>
                <strong className="text-emerald-400">Upgrade (+1 Tier):</strong> 3+ consecutive correct trials &amp; success rate &ge; 90%
              </li>
              <li>
                <strong className="text-red-400">Downgrade (-1 Tier):</strong> {profile.id === 'ADULTS' ? '2' : '4'} consecutive failures OR latency &gt; 1.8x limit
              </li>
            </ul>
          </div>
        </div>

        {/* Dynamic Variable Inspector */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl lg:col-span-2">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-400" />
            GDScript State Variables (Live Output)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2 font-mono text-xs">
              <span className="text-slate-500 text-[10px] block font-sans font-semibold uppercase">
                get_current_grid_size()
              </span>
              <span className="text-xl font-bold text-emerald-400 block">
                {profile.gridSize + (tier >= 8 ? 1 : 0)} × {profile.gridSize + (tier >= 8 ? 1 : 0)}
              </span>
              <span className="text-[11px] text-slate-400 font-sans block">
                Base: {profile.gridSize}x{profile.gridSize} {tier >= 8 ? '(+1 Tier 8+ bonus)' : ''}
              </span>
            </div>

            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2 font-mono text-xs">
              <span className="text-slate-500 text-[10px] block font-sans font-semibold uppercase">
                get_current_time_limit()
              </span>
              <span className="text-xl font-bold text-blue-400 block">
                {(profile.stroopTimeLimit * Math.max(0.6, 1.0 - (tier - 5) * 0.05)).toFixed(2)}s
              </span>
              <span className="text-[11px] text-slate-400 font-sans block">
                Base: {profile.stroopTimeLimit}s (Tier modifier applied)
              </span>
            </div>
          </div>

          {/* Trial History Stream Table */}
          <div className="pt-2">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              Rolling Trial Stream (Last {history.length} Events)
            </h4>
            <div className="bg-slate-950 rounded-xl border border-slate-800 overflow-hidden max-h-48 overflow-y-auto font-mono text-xs">
              {history.length === 0 ? (
                <div className="p-4 text-center text-slate-500 italic text-[11px]">
                  No trials recorded yet. Play a game or click buttons above!
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-900 text-slate-400 text-[11px] border-b border-slate-800">
                    <tr>
                      <th className="p-2">#</th>
                      <th className="p-2">Result</th>
                      <th className="p-2">Latency</th>
                      <th className="p-2">Profile</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {history.map((trial, idx) => (
                      <tr key={idx} className="hover:bg-slate-900/50">
                        <td className="p-2 text-slate-500">{idx + 1}</td>
                        <td className="p-2">
                          {trial.isCorrect ? (
                            <span className="text-emerald-400 font-bold">✓ CORRECT</span>
                          ) : (
                            <span className="text-red-400 font-bold">✗ ERROR</span>
                          )}
                        </td>
                        <td className="p-2 text-slate-300">{trial.reactionTimeMs} ms</td>
                        <td className="p-2 text-slate-400">{activeAgeBracket}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Complete GDScript Code File */}
      <GodotCodeViewer
        filename="scripts/GlobalStateManager.gd"
        code={GLOBAL_STATE_MANAGER_GDSCRIPT}
        language="gdscript"
        description="Section B Engine Singleton: Profile registration, dynamic difficulty scaling algorithm, and state mapping."
      />
    </div>
  );
};
