import { PaletteColor } from "@/lib/types";
import { contrastRatio } from "@/lib/color-utils";

interface ContrastMatrixProps {
  colors: PaletteColor[];
}

export function ContrastMatrix({ colors }: ContrastMatrixProps) {
  if (colors.length < 2) {
    return (
      <div className="rounded-lg border border-border bg-muted/30 p-6 text-center text-sm text-muted-foreground">
        Add at least 2 colors to see contrast matrix
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border bg-card p-6">
      <h2 className="text-lg font-semibold mb-4">WCAG Contrast Matrix</h2>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="p-2 border border-border bg-muted/50"></th>
              {colors.map((color, i) => (
                <th key={i} className="p-2 border border-border bg-muted/50">
                  <div className="flex flex-col items-center gap-1">
                    <div
                      className="w-8 h-8 rounded border border-border"
                      style={{ backgroundColor: color.hex }}
                      title={color.hex}
                    />
                    <span className="text-xs font-mono text-muted-foreground">
                      {color.hex}
                    </span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {colors.map((rowColor, i) => (
              <tr key={i}>
                <th className="p-2 border border-border bg-muted/50">
                  <div className="flex flex-col items-center gap-1">
                    <div
                      className="w-8 h-8 rounded border border-border"
                      style={{ backgroundColor: rowColor.hex }}
                      title={rowColor.hex}
                    />
                    <span className="text-xs font-mono text-muted-foreground">
                      {rowColor.hex}
                    </span>
                  </div>
                </th>
                {colors.map((colColor, j) => {
                  // Only show upper triangle (i < j) to avoid duplicates and diagonal
                  if (i >= j) {
                    return (
                      <td
                        key={j}
                        className="p-2 border border-border bg-muted/20"
                      />
                    );
                  }

                  const ratio = contrastRatio(rowColor.rgb, colColor.rgb);
                  const passesAA = ratio >= 4.5;
                  const passesAAA = ratio >= 7.0;

                  return (
                    <td
                      key={j}
                      className="p-2 border border-border text-center"
                    >
                      <div className="flex flex-col items-center gap-1">
                        <span className="text-sm font-semibold font-mono">
                          {ratio.toFixed(2)}:1
                        </span>
                        <div className="flex gap-1">
                          <span
                            className={`text-xs px-1.5 py-0.5 rounded ${
                              passesAA
                                ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                                : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
                            }`}
                          >
                            AA
                          </span>
                          <span
                            className={`text-xs px-1.5 py-0.5 rounded ${
                              passesAAA
                                ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                                : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
                            }`}
                          >
                            AAA
                          </span>
                        </div>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-xs text-muted-foreground">
        WCAG 2.1 contrast requirements: AA ≥ 4.5:1 (normal text), AAA ≥ 7.0:1
        (normal text)
      </p>
    </div>
  );
}
