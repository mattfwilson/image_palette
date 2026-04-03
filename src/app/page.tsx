"use client";

import { useState, useCallback } from "react";
import { Dropzone } from "@/components/upload/dropzone";
import { PaletteDisplay } from "@/components/palette/palette-display";
import { LoadingSkeleton } from "@/components/palette/loading-skeleton";
import { ColorEditor } from "@/components/palette/color-editor";
import { ContrastMatrix } from "@/components/palette/contrast-matrix";
import { extractPalette } from "@/lib/extract-palette";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { hslToRgb, rgbToHex, rgbToHsl, getTextColor } from "@/lib/color-utils";
import type { PaletteColor } from "@/lib/types";

type AppState =
  | { phase: "idle" }
  | { phase: "extracting" }
  | { phase: "done"; colors: PaletteColor[]; imageUrl: string }
  | { phase: "error"; message: string };

export default function Home() {
  const [state, setState] = useState<AppState>({ phase: "idle" });
  const [selectedColorId, setSelectedColorId] = useState<string | null>(null);

  const handleFile = useCallback(async (file: File) => {
    setState({ phase: "extracting" });
    setSelectedColorId(null);
    try {
      const colors = await extractPalette(file);
      const imageUrl = URL.createObjectURL(file);
      setState({ phase: "done", colors, imageUrl });
    } catch (err) {
      setState({
        phase: "error",
        message: err instanceof Error ? err.message : "Failed to extract palette",
      });
    }
  }, []);

  const updateColor = useCallback(
    (colorId: string, h: number, s: number, l: number) => {
      if (state.phase !== "done") return;

      const rgb = hslToRgb(h, s, l);
      const hex = rgbToHex(...rgb);
      const hsl: [number, number, number] = [h, s, l];
      const textColor = getTextColor(...rgb);

      setState({
        ...state,
        colors: state.colors.map((c) =>
          c.id === colorId
            ? { ...c, rgb, hex, hsl, textColor }
            : c
        ),
      });
    },
    [state]
  );

  const handleSelectColor = useCallback(
    (colorId: string) => {
      setSelectedColorId((prev) => (prev === colorId ? null : colorId));
    },
    []
  );

  return (
    <main className="flex-1 flex flex-col items-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-3xl flex flex-col gap-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-2xl font-bold tracking-tight">Palette Picker</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Extract accessible color palettes from images
          </p>
        </div>

        {/* Upload zone */}
        <Dropzone
          onFileAccepted={handleFile}
          compact={state.phase === "done"}
        />

        {/* Image preview + palette */}
        {state.phase === "extracting" && <LoadingSkeleton />}

        {state.phase === "done" && (
          <div className="flex flex-col gap-6">
            {/* Small image preview */}
            <div className="flex justify-center">
              <img
                src={state.imageUrl}
                alt="Uploaded image"
                className="max-h-48 rounded-lg shadow-sm border border-border object-contain"
              />
            </div>

            {/* Palette */}
            <PaletteDisplay
              colors={state.colors}
              selectedColorId={selectedColorId}
              onSelectColor={handleSelectColor}
            />

            {/* Contrast Matrix */}
            <ContrastMatrix colors={state.colors} />

            {/* Color editor */}
            {selectedColorId && (
              <ColorEditor
                color={state.colors.find((c) => c.id === selectedColorId)!}
                onUpdate={(h, s, l) => updateColor(selectedColorId, h, s, l)}
              />
            )}
          </div>
        )}

        {state.phase === "error" && (
          <Alert variant="destructive">
            <AlertCircle className="size-4" />
            <AlertDescription>{state.message}</AlertDescription>
          </Alert>
        )}
      </div>
    </main>
  );
}
