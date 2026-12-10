/**
 * Utilitários de texto.
 */

/**
 * Resume uma descrição mantendo no máximo `limite` palavras.
 * Se ultrapassar, corta e acrescenta reticências.
 *
 * @param {string} texto
 * @param {number} [limite=5]
 * @returns {string}
 */
export function resumirDescricao(texto, limite = 5) {
  if (!texto) return "";

  const palavras = String(texto)
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (palavras.length <= limite) {
    return palavras.join(" ");
  }

  return `${palavras.slice(0, limite).join(" ")}...`;
}
