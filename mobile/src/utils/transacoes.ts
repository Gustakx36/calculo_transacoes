/**
 * Regras de negócio das transações — port fiel de web/view/src/utils/transacoes.js
 * e dos cálculos do App.jsx (saldo, período, gráficos).
 */
import { Categoria, Transacao } from "../types";
import { ddmm, isoParaBR, primeiroDiaDoMes, somarMeses, dataDeHojeISO } from "./datas";

type Id = Transacao["id"];

export const CORES_GRAFICO = { Receitas: "#34d39a", Despesas: "#fb5a78" };

const r2 = (n: number) => Math.round(n * 100) / 100;

/* ------------------------------------------------------------------ período ---- */

export interface Periodo {
  /** transações (raízes e filhas) a partir de dataInicio */
  transacoes: Transacao[];
  totalAntes: number;
  receitasAntes: number;
  despesasAntes: number;
  /** existe algo antes de dataInicio? (mostra o botão "...") */
  temMais: boolean;
  /** mês da transação mais recente anterior ao período (para o "...") */
  ultimaAntes: string | null;
}

/**
 * O web pagina por período no servidor (data_inicio + total_antes). Aqui todos
 * os dados já estão no aparelho, então o recorte é feito localmente com o
 * mesmo resultado.
 */
export function recortarPeriodo(todas: Transacao[], dataInicio: string): Periodo {
  let receitasAntes = 0;
  let despesasAntes = 0;
  let ultimaAntes: string | null = null;
  const dentro: Transacao[] = [];
  const raizesDentro = new Set<string>();

  for (const t of todas) {
    if (t.parent_id) continue;
    if (t.data >= dataInicio) {
      dentro.push(t);
      raizesDentro.add(String(t.id));
    } else {
      if (t.tipo === "receita") receitasAntes += t.valor;
      else despesasAntes += t.valor;
      if (!ultimaAntes || t.data > ultimaAntes) ultimaAntes = t.data;
    }
  }
  for (const t of todas) {
    if (t.parent_id && raizesDentro.has(String(t.parent_id))) dentro.push(t);
  }

  return {
    transacoes: dentro,
    totalAntes: r2(receitasAntes - despesasAntes),
    receitasAntes: r2(receitasAntes),
    despesasAntes: r2(despesasAntes),
    temMais: ultimaAntes != null,
    ultimaAntes,
  };
}

/** Novo início ao tocar em "..." (salta direto ao mês da última transação anterior). */
export function inicioAnterior(dataInicio: string, ultimaAntes: string | null): string | null {
  if (!ultimaAntes) return null;
  let candidato = primeiroDiaDoMes(ultimaAntes);
  if (candidato >= dataInicio) candidato = primeiroDiaDoMes(somarMeses(dataInicio, -1));
  return candidato < dataInicio ? candidato : null;
}

/* -------------------------------------------------------------------- saldo ---- */

export interface Resumo {
  receita: number;
  despesa: number;
  saldo: number;
  diaMaisRecente: string;
  /** intervalo exibido nos cards ("Período 01/12 – 28/09") */
  inicio: string;
  fim: string;
}

/** calcularSaldo() do web: modo "total" ou "atual" (retroativo a partir de hoje). */
export function calcularResumo(p: Periodo, modo: "total" | "atual"): Resumo {
  const hoje = dataDeHojeISO();
  const raizes = p.transacoes.filter((t) => !t.parent_id);

  let diaMaisRecente = "";
  let inicio = "";
  let fim = "";
  for (const t of raizes) {
    if (t.data <= hoje && t.data > diaMaisRecente) diaMaisRecente = t.data;
    if (!inicio || t.data < inicio) inicio = t.data;
    if (!fim || t.data > fim) fim = t.data;
  }

  const filtradas = modo === "atual" ? raizes.filter((t) => t.data <= hoje) : raizes;
  let receita = 0;
  let despesa = 0;
  for (const t of filtradas) {
    if (t.tipo === "receita") receita += t.valor;
    else despesa += t.valor;
  }

  return {
    receita: r2(receita + p.receitasAntes),
    despesa: r2(despesa + p.despesasAntes),
    saldo: r2(receita - despesa + p.totalAntes),
    diaMaisRecente,
    inicio,
    fim,
  };
}

/* ---------------------------------------------------------------- ordenação ---- */

export function ordenarTransacoesLista(ts: Transacao[]): Transacao[] {
  return ts.slice().sort((a, b) => {
    if (a.data < b.data) return -1;
    if (a.data > b.data) return 1;
    if (a.tipo === "receita" && b.tipo === "despesa") return -1;
    if (a.tipo === "despesa" && b.tipo === "receita") return 1;
    return a.valor - b.valor;
  });
}

