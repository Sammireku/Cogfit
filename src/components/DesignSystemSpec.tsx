import React, { useState } from 'react';
import {
  Palette,
  Layout,
  Type,
  MousePointer,
  Sparkles,
  Heart,
  Shield,
  Zap,
  CheckCircle2,
  Lock,
  Play,
  Award,
  Smartphone,
  Tablet,
  Monitor,
  Eye,
  Sliders,
  Copy,
  Check
} from 'lucide-react';

export const DesignSystemSpec: React.FC = () => {
  const [activeSection, setActiveSection] = useState<'grid' | 'demographics' | 'components'>('demographics');
  const [selectedDemo, setSelectedDemo] = useState<'KIDS' | 'ADULTS' | 'SENIORS'>('ADULTS');
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const handleCopy = (hex: string) => {
    navigator.clipboard.writeText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 2000);
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto text-slate-100">
      {/* Header Kicker */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-blue-400 font-semibold uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>WCAG 2.1 AAA Compliant · Cross-Platform Godot 4 System</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white mt-1">
              CogniShift UI/UX Design System Specification
            </h1>
            <p className="text-xs md:text-sm text-slate-400 mt-1 max-w-3xl">
              Engineered for seamless cross-platform scaling (Godot Control Nodes &amp; Tailwind CSS).
              Adapts dynamically across demographics (Kids, Adults, Seniors) and viewport aspect ratios.
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-950 p-1.5 rounded-2xl border border-slate-800 shrink-0 text-xs font-semibold">
            <button
              onClick={() => setActiveSection('grid')}
              className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 ${
                activeSection === 'grid'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layout className="w-3.5 h-3.5" />
              <span>1. Grid &amp; Hitboxes</span>
            </button>
            <button
              onClick={() => setActiveSection('demographics')}
              className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 ${
                activeSection === 'demographics'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Palette className="w-3.5 h-3.5" />
              <span>2. Demographics</span>
            </button>
            <button
              onClick={() => setActiveSection('components')}
              className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 ${
                activeSection === 'components'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Type className="w-3.5 h-3.5" />
              <span>3. Component Blueprints</span>
            </button>
          </div>
        </div>
      </div>

      {/* SECTION 1: GLOBAL RESPONSIVE GRID & INTERACTION RULES */}
      {activeSection === 'grid' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-xl space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-600/20 border border-blue-500/30 text-blue-400 flex items-center justify-center">
                <Layout className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Section 1: Global Responsive Grid &amp; Interaction Rules</h2>
                <p className="text-xs text-slate-400">
                  Viewport mapping, safe interactive zones, and WCAG-compliant hitboxes.
                </p>
              </div>
            </div>

            {/* Aspect Ratio Mapping Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 text-amber-400 font-bold">
                    <Smartphone className="w-4 h-4" />
                    <span>19.5 : 9 Tall Mobile</span>
                  </div>
                  <span className="text-[10px] bg-slate-800 text-slate-300 font-mono px-2 py-0.5 rounded-full">
                    iPhone 15 / Galaxy S24
                  </span>
                </div>
                <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800/80 text-[11px] text-slate-300 space-y-2 font-mono">
                  <p><strong className="text-white">Base Canvas:</strong> 1080 x 2340 px</p>
                  <p><strong className="text-white">Top Notch Inset:</strong> 54px Safe Margin</p>
                  <p><strong className="text-white">Safe Zone:</strong> Center AspectRatioContainer (1:1 / 4:3 max width)</p>
                  <p><strong className="text-white">Margin Scaling:</strong> Fixed 16px horizontal margins</p>
                </div>
              </div>

              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 text-cyan-400 font-bold">
                    <Tablet className="w-4 h-4" />
                    <span>4 : 3 Tablet / iPad</span>
                  </div>
                  <span className="text-[10px] bg-slate-800 text-slate-300 font-mono px-2 py-0.5 rounded-full">
                    iPad Pro / Air
                  </span>
                </div>
                <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800/80 text-[11px] text-slate-300 space-y-2 font-mono">
                  <p><strong className="text-white">Base Canvas:</strong> 2048 x 1536 px</p>
                  <p><strong className="text-white">Max Content Width:</strong> 800px capped</p>
                  <p><strong className="text-white">Side Expansion:</strong> Auto flex margins (gutter padding)</p>
                  <p><strong className="text-white">HUD Placement:</strong> Dual-column layout split</p>
                </div>
              </div>

              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 text-purple-400 font-bold">
                    <Monitor className="w-4 h-4" />
                    <span>16 : 9 Wide Desktop</span>
                  </div>
                  <span className="text-[10px] bg-slate-800 text-slate-300 font-mono px-2 py-0.5 rounded-full">
                    1080p / 1440p Monitors
                  </span>
                </div>
                <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800/80 text-[11px] text-slate-300 space-y-2 font-mono">
                  <p><strong className="text-white">Base Canvas:</strong> 1920 x 1080 px</p>
                  <p><strong className="text-white">Max Content Width:</strong> 1280px container</p>
                  <p><strong className="text-white">Interactive Zone:</strong> Centered 1:1 AspectRatio frame</p>
                  <p><strong className="text-white">Keyboard Hotkeys:</strong> 1-9 &amp; Arrow keys enabled</p>
                </div>
              </div>
            </div>

            {/* Hitbox & Touch Constraints */}
            <div className="p-5 bg-slate-950 rounded-2xl border border-slate-800 space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <MousePointer className="w-4 h-4 text-emerald-400" />
                <span>Input &amp; Physical Hitbox Constraints (WCAG 2.1 AAA)</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 space-y-2">
                  <span className="font-bold text-amber-400 block">Kids Profile Hitboxes</span>
                  <div className="text-2xl font-black text-white font-mono">64 x 64 pt</div>
                  <p className="text-[11px] text-slate-400">
                    Extra large tap targets with 12px minimum gutter spacing to accommodate developing motor skills.
                  </p>
                </div>

                <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 space-y-2">
                  <span className="font-bold text-blue-400 block">Adults Profile Hitboxes</span>
                  <div className="text-2xl font-black text-white font-mono">48 x 48 pt</div>
                  <p className="text-[11px] text-slate-400">
                    Optimized for rapid thumb-reachability and high-speed multi-touch reaction inputs.
                  </p>
                </div>

                <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 space-y-2">
                  <span className="font-bold text-emerald-400 block">Seniors Profile Hitboxes</span>
                  <div className="text-2xl font-black text-white font-mono">72 x 72 pt</div>
                  <p className="text-[11px] text-slate-400">
                    Maximum accessibility size with high visual border contrast to eliminate misclicks entirely.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: ADAPTIVE AGE-GROUP DESIGN SYSTEM */}
      {activeSection === 'demographics' && (
        <div className="space-y-6">
          {/* Profile Switcher Row */}
          <div className="flex items-center justify-center gap-2 bg-slate-900 p-2 rounded-2xl border border-slate-800">
            <button
              onClick={() => setSelectedDemo('KIDS')}
              className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-2 ${
                selectedDemo === 'KIDS'
                  ? 'bg-amber-500 text-slate-950 shadow-lg font-black'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Kids Profile (Ages 5-12)</span>
            </button>

            <button
              onClick={() => setSelectedDemo('ADULTS')}
              className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-2 ${
                selectedDemo === 'ADULTS'
                  ? 'bg-blue-600 text-white shadow-lg font-black'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Zap className="w-4 h-4" />
              <span>Adults Profile (Ages 13-60)</span>
            </button>

            <button
              onClick={() => setSelectedDemo('SENIORS')}
              className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-2 ${
                selectedDemo === 'SENIORS'
                  ? 'bg-emerald-600 text-white shadow-lg font-black'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Eye className="w-4 h-4" />
              <span>Seniors Profile (Ages 61+)</span>
            </button>
          </div>

          {/* Demographic Detail Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl space-y-6">
            {selectedDemo === 'KIDS' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div>
                    <span className="text-xs font-mono text-amber-400 font-bold uppercase">Gamified · Playful · High Reward</span>
                    <h3 className="text-2xl font-bold text-white mt-1">Kids Demographic Design System</h3>
                  </div>
                  <span className="px-3 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-full text-xs font-mono">
                    Target: Speed &amp; Reward Cycles
                  </span>
                </div>

                {/* Color Swatches */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-300 uppercase font-mono">Color Palette (Hex Codes)</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                      { name: 'Playful Amber', hex: '#F59E0B', usage: 'Primary Brand / Stars' },
                      { name: 'Sky Cyan', hex: '#06B6D4', usage: 'Grid Highlights' },
                      { name: 'Bright Rose', hex: '#F43F5E', usage: 'Interactive Buttons' },
                      { name: 'Deep Space', hex: '#0F172A', usage: 'Background Canvas' },
                    ].map((c) => (
                      <button
                        key={c.hex}
                        onClick={() => handleCopy(c.hex)}
                        className="p-3 bg-slate-950 rounded-2xl border border-slate-800 text-left hover:border-amber-500 transition-all group"
                      >
                        <div className="w-full h-10 rounded-xl mb-2 flex items-center justify-end px-2" style={{ backgroundColor: c.hex }}>
                          {copiedHex === c.hex ? <Check className="w-4 h-4 text-slate-900" /> : <Copy className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-slate-900" />}
                        </div>
                        <span className="font-bold text-xs text-white block">{c.name}</span>
                        <span className="font-mono text-[10px] text-amber-400 block">{c.hex}</span>
                        <span className="text-[10px] text-slate-400 block mt-1">{c.usage}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Typography & Physics */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                    <span className="font-bold text-amber-400 block uppercase font-mono">Typography Scale &amp; Tone</span>
                    <p className="text-slate-300 font-sans">
                      <strong className="text-white">Font Family:</strong> Rounded Sans (Nunito / Fredoka)<br />
                      <strong className="text-white">Header:</strong> 32pt Bold (Line height: 1.2)<br />
                      <strong className="text-white">Body:</strong> 16pt Medium (Line height: 1.5)<br />
                      <strong className="text-white">Tone:</strong> Playful cartoon skeuomorphism with 3D drop-shadows.
                    </p>
                  </div>

                  <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                    <span className="font-bold text-amber-400 block uppercase font-mono">Motion &amp; Physics Specs</span>
                    <p className="text-slate-300 font-sans">
                      <strong className="text-white">Ease Curve:</strong> EASE_OUT_BACK (Springy / Bouncy)<br />
                      <strong className="text-white">Button Press:</strong> 0.85x scale down over 120ms<br />
                      <strong className="text-white">Particle Emitter:</strong> 40 confetti burst particles on correct match.<br />
                      <strong className="text-white">Timer Duration:</strong> Relaxed 3.5s per trial.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {selectedDemo === 'ADULTS' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div>
                    <span className="text-xs font-mono text-blue-400 font-bold uppercase">Sleek · High Productivity · Minimalist</span>
                    <h3 className="text-2xl font-bold text-white mt-1">Adults Demographic Design System</h3>
                  </div>
                  <span className="px-3 py-1 bg-blue-600/20 text-blue-300 border border-blue-500/40 rounded-full text-xs font-mono">
                    Target: Maximum Focus &amp; Speed
                  </span>
                </div>

                {/* Color Swatches */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-300 uppercase font-mono">Color Palette (Hex Codes)</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                      { name: 'Neon Cobalt', hex: '#2563EB', usage: 'Primary Brand / Focus' },
                      { name: 'Emerald Peak', hex: '#10B981', usage: 'Success / BPI Stats' },
                      { name: 'Electric Purple', hex: '#9333EA', usage: 'Dual N-Back Accent' },
                      { name: 'Midnight Charcoal', hex: '#020617', usage: 'Deep OLED Dark BG' },
                    ].map((c) => (
                      <button
                        key={c.hex}
                        onClick={() => handleCopy(c.hex)}
                        className="p-3 bg-slate-950 rounded-2xl border border-slate-800 text-left hover:border-blue-500 transition-all group"
                      >
                        <div className="w-full h-10 rounded-xl mb-2 flex items-center justify-end px-2" style={{ backgroundColor: c.hex }}>
                          {copiedHex === c.hex ? <Check className="w-4 h-4 text-white" /> : <Copy className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-white" />}
                        </div>
                        <span className="font-bold text-xs text-white block">{c.name}</span>
                        <span className="font-mono text-[10px] text-blue-400 block">{c.hex}</span>
                        <span className="text-[10px] text-slate-400 block mt-1">{c.usage}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Typography & Physics */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                    <span className="font-bold text-blue-400 block uppercase font-mono">Typography Scale &amp; Tone</span>
                    <p className="text-slate-300 font-sans">
                      <strong className="text-white">Font Family:</strong> Inter / System UI Sans<br />
                      <strong className="text-white">Header:</strong> 28pt Bold (Tracking: -0.02em)<br />
                      <strong className="text-white">Body:</strong> 14pt Regular (Line height: 1.4)<br />
                      <strong className="text-white">Tone:</strong> Sleek dark-mode aesthetic with sub-pixel subtle borders.
                    </p>
                  </div>

                  <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                    <span className="font-bold text-blue-400 block uppercase font-mono">Motion &amp; Physics Specs</span>
                    <p className="text-slate-300 font-sans">
                      <strong className="text-white">Ease Curve:</strong> EASE_OUT_CUBIC (Snappy &amp; Precise)<br />
                      <strong className="text-white">Button Press:</strong> 0.96x scale down over 60ms<br />
                      <strong className="text-white">Latency HUD:</strong> Real-time millisecond counter flash.<br />
                      <strong className="text-white">Timer Duration:</strong> Rapid 1.2s per trial.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {selectedDemo === 'SENIORS' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div>
                    <span className="text-xs font-mono text-emerald-400 font-bold uppercase">High Contrast · Maximum Accessibility · High Legibility</span>
                    <h3 className="text-2xl font-bold text-white mt-1">Seniors Demographic Design System</h3>
                  </div>
                  <span className="px-3 py-1 bg-emerald-600/20 text-emerald-300 border border-emerald-500/40 rounded-full text-xs font-mono">
                    Target: Cognitive Maintenance &amp; Calm
                  </span>
                </div>

                {/* Color Swatches */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-300 uppercase font-mono">Color Palette (Hex Codes - WCAG AAA 7:1 Ratio)</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                      { name: 'High-Contrast Emerald', hex: '#059669', usage: 'Primary Button / Callout' },
                      { name: 'Vibrant Amber Gold', hex: '#D97706', usage: 'Highlight Indicators' },
                      { name: 'Pure White Text', hex: '#FFFFFF', usage: 'Maximum Contrast Text' },
                      { name: 'Deep Onyx Canvas', hex: '#000000', usage: 'High Contrast Canvas' },
                    ].map((c) => (
                      <button
                        key={c.hex}
                        onClick={() => handleCopy(c.hex)}
                        className="p-3 bg-slate-950 rounded-2xl border border-slate-800 text-left hover:border-emerald-500 transition-all group"
                      >
                        <div className="w-full h-10 rounded-xl mb-2 flex items-center justify-end px-2" style={{ backgroundColor: c.hex }}>
                          {copiedHex === c.hex ? <Check className="w-4 h-4 text-white" /> : <Copy className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-white" />}
                        </div>
                        <span className="font-bold text-xs text-white block">{c.name}</span>
                        <span className="font-mono text-[10px] text-emerald-400 block">{c.hex}</span>
                        <span className="text-[10px] text-slate-400 block mt-1">{c.usage}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Typography & Physics */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                    <span className="font-bold text-emerald-400 block uppercase font-mono">Typography Scale &amp; Tone</span>
                    <p className="text-slate-300 font-sans">
                      <strong className="text-white">Font Family:</strong> Atkinson Hyperlegible / Open Sans<br />
                      <strong className="text-white">Header:</strong> 36pt Bold (High contrast bolding)<br />
                      <strong className="text-white">Body:</strong> 20pt Regular (Line height: 1.6)<br />
                      <strong className="text-white">Tone:</strong> Ultra-accessible high-contrast borders (3px solid).
                    </p>
                  </div>

                  <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                    <span className="font-bold text-emerald-400 block uppercase font-mono">Motion &amp; Physics Specs</span>
                    <p className="text-slate-300 font-sans">
                      <strong className="text-white">Ease Curve:</strong> EASE_IN_OUT_QUAD (Smooth &amp; Non-Jarring)<br />
                      <strong className="text-white">Button Press:</strong> Color fill shift without scale distortion<br />
                      <strong className="text-white">Audio Cues:</strong> Clear audio frequency tones for audio feedback.<br />
                      <strong className="text-white">Timer Duration:</strong> Gentle 4.5s per trial.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SECTION 3: CORE COMPONENT STYLE GUIDES */}
      {activeSection === 'components' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-xl space-y-6">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
              <div className="w-10 h-10 rounded-2xl bg-purple-600/20 border border-purple-500/30 text-purple-400 flex items-center justify-center">
                <Type className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Section 3: Core Component Layout Blueprints</h2>
                <p className="text-xs text-slate-400">
                  Global navigation top-bar, daily training dashboard, and calibration feedback screens.
                </p>
              </div>
            </div>

            {/* Component 1: Global Top Bar */}
            <div className="p-5 bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
              <span className="font-bold text-sm text-blue-400 block font-mono uppercase">
                Component A: Global Top-Bar Navigation Blueprint
              </span>
              <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-between text-xs font-mono">
                <div className="flex items-center gap-3">
                  <div className="px-2.5 py-1 bg-slate-800 rounded-lg text-slate-300 font-bold">
                    ⏸ Pause
                  </div>
                  <span className="text-amber-400 font-bold">🔥 5 Day Streak</span>
                </div>

                <div className="text-center font-bold text-white">
                  <span>STROOP EFFECT</span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-emerald-400 font-bold">BPI: 685</span>
                  <div className="px-2.5 py-1 bg-blue-600 rounded-lg text-white font-bold">
                    SCORE: 1,450
                  </div>
                </div>
              </div>
              <p className="text-xs text-slate-400">
                Uses flex auto-spacing to ensure pause controls sit on the left, score on the right, and streak indicator in the center notch safe-zone.
              </p>
            </div>

            {/* Component 2: Main Dashboard */}
            <div className="p-5 bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
              <span className="font-bold text-sm text-emerald-400 block font-mono uppercase">
                Component B: Daily Training Playlist Hub
              </span>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="p-4 bg-slate-900 rounded-xl border-2 border-emerald-500/50 space-y-2">
                  <div className="flex items-center justify-between text-emerald-400 font-bold">
                    <span>1. Stroop Speed</span>
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] text-slate-400 block">Completed · High Score: 1,850</span>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-full w-full"></div>
                  </div>
                </div>

                <div className="p-4 bg-slate-900 rounded-xl border-2 border-blue-500 space-y-2">
                  <div className="flex items-center justify-between text-blue-400 font-bold">
                    <span>2. Memory Grid</span>
                    <Play className="w-4 h-4 fill-blue-400 text-blue-400" />
                  </div>
                  <span className="text-[10px] text-slate-300 block">Active Goal · 3 Mins Remaining</span>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-blue-500 h-full w-2/3"></div>
                  </div>
                </div>

                <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800/80 opacity-60 space-y-2">
                  <div className="flex items-center justify-between text-slate-400 font-bold">
                    <span>3. Dual N-Back</span>
                    <Lock className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] text-slate-500 block">Unlocks after Memory Grid</span>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-slate-700 h-full w-0"></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Component 3: Calibration Feedback */}
            <div className="p-5 bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
              <span className="font-bold text-sm text-purple-400 block font-mono uppercase">
                Component C: End-of-Game Calibration &amp; Feedback Screen
              </span>

              <div className="p-5 bg-slate-900 rounded-2xl border border-slate-800 max-w-lg mx-auto space-y-4 text-center">
                <Award className="w-10 h-10 text-amber-400 mx-auto" />
                <h4 className="text-lg font-bold text-white">Daily Training Complete!</h4>

                <div className="grid grid-cols-3 gap-2 text-xs font-mono bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div>
                    <span className="text-slate-500 block text-[10px]">NEW BPI</span>
                    <span className="text-emerald-400 font-bold text-sm">+18 pts (685)</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">ACCURACY</span>
                    <span className="text-blue-400 font-bold text-sm">92%</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">AVG SPEED</span>
                    <span className="text-amber-400 font-bold text-sm">420 ms</span>
                  </div>
                </div>

                <p className="text-[11px] text-slate-400">
                  Positive reinforcement wording removes performance anxiety while highlighting cognitive growth.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
