import React, { useEffect, useRef, useState } from 'react';
import { X, Download, Share2, Copy, Check, Trophy } from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';

interface AchievementShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  playerName: string;
  bpi: number;
  tier: number;
  streakDays: number;
  dailyCompleted: number;
  questCleared: number;
  questTotal?: number;
  iqScore?: number;
  onCopySummary: () => void;
}

export const AchievementShareModal: React.FC<AchievementShareModalProps> = ({
  isOpen,
  onClose,
  playerName,
  bpi,
  tier,
  streakDays,
  dailyCompleted,
  questCleared,
  questTotal = 15,
  iqScore,
  onCopySummary,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 960;
    const h = 540;
    canvas.width = w;
    canvas.height = h;

    // Background: Midnight Indigo
    ctx.fillStyle = '#1E1B4B';
    ctx.fillRect(0, 0, w, h);

    // Decorative soft violet glow circle
    const grad = ctx.createRadialGradient(w - 140, 100, 20, w - 140, 100, 320);
    grad.addColorStop(0, 'rgba(99, 91, 255, 0.42)');
    grad.addColorStop(1, 'rgba(30, 27, 75, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Bottom coral accent stripe
    ctx.fillStyle = '#F97360';
    ctx.fillRect(0, h - 14, w, 14);

    // Brand wordmark box
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(64, 56, 52, 52, 14);
    ctx.fill();
    ctx.fillStyle = '#1E1B4B';
    ctx.font = '800 28px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('C', 80, 92);
    ctx.fillStyle = '#F97360';
    ctx.beginPath();
    ctx.arc(103, 92, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 28px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('Cogfit', 132, 92);

    ctx.fillStyle = '#F97360';
    ctx.font = '700 15px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('COGNITIVE PROGRESS CARD', 64, 152);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 44px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(playerName, 64, 208);

    ctx.fillStyle = '#D6D4F0';
    ctx.font = '500 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`Tier ${tier} Brain Fitness · ${dailyCompleted}/4 Daily Circuit`, 64, 246);

    // Coral accent bar
    ctx.fillStyle = '#F97360';
    ctx.beginPath();
    ctx.roundRect(64, 268, 72, 6, 3);
    ctx.fill();

    // 3 Metric Tiles
    const tiles = [
      { label: 'BRAIN INDEX (BPI)', value: `${Math.round(bpi)}`, color: '#6EE7B7', bg: 'rgba(16,185,129,0.16)' },
      { label: 'ACTIVE STREAK', value: `${streakDays}d`, color: '#FDE68A', bg: 'rgba(245,158,11,0.16)' },
      { label: iqScore ? 'CALIBRATED IQ' : 'QUEST PROGRESS', value: iqScore ? `${iqScore}` : `${questCleared}/${questTotal}`, color: '#C4B5FD', bg: 'rgba(99,91,255,0.24)' },
    ];

    tiles.forEach((tile, i) => {
      const tx = 64 + i * 282;
      const ty = 316;
      ctx.fillStyle = tile.bg;
      ctx.beginPath();
      ctx.roundRect(tx, ty, 264, 134, 22);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#D6D4F0';
      ctx.font = '700 13px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(tile.label, tx + 24, ty + 42);

      ctx.fillStyle = tile.color;
      ctx.font = '800 50px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(tile.value, tx + 24, ty + 104);
    });

    // Footer stamp
    ctx.fillStyle = 'rgba(214,212,240,0.65)';
    ctx.font = '600 14px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`Generated ${new Date().toLocaleDateString()} · cogfit adaptive brain training`, 64, 496);
  }, [isOpen, playerName, bpi, tier, streakDays, dailyCompleted, questCleared, questTotal, iqScore]);

  if (!isOpen) return null;

  const handleDownload = () => {
    if (!canvasRef.current) return;
    triggerHaptic('correct');
    const url = canvasRef.current.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `cogfit-progress-${playerName.toLowerCase().replace(/\s+/g, '-')}.png`;
    a.click();
  };

  const handleNativeShare = async () => {
    triggerHaptic('tap');
    const text = `Cogfit Update for ${playerName}: BPI ${Math.round(bpi)} (Tier ${tier}), ${streakDays}-day streak, ${questCleared}/${questTotal} Quest Nodes cleared!`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Cogfit Progress Card', text });
        return;
      } catch {}
    }
    onCopySummary();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E1B4B]/60 backdrop-blur-sm">
      <div className="bg-white border border-[#E8E8F0] rounded-3xl shadow-2xl max-w-2xl w-full p-5 sm:p-6 space-y-5 relative">
        <div className="flex items-center justify-between border-b border-[#E8E8F0] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#EFEBFF] text-[#635BFF] flex items-center justify-center">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#1E1B4B]">Share Progress Card</h3>
              <p className="text-xs text-[#5C5B7A]">Download your snapshot or share directly.</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-[#FAF9F5] hover:bg-[#EFEBFF] text-[#5C5B7A] hover:text-[#1E1B4B] cursor-pointer"
            aria-label="Close Share Card"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Rendered PNG Preview */}
        <div className="rounded-2xl overflow-hidden border border-[#E8E8F0] shadow-md bg-[#1E1B4B]">
          <canvas ref={canvasRef} className="w-full h-auto block" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            onClick={handleDownload}
            className="py-3 px-4 rounded-xl bg-[#635BFF] hover:bg-[#5148E5] text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Download PNG</span>
          </button>

          <button
            onClick={handleNativeShare}
            className="py-3 px-4 rounded-xl bg-[#1E1B4B] hover:bg-[#635BFF] text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <Share2 className="w-4 h-4" />
            <span>Share Card</span>
          </button>

          <button
            onClick={() => {
              onCopySummary();
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
            className="py-3 px-4 rounded-xl bg-[#FAF9F5] hover:bg-[#EFEBFF] border border-[#E8E8F0] text-[#1E1B4B] font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-[#059669]" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied!' : 'Copy Summary'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
