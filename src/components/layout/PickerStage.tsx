"use client";

import { usePickerFlow } from "@/src/hooks/usePickerFlow";
import pickerRegistry from "@/src/lib/picker-registry";
import { menuItemToPickerItem, sampleItems } from "@/src/lib/menu-utils";
import MethodSelector from "@/src/components/common/MethodSelector";
import CategorySelector from "@/src/components/common/CategorySelector";
import CategoryBadge from "@/src/components/common/CategoryBadge";
import ResultCard from "@/src/components/common/ResultCard";
import type { PickerMode } from "@/src/hooks/usePickerFlow";

const MODE_CARDS: { mode: PickerMode; icon: string; title: string; desc: string; color: string }[] = [
  {
    mode: "all-random",
    icon: "🎲",
    title: "완전 랜덤",
    desc: "150개 메뉴 중에서\n그냥 아무거나!",
    color: "#FF6B35",
  },
  {
    mode: "category-pick",
    icon: "🗂️",
    title: "카테고리 선택",
    desc: "먹고 싶은 종류를\n먼저 고른 후 추첨!",
    color: "#3A86FF",
  },
];

export default function PickerStage() {
  const {
    state,
    selectMode,
    selectMethod,
    selectCategory,
    handleResult,
    reset,
    resetToMethod,
    resetToCategory,
    reroll,
    categories,
  } = usePickerFlow();

  // ── Idle: mode selection ──────────────────────────────────────────────────
  if (state.phase === "idle") {
    return (
      <div className="flex flex-col items-center gap-8 py-6">
        <div className="text-center">
          <p className="text-4xl font-black text-gray-800">오늘 점심</p>
          <p className="text-4xl font-black" style={{ color: "#FF6B35" }}>
            뭐 먹을까?
          </p>
          <p className="text-sm text-gray-400 mt-2">추첨 모드를 선택하세요</p>
        </div>

        <div className="flex gap-4 w-full">
          {MODE_CARDS.map(({ mode, icon, title, desc, color }) => (
            <button
              key={mode}
              onClick={() => selectMode(mode)}
              className="flex-1 flex flex-col items-center gap-3 p-6 rounded-3xl bg-white shadow-lg border-2 border-transparent hover:scale-105 active:scale-95 transition-all"
              onMouseEnter={(e) => (e.currentTarget.style.borderColor = color)}
              onMouseLeave={(e) => (e.currentTarget.style.borderColor = "transparent")}
            >
              <span className="text-5xl">{icon}</span>
              <span className="font-black text-lg text-gray-800">{title}</span>
              <span className="text-xs text-gray-400 text-center whitespace-pre-line leading-relaxed">
                {desc}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // ── Method selection ──────────────────────────────────────────────────────
  if (state.phase === "select-method") {
    const modeLabel = state.mode === "all-random" ? "완전 랜덤" : "카테고리 선택";
    return (
      <div className="flex flex-col items-center gap-6 py-4">
        <ModeTag mode={state.mode} />
        <h2 className="text-lg font-bold text-gray-700">추첨 방식을 선택하세요</h2>
        <MethodSelector onSelect={selectMethod} />
        <BackButton onClick={reset} />
      </div>
    );
  }

  // ── Category selection (category-pick mode) ───────────────────────────────
  if (state.phase === "select-category") {
    return (
      <div className="flex flex-col items-center gap-6 py-4">
        <ModeTag mode="category-pick" />
        <CategorySelector categories={categories} onSelect={selectCategory} />
        <BackButton onClick={reset} />
      </div>
    );
  }

  // ── Picking ───────────────────────────────────────────────────────────────
  if (state.phase === "picking") {
    const method = pickerRegistry.find((m) => m.id === state.method);
    if (!method) return null;
    const PickerComponent = method.component;

    // Sample down to maxItems if needed
    const sampled = sampleItems(state.items, method.maxItems);
    const pickerItems = sampled.map(menuItemToPickerItem);

    return (
      <div className="flex flex-col items-center gap-4 py-4">
        <ModeTag mode={state.mode} />
        {state.mode === "category-pick" && state.category && (
          <CategoryBadge category={state.category} />
        )}
        {state.mode === "all-random" && (
          <p className="text-xs text-gray-400">
            전체 {state.items.length}개 중 {sampled.length}개 표시
          </p>
        )}
        <PickerComponent
          items={pickerItems}
          onResult={handleResult}
          stage="menu"
        />
      </div>
    );
  }

  // ── Done ──────────────────────────────────────────────────────────────────
  if (state.phase === "done") {
    return (
      <div className="flex flex-col items-center gap-4 py-4">
        <ModeTag mode={state.mode} />
        <h2 className="text-xl font-black text-gray-800">오늘의 점심!</h2>
        <ResultCard
          category={state.category}
          menu={state.menu}
          onReset={reset}
          onReroll={reroll}
          onResetToCategory={state.mode === "category-pick" ? resetToCategory : undefined}
          onResetToMethod={resetToMethod}
        />
      </div>
    );
  }

  return null;
}

// ── Small helpers ─────────────────────────────────────────────────────────────

function ModeTag({ mode }: { mode: "all-random" | "category-pick" }) {
  const isAll = mode === "all-random";
  return (
    <span
      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-white text-xs font-bold"
      style={{ backgroundColor: isAll ? "#FF6B35" : "#3A86FF" }}
    >
      {isAll ? "🎲 완전 랜덤" : "🗂️ 카테고리 선택"}
    </span>
  );
}

function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="text-sm text-gray-400 hover:text-gray-600 transition underline underline-offset-2"
    >
      ← 처음으로
    </button>
  );
}
