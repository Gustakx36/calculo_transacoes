/**
 * Utilitários de data.
 *
 * Todas as transações guardam a data no formato ISO curto ("YYYY-MM-DD").
 * Para evitar problemas de fuso ao instanciar `Date`, sempre ancoramos o
 * horário ao meio-dia ("T12:00:00") antes de formatar ou comparar.
 */

/**
 * Avança uma data em exatamente um mês, mantendo o dia.
 * Usada ao "repetir" uma transação para o mês seguinte.
 *
 * @param {string} dataStr data no formato "YYYY-MM-DD"
 * @returns {string} nova data no formato "YYYY-MM-DD"
 */
export function somarMes(dataStr) {
  return somarMeses(dataStr, 1);
}

/**
 * Avança uma data em ``n`` meses, mantendo o dia. Se o dia não existir no
 * mês de destino (ex.: 31 em fevereiro), usa o último dia desse mês.
 * Usada na repetição de transações ("Renegociação {i}/10").
 *
 * @param {string} dataStr data no formato "YYYY-MM-DD"
 * @param {number} n quantidade de meses a somar (pode ser 0)
 * @returns {string} nova data no formato "YYYY-MM-DD"
 */
export function somarMeses(dataStr, n) {
  const [ano, mes, dia] = dataStr.split("-").map(Number);

  // Normaliza o mês (0-based) somando n; o Date resolve o estouro de ano.
  const base = new Date(ano, mes - 1 + n, 1);
  const novoAno = base.getFullYear();
  const novoMes = base.getMonth(); // 0-based

  // Último dia do mês de destino, para não "vazar" para o mês seguinte.
  const ultimoDia = new Date(novoAno, novoMes + 1, 0).getDate();
  const novoDia = Math.min(dia, ultimoDia);

  return `${novoAno}-${String(novoMes + 1).padStart(2, "0")}-${String(novoDia).padStart(2, "0")}`;
}

/**
 * Formata uma data ISO ("YYYY-MM-DD") no padrão brasileiro.
 *
 * @param {string} dataStr data no formato "YYYY-MM-DD"
 * @param {Intl.DateTimeFormatOptions} [opcoes] opções de formatação
 * @returns {string} data formatada (pt-BR)
 */
export function formatarDataBR(dataStr, opcoes) {
  return new Date(dataStr + "T12:00:00").toLocaleDateString("pt-BR", opcoes);
}

/** Retorna a data de hoje no formato ISO curto ("YYYY-MM-DD"). */
export function dataDeHojeISO() {
  return new Date().toISOString().slice(0, 10);
}

/** Retorna o primeiro dia do mês atual no formato ISO curto. */
export function primeiroDiaDoMesAtualISO() {
  const hoje = new Date();
  hoje.setDate(1);
  return hoje.toISOString().slice(0, 10);
}
