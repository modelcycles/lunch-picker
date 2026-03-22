"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import type { PickerComponentProps, PickerItem } from "@/src/types/picker";

const DEFAULT_COLORS = [
  "#FF6B35", "#E63946", "#F4A261", "#2A9D8F", "#118AB2",
  "#8338EC", "#3A86FF", "#06A77D", "#F77F00", "#9B2226",
  "#606C38", "#C1121F", "#E9C46A",
];

export default function SpinWheel({ items, onResult, stage }: PickerComponentProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [spinning, setSpinning] = useState(false);
  const [currentAngle, setCurrentAngle] = useState(0);
  const animRef = useRef<number | null>(null);
  const resultRef = useRef<PickerItem | null>(null);

  const sliceAngle = (2 * Math.PI) / items.length;

  const getColor = (item: PickerItem, index: number) =>
    item.color ?? DEFAULT_COLORS[index % DEFAULT_COLORS.length];

  const drawWheel = useCallback(
    (angle: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const size = canvas.width;
      const cx = size / 2;
      const cy = size / 2;
      const radius = size / 2 - 8;

      ctx.clearRect(0, 0, size, size);

      items.forEach((item, i) => {
        const startAngle = angle + i * sliceAngle;
        const endAngle = startAngle + sliceAngle;
        const color = getColor(item, i);

        // Slice
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, radius, startAngle, endAngle);
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.6)";
        ctx.lineWidth = 2;
        ctx.stroke();

        // Text
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(startAngle + sliceAngle / 2);
        ctx.textAlign = "right";
        const fontSize = Math.max(10, Math.min(16, 240 / items.length));
        ctx.font = `bold ${fontSize}px Pretendard, 'Noto Sans KR', sans-serif`;
        ctx.fillStyle = "#fff";
        ctx.shadowColor = "rgba(0,0,0,0.4)";
        ctx.shadowBlur = 3;

        const text = (item.emoji ? item.emoji + " " : "") + item.label;
        const maxLen = 10;
        const display = text.length > maxLen ? text.slice(0, maxLen) + "…" : text;
        ctx.fillText(display, radius - 12, fontSize / 3);
        ctx.restore();
      });

      // Center circle
      ctx.beginPath();
      ctx.arc(cx, cy, 20, 0, 2 * Math.PI);
      ctx.fillStyle = "#fff";
      ctx.fill();
      ctx.strokeStyle = "#ddd";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Pointer (top)
      ctx.beginPath();
      ctx.moveTo(cx - 14, 0);
      ctx.lineTo(cx + 14, 0);
      ctx.lineTo(cx, 36);
      ctx.closePath();
      ctx.fillStyle = "#FF6B35";
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      ctx.stroke();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items]
  );

  useEffect(() => {
    drawWheel(currentAngle);
  }, [drawWheel, currentAngle]);

  const spin = () => {
    if (spinning) return;

    // Pick result ahead of time
    const resultIndex = Math.floor(Math.random() * items.length);
    resultRef.current = items[resultIndex];

    // Calculate the target angle so the result slice is under pointer (top = -PI/2)
    // Pointer is at -Math.PI/2 (top). We want the center of result slice to be there.
    const targetSliceCenter = -(Math.PI / 2) - (resultIndex * sliceAngle + sliceAngle / 2);
    const extraSpins = (5 + Math.floor(Math.random() * 5)) * 2 * Math.PI;
    const targetAngle = targetSliceCenter + extraSpins;

    const duration = 3500 + Math.random() * 1500;
    const startAngle = currentAngle;
    const startTime = performance.now();

    setSpinning(true);

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const angle = startAngle + (targetAngle - startAngle) * eased;

      setCurrentAngle(angle);
      drawWheel(angle);

      if (progress < 1) {
        animRef.current = requestAnimationFrame(animate);
      } else {
        setSpinning(false);
        if (resultRef.current) onResult(resultRef.current);
      }
    };

    animRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, []);

  const label = stage === "category" ? "카테고리 뽑기!" : "메뉴 뽑기!";

  return (
    <div className="flex flex-col items-center gap-6">
      <canvas
        ref={canvasRef}
        width={340}
        height={340}
        className="w-full max-w-[340px] drop-shadow-xl cursor-pointer"
        onClick={spin}
        style={{ touchAction: "none" }}
      />
      <button
        onClick={spin}
        disabled={spinning}
        className="px-10 py-3 rounded-full bg-coral-500 text-white font-bold text-lg shadow-lg hover:bg-coral-600 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        style={{ backgroundColor: spinning ? "#aaa" : "#FF6B35" }}
      >
        {spinning ? "돌아가는 중…" : label}
      </button>
    </div>
  );
}
