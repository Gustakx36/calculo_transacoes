/**
 * Design tokens — cópia fiel das variáveis CSS do web (web/view/src/index.css).
 * Os quatro temas têm exatamente as mesmas cores do site; só acrescentamos
 * algumas superfícies opacas que o nativo precisa (não há backdrop-filter).
 */

export type TemaId = "dark" | "light" | "dracula" | "purple";

export interface Theme {
  id: TemaId;
  scheme: "dark" | "light";
  bg0: string;
  bg1: string;
  surface: string;
  surfaceSolid: string;
  surfaceSoft: string;
  border: string;
  borderStrong: string;
  text: string;
  textDim: string;
  textFaint: string;
  mint: string;
  mintSoft: string;
  mintGlow: string;
  coral: string;
  coralSoft: string;
  coralGlow: string;
  cyan: string;
  cyanSoft: string;
  cyanGlow: string;
  violet: string;
  amber: string;
  amberSoft: string;
  rowBg: string;
  subRowBg: string;
  overlayBg: string;
  modalOverlay: string;
  trackBg: string;
  navBg: string;
  sheetBg: string;
  glow1: string;
  glow2: string;
  glow3: string;
  /** cor do texto sobre o botão principal (gradiente menta) */
  onMint: string;
  /** fim do gradiente do botão principal */
  mintEnd: string;
}

const BASE: Record<TemaId, Theme> = {
  dark: {
    id: "dark",
    scheme: "dark",
    bg0: "#0a0d12",
    bg1: "#10151c",
    surface: "rgba(23,28,37,0.85)",
    surfaceSolid: "#161b23",
    surfaceSoft: "rgba(255,255,255,0.035)",
    border: "rgba(255,255,255,0.07)",
    borderStrong: "rgba(255,255,255,0.14)",
    text: "#e8eef4",
    textDim: "#9aa7b4",
    textFaint: "#5d6b78",
    mint: "#34d39a",
    mintSoft: "rgba(52,211,154,0.16)",
    mintGlow: "rgba(52,211,154,0.45)",
    coral: "#fb5a78",
    coralSoft: "rgba(251,90,120,0.16)",
    coralGlow: "rgba(251,90,120,0.40)",
    cyan: "#38e0ff",
    cyanSoft: "rgba(56,224,255,0.14)",
    cyanGlow: "rgba(56,224,255,0.40)",
    violet: "#8b7bf6",
    amber: "#ffcf5c",
    amberSoft: "rgba(255,207,92,0.18)",
    rowBg: "rgba(20,25,33,0.60)",
    subRowBg: "rgba(16,20,27,0.70)",
    overlayBg: "rgba(10,13,18,0.70)",
    modalOverlay: "rgba(6,8,12,0.72)",
    trackBg: "rgba(255,255,255,0.08)",
    navBg: "#12161e",
    sheetBg: "#141920",
    glow1: "rgba(52,211,154,0.07)",
    glow2: "rgba(56,224,255,0.05)",
    glow3: "rgba(139,123,246,0.05)",
    onMint: "#04130d",
    mintEnd: "#5fe0b0",
  },
  light: {
    id: "light",
    scheme: "light",
    bg0: "#eceff5",
    bg1: "#f5f7fb",
    surface: "rgba(255,255,255,0.82)",
    surfaceSolid: "#ffffff",
    surfaceSoft: "rgba(15,23,42,0.035)",
    border: "rgba(15,23,42,0.10)",
    borderStrong: "rgba(15,23,42,0.18)",
    text: "#10192b",
    textDim: "#51607a",
    textFaint: "#8593a8",
    mint: "#0fae74",
    mintSoft: "rgba(15,174,116,0.14)",
    mintGlow: "rgba(15,174,116,0.32)",
    coral: "#e0384f",
    coralSoft: "rgba(224,56,79,0.12)",
    coralGlow: "rgba(224,56,79,0.28)",
    cyan: "#0e8fc9",
    cyanSoft: "rgba(14,143,201,0.12)",
    cyanGlow: "rgba(14,143,201,0.30)",
    violet: "#6d5ef0",
    amber: "#c9860a",
    amberSoft: "rgba(201,134,10,0.14)",
    rowBg: "rgba(255,255,255,0.78)",
    subRowBg: "rgba(240,243,249,0.85)",
    overlayBg: "rgba(236,239,245,0.70)",
    modalOverlay: "rgba(15,23,42,0.32)",
    trackBg: "rgba(15,23,42,0.08)",
    navBg: "#ffffff",
    sheetBg: "#ffffff",
    glow1: "rgba(15,174,116,0.14)",
    glow2: "rgba(14,143,201,0.14)",
    glow3: "rgba(224,56,79,0.10)",
    onMint: "#04130d",
    mintEnd: "#5fe0b0",
  },
  dracula: {
    id: "dracula",
    scheme: "dark",
    bg0: "#191a21",
    bg1: "#282a36",
    surface: "rgba(40,42,54,0.72)",
    surfaceSolid: "#21222c",
    surfaceSoft: "rgba(255,255,255,0.04)",
    border: "rgba(255,255,255,0.08)",
    borderStrong: "rgba(189,147,249,0.32)",
    text: "#f8f8f2",
    textDim: "#aab0d4",
    textFaint: "#6272a4",
    mint: "#50fa7b",
    mintSoft: "rgba(80,250,123,0.15)",
    mintGlow: "rgba(80,250,123,0.45)",
    coral: "#ff5555",
    coralSoft: "rgba(255,85,85,0.16)",
    coralGlow: "rgba(255,85,85,0.40)",
    cyan: "#8be9fd",
    cyanSoft: "rgba(139,233,253,0.14)",
    cyanGlow: "rgba(139,233,253,0.40)",
    violet: "#bd93f9",
    amber: "#f1fa8c",
    amberSoft: "rgba(241,250,140,0.16)",
    rowBg: "rgba(40,42,54,0.78)",
    subRowBg: "rgba(33,34,44,0.72)",
    overlayBg: "rgba(25,26,33,0.65)",
    modalOverlay: "rgba(15,16,21,0.72)",
    trackBg: "rgba(255,255,255,0.07)",
    navBg: "#21222c",
    sheetBg: "#21222c",
    glow1: "rgba(80,250,123,0.14)",
    glow2: "rgba(139,233,253,0.14)",
    glow3: "rgba(255,121,198,0.16)",
    onMint: "#0b2a14",
    mintEnd: "#8affab",
  },
  purple: {
    id: "purple",
    scheme: "dark",
    bg0: "#120a24",
    bg1: "#1b1033",
    surface: "rgba(42,24,70,0.60)",
    surfaceSolid: "#1d1136",
    surfaceSoft: "rgba(255,255,255,0.04)",
    border: "rgba(180,140,255,0.13)",
    borderStrong: "rgba(180,140,255,0.30)",
    text: "#f2ebff",
    textDim: "#bba9e2",
    textFaint: "#7d6aa8",
    mint: "#2ee6a6",
    mintSoft: "rgba(46,230,166,0.15)",
    mintGlow: "rgba(46,230,166,0.42)",
    coral: "#ff5d9e",
    coralSoft: "rgba(255,93,158,0.16)",
    coralGlow: "rgba(255,93,158,0.42)",
    cyan: "#a855f7",
    cyanSoft: "rgba(168,85,247,0.16)",
    cyanGlow: "rgba(168,85,247,0.48)",
    violet: "#c084fc",
    amber: "#ffd36c",
    amberSoft: "rgba(255,211,108,0.16)",
    rowBg: "rgba(38,22,62,0.70)",
    subRowBg: "rgba(29,17,54,0.70)",
    overlayBg: "rgba(18,10,36,0.65)",
    modalOverlay: "rgba(12,6,24,0.74)",
    trackBg: "rgba(255,255,255,0.06)",
    navBg: "#1d1136",
    sheetBg: "#1d1136",
    glow1: "rgba(168,85,247,0.24)",
    glow2: "rgba(192,132,252,0.18)",
    glow3: "rgba(255,93,158,0.16)",
    onMint: "#04130d",
    mintEnd: "#6ff0c4",
  },
};

