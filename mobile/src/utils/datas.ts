/** Utilitários de data — datas no formato "YYYY-MM-DD" (sem Intl). */

const pad = (n: number) => String(n).padStart(2, "0");

export const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
export const MESES_LONGOS = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

export function somarMeses(dataStr: string, n: number): string {
  const [ano, mes, dia] = dataStr.split("-").map(Number);
  const base = new Date(ano, mes - 1 + n, 1);
  const novoAno = base.getFullYear();
  const novoMes = base.getMonth();
  const ultimoDia = new Date(novoAno, novoMes + 1, 0).getDate();
  const novoDia = Math.min(dia, ultimoDia);
  return `${novoAno}-${pad(novoMes + 1)}-${pad(novoDia)}`;
}

export function somarMes(dataStr: string): string {
  return somarMeses(dataStr, 1);
}

export function isoDe(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Hoje no fuso do aparelho (o toISOString do web usa UTC; aqui é local). */
export function dataDeHojeISO(): string {
  return isoDe(new Date());
}

export function primeiroDiaDoMesAtualISO(): string {
  const h = new Date();
  return `${h.getFullYear()}-${pad(h.getMonth() + 1)}-01`;
}

export function primeiroDiaDoMes(iso: string): string {
  return iso.slice(0, 8) + "01";
}

/** "2026-11-20" → "20/11/2026" */
export function isoParaBR(iso: string): string {
  if (!iso) return "";
  const [a, m, d] = iso.split("-");
  return `${d}/${m}/${a}`;
}

/** "2026-11-20" → "20/11" */
export function ddmm(iso: string): string {
  if (!iso) return "";
  return `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
}

/** "2026-11-20" → "20/11/26" */
export function ddmmaa(iso: string): string {
  if (!iso) return "";
  return `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(2, 4)}`;
}

/** "20/11/2026" → "2026-11-20" ("" se incompleto) */
export function brParaIso(br: string): string {
  const dig = br.replace(/\D/g, "").slice(0, 8);
  if (dig.length < 8) return "";
  const iso = `${dig.slice(4, 8)}-${dig.slice(2, 4)}-${dig.slice(0, 2)}`;
  const d = new Date(iso + "T12:00:00");
  return isNaN(d.getTime()) ? "" : iso;
}

/** Máscara de data dd/mm/aaaa ao digitar. */
export function mascararData(raw: string): string {
  const dig = raw.replace(/\D/g, "").slice(0, 8);
  let out = dig.slice(0, 2);
  if (dig.length >= 3) out += "/" + dig.slice(2, 4);
  if (dig.length >= 5) out += "/" + dig.slice(4, 8);
  return out;
}

/** "2026-11" → "Novembro 2026" */
export function nomeMes(iso: string): string {
  const m = Number(iso.slice(5, 7)) - 1;
  return `${MESES_LONGOS[m]} ${iso.slice(0, 4)}`;
}
