"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import type { PickerComponentProps, PickerItem } from "@/src/types/picker";

interface HLine {
  row: number;   // which row segment (0-based)
  col: number;   // connects col to col+1
}

const ROWS = 8;

function generateLadder(cols: number): HLine[] {
  const lines: HLine[] = [];
  for (let row = 0; row < ROWS; row++) {
    const used = new Set<number>();
    for (let col = 0; col < cols - 1; col++) {
      if (used.has(col) || used.has(col - 1)) continue;
      if (Math.random() < 0.45) {
        lines.push({ row, col });
        used.add(col);
        used.add(col + 1);
      }
    }
    // ensure at least one horizontal line per row
    if (lines.filter((l) => l.row === row).length === 0 && cols > 1) {
      const col = Math.floor(Math.random() * (cols - 1));
      lines.push({ row, col });
    }
  }
  return lines;
}

function tracePath(startCol: number, lines: HLine[], cols: number): number[] {
  const path: number[] = [startCol];
  let col = startCol;
  for (let row = 0; row < ROWS; row++) {
    const rightLine = lines.find((l) => l.row === row && l.col === col);
    const leftLine = lines.find((l) => l.row === row && l.col === col - 1);
    if (rightLine) col += 1;
    else if (leftLine) col -= 1;
    path.push(col);
  }
  return path;
}

// Limit to max 8 items for ladder
function limitItems(items: PickerItem[]): PickerItem[] {
  if (items.length <= 8) return items;
  const shuffled = [...items].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 8);
}

