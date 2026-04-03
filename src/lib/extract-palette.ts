import { rgbToHex, rgbToHsl, rgbToOklch, oklchDistance, getTextColor } from "./color-utils";
import type { PaletteColor } from "./types";

let idCounter = 0;
function nextId(): string {
  return `color-${++idCounter}`;
}

/**
 * Load a File as an HTMLImageElement via ObjectURL.
 */
function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load image"));
    };
    img.src = url;
  });
}

/**
 * Extract dominant colors from an image element using canvas-based
 * color quantization. We use a simple median-cut inspired approach
 * by sampling pixels and clustering.
 *
 * Since Color Thief v3's API may vary, we implement our own extraction
 * using canvas getImageData for maximum reliability.
 */
function extractColorsFromImage(
  img: HTMLImageElement,
  colorCount: number
): [number, number, number][] {
  // Scale down large images for performance
  const maxDim = 200;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * scale);
  const h = Math.round(img.naturalHeight * scale);

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Cannot create canvas context");

  ctx.drawImage(img, 0, 0, w, h);
  const imageData = ctx.getImageData(0, 0, w, h);
  const pixels = imageData.data;

  // Sample pixels (skip transparent ones)
  const samples: [number, number, number][] = [];
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] < 128) continue; // skip transparent
    samples.push([pixels[i], pixels[i + 1], pixels[i + 2]]);
  }

  if (samples.length === 0) {
    throw new Error("Image has no visible pixels");
  }

  // Simple k-means clustering for color extraction
  return kMeansClusters(samples, colorCount);
}

function kMeansClusters(
  pixels: [number, number, number][],
  k: number
): [number, number, number][] {
  // Initialize centroids using k-means++ strategy
  const centroids: [number, number, number][] = [];
  centroids.push(pixels[Math.floor(Math.random() * pixels.length)]);

  for (let i = 1; i < k; i++) {
    const distances = pixels.map((p) => {
      const minDist = Math.min(
        ...centroids.map(
          (c) =>
            (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2
        )
      );
      return minDist;
    });
    const totalDist = distances.reduce((a, b) => a + b, 0);
    let r = Math.random() * totalDist;
    for (let j = 0; j < distances.length; j++) {
      r -= distances[j];
      if (r <= 0) {
        centroids.push(pixels[j]);
        break;
      }
    }
    if (centroids.length <= i) {
      centroids.push(pixels[Math.floor(Math.random() * pixels.length)]);
    }
  }

  // Run k-means iterations
  const maxIter = 20;
  const assignments = new Array(pixels.length).fill(0);

  for (let iter = 0; iter < maxIter; iter++) {
    let changed = false;

    // Assign each pixel to the nearest centroid
    for (let i = 0; i < pixels.length; i++) {
      let minDist = Infinity;
      let minIdx = 0;
      for (let j = 0; j < centroids.length; j++) {
        const d =
          (pixels[i][0] - centroids[j][0]) ** 2 +
          (pixels[i][1] - centroids[j][1]) ** 2 +
          (pixels[i][2] - centroids[j][2]) ** 2;
        if (d < minDist) {
          minDist = d;
          minIdx = j;
        }
      }
      if (assignments[i] !== minIdx) {
        assignments[i] = minIdx;
        changed = true;
      }
    }

    if (!changed) break;

    // Update centroids
    for (let j = 0; j < centroids.length; j++) {
      let sumR = 0, sumG = 0, sumB = 0, count = 0;
      for (let i = 0; i < pixels.length; i++) {
        if (assignments[i] === j) {
          sumR += pixels[i][0];
          sumG += pixels[i][1];
          sumB += pixels[i][2];
          count++;
        }
      }
      if (count > 0) {
        centroids[j] = [
          Math.round(sumR / count),
          Math.round(sumG / count),
          Math.round(sumB / count),
        ];
      }
    }
  }

  // Sort by cluster size (largest first)
  const counts = new Array(k).fill(0);
  for (const a of assignments) counts[a]++;
  const indexed = centroids.map((c, i) => ({ color: c, count: counts[i] }));
  indexed.sort((a, b) => b.count - a.count);

  return indexed.map((x) => x.color);
}

/**
 * Deduplicate colors that are too perceptually similar in OKLCH space.
 */
function deduplicateColors(
  colors: [number, number, number][],
  minColors: number,
  threshold: number = 0.06
): [number, number, number][] {
  const oklchColors = colors.map(([r, g, b]) => rgbToOklch(r, g, b));
  const result: [number, number, number][] = [colors[0]];
  const resultOklch: [number, number, number][] = [oklchColors[0]];

  for (let i = 1; i < colors.length; i++) {
    const isDuplicate = resultOklch.some(
      (existing) => oklchDistance(existing, oklchColors[i]) < threshold
    );
    if (!isDuplicate) {
      result.push(colors[i]);
      resultOklch.push(oklchColors[i]);
    }
  }

  // If we filtered too aggressively, lower threshold and retry
  if (result.length < minColors && colors.length >= minColors) {
    return deduplicateColors(colors, minColors, threshold * 0.7);
  }

  return result;
}

/**
 * Main extraction function: File → PaletteColor[]
 */
export async function extractPalette(file: File): Promise<PaletteColor[]> {
  const img = await loadImage(file);

  // Extract more colors than needed, then deduplicate
  const rawColors = extractColorsFromImage(img, 12);
  const dedupedColors = deduplicateColors(rawColors, 5);

  // Take 5-8 colors
  const finalColors = dedupedColors.slice(0, 8);
  if (finalColors.length < 5) {
    // Pad with raw colors if dedup was too aggressive
    for (const c of rawColors) {
      if (finalColors.length >= 5) break;
      if (!finalColors.some(
        (f) => f[0] === c[0] && f[1] === c[1] && f[2] === c[2]
      )) {
        finalColors.push(c);
      }
    }
  }

  return finalColors.map(([r, g, b]) => ({
    id: nextId(),
    rgb: [r, g, b],
    hex: rgbToHex(r, g, b),
    hsl: rgbToHsl(r, g, b),
    textColor: getTextColor(r, g, b),
  }));
}
