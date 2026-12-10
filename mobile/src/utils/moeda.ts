/**
 * Formatação de números/moeda em pt-BR sem depender do Intl do Hermes
 * (que varia entre aparelhos).
 */

export function fmtNum(n: number, casas = 2): string {
  const v = Number(n) || 0;
  const neg = v < 0;
  const [int, dec] = Math.abs(v).toFixed(casas).split(".");
  const milhar = int.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return (neg ? "-" : "") + milhar + (casas > 0 ? "," + dec : "");
}

/** "R$ 1.234,56" / "-R$ 1.234,56" */
export function formatarBRL(n: number): string {
  const v = Number(n) || 0;
  return (v < 0 ? "-R$ " : "R$ ") + fmtNum(Math.abs(v));
}

/** Rótulo curto para eixos: "R$ 12,5k", "R$ 1,2M". */
export function brlCurto(n: number): string {
  const v = Math.abs(n);
  const s = n < 0 ? "-" : "";
  if (v >= 1_000_000) return `${s}R$ ${fmtNum(v / 1_000_000, 1)}M`;
  if (v >= 10_000) return `${s}R$ ${fmtNum(v / 1000, 0)}k`;
  if (v >= 1000) return `${s}R$ ${fmtNum(v / 1000, 1)}k`;
  return `${s}R$ ${fmtNum(v, 0)}`;
}

/** Máscara de moeda por centavos ao digitar: "12345" → "123,45". */
export function mascararMoeda(raw: string): string {
  const digitos = String(raw ?? "").replace(/\D/g, "").replace(/^0+/, "");
  if (!digitos) return "";
  const centavos = Number(digitos.slice(0, 15));
  return fmtNum(centavos / 100);
}

export function numeroParaMoeda(n: number): string {
  return fmtNum(Number(n) || 0);
}

export function moedaParaNumero(str: string): number {
  if (str == null || str === "") return 0;
  const limpo = String(str)
    .replace(/\./g, "")
    .replace(",", ".")
    .replace(/[^\d.-]/g, "");
  const n = Number(limpo);
  return Number.isFinite(n) ? n : 0;
}
