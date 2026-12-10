/**
 * Máscara de moeda (pt-BR) por centavos.
 *
 * O usuário digita só números e o valor vai se formando da direita para a
 * esquerda, em centavos:
 *   "1"    -> "0,01"
 *   "12"   -> "0,12"
 *   "1240" -> "12,40"
 *   grandes -> com separador de milhar ("100546,57" -> "100.546,57")
 */

/** Formata o texto digitado como moeda, interpretando os dígitos como centavos. */
export function mascararMoeda(raw) {
  const digitos = String(raw ?? "").replace(/\D/g, "");
  if (!digitos) return "";
  // Evita estouro em entradas absurdamente longas.
  const centavos = Number(digitos.slice(0, 15));
  return (centavos / 100).toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/** Converte um número para o texto de moeda pt-BR ("12,40"). */
export function numeroParaMoeda(n) {
  const num = Number(n) || 0;
  return num.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/** Converte o texto de moeda pt-BR ("1.234,56") de volta para número (1234.56). */
export function moedaParaNumero(str) {
  if (str == null || str === "") return 0;
  const limpo = String(str)
    .replace(/\./g, "")
    .replace(",", ".")
    .replace(/[^\d.-]/g, "");
  const n = Number(limpo);
  return Number.isFinite(n) ? n : 0;
}
