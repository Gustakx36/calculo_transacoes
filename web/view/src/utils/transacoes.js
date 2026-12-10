/**
 * Regras de negócio das transações (funções puras).
 */

import { formatarDataBR } from "./datas";

export const CORES_GRAFICO = {
  Receitas: "#34d39a",
  Despesas: "#fb5a78",
};

export function ordenarTransacoesLista(transacoes) {
  return transacoes.slice().sort((a, b) => {
    const dateA = new Date(a.data);
    const dateB = new Date(b.data);
    if (dateA < dateB) return -1;
    if (dateA > dateB) return 1;
    if (a.tipo === "receita" && b.tipo === "despesa") return -1;
    if (a.tipo === "despesa" && b.tipo === "receita") return 1;
    return a.valor - b.valor;
  });
}

export function ordenarTransacoesGrafico(transacoes) {
  return transacoes.slice().sort((a, b) => {
    const dataA = new Date(a.data + "T12:00:00");
    const dataB = new Date(b.data + "T12:00:00");

    if (dataA < dataB) return -1;
    if (dataA > dataB) return 1;

    if (a.tipo === "receita" && b.tipo === "despesa") return -1;
    if (a.tipo === "despesa" && b.tipo === "receita") return 1;

    return Number(a.valor) - Number(b.valor);
  });
}

export function montarDadosGraficoDistribuicao(saldo) {
  return [
    { name: "Receitas", value: saldo.receita },
    { name: "Despesas", value: saldo.despesa },
  ].filter((item) => item.value > 0);
}

/**
 * Gráfico de saldo acumulado — exclui sub-transações (parent_id != null)
 * para não contar o mesmo valor duas vezes.
 */
export function montarDadosGraficoSaldo(transacoes, itensDesconsiderar, totalAntes) {
  let saldoAcumulado = Number(totalAntes || 0);

  const visiveis = transacoes.filter(
    (t) => !itensDesconsiderar.includes(t.id) && !t.parent_id
  );

  return ordenarTransacoesGrafico(visiveis).map((t, index) => {
    const valorMovimento =
      t.tipo === "receita"
        ? Math.abs(Number(t.valor))
        : -Math.abs(Number(t.valor));

    saldoAcumulado += valorMovimento;
    saldoAcumulado = Math.round(saldoAcumulado * 100) / 100;

    return {
      x: index + 1,
      data: formatarDataBR(t.data, { day: "2-digit", month: "2-digit" }),
      dataCompleta: t.data,
      descricao: t.descricao,
      tipo: t.tipo,
      movimento: valorMovimento,
      saldo: saldoAcumulado,
    };
  });
}

export function calcularTicksGraficoSaldo(dadosGrafico, isWide) {
  const qtdDatas = isWide ? 14 : 8;
  const intervalo = Math.max(1, Math.ceil(dadosGrafico.length / qtdDatas));
  return dadosGrafico
    .filter((_, index) => index % intervalo === 0)
    .map((item) => item.x);
}

/**
 * Monta as linhas da lista de transações para renderização.
 *
 * Só processa transações-raiz (parent_id == null) no loop principal — as
 * sub-transações são anexadas como `filhos` em cada linha. Os acumuladores
 * de saldo (total / totalMensal) também ignoram sub-transações, evitando
 * dupla contagem.
 *
 * @param {Object} params
 * @param {Array}  params.transacoesFiltradas apenas raízes filtradas por categoria
 * @param {Array}  params.transacoes todas as transações (raízes + filhos)
 * @param {Array}  params.categorias
 * @param {Array<number>} params.itensDesconsiderar ids ignorados
 * @param {string|number}  params.diaMaisRecente
 * @param {number} params.totalAntes
 * @param {Set}    params.expandidos IDs de pais com filhos expandidos
 */
