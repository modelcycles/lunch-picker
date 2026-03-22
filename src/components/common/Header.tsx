"use client";

export default function Header() {
  return (
    <header className="w-full py-5 text-center">
      <h1 className="text-3xl font-black tracking-tight" style={{ color: "#FF6B35" }}>
        오늘 뭐 먹지?
      </h1>
      <p className="text-sm text-gray-400 mt-1">점심 메뉴 추첨기</p>
    </header>
  );
}
