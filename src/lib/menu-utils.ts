import type { MenuCategory, MenuItem } from "@/src/types/menu";
import type { PickerItem } from "@/src/types/picker";
import menuData from "@/data/menu-data";

export function getAllCategories(): MenuCategory[] {
  return menuData;
}

export function getCategoryById(id: string): MenuCategory | undefined {
  return menuData.find((c) => c.id === id);
}

export function categoryToPickerItem(category: MenuCategory): PickerItem {
  return {
    id: category.id,
    label: category.name,
    emoji: category.emoji,
    color: category.color,
  };
}

export function menuItemToPickerItem(item: MenuItem): PickerItem {
  const category = getCategoryById(item.categoryId);
  return {
    id: String(item.id),
    label: item.name,
    emoji: category?.emoji,
    color: category?.color,
  };
}

/** Randomly sample `n` items from the list (used when item count exceeds picker max). */
export function sampleItems(items: MenuItem[], n: number): MenuItem[] {
  if (items.length <= n) return items;
  const shuffled = [...items].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, n);
}

export function getRandomItem<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}
