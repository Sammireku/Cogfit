import React, { useState } from 'react';
import { Smartphone, Monitor, Tablet, CheckCircle, ShieldAlert, Layers } from 'lucide-react';

interface AspectPreset {
  id: string;
  name: string;
  aspectRatio: string;
  deviceType: 'desktop' | 'tablet' | 'phone';
  widthPx: number;
  heightPx: number;
  hasNotch: boolean;
  description: string;
}

const PRESETS: AspectPreset[] = [
  {
    id: 'phone-tall',
    name: 'Tall Smartphone (19.5:9)',
    aspectRatio: '19.5:9',
    deviceType: 'phone',
    widthPx: 320,
    heightPx: 693,
    hasNotch: true,
    description: 'Modern iPhone / Android with top notch camera cutout & bottom safe swipe bar.',
  },
  {
    id: 'tablet-43',
    name: 'Tablet (4:3)',
    aspectRatio: '4:3',
    deviceType: 'tablet',
    widthPx: 480,
    heightPx: 640,
    hasNotch: false,
    description: 'Wider aspect ratio where canvas_items expand adds side margins without cropping core puzzles.',
  },
  {
    id: 'desktop-169',
    name: 'Desktop (16:9)',
    aspectRatio: '16:9',
    deviceType: 'desktop',
    widthPx: 640,
    heightPx: 360,
    hasNotch: false,
    description: 'Landscape window viewport; AspectRatioContainer anchors 1080x1920 portrait puzzle in center.',
  },
  {
    id: 'ultrawide-219',
    name: 'Ultrawide Desktop (21:9)',
    aspectRatio: '21:9',
    deviceType: 'desktop',
    widthPx: 700,
    heightPx: 300,
    hasNotch: false,
    description: 'Extreme width stretch test ensuring zero distortion or stretched vector buttons.',
  },
];

export const GodotViewportSimulator: React.FC = () => {
  const [selectedPreset, setSelectedPreset] = useState<AspectPreset>(PRESETS[0]);
  const [showNodeBounds, setShowNodeBounds] = useState(true);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <span className="text-xs font-semibold text-blue-400 tracking-wider uppercase">
              Godot 4 Multi-Device Viewport Simulator
            </span>
            <h2 className="text-2xl font-bold text-white mt-1">
              Cross-Platform Control Node Anchor &amp; Aspect Ratio Visualizer
            </h2>
            <p className="text-sm text-slate-400 mt-1 max-w-3xl">
              Test how Godot&apos;s <code className="font-mono text-emerald-400">canvas_items</code> stretch mode and <code className="font-mono text-amber-400">expand</code> aspect setting dynamically reposition Control nodes across diverse screen sizes.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs font-medium text-slate-300 flex items-center gap-2 bg-slate-950 px-3 py-2 rounded-xl border border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={showNodeBounds}
                onChange={(e) => setShowNodeBounds(e.target.checked)}
                className="accent-blue-500 rounded"
              />
              <span>Show Control Node Boundaries</span>
            </label>
          </div>
        </div>

        {/* Preset Selectors */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-6">
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              onClick={() => setSelectedPreset(preset)}
              className={`p-3.5 rounded-xl border text-left transition-all ${
                selectedPreset.id === preset.id
                  ? 'bg-blue-600/20 border-blue-500 text-white shadow'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold font-mono text-blue-400">{preset.aspectRatio}</span>
                {preset.deviceType === 'phone' && <Smartphone className="w-4 h-4 text-slate-400" />}
                {preset.deviceType === 'tablet' && <Tablet className="w-4 h-4 text-slate-400" />}
                {preset.deviceType === 'desktop' && <Monitor className="w-4 h-4 text-slate-400" />}
              </div>
              <span className="text-xs font-bold block mt-1 text-slate-200">{preset.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Simulated Screen Viewport Box */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-8 shadow-2xl flex flex-col items-center justify-center min-h-[500px]">
        <div className="text-center mb-4 text-xs text-slate-400">
          <span>Active Device Preset: <strong className="text-white">{selectedPreset.name}</strong> ({selectedPreset.aspectRatio})</span>
        </div>

        {/* Simulated Screen Body */}
        <div
          className="relative bg-slate-900 rounded-2xl border-4 border-slate-800 shadow-2xl overflow-hidden transition-all duration-300 flex flex-col justify-between"
          style={{
            width: `${selectedPreset.widthPx}px`,
            height: `${selectedPreset.heightPx}px`,
          }}
        >
          {/* Simulated Top Camera Notch */}
          {selectedPreset.hasNotch && (
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-5 bg-slate-950 rounded-b-xl z-30 flex items-center justify-center">
              <span className="w-2 h-2 rounded-full bg-slate-800"></span>
            </div>
          )}

          {/* Godot Layer 1: MarginContainer (Safe Area Bounds) */}
          <div
            className={`w-full h-full flex flex-col justify-between p-4 ${
              selectedPreset.hasNotch ? 'pt-7 pb-6' : 'p-4'
            } ${showNodeBounds ? 'border-2 border-dashed border-purple-500/60 bg-purple-950/10' : ''}`}
          >
            {showNodeBounds && (
              <span className="absolute top-1 left-2 text-[9px] font-mono text-purple-400">
                MarginContainer ($SafeMarginContainer)
              </span>
            )}

            {/* Header Box */}
            <div
              className={`p-2 rounded bg-slate-950/90 flex items-center justify-between text-[11px] font-mono text-slate-200 ${
                showNodeBounds ? 'border border-blue-500' : ''
              }`}
            >
              <span className="text-blue-400 font-bold">HBoxContainer ($Header)</span>
              <span className="text-amber-400 font-bold">Score: 1250</span>
            </div>

            {/* Centered Puzzle Container (AspectRatioContainer) */}
            <div
              className={`my-auto mx-auto p-4 rounded-xl bg-slate-950/90 text-center flex flex-col items-center justify-center gap-2 ${
                showNodeBounds ? 'border-2 border-emerald-500 bg-emerald-950/20' : ''
              }`}
              style={{
                width: selectedPreset.deviceType === 'desktop' ? '200px' : '90%',
                maxHeight: '70%',
              }}
            >
              {showNodeBounds && (
                <span className="text-[9px] font-mono text-emerald-400 block font-bold">
                  AspectRatioContainer (1080:1920)
                </span>
              )}
              <div className="w-full py-4 bg-blue-600 rounded-lg text-white font-bold text-xs">
                Center Puzzle Viewport
              </div>
              <div className="grid grid-cols-2 gap-2 w-full">
                <div className="py-2 bg-slate-800 text-slate-200 rounded font-bold text-[10px]">
                  Option A
                </div>
                <div className="py-2 bg-slate-800 text-slate-200 rounded font-bold text-[10px]">
                  Option B
                </div>
              </div>
            </div>

            {/* Footer Feedback */}
            <div
              className={`p-2 rounded bg-slate-950/90 text-center text-[10px] font-mono text-slate-300 ${
                showNodeBounds ? 'border border-purple-500' : ''
              }`}
            >
              <span>Label ($FeedbackLabel) — Anchored Bottom</span>
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-500 mt-6 max-w-lg text-center">
          Notice how the purple <code className="font-mono text-slate-400">MarginContainer</code> automatically stretches to fill screen edges while the green <code className="font-mono text-slate-400">AspectRatioContainer</code> keeps core puzzles perfectly proportional.
        </p>
      </div>
    </div>
  );
};
