"use client";

import Header from "@/src/components/common/Header";
import PickerStage from "@/src/components/layout/PickerStage";

export default function Home() {
  return (
    <main className="min-h-screen max-w-lg mx-auto px-4 pb-12">
      <Header />
      <PickerStage />
    </main>
  );
}
