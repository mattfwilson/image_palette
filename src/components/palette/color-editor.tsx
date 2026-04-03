"use client";

import type { PaletteColor } from "@/lib/types";
import { Slider } from "@/components/ui/slider";

interface ColorEditorProps {
  color: PaletteColor;
  onUpdate: (h: number, s: number, l: number) => void;
}

export function ColorEditor({ color, onUpdate }: ColorEditorProps) {
  const [h, s, l] = color.hsl;

  const handleHueChange = (value: number | readonly number[]) => {
    const newH = Array.isArray(value) ? value[0] : value;
    onUpdate(newH, s, l);
  };

  const handleSaturationChange = (value: number | readonly number[]) => {
    const newS = Array.isArray(value) ? value[0] : value;
    onUpdate(h, newS, l);
  };

  const handleLightnessChange = (value: number | readonly number[]) => {
    const newL = Array.isArray(value) ? value[0] : value;
    onUpdate(h, s, newL);
  };

  return (
    <div className="w-full p-6 bg-muted/30 rounded-lg border border-border">
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">Edit Color</h3>
          <div
            className="size-8 rounded border border-black/10 dark:border-white/10 shadow-sm"
            style={{ backgroundColor: color.hex }}
          />
        </div>

        <div className="flex flex-col gap-5">
          {/* Hue slider */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-muted-foreground">
                Hue
              </label>
              <span className="text-xs font-mono text-foreground">{h}°</span>
            </div>
            <Slider
              value={[h]}
              onValueChange={handleHueChange}
              min={0}
              max={360}
              step={1}
            />
          </div>

          {/* Saturation slider */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-muted-foreground">
                Saturation
              </label>
              <span className="text-xs font-mono text-foreground">{s}%</span>
            </div>
            <Slider
              value={[s]}
              onValueChange={handleSaturationChange}
              min={0}
              max={100}
              step={1}
            />
          </div>

          {/* Lightness slider */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-muted-foreground">
                Lightness
              </label>
              <span className="text-xs font-mono text-foreground">{l}%</span>
            </div>
            <Slider
              value={[l]}
              onValueChange={handleLightnessChange}
              min={0}
              max={100}
              step={1}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
