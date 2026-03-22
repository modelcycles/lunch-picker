"use client";

import { useState, useCallback } from "react";
import type { MenuCategory, MenuItem } from "@/src/types/menu";
import type { PickerItem } from "@/src/types/picker";
import { getCategoryById } from "@/src/lib/menu-utils";
import menuData from "@/data/menu-data";

export type PickerMode = "all-random" | "category-pick";

type PickerFlowState =
  | { phase: "idle" }
  | { phase: "select-category"; method: string }
  | { phase: "select-method"; mode: PickerMode; category?: MenuCategory }
  | { phase: "picking"; mode: PickerMode; method: string; items: MenuItem[]; category?: MenuCategory }
  | { phase: "done"; mode: PickerMode; method: string; menu: MenuItem; category: MenuCategory };

export function usePickerFlow() {
  const [state, setState] = useState<PickerFlowState>({ phase: "idle" });

  /** User picks a top-level mode */
  const selectMode = useCallback((mode: PickerMode) => {
    if (mode === "all-random") {
      setState({ phase: "select-method", mode });
    } else {
      setState({ phase: "select-method", mode });
    }
  }, []);

  /** User picks spin-wheel or ladder */
  const selectMethod = useCallback(
    (method: string) => {
      if (state.phase !== "select-method") return;
      const { mode, category } = state;

      if (mode === "all-random") {
        const allItems = menuData.flatMap((c) => c.items);
        setState({ phase: "picking", mode, method, items: allItems });
      } else {
        // category-pick: go to category selector
        setState({ phase: "select-category", method });
      }
    },
    [state]
  );

  /** User picks a category (category-pick mode only) */
  const selectCategory = useCallback(
    (categoryId: string) => {
      if (state.phase !== "select-category") return;
      const category = getCategoryById(categoryId);
      if (!category) return;
      setState({
        phase: "picking",
        mode: "category-pick",
        method: state.method,
        items: category.items,
        category,
      });
    },
    [state]
  );

  /** Picker component calls this when animation finishes */
  const handleResult = useCallback(
    (item: PickerItem) => {
      if (state.phase !== "picking") return;
      const menuItem = state.items.find((m) => String(m.id) === item.id);
      if (!menuItem) return;
      const category =
        state.category ?? getCategoryById(menuItem.categoryId)!;
      setState({
        phase: "done",
        mode: state.mode,
        method: state.method,
        menu: menuItem,
        category,
      });
    },
    [state]
  );

  const reset = useCallback(() => setState({ phase: "idle" }), []);

  const resetToMethod = useCallback(() => {
    if (state.phase !== "done") return;
    setState({ phase: "select-method", mode: state.mode });
  }, [state]);

  const resetToCategory = useCallback(() => {
    if (state.phase !== "done" || state.mode !== "category-pick") return;
    setState({ phase: "select-category", method: state.method });
  }, [state]);

  const reroll = useCallback(() => {
    if (state.phase !== "done") return;
    const { mode, method, menu } = state;
    if (mode === "all-random") {
      const allItems = menuData.flatMap((c) => c.items);
      setState({ phase: "picking", mode, method, items: allItems });
    } else {
      const category = getCategoryById(menu.categoryId)!;
      setState({ phase: "picking", mode, method, items: category.items, category });
    }
  }, [state]);

  return {
    state,
    selectMode,
    selectMethod,
    selectCategory,
    handleResult,
    reset,
    resetToMethod,
    resetToCategory,
    reroll,
    categories: menuData,
  };
}
