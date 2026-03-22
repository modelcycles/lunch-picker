export interface MenuItem {
  id: number;
  name: string;
  categoryId: string;
}

export interface MenuCategory {
  id: string;
  name: string;
  emoji: string;
  color: string;
  items: MenuItem[];
}

export type MenuData = MenuCategory[];
