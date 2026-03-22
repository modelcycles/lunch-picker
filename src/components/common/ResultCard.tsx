"use client";

import type { MenuCategory, MenuItem } from "@/src/types/menu";

interface Props {
  category: MenuCategory;
  menu: MenuItem;
  onReset: () => void;
  onReroll: () => void;
  onResetToCategory?: () => void;
  onResetToMethod: () => void;
}

export default function ResultCard({
  category,
  menu,
  onReset,
  onReroll,
  onResetToCategory,
  onResetToMethod,
}: Props) {
  const shareText = `오늘 점심은 ${category.name} > ${menu.name}!`;

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      alert("클립보드에 복사되었습니다!");
    } catch {
      alert(shareText);
    }
  };

  return (
    <div className="w-full flex flex-col items-center gap-6 py-2">
      {/* Result card */}
      <div
        className="w-full rounded-3xl p-8 text-center text-white shadow-2xl"
        style={{
          background: `linear-gradient(135deg, ${category.color}bb, ${category.color})`,
        }}
      >
        <div className="text-6xl mb-3">{category.emoji}</div>
        <div className="text-sm font-semibold opacity-80 mb-1">{category.name}</div>
        <div className="text-3xl font-black leading-tight">{menu.name}</div>
      </div>

      {/* Action buttons */}
      <div className="flex flex-wrap gap-2 justify-center">
        <button
          onClick={onReroll}
          className="px-4 py-2 rounded-full text-white text-sm font-semibold shadow transition active:scale-95"
          style={{ backgroundColor: "#FF6B35" }}
        >
          한 번 더!
        </button>

        {onResetToCategory && (
          <button
            onClick={onResetToCategory}
            className="px-4 py-2 rounded-full border-2 text-sm font-semibold transition hover:bg-gray-50 active:scale-95"
            style={{ borderColor: "#3A86FF", color: "#3A86FF" }}
          >
            카테고리 다시 선택
          </button>
        )}

        <button
          onClick={onResetToMethod}
          className="px-4 py-2 rounded-full border-2 text-sm font-semibold transition hover:bg-gray-50 active:scale-95"
          style={{ borderColor: "#6b7280", color: "#6b7280" }}
        >
          방식 바꾸기
        </button>

        <button
          onClick={onReset}
          className="px-4 py-2 rounded-full border-2 text-sm font-semibold transition hover:bg-gray-50 active:scale-95"
          style={{ borderColor: "#d1d5db", color: "#9ca3af" }}
        >
          처음부터
        </button>
      </div>

      <button
        onClick={handleShare}
        className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-600 transition"
      >
        <span>📋</span> 결과 공유 (클립보드 복사)
      </button>
    </div>
  );
}