export function montarLinhasTransacoes({
  transacoesFiltradas,
  transacoes,
  categorias,
  itensDesconsiderar,
  diaMaisRecente,
  totalAntes,
  expandidos = new Set(),
  filtroCategoria = "todas",
  filtroTexto = "",
}) {
  // Mapa parent_id → filhos[], construído a partir de TODAS as transações.
  const filhosMap = {};
  for (const t of transacoes) {
    if (t.parent_id) {
      if (!filhosMap[t.parent_id]) filhosMap[t.parent_id] = [];
      filhosMap[t.parent_id].push(t);
    }
  }

  // Apenas raízes entram no loop (transacoesFiltradas já exclui filhos).
  const ordenadas = ordenarTransacoesLista(transacoesFiltradas);

  let total = 0;
  let totalMensal = 0;
  let mesControle = null;

  return ordenadas.map((t, index) => {
    const categoriaEncontrada = categorias.find((c) => c.id === t.categoria_id);

    const date = new Date(t.data + "T12:00:00");
    const dateView = date.toLocaleDateString("pt-BR");

    const anoAtual = date.getFullYear();
    const mesAtual = date.getMonth();
    const diaAtual = date.getDate();

    const diaAtualRecente = diaMaisRecente === t.data;

    const transacaoAnterior = index > 0 ? ordenadas[index - 1] : null;
    const transacaoDepois =
      ordenadas.length > index + 1 ? ordenadas[index + 1] : null;

    const dataAnterior = transacaoAnterior
      ? new Date(transacaoAnterior.data + "T12:00:00")
      : null;
    const dataDepois = transacaoDepois
      ? new Date(transacaoDepois.data + "T12:00:00")
      : null;

    const mesAnterior = dataAnterior ? dataAnterior.getMonth() : null;
    const diaAnterior = dataAnterior ? dataAnterior.getDate() : null;
    const diaDepois = dataDepois ? dataDepois.getDate() : null;

    const chaveMesAtual = `${anoAtual}-${mesAtual}`;
    if (mesControle !== chaveMesAtual) {
      totalMensal = 0;
      mesControle = chaveMesAtual;
    }

    const mudouData = mesAnterior !== mesAtual;

    let selecionado = false;
    const transacaoDesconsiderada = itensDesconsiderar.includes(t.id);

    let proximoIndiceValido = index + 1;
    while (
      proximoIndiceValido < ordenadas.length &&
      new Date(ordenadas[proximoIndiceValido].data + "T12:00:00").getDate() === diaAtual &&
      itensDesconsiderar.includes(ordenadas[proximoIndiceValido].id)
    ) {
      proximoIndiceValido++;
    }

    const existeMesmoDiaDepois =
      proximoIndiceValido < ordenadas.length &&
      new Date(ordenadas[proximoIndiceValido].data + "T12:00:00").getDate() === diaAtual;

    const igualDiaAnterior = diaAnterior === diaAtual;
    const igualDiaDepois = diaDepois === diaAtual;

    const class_ =
      igualDiaDepois && igualDiaAnterior
        ? `dia-novo ${diaAtualRecente && "dia-mais-recente dia-novo-mais-recente"}`
        : igualDiaAnterior
        ? `dia-novo-anterior ${diaAtualRecente && "dia-mais-recente dia-novo-anterior-mais-recente"}`
        : igualDiaDepois
        ? `dia-novo-depois ${diaAtualRecente && "dia-mais-recente dia-novo-depois-mais-recente"}`
        : diaAtualRecente
        ? "dia-mais-recente"
        : "";

    const id = t.id;
    const idTemp = /^temp/.test(id);

    if (index === 0) {
      total = totalAntes;
    }

    if (!transacaoDesconsiderada) {
      const valorMovimento = t.tipo === "receita" ? t.valor : -t.valor;
      total += valorMovimento;
      total = Math.round(total * 100) / 100;
      totalMensal += valorMovimento;
      totalMensal = Math.round(totalMensal * 100) / 100;
    } else {
      selecionado = true;
    }

    const transacoesDoMes = transacoes.filter((transacao) => {
      if (transacao.parent_id) return false;
      const data = new Date(transacao.data + "T12:00:00");
      return data.getMonth() === mesAtual && data.getFullYear() === anoAtual;
    });

    // Filhos: se a raiz já bate em cada filtro, mostra todos; senão, só os que batem.
    const raizBateCategoria = filtroCategoria === "todas" || t.categoria_id === Number(filtroCategoria);
    const texto = filtroTexto.toLowerCase().trim();
    const raizBateTexto = !texto || t.descricao.toLowerCase().includes(texto);

    const filhosDoT = (filhosMap[t.id] || [])
      .filter((filho) => {
        const passaCategoria = raizBateCategoria || filho.categoria_id === Number(filtroCategoria);
        const passaTexto = raizBateTexto || filho.descricao.toLowerCase().includes(texto);
        return passaCategoria && passaTexto;
      })
      .slice()
      .sort((a, b) => {
        if (a.data < b.data) return -1;
        if (a.data > b.data) return 1;
        return b.valor - a.valor;
      })
      .map((filho) => ({
        t: filho,
        categoriaEncontrada: categorias.find((c) => c.id === filho.categoria_id),
      }));

    return {
      t,
      index,
      categoriaEncontrada,
      dateView,
      class_,
      mudouData,
      selecionado,
      idTemp,
      igualDiaAnterior,
      igualDiaDepois,
      existeMesmoDiaDepois,
      total,
      totalMensal,
      dataMesInicio: transacoesDoMes[transacoesDoMes.length - 1]?.data,
      dataMesFim: transacoesDoMes[0]?.data,
      filhos: filhosDoT,
      expandido: expandidos instanceof Set ? expandidos.has(t.id) : false,
    };
  });
}
