"use client";

import type { MenuCategory } from "@/src/types/menu";

interface Props {
  categories: MenuCategory[];
  onSelect: (categoryId: string) => void;
}

export default function CategorySelector({ categories, onSelect }: Props) {
  return (
    <div className="w-full flex flex-col items-center gap-4">
      <p className="text-sm text-gray-500">어떤 종류로 먹을까요?</p>
      <div className="grid grid-cols-3 gap-2 w-full">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => onSelect(cat.id)}
            className="flex flex-col items-center gap-1 p-3 rounded-2xl bg-white shadow-sm border-2 border-transparent hover:scale-105 active:scale-95 transition-all"
            style={{ borderColor: "transparent" }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.borderColor = cat.color)
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.borderColor = "transparent")
            }
          >
            <span className="text-2xl">{cat.emoji}</span>
            <span
              className="text-xs font-semibold text-center leading-tight"
              style={{ color: cat.color }}
            >
              {cat.name}
            </span>
            <span className="text-xs text-gray-400">{cat.items.length}개</span>
          </button>
        ))}
      </div>
    </div>
  );
}