/* ---------------------------------------------------------------- gráficos ---- */

export interface PontoSaldo {
  x: number;
  data: string;
  dataCompleta: string;
  descricao: string;
  tipo: Transacao["tipo"];
  movimento: number;
  saldo: number;
}

export function montarDadosGraficoSaldo(ts: Transacao[], desconsiderar: Id[], totalAntes: number): PontoSaldo[] {
  let acumulado = Number(totalAntes || 0);
  const visiveis = ts.filter((t) => !desconsiderar.includes(t.id) && !t.parent_id);
  return ordenarTransacoesLista(visiveis).map((t, i) => {
    const mov = t.tipo === "receita" ? Math.abs(t.valor) : -Math.abs(t.valor);
    acumulado = r2(acumulado + mov);
    return {
      x: i + 1,
      data: ddmm(t.data),
      dataCompleta: t.data,
      descricao: t.descricao,
      tipo: t.tipo,
      movimento: mov,
      saldo: acumulado,
    };
  });
}

/** Totais por categoria (despesas ou receitas) — usado em Relatórios. */
export function totaisPorCategoria(ts: Transacao[], categorias: Categoria[], tipo: Transacao["tipo"]) {
  const mapa = new Map<string, { categoria?: Categoria; total: number; qtd: number }>();
  for (const t of ts) {
    if (t.parent_id || t.tipo !== tipo) continue;
    const k = String(t.categoria_id ?? "sem");
    const atual = mapa.get(k) || { categoria: categorias.find((c) => c.id === t.categoria_id), total: 0, qtd: 0 };
    atual.total += t.valor;
    atual.qtd += 1;
    mapa.set(k, atual);
  }
  return [...mapa.values()].map((v) => ({ ...v, total: r2(v.total) })).sort((a, b) => b.total - a.total);
}

/** Receitas x despesas por mês (últimos N meses com movimento até hoje + futuros já lançados). */
export function totaisPorMes(todas: Transacao[], meses = 6) {
  const mapa = new Map<string, { receita: number; despesa: number }>();
  for (const t of todas) {
    if (t.parent_id) continue;
    const k = t.data.slice(0, 7);
    const m = mapa.get(k) || { receita: 0, despesa: 0 };
    if (t.tipo === "receita") m.receita += t.valor;
    else m.despesa += t.valor;
    mapa.set(k, m);
  }
  const atual = dataDeHojeISO().slice(0, 7);
  const chaves: string[] = [];
  for (let i = meses - 1; i >= 0; i--) chaves.push(somarMeses(atual + "-01", -i).slice(0, 7));
  return chaves.map((k) => ({ mes: k, receita: r2(mapa.get(k)?.receita || 0), despesa: r2(mapa.get(k)?.despesa || 0) }));
}

/* ------------------------------------------------------------------ linhas ---- */

export type Agrupamento = "" | "depois" | "meio" | "anterior";

export interface Filho {
  t: Transacao;
  categoria?: Categoria;
}

export interface Linha {
  t: Transacao;
  index: number;
  categoria?: Categoria;
  dateView: string;
  agrupamento: Agrupamento;
  maisRecente: boolean;
  mudouMes: boolean;
  selecionado: boolean;
  igualDiaAnterior: boolean;
  igualDiaDepois: boolean;
  existeMesmoDiaDepois: boolean;
  mostrarTotais: boolean;
  mostrarData: boolean;
  total: number;
  totalMensal: number;
  dataMesInicio?: string;
  dataMesFim?: string;
  filhos: Filho[];
}

/**
 * montarLinhasTransacoes() do web: agrupamento visual por dia, separador de
 * mês, total acumulado e total mensal (ignorando desconsideradas e filhas).
 */