/**
 * No Android, fundos translúcidos + cantos arredondados geram artefatos
 * (retângulos internos ao animar opacidade/escala). As superfícies do web
 * são pré-misturadas sobre o fundo — mesma cor final, só que opaca.
 */
function rgba(c: string): [number, number, number, number] {
  const m = c.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+))?/i);
  if (m) return [+m[1], +m[2], +m[3], m[4] != null ? +m[4] : 1];
  const h = c.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), 1];
}
function misturar(fg: string, bg: string): string {
  const [r, g, b, a] = rgba(fg);
  const [R, G, B] = rgba(bg);
  const x = (f: number, k: number) => Math.round(f * a + k * (1 - a)).toString(16).padStart(2, "0");
  return `#${x(r, R)}${x(g, G)}${x(b, B)}`;
}
function opaco(t: Theme): Theme {
  const surface = misturar(t.surface, t.bg0);
  return { ...t, surface, rowBg: misturar(t.rowBg, surface), subRowBg: misturar(t.subRowBg, surface) };
}

export const THEMES: Record<TemaId, Theme> = {
  dark: opaco(BASE.dark),
  light: opaco(BASE.light),
  dracula: opaco(BASE.dracula),
  purple: opaco(BASE.purple),
};

export const TEMAS_LISTA: { id: TemaId; label: string; swatch: string[] }[] = [
  { id: "dark", label: "Dark", swatch: ["#06080b", "#34d39a", "#38e0ff"] },
  { id: "light", label: "White", swatch: ["#f5f7fb", "#0fae74", "#0e8fc9"] },
  { id: "dracula", label: "Dracula", swatch: ["#282a36", "#bd93f9", "#50fa7b"] },
  { id: "purple", label: "Purple", swatch: ["#1b1033", "#a855f7", "#ff5d9e"] },
];

/** Famílias de fonte embutidas em android/app/src/main/assets/fonts (as mesmas do web). */
export const F = {
  light: "Sora-Light",
  regular: "Sora-Regular",
  medium: "Sora-Medium",
  semibold: "Sora-SemiBold",
  bold: "Sora-Bold",
  extrabold: "Sora-ExtraBold",
  mono: "JetBrainsMono-Medium",
  monoBold: "JetBrainsMono-Bold",
};

/** Raios (iguais ao web). */
export const R = { lg: 22, card: 18, md: 14, sm: 10 };
