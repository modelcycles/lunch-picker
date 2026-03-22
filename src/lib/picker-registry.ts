import type { PickerMethod } from "@/src/types/picker";
import { SpinWheel, LadderGame } from "@/src/components/pickers";

const pickerRegistry: PickerMethod[] = [
  {
    id: "spin-wheel",
    name: "돌림판",
    description: "빙글빙글 돌려서 결정!",
    icon: "🎡",
    component: SpinWheel,
    minItems: 2,
    maxItems: 20,
  },
  {
    id: "ladder",
    name: "사다리타기",
    description: "운명의 사다리를 타고 내려가자!",
    icon: "🪜",
    component: LadderGame,
    minItems: 2,
    maxItems: 10,
  },
];

export default pickerRegistry;