export default function LadderGame({ items: rawItems, onResult, stage }: PickerComponentProps) {
  const items = limitItems(rawItems);
  const cols = items.length;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ladder, setLadder] = useState<HLine[]>([]);
  const [animating, setAnimating] = useState(false);
  const [started, setStarted] = useState(false);
  const [path, setPath] = useState<number[]>([]);
  const [animStep, setAnimStep] = useState(0);
  const [selectedCol, setSelectedCol] = useState<number | null>(null);
  const [result, setResult] = useState<PickerItem | null>(null);
  // Shuffle so destination labels are hidden before reveal
  const [destOrder, setDestOrder] = useState<number[]>([]);

  const CANVAS_W = Math.min(360, cols * 56 + 40);
  const CANVAS_H = 420;
  const PAD_X = 28;
  const PAD_TOP = 52;
  const PAD_BOT = 52;
  const colSpacing = (CANVAS_W - PAD_X * 2) / (cols - 1 || 1);
  const rowSpacing = (CANVAS_H - PAD_TOP - PAD_BOT) / ROWS;

  const colX = (c: number) => PAD_X + c * colSpacing;
  const rowY = (r: number) => PAD_TOP + r * rowSpacing;

  useEffect(() => {
    const newLadder = generateLadder(cols);
    setLadder(newLadder);
    // Create a shuffled mapping for destination labels
    const order = Array.from({ length: cols }, (_, i) => i).sort(() => Math.random() - 0.5);
    setDestOrder(order);
    setStarted(false);
    setPath([]);
    setAnimStep(0);
    setSelectedCol(null);
    setResult(null);
  }, [cols]);

  const draw = useCallback(
    (currentPath: number[], step: number, revealDest: boolean) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      // Draw vertical lines
      for (let c = 0; c < cols; c++) {
        ctx.beginPath();
        ctx.moveTo(colX(c), PAD_TOP);
        ctx.lineTo(colX(c), rowY(ROWS));
        ctx.strokeStyle = "#d1d5db";
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      // Draw horizontal lines
      ladder.forEach(({ row, col }) => {
        ctx.beginPath();
        ctx.moveTo(colX(col), rowY(row) + rowSpacing / 2);
        ctx.lineTo(colX(col + 1), rowY(row) + rowSpacing / 2);
        ctx.strokeStyle = "#9ca3af";
        ctx.lineWidth = 3;
        ctx.stroke();
      });

      // Draw animated path
      if (currentPath.length > 0) {
        ctx.strokeStyle = "#FF6B35";
        ctx.lineWidth = 5;
        ctx.shadowColor = "#FF6B35";
        ctx.shadowBlur = 8;
        for (let i = 0; i < Math.min(step, currentPath.length - 1); i++) {
          const fromCol = currentPath[i];
          const toCol = currentPath[i + 1];
          const fromY = i === 0 ? PAD_TOP : rowY(i - 1) + rowSpacing / 2;
          const toY = rowY(i) + rowSpacing / 2;

          // vertical segment
          ctx.beginPath();
          ctx.moveTo(colX(fromCol), fromY);
          ctx.lineTo(colX(fromCol), toY);
          ctx.stroke();

          // horizontal segment if changed column
          if (fromCol !== toCol) {
            ctx.beginPath();
            ctx.moveTo(colX(fromCol), toY);
            ctx.lineTo(colX(toCol), toY);
            ctx.stroke();
          }
        }
        ctx.shadowBlur = 0;

        // Draw current dot
        if (step > 0 && step < currentPath.length) {
          const dotCol = currentPath[step - 1];
          const dotRow = step - 2;
          const dotY = dotRow < 0 ? PAD_TOP : rowY(dotRow) + rowSpacing / 2;
          ctx.beginPath();
          ctx.arc(colX(dotCol), dotY, 8, 0, 2 * Math.PI);
          ctx.fillStyle = "#FF6B35";
          ctx.fill();
        }
      }

      // Top labels
      items.forEach((item, c) => {
        ctx.fillStyle = selectedCol === c ? "#FF6B35" : "#374151";
        ctx.font = `bold 13px Pretendard, 'Noto Sans KR', sans-serif`;
        ctx.textAlign = "center";
        const label = item.emoji ? item.emoji : "●";
        ctx.fillText(label, colX(c), PAD_TOP - 28);
        const name = item.label.length > 5 ? item.label.slice(0, 5) + "…" : item.label;
        ctx.font = `11px Pretendard, 'Noto Sans KR', sans-serif`;
        ctx.fillStyle = selectedCol === c ? "#FF6B35" : "#6b7280";
        ctx.fillText(name, colX(c), PAD_TOP - 12);
      });

      // Bottom labels (hidden until reveal)
      items.forEach((_, c) => {
        const destIdx = destOrder[c] ?? c;
        const destItem = items[destIdx];
        if (!destItem) return;
        const revealed = revealDest && currentPath.length > 0 && currentPath[currentPath.length - 1] === c;

        ctx.fillStyle = revealed ? "#FF6B35" : "#e5e7eb";
        ctx.beginPath();
        ctx.roundRect(colX(c) - 22, rowY(ROWS) + 6, 44, 36, 6);
        ctx.fill();

        if (revealed) {
          ctx.fillStyle = "#fff";
          ctx.font = `bold 11px Pretendard, 'Noto Sans KR', sans-serif`;
          ctx.textAlign = "center";
          const name = destItem.label.length > 5 ? destItem.label.slice(0, 5) + "…" : destItem.label;
          ctx.fillText(name, colX(c), rowY(ROWS) + 28);
        } else {
          ctx.fillStyle = "#9ca3af";
          ctx.font = `16px sans-serif`;
          ctx.textAlign = "center";
          ctx.fillText("?", colX(c), rowY(ROWS) + 28);
        }
      });
    },
    [cols, ladder, items, selectedCol, destOrder, CANVAS_W, colX, rowY, rowSpacing, ROWS, PAD_TOP]
  );

  useEffect(() => {
    draw(path, animStep, animStep >= path.length);
  }, [draw, path, animStep]);

  const startFromCol = (col: number) => {
    if (animating || started) return;
    setSelectedCol(col);
    const newPath = tracePath(col, ladder, cols);
    // Map destination
    const destCol = newPath[newPath.length - 1];
    const destIdx = destOrder[destCol] ?? destCol;
    const resultItem = items[destIdx];

    setPath(newPath);
    setStarted(true);
    setAnimating(true);
    setAnimStep(0);

    let step = 1;
    const interval = setInterval(() => {
      setAnimStep(step);
      step++;
      if (step > newPath.length) {
        clearInterval(interval);
        setAnimating(false);
        setResult(resultItem);
        setTimeout(() => onResult(resultItem), 800);
      }
    }, 180);
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (animating || started) return;
    const rect = canvasRef.current!.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (CANVAS_W / rect.width);
    let closest = 0;
    let minDist = Infinity;
    for (let c = 0; c < cols; c++) {
      const dist = Math.abs(x - colX(c));
      if (dist < minDist) { minDist = dist; closest = c; }
    }
    if (minDist < colSpacing / 2 + 8) startFromCol(closest);
  };

  const handleRandom = () => {
    if (animating || started) return;
    startFromCol(Math.floor(Math.random() * cols));
  };

  const label = stage === "category" ? "카테고리" : "메뉴";

  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-sm text-gray-500">
        {started ? (animating ? "내려가는 중…" : `결과: ${result?.label ?? ""}`) : `위쪽 ${label}을 클릭하거나 랜덤을 누르세요`}
      </p>
      <div className="overflow-x-auto">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          className="cursor-pointer"
          onClick={handleCanvasClick}
        />
      </div>
      {!started && (
        <button
          onClick={handleRandom}
          className="px-8 py-3 rounded-full text-white font-bold text-lg shadow-lg transition-all active:scale-95"
          style={{ backgroundColor: "#FF6B35" }}
        >
          랜덤으로 선택
        </button>
      )}
    </div>
  );
}
