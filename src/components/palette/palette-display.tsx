"use client";

import type { PaletteColor } from "@/lib/types";
import { useState } from "react";
import { Check, Copy } from "lucide-react";

interface PaletteDisplayProps {
  colors: PaletteColor[];
  selectedColorId?: string | null;
  onSelectColor?: (colorId: string) => void;
}

function Swatch({
  color,
  selected,
  onSelect,
}: {
  color: PaletteColor;
  selected?: boolean;
  onSelect?: (colorId: string) => void;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    // Stop propagation to prevent selection on hex click
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(color.hex);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Fallback: select text
    }
  };

  const handleSwatchClick = () => {
    if (onSelect) {
      onSelect(color.id);
    }
  };

  return (
    <div
      onClick={handleSwatchClick}
      className={`group relative flex flex-col items-center gap-2 rounded-lg overflow-hidden transition-all cursor-pointer ${
        selected
          ? "ring-2 ring-primary ring-offset-2 ring-offset-background"
          : "hover:scale-105"
      }`}
    >
      <div
        className="w-full aspect-square rounded-lg shadow-sm border border-black/5 dark:border-white/10"
        style={{ backgroundColor: color.hex }}
      />
      <button
        onClick={handleCopy}
        className="flex items-center gap-1.5 text-sm font-mono text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded px-1"
      >
        {copied ? (
          <>
            <Check className="size-3.5 text-green-500" />
            <span className="text-green-500">Copied</span>
          </>
        ) : (
          <>
            <Copy className="size-3.5 opacity-0 group-hover:opacity-50 transition-opacity" />
            <span>{color.hex}</span>
          </>
        )}
      </button>
    </div>
  );
}

export function PaletteDisplay({
  colors,
  selectedColorId,
  onSelectColor,
}: PaletteDisplayProps) {
  if (colors.length === 0) return null;

  return (
    <div className="w-full">
      <div
        className="grid gap-4"
        style={{
          gridTemplateColumns: `repeat(${Math.min(colors.length, 8)}, minmax(0, 1fr))`,
        }}
      >
        {colors.map((color) => (
          <Swatch
            key={color.id}
            color={color}
            selected={selectedColorId === color.id}
            onSelect={onSelectColor}
          />
        ))}
      </div>
    </div>
  );
}
