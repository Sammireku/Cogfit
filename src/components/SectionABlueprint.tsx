import React, { useState } from 'react';
import {
  GODOT_PROJECT_CONFIG,
  GLOBAL_STATE_MANAGER_GDSCRIPT,
  STROOP_GAME_GDSCRIPT,
  DUAL_NBACK_GAME_GDSCRIPT,
  UI_THEME_MANAGER_GDSCRIPT,
  ONBOARDING_CONTROLLER_GDSCRIPT,
  LAYOUT_HIERARCHY_TEXT,
} from '../data/godotCode';
import { GodotCodeViewer } from './GodotCodeViewer';
import { Layers, Smartphone, Monitor, ShieldAlert, CheckCircle2, ChevronRight, LayoutGrid, Code } from 'lucide-react';

export const SectionABlueprint: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'settings' | 'gdscript' | 'hierarchy'>('settings');
  const [selectedScript, setSelectedScript] = useState<'global' | 'theme' | 'onboarding' | 'stroop' | 'nback'>('theme');

  return (
    <div className="space-y-8">
      {/* Overview Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <span className="text-xs font-semibold text-blue-400 tracking-wider uppercase">
              Section A: Architectural Blueprint &amp; GDScript Engine
            </span>
            <h2 className="text-2xl font-bold text-white mt-1">
              Godot Engine 4.x Project Settings &amp; GDScript Blueprints
            </h2>
            <p className="text-sm text-slate-400 mt-1 max-w-3xl">
              Modular GDScript architecture including GlobalStateManager singleton, Stroop Processing Speed mini-game, and Dual N-Back Working Memory variant.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 bg-slate-950 p-1 rounded-lg border border-slate-800 shrink-0">
            <button
              onClick={() => setActiveSubTab('settings')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors ${
                activeSubTab === 'settings'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Monitor className="w-4 h-4" />
              <span>1. project.godot</span>
            </button>
            <button
              onClick={() => setActiveSubTab('gdscript')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors ${
                activeSubTab === 'gdscript'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Code className="w-4 h-4" />
              <span>2. GDScript Code</span>
            </button>
            <button
              onClick={() => setActiveSubTab('hierarchy')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors ${
                activeSubTab === 'hierarchy'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>3. Control Hierarchy</span>
            </button>
          </div>
        </div>

        {/* Highlight Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6">
          <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800/80">
            <span className="text-xs text-slate-400 block font-medium">Base Canvas Resolution</span>
            <span className="text-lg font-bold font-mono text-blue-400 mt-1 block">1080 × 1920</span>
            <span className="text-[11px] text-slate-500 mt-0.5 block">9:16 Portrait Canvas</span>
          </div>
          <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800/80">
            <span className="text-xs text-slate-400 block font-medium">Stretch Mode</span>
            <span className="text-lg font-bold font-mono text-emerald-400 mt-1 block">canvas_items</span>
            <span className="text-[11px] text-slate-500 mt-0.5 block">Proportional 2D/UI Vector Scaling</span>
          </div>
          <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800/80">
            <span className="text-xs text-slate-400 block font-medium">Aspect Scaling</span>
            <span className="text-lg font-bold font-mono text-amber-400 mt-1 block">expand</span>
            <span className="text-[11px] text-slate-500 mt-0.5 block">Zero Pillarboxing / Black Bars</span>
          </div>
          <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800/80">
            <span className="text-xs text-slate-400 block font-medium">Safe Zone Protection</span>
            <span className="text-lg font-bold font-mono text-purple-400 mt-1 block">DisplayServer</span>
            <span className="text-[11px] text-slate-500 mt-0.5 block">Dynamic iPhone Notch Insets</span>
          </div>
        </div>
      </div>

      {activeSubTab === 'settings' && (
        <div className="space-y-6">
          <GodotCodeViewer
            filename="project.godot"
            code={GODOT_PROJECT_CONFIG}
            language="ini"
            description="Godot 4 project settings for window stretching, rendering, autoload singletons, and input device emulation."
          />

          {/* Deep Dive Breakdown Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-blue-400">
                <CheckCircle2 className="w-5 h-5" />
                <h3 className="font-semibold text-white text-base">
                  Why <code className="font-mono text-xs bg-slate-800 px-1.5 py-0.5 rounded text-blue-300">canvas_items</code> &amp; <code className="font-mono text-xs bg-slate-800 px-1.5 py-0.5 rounded text-blue-300">expand</code>?
                </h3>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                In Godot Engine 4.x, choosing <code className="font-mono text-emerald-300">window/stretch/mode="canvas_items"</code> keeps Godot Control UI fonts, vector rects, and button layouts vector-sharp regardless of target device pixel density (e.g. 4K iPads vs low-end smartphones).
              </p>
              <p className="text-xs text-slate-300 leading-relaxed">
                Setting <code className="font-mono text-emerald-300">window/stretch/aspect="expand"</code> ensures that when the device aspect ratio differs from 9:16 (such as 4:3 iPad or 21:9 desktop), the extra screen real estate is given to MarginContainer padding rather than showing ugly black letterbox bars.
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-purple-400">
                <ShieldAlert className="w-5 h-5" />
                <h3 className="font-semibold text-white text-base">
                  Display Cutouts &amp; Notch Protection
                </h3>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Modern mobile devices feature camera notches, punch holes, and curved corners. CogniShift queries <code className="font-mono text-purple-300">DisplayServer.get_display_cutouts()</code> at runtime inside <code className="font-mono text-purple-300">_ready()</code>.
              </p>
              <p className="text-xs text-slate-300 leading-relaxed">
                The returned cutout bounding rectangle automatically sets top and bottom margin constants on the root <code className="font-mono text-purple-300">MarginContainer</code>, guaranteeing that score HUD elements and game buttons never get clipped by the camera lens or home bar indicator.
              </p>
            </div>
          </div>
        </div>
      )}

      {activeSubTab === 'gdscript' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800 text-xs w-fit">
            <button
              onClick={() => setSelectedScript('theme')}
              className={`px-3.5 py-1.5 rounded-lg font-semibold transition-all ${
                selectedScript === 'theme'
                  ? 'bg-amber-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              UIThemeManager.gd
            </button>
            <button
              onClick={() => setSelectedScript('onboarding')}
              className={`px-3.5 py-1.5 rounded-lg font-semibold transition-all ${
                selectedScript === 'onboarding'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              OnboardingController.gd
            </button>
            <button
              onClick={() => setSelectedScript('nback')}
              className={`px-3.5 py-1.5 rounded-lg font-semibold transition-all ${
                selectedScript === 'nback'
                  ? 'bg-purple-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              DualNBackGame.gd
            </button>
            <button
              onClick={() => setSelectedScript('global')}
              className={`px-3.5 py-1.5 rounded-lg font-semibold transition-all ${
                selectedScript === 'global'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              GlobalStateManager.gd
            </button>
            <button
              onClick={() => setSelectedScript('stroop')}
              className={`px-3.5 py-1.5 rounded-lg font-semibold transition-all ${
                selectedScript === 'stroop'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              StroopGame.gd
            </button>
          </div>

          {selectedScript === 'theme' && (
            <GodotCodeViewer
              filename="scripts/UIThemeManager.gd"
              code={UI_THEME_MANAGER_GDSCRIPT}
              language="gdscript"
              description="Autoload singleton managing dynamic runtime profile theme swapping (Kids, Adults, Seniors) with smooth CanvasLayer overlay fade transitions."
            />
          )}

          {selectedScript === 'onboarding' && (
            <GodotCodeViewer
              filename="scripts/OnboardingController.gd"
              code={ONBOARDING_CONTROLLER_GDSCRIPT}
              language="gdscript"
              description="Responsive multi-step onboarding survey scene controller managing age verification, cognitive goals selection, and baseline confirmation."
            />
          )}

          {selectedScript === 'nback' && (
            <GodotCodeViewer
              filename="scripts/DualNBackGame.gd"
              code={DUAL_NBACK_GAME_GDSCRIPT}
              language="gdscript"
              description="Modular Dual N-Back working memory variant reading N_Value, Speed_Interval, and Grid_Dimension directly from GlobalStateManager.gd."
            />
          )}

          {selectedScript === 'global' && (
            <GodotCodeViewer
              filename="scripts/GlobalStateManager.gd"
              code={GLOBAL_STATE_MANAGER_GDSCRIPT}
              language="gdscript"
              description="Autoload singleton managing active profile parameters, BPI index calculation, and adaptive difficulty scaling."
            />
          )}

          {selectedScript === 'stroop' && (
            <GodotCodeViewer
              filename="scripts/StroopGame.gd"
              code={STROOP_GAME_GDSCRIPT}
              language="gdscript"
              description="Responsive Stroop Effect processing speed mini-game."
            />
          )}
        </div>
      )}

      {activeSubTab === 'hierarchy' && (
        <div className="space-y-6">
          {/* Visual Interactive Control Node Hierarchy */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <LayoutGrid className="w-5 h-5 text-blue-400" />
                  Control Node Hierarchy Visual Map
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  How CanvasLayer, MarginContainer, AspectRatioContainer, and Container flags lock puzzle content centered while UI scales to device edges.
                </p>
              </div>
            </div>

            {/* Tree Diagram */}
            <div className="space-y-3 font-mono text-xs">
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-200 font-bold">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
                  <span>MainScene (Control Root)</span>
                </div>
                <span className="text-[11px] text-slate-500">Anchors: Full Rect (0,0,1,1)</span>
              </div>

              <div className="ml-4 pl-4 border-l-2 border-slate-800 space-y-3">
                <div className="p-3 bg-slate-950/80 rounded-lg border border-slate-800/80 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-slate-300">
                    <span className="w-2 h-2 rounded-full bg-slate-400"></span>
                    <span className="text-emerald-400 font-bold">CanvasLayer (Layer 0)</span>
                    <span className="text-slate-500">→ ColorRect ($BackgroundRect)</span>
                  </div>
                  <span className="text-[11px] text-slate-500">Fills entire viewport with active profile color</span>
                </div>

                <div className="p-3 bg-slate-950/80 rounded-lg border border-slate-800/80 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-slate-300">
                    <span className="w-2 h-2 rounded-full bg-slate-400"></span>
                    <span className="text-purple-400 font-bold">CanvasLayer (Layer 1)</span>
                    <span className="text-slate-500">→ MarginContainer ($SafeMarginContainer)</span>
                  </div>
                  <span className="text-[11px] text-slate-500">Applies dynamic notch &amp; home-bar insets</span>
                </div>

                <div className="ml-6 pl-4 border-l-2 border-purple-900/50 space-y-3">
                  <div className="p-3 bg-slate-950/60 rounded-lg border border-purple-900/30 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-slate-300">
                      <ChevronRight className="w-4 h-4 text-purple-400" />
                      <span className="text-amber-300 font-bold">VBoxContainer ($MainLayout)</span>
                    </div>
                    <span className="text-[11px] text-slate-500">Size Flags: Vertical &amp; Horizontal Expand Fill</span>
                  </div>

                  <div className="ml-6 pl-4 border-l-2 border-amber-900/40 space-y-2">
                    <div className="p-2.5 bg-slate-900 rounded border border-slate-800 text-slate-300 flex items-center justify-between">
                      <span className="font-semibold text-blue-300">1. HBoxContainer ($HeaderBox)</span>
                      <span className="text-[11px] text-slate-500">Anchored Top: Profile Badge, BPI, Score</span>
                    </div>

                    <div className="p-2.5 bg-slate-900 rounded border border-blue-900/50 text-slate-300 flex items-center justify-between">
                      <div>
                        <span className="font-semibold text-emerald-400 block">2. AspectRatioContainer ($PuzzleViewport)</span>
                        <span className="text-[11px] text-slate-400">Ratio: 1080/1920 (0.5625) | Stretch Mode: Fit</span>
                      </div>
                      <span className="text-[11px] text-emerald-400 font-mono">Center Puzzle Anchor</span>
                    </div>

                    <div className="p-2.5 bg-slate-900 rounded border border-slate-800 text-slate-300 flex items-center justify-between">
                      <span className="font-semibold text-purple-300">3. Label ($FeedbackLabel)</span>
                      <span className="text-[11px] text-slate-500">Anchored Bottom: Trial Speed &amp; Accuracy Feedback</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <GodotCodeViewer
            filename="docs/LayoutBlueprint.txt"
            code={LAYOUT_HIERARCHY_TEXT}
            language="text"
            description="Complete text diagram detailing Godot node flags, anchors, and minimum size constraints."
          />
        </div>
      )}
    </div>
  );
};
