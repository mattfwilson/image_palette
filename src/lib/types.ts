export interface PaletteColor {
  id: string;
  rgb: [number, number, number];
  hex: string;
  hsl: [number, number, number]; // h: 0-360, s: 0-100, l: 0-100
  textColor: "#000000" | "#ffffff";
}
