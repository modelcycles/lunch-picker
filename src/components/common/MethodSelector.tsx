"use client";

import pickerRegistry from "@/src/lib/picker-registry";

interface Props {
  onSelect: (methodId: string) => void;
}

export default function MethodSelector({ onSelect }: Props) {
  return (
    <div className="w-full flex flex-col items-center gap-4 py-4">
      <p className="text-gray-500 text-sm">추첨 방식을 선택하세요</p>
      <div className="flex flex-wrap gap-4 justify-center">
        {pickerRegistry.map((method) => (
          <button
            key={method.id}
            onClick={() => onSelect(method.id)}
            className="flex flex-col items-center gap-2 w-36 p-5 rounded-2xl bg-white shadow-md border-2 border-transparent hover:border-orange-400 active:scale-95 transition-all"
          >
            <span className="text-4xl">{method.icon}</span>
            <span className="font-bold text-gray-800">{method.name}</span>
            <span className="text-xs text-gray-400 text-center">{method.description}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