export function montarLinhas({
  raizesFiltradas,
  todas,
  categorias,
  desconsiderar,
  diaMaisRecente,
  totalAntes,
  filtroCategoria,
  filtroTexto,
}: {
  raizesFiltradas: Transacao[];
  todas: Transacao[];
  categorias: Categoria[];
  desconsiderar: Id[];
  diaMaisRecente: string;
  totalAntes: number;
  filtroCategoria: number | "todas";
  filtroTexto: string;
}): Linha[] {
  const filhosMap = new Map<string, Transacao[]>();
  for (const t of todas) {
    if (t.parent_id) {
      const k = String(t.parent_id);
      const arr = filhosMap.get(k) || [];
      arr.push(t);
      filhosMap.set(k, arr);
    }
  }
  const catDe = (id: number | null) => categorias.find((c) => c.id === id);

  // limites de cada mês (para o rótulo "(01/12/26 até 28/12/26)")
  const limitesMes = new Map<string, { ini: string; fim: string }>();
  for (const t of todas) {
    if (t.parent_id) continue;
    const k = t.data.slice(0, 7);
    const l = limitesMes.get(k);
    if (!l) limitesMes.set(k, { ini: t.data, fim: t.data });
    else {
      if (t.data < l.ini) l.ini = t.data;
      if (t.data > l.fim) l.fim = t.data;
    }
  }

  const ordenadas = ordenarTransacoesLista(raizesFiltradas);
  const dia = (iso: string) => iso.slice(8, 10);
  const texto = filtroTexto.toLowerCase().trim();

  let total = 0;
  let totalMensal = 0;
  let mesControle: string | null = null;

  return ordenadas.map((t, index) => {
    const anterior = index > 0 ? ordenadas[index - 1] : null;
    const depois = index + 1 < ordenadas.length ? ordenadas[index + 1] : null;

    const chaveMes = t.data.slice(0, 7);
    if (mesControle !== chaveMes) {
      totalMensal = 0;
      mesControle = chaveMes;
    }
    // (o web compara só o mês, não o ano — mantém a mesma regra)
    const mudouMes = anterior ? anterior.data.slice(5, 7) !== t.data.slice(5, 7) : true;

    const desconsiderada = desconsiderar.includes(t.id);

    let prox = index + 1;
    while (prox < ordenadas.length && dia(ordenadas[prox].data) === dia(t.data) && desconsiderar.includes(ordenadas[prox].id)) prox++;
    const existeMesmoDiaDepois = prox < ordenadas.length && dia(ordenadas[prox].data) === dia(t.data);

    const igualDiaAnterior = !!anterior && dia(anterior.data) === dia(t.data);
    const igualDiaDepois = !!depois && dia(depois.data) === dia(t.data);

    const agrupamento: Agrupamento =
      igualDiaDepois && igualDiaAnterior ? "meio" : igualDiaAnterior ? "anterior" : igualDiaDepois ? "depois" : "";

    if (index === 0) total = totalAntes;
    if (!desconsiderada) {
      const mov = t.tipo === "receita" ? t.valor : -t.valor;
      total = r2(total + mov);
      totalMensal = r2(totalMensal + mov);
    }

    const raizBateCategoria = filtroCategoria === "todas" || t.categoria_id === filtroCategoria;
    const raizBateTexto = !texto || t.descricao.toLowerCase().includes(texto);
    const filhos = (filhosMap.get(String(t.id)) || [])
      .filter((f) => {
        const passaCategoria = raizBateCategoria || f.categoria_id === filtroCategoria;
        const passaTexto = raizBateTexto || f.descricao.toLowerCase().includes(texto);
        return passaCategoria && passaTexto;
      })
      .sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : b.valor - a.valor))
      .map((f) => ({ t: f, categoria: catDe(f.categoria_id) }));

    const limites = limitesMes.get(chaveMes);

    return {
      t,
      index,
      categoria: catDe(t.categoria_id),
      dateView: isoParaBR(t.data),
      agrupamento,
      maisRecente: diaMaisRecente === t.data,
      mudouMes,
      selecionado: desconsiderada,
      igualDiaAnterior,
      igualDiaDepois,
      existeMesmoDiaDepois,
      mostrarTotais:
        !desconsiderada &&
        ((igualDiaAnterior && !igualDiaDepois) || (!igualDiaAnterior && !igualDiaDepois) || !existeMesmoDiaDepois),
      mostrarData: (!igualDiaAnterior && igualDiaDepois) || (!igualDiaAnterior && !igualDiaDepois),
      total,
      totalMensal,
      dataMesInicio: limites?.ini,
      dataMesFim: limites?.fim,
      filhos,
    };
  });
}

/** Raízes que passam nos filtros (a própria raiz ou alguma filha bate). */
export function filtrarRaizes(ts: Transacao[], filtroCategoria: number | "todas", filtroTexto: string): Transacao[] {
  const texto = filtroTexto.toLowerCase().trim();
  const filhosDe = new Map<string, Transacao[]>();
  for (const t of ts) {
    if (t.parent_id) {
      const k = String(t.parent_id);
      const a = filhosDe.get(k) || [];
      a.push(t);
      filhosDe.set(k, a);
    }
  }
  return ts.filter((t) => {
    if (t.parent_id) return false;
    const filhos = filhosDe.get(String(t.id)) || [];
    const passaCategoria =
      filtroCategoria === "todas" || t.categoria_id === filtroCategoria || filhos.some((f) => f.categoria_id === filtroCategoria);
    const passaTexto =
      !texto || t.descricao.toLowerCase().includes(texto) || filhos.some((f) => f.descricao.toLowerCase().includes(texto));
    return passaCategoria && passaTexto;
  });
}
