"use client";

import type { MenuCategory } from "@/src/types/menu";

interface Props {
  category: MenuCategory;
}

export default function CategoryBadge({ category }: Props) {
  return (
    <div
      className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-white font-bold text-sm shadow"
      style={{ backgroundColor: category.color }}
    >
      <span className="text-lg">{category.emoji}</span>
      <span>{category.name}</span>
    </div>
  );
}
