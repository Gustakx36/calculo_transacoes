/** Utilitários de cor (react-native-svg prefere cor + opacidade separadas). */

export function partesCor(cor: string): { hex: string; a: number } {
  const m = cor.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+))?\s*\)/i);
  if (m) {
    const h = (n: string) => Number(n).toString(16).padStart(2, "0");
    return { hex: `#${h(m[1])}${h(m[2])}${h(m[3])}`, a: m[4] != null ? Number(m[4]) : 1 };
  }
  return { hex: cor, a: 1 };
}

/** Mesma cor com outra opacidade: "#34d39a" + 0.2 → "rgba(52,211,154,0.2)". */
export function comAlpha(cor: string, a: number): string {
  const { hex } = partesCor(cor);
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.slice(0, 6);
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}
