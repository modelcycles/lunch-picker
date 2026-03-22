import type { ComponentType } from "react";

export interface PickerItem {
  id: string;
  label: string;
  emoji?: string;
  color?: string;
}

export interface PickerComponentProps {
  items: PickerItem[];
  onResult: (selectedItem: PickerItem) => void;
  stage: "category" | "menu";
}

export interface PickerMethod {
  id: string;
  name: string;
  description: string;
  icon: string;
  component: ComponentType<PickerComponentProps>;
  minItems: number;
  maxItems: number;
}
