/**
 * Utilitários numéricos.
 *
 * O usuário pode digitar valores usando vírgula ou ponto como separador
 * decimal; estas funções padronizam validação e conversão.
 */

/**
 * Valida se o texto representa um número válido (inteiro ou decimal,
 * aceitando vírgula ou ponto).
 *
 * @param {string} valor texto digitado pelo usuário
 * @returns {boolean}
 */
export function validarValor(valor) {
  const regex = /^\d+([.,]\d+)?$/;
  return regex.test(valor.trim());
}

/**
 * Converte um texto monetário para número, tratando vírgula como ponto.
 *
 * @param {string|number} valor
 * @returns {number}
 */
export function paraNumero(valor) {
  return Number(String(valor).replace(",", "."));
}
