"use client";

import { Ruler, Smartphone, Coffee, Sparkles } from "lucide-react";
import type { SizeOption } from "@/lib/types";

const SIZE_CM_MAP: Record<SizeOption, number> = {
  "10cm": 10,
  "15cm": 15,
  "20cm": 20,
};

export function ScaleComparison({
  selectedSize,
  accentColor = "#E14832",
}: {
  selectedSize: SizeOption;
  accentColor?: string;
}) {
  const cm = SIZE_CM_MAP[selectedSize] ?? 15;
  // Max height 20cm -> 128px visual bar
  const toPx = (valCm: number) => Math.round((valCm / 20) * 124);

  return (
    <div className="rounded-2xl border border-line bg-canvas/80 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-ink">
          <Ruler className="h-3.5 w-3.5 text-accent" />
          Simulasi Skala Ukuran di Meja
        </span>
        <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-[11px] font-bold text-accent">
          Tinggi {cm} cm
        </span>
      </div>

      <div className="relative flex items-end justify-around gap-4 rounded-xl border border-line/70 bg-surface px-4 pt-6 pb-3 min-h-[172px]">
        {/* Horizontal reference lines */}
        <div className="pointer-events-none absolute inset-x-4 bottom-3 h-[124px] flex flex-col justify-between border-b border-ink/20">
          <div className="border-t border-dashed border-line/70 text-[9px] text-muted/70 text-right pr-1">
            20 cm
          </div>
          <div className="border-t border-dashed border-line/70 text-[9px] text-muted/70 text-right pr-1">
            10 cm
          </div>
          <div />
        </div>

        {/* Coffee mug reference (9.5 cm) */}
        <div className="relative z-10 flex flex-col items-center gap-1.5">
          <div
            className="w-11 rounded-t-lg rounded-b-sm border border-line bg-sand flex items-center justify-center transition-all"
            style={{ height: `${toPx(9.5)}px` }}
          >
            <Coffee className="h-4 w-4 text-muted" />
          </div>
          <div className="text-center leading-tight">
            <p className="text-[10px] font-semibold text-ink">Gelas</p>
            <p className="text-[9px] text-muted">9.5 cm</p>
          </div>
        </div>

        {/* Smartphone reference (15 cm) */}
        <div className="relative z-10 flex flex-col items-center gap-1.5">
          <div
            className="w-11 rounded-xl border border-ink/25 bg-ink/90 text-surface flex items-center justify-center shadow-xs transition-all"
            style={{ height: `${toPx(15)}px` }}
          >
            <Smartphone className="h-4 w-4 opacity-80" />
          </div>
          <div className="text-center leading-tight">
            <p className="text-[10px] font-semibold text-ink">HP</p>
            <p className="text-[9px] text-muted">15 cm</p>
          </div>
        </div>

        {/* Selected Figurine */}
        <div className="relative z-10 flex flex-col items-center gap-1.5">
          <div
            className="w-14 rounded-t-2xl rounded-b-md border-2 border-white/40 text-white flex flex-col items-center justify-center shadow-md transition-all duration-300"
            style={{
              height: `${toPx(cm)}px`,
              background: `linear-gradient(160deg, ${accentColor} 0%, #4f46e5 100%)`,
            }}
          >
            <Sparkles className="h-4 w-4 mb-0.5" />
            <span className="text-[10px] font-bold">{cm}cm</span>
          </div>
          <div className="text-center leading-tight">
            <p className="text-[10px] font-bold text-accent">Pilihan Anda</p>
            <p className="text-[9px] text-muted">{cm} cm</p>
          </div>
        </div>
      </div>
    </div>
  );
}
