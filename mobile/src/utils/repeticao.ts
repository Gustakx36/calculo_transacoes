/** Repetição de transação com iterador {i} / {i.K} — ported do web. */
import { somarMeses } from "./datas";

const ITERADOR_RE = /\{i(?:\.(\d+))?\}/;

export function detectarIterador(descricao: string) {
  const m = String(descricao ?? "").match(ITERADOR_RE);
  if (!m) return null;
  const inicio = m[1] ? parseInt(m[1], 10) : 1;
  return { raw: m[0], inicio };
}

export interface Ocorrencia {
  descricao: string;
  data: string;
  i: number;
}

export function gerarRepeticoes(
  descricao: string,
  dataBase: string,
  nFinal: number
): Ocorrencia[] {
  const it = detectarIterador(descricao);
  const inicio = it ? it.inicio : 1;
  const fim = Number.isFinite(nFinal) ? Math.floor(nFinal) : inicio;

  if (fim < inicio) {
    const desc = it ? descricao.replace(it.raw, String(inicio)) : descricao;
    return [{ descricao: desc, data: dataBase, i: inicio }];
  }

  const out: Ocorrencia[] = [];
  let offset = 0;
  for (let i = inicio; i <= fim; i++, offset++) {
    const desc = it ? descricao.replace(it.raw, String(i)) : descricao;
    out.push({ descricao: desc, data: somarMeses(dataBase, offset), i });
  }
  return out;
}
