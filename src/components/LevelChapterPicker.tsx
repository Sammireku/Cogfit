import React from 'react';
import { triggerHaptic } from '../utils/haptics';

interface LevelChapterPickerProps {
  selectedLevel: number;
  onSelectLevel: (level: number) => void;
  totalLevels?: number;
  accentClass?: string;
}

const CHAPTER_LABELS = ['1–10', '11–20', '21–30', '31–40', '41–50', '51–60'];

export const LevelChapterPicker: React.FC<LevelChapterPickerProps> = ({
  selectedLevel,
  onSelectLevel,
  totalLevels = 60,
  accentClass = 'bg-[#635BFF] text-white',
}) => {
  const numChapters = Math.ceil(totalLevels / 10);
  const activeChapter = Math.min(numChapters - 1, Math.max(0, Math.floor((selectedLevel - 1) / 10)));
  const startLv = activeChapter * 10 + 1;
  const endLv = Math.min(totalLevels, startLv + 9);

  const levels: number[] = [];
  for (let lv = startLv; lv <= endLv; lv++) levels.push(lv);

  return (
    <div className="w-full max-w-sm space-y-2">
      {/* Chapter Range Tabs */}
      <div className="grid grid-cols-6 gap-1 bg-[#F1F0F7] p-1 rounded-xl">
        {Array.from({ length: numChapters }).map((_, chIdx) => {
          const isCurrent = chIdx === activeChapter;
          const rangeLabel = CHAPTER_LABELS[chIdx] || `${chIdx * 10 + 1}–${Math.min(totalLevels, (chIdx + 1) * 10)}`;
          return (
            <button
              key={chIdx}
              type="button"
              onClick={() => {
                triggerHaptic('selection');
                onSelectLevel(chIdx * 10 + 1);
              }}
              className={`py-1 px-0.5 rounded-lg text-[10px] font-extrabold tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                isCurrent ? 'bg-white text-[#1E1B4B] shadow-xs' : 'text-[#5C5B7A] hover:text-[#1E1B4B]'
              }`}
            >
              {rangeLabel}
            </button>
          );
        })}
      </div>

      {/* 10 Level Buttons in Active Chapter */}
      <div className="grid grid-cols-5 gap-1.5">
        {levels.map((lv) => {
          const active = selectedLevel === lv;
          return (
            <button
              key={lv}
              type="button"
              onClick={() => {
                triggerHaptic('tap');
                onSelectLevel(lv);
              }}
              className={`h-8 rounded-lg text-xs font-extrabold tabular-nums transition-colors cursor-pointer ${
                active
                  ? accentClass
                  : 'bg-[#FAF9F5] border border-[#E8E8F0] text-[#1E1B4B] hover:border-[#635BFF]/60'
              }`}
            >
              {lv}
            </button>
          );
        })}
      </div>
    </div>
  );
};
