/**
 * Repetição de transações com iterador na descrição.
 *
 * O usuário informa um número N (campo "Repetir") e pode usar um iterador na
 * descrição para numerar cada ocorrência:
 *
 *   - `{i}`    → contador começando em 1.
 *   - `{i.K}`  → contador começando em K (ex.: `{i.3}` começa em 3).
 *
 * Regra (confirmada com o usuário):
 *   N é o VALOR FINAL do contador (não a quantidade). A quantidade de
 *   transações criadas é `N - inicio + 1`. Cada transação cai no mesmo dia,
 *   em meses consecutivos (mês +0, +1, +2, ...).
 *
 * Exemplos:
 *   "Renegociação {i}/10",   N=10 → 10 transações: 1/10 (mês+0) ... 10/10 (mês+9)
 *   "Renegociação {i.3}/10", N=10 →  8 transações: 3/10 (mês+0) ... 10/10 (mês+7)
 */

import { somarMeses } from "./datas";

// Captura {i} ou {i.NÚMERO}. O grupo 1 é o início opcional.
const ITERADOR_RE = /\{i(?:\.(\d+))?\}/;

/**
 * Detecta o iterador na descrição.
 * @param {string} descricao
 * @returns {{raw:string, inicio:number}|null} token encontrado e início, ou null
 */
export function detectarIterador(descricao) {
  const m = String(descricao ?? "").match(ITERADOR_RE);
  if (!m) return null;
  const inicio = m[1] ? parseInt(m[1], 10) : 1;
  return { raw: m[0], inicio };
}

/**
 * Gera a lista de ocorrências a criar.
 *
 * @param {string} descricao descrição base (pode conter o iterador)
 * @param {string} dataBase data da primeira ocorrência ("YYYY-MM-DD")
 * @param {number} nFinal valor final do contador (campo "Repetir")
 * @returns {{descricao:string, data:string, i:number}[]} ocorrências (nunca vazio)
 */
export function gerarRepeticoes(descricao, dataBase, nFinal) {
  const it = detectarIterador(descricao);
  const inicio = it ? it.inicio : 1;

  // Sem repetição válida: devolve a transação base única.
  const fim = Number.isFinite(nFinal) ? Math.floor(nFinal) : inicio;
  if (fim < inicio) {
    const desc = it ? descricao.replace(it.raw, String(inicio)) : descricao;
    return [{ descricao: desc, data: dataBase, i: inicio }];
  }

  const ocorrencias = [];
  let offset = 0;
  for (let i = inicio; i <= fim; i++, offset++) {
    const desc = it ? descricao.replace(it.raw, String(i)) : descricao;
    ocorrencias.push({ descricao: desc, data: somarMeses(dataBase, offset), i });
  }
  return ocorrencias;
}

/**
 * Quantas transações serão criadas, para prévia na interface.
 * @param {string} descricao
 * @param {number|string} nFinal
 * @returns {number}
 */
export function contarRepeticoes(descricao, nFinal) {
  const it = detectarIterador(descricao);
  const inicio = it ? it.inicio : 1;
  const fim = parseInt(nFinal, 10);
  if (!Number.isFinite(fim)) return 1;
  return Math.max(1, fim - inicio + 1);
}
