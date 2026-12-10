import { useEffect, useState, useRef } from "react";

import "./styles/app.css";

import { useAuthToken } from "./hooks/useAuthToken";
import { useViewport } from "./hooks/useViewport";
import { useTheme } from "./hooks/useTheme";

import {
  buscarTransacoes,
  buscarCategorias,
  buscarTiposTransacao,
  criarTransacao as apiCriarTransacao,
  atualizarTransacao as apiAtualizarTransacao,
  deletarTransacao as apiDeletarTransacao,
  criarCategoria as apiCriarCategoria,
  enviarIcone,
  buscarMe,
} from "./services/api";

import { somarMes, primeiroDiaDoMesAtualISO } from "./utils/datas";
import { numeroParaMoeda, moedaParaNumero } from "./utils/moeda";
import { gerarRepeticoes } from "./utils/repeticao";
import {
  montarDadosGraficoDistribuicao,
  montarDadosGraficoSaldo,
  calcularTicksGraficoSaldo,
  montarLinhasTransacoes,
} from "./utils/transacoes";

import DashboardHeader from "./components/DashboardHeader";
import ResumoCards from "./components/ResumoCards";
import PainelNovaTransacao from "./components/PainelNovaTransacao";
import CarrosselGraficos from "./components/CarrosselGraficos";
import ListaTransacoes from "./components/ListaTransacoes";
import ModalTransacao from "./components/ModalTransacao";
import ModalCategoria from "./components/ModalCategoria";
import ModalSelecionarPai from "./components/ModalSelecionarPai";
import BotaoTopo from "./components/BotaoTopo";
import Sidebar from "./components/Sidebar";
import MobileNav from "./components/MobileNav";
import Configuracoes from "./components/Configuracoes";
import GraficoDistribuicao from "./components/graficos/GraficoDistribuicao";
import GraficoSaldo from "./components/graficos/GraficoSaldo";

/**
 * Componente principal do dashboard financeiro.
 *
 * Concentra o estado da aplicação e as ações (carregar dados, criar/editar/
 * excluir transações, criar categoria, animações da lista) e delega a parte
 * visual aos componentes. A leitura dos dados, as regras de negócio e a forma
 * de exibir ícones/imagens permanecem idênticas ao comportamento original.
 */
export default function App() {
  // Referências às linhas renderizadas (usadas para rolar até um item).
  const refs = useRef({});

  // Token de acesso (resolvido pelo hook de autenticação).
  const TOKEN = useAuthToken();

  // Tela larga? (e ajuste de zoom em telas estreitas).
  const isWide = useViewport();

  // Tema atual + ações de troca (animação de bolha).
  const { tema, setTema, ciclarTema } = useTheme();

  // Visão ativa do shell: "inicio" | "relatorios" | "config".
  const [view, setView] = useState("inicio");

  // Usuário logado (nome, admin, data_location) — resolvido via /auth/me.
  const [usuario, setUsuario] = useState(null);

  // Dia do mês atual (rótulo do toggle "retroativo").
  const diaHoje = new Date().getDate();

  // -------------------- Estado de dados --------------------
  const [transacoes, setTransacoes] = useState([]);
  const [saldo, setSaldo] = useState({ receita: 0, despesa: 0, saldo: 0 });
  const [categorias, setCategorias] = useState([]);
  const [tiposTransacao, setTiposTransacao] = useState([]);
  const [filtroCategoria, setFiltroCategoria] = useState("todas");
  const [filtroTexto, setFiltroTexto] = useState("");

  // -------------------- Estado do formulário de nova transação --------------------
  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [tipo, setTipo] = useState("");
  const [data, setData] = useState("");

  // -------------------- Estado de saldo / edição --------------------
  const [modoSaldo, setModoSaldo] = useState("total");
  const [editingTransactionId, setEditingTransactionId] = useState(null);
  const [editDescricao, setEditDescricao] = useState("");
  const [editValor, setEditValor] = useState("");
  const [editTipo, setEditTipo] = useState("despesa");
  const [editData, setEditData] = useState("");
  const [editLable, setEditLable] = useState("Editar");
  const [editParentId, setEditParentId] = useState(null);
  const [editParentDescricao, setEditParentDescricao] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [categoria, setCategoria] = useState("");
  const [editCategoria, setEditCategoria] = useState("");

  // Nº final do iterador na replicação de transação (campo "Repetir até").
  const [repeticoes, setRepeticoes] = useState("");

  // -------------------- Estado de interface --------------------
  const [charged, setCharged] = useState(false);
  const [forceKey, setForceKey] = useState(0);
  const [viewDesc, setViewDesc] = useState([]);
  const [valores, setValores] = useState([""]);

  // -------------------- Estado de paginação por período --------------------
  const [diaMaisRecente, setDiaMaisRecente] = useState(0);
  const [dataInicio, setDataInicio] = useState(primeiroDiaDoMesAtualISO);
  const [lastData, setLastData] = useState("");
  const [dataFinal, setDataFinal] = useState(false);
  const [loadingDataInicio, setLoadingDataInicio] = useState(false);
  const [loadingNewTransection, setLoadingNewTransection] = useState(false);

  // -------------------- Estado de sub-transações --------------------
  const [expandidos, setExpandidos] = useState(new Set());

  // -------------------- Estado do modal de seleção de pai (cópia de sub-transação) --------------------
  const [showModalSelecionarPai, setShowModalSelecionarPai] = useState(false);
  const [copiarFilhoTemp, setCopiarFilhoTemp] = useState(null);
  const [candidatosPai, setCandidatosPai] = useState([]);

  // -------------------- Estado do modal de categoria --------------------
  const [showModalCategoria, setShowModalCategoria] = useState(false);
  const [catNome, setCatNome] = useState("");
  const [catPermiteFilhos, setCatPermiteFilhos] = useState(false);
  const [catTemFundo, setCatTemFundo] = useState(false);
  const [catCorFundo, setCatCorFundo] = useState("#ffffff");
  const [fileUpload, setFileUpload] = useState(null);

  // -------------------- Estado de saldo anterior ao período --------------------
  const [totalAntes, setTotalAntes] = useState(0);
  const [despesasAntes, setDespesasAntes] = useState(0);
  const [receitasAntes, setReceitasAntes] = useState(0);

  // Transações desconsideradas dos totais (duplo clique).
  const [itensDesconsiderar, setItensDesconsiderar] = useState([]);

  // Item em destaque (piscando) após criação/localização.
  const [highlightId, setHighlightId] = useState(null);

  // Slide atual do carrossel de gráficos.
  const [graficoAtual, setGraficoAtual] = useState(0);

  // Exibir o chip de total mensal nas linhas.
  const [mostrarMensal, setMostrarMensal] = useState(false);

  // Recarrega os dados sempre que o token ou o período inicial mudam.
  useEffect(() => {
    carregarDados();
  }, [TOKEN, dataInicio]);

  // Busca os dados do usuário logado (nome, admin, data_location).
  useEffect(() => {
    if (!TOKEN) return;
    buscarMe(TOKEN).then(setUsuario).catch(() => setUsuario(null));
  }, [TOKEN]);

  async function carregarDados() {
    if (!TOKEN || !dataInicio) return;

    const t = await buscarTransacoes(TOKEN, dataInicio);
    const c = await buscarCategorias(TOKEN);
    const ti = await buscarTiposTransacao(TOKEN);

    setTotalAntes(t.total_antes);
    setDespesasAntes(t.despesas_antes);
    setReceitasAntes(t.receitas_antes);

    setTransacoes(t.dados);
    setDataFinal(t.more);
    setLastData(t.last_data);
    setCategorias(c);
    setTiposTransacao(ti);
    calcularSaldo(t.dados);
    setCharged(true);
    setLoadingDataInicio(false);
  }

  function calcularSaldo(transacoes) {
    let filtradas;

    const hoje = new Date();

    // Apenas raízes contam para o saldo (filhos são desmembramentos visuais).
    const raizes = transacoes.filter((t) => !t.parent_id);

    const dataMaisRecente = raizes
      .filter((t) => new Date(t.data) <= hoje)
      .sort((a, b) => new Date(b.data) - new Date(a.data))[0];

    setDiaMaisRecente(dataMaisRecente?.data || 0);

    if (modoSaldo === "atual") {
      const hoje = new Date().toISOString().slice(0, 10);
      filtradas = raizes.filter((t) => t.data <= hoje);
    } else {
      filtradas = raizes;
    }

    const receita = filtradas
      .filter((t) => t.tipo === "receita")
      .reduce((sum, t) => sum + t.valor, 0);

    const despesa = filtradas
      .filter((t) => t.tipo === "despesa")
      .reduce((sum, t) => sum + t.valor, 0);

    setSaldo({
      receita: receita + receitasAntes,
      despesa: despesa + despesasAntes,
      saldo: (parseFloat(receita) - parseFloat(despesa) + parseFloat(totalAntes)).toFixed(2),
    });
  }

  // Recalcula o saldo quando muda o modo ou os acumuladores anteriores.
  useEffect(() => {
    calcularSaldo(transacoes);
  }, [modoSaldo, totalAntes, despesasAntes, receitasAntes, transacoes]);

  // Quando a lista de descrições "abertas" esvazia, força a remontagem das
  // linhas (restaurando o conteúdo original manipulado pela animação 3D).
  useEffect(() => {
    if (viewDesc.length <= 0) {
      setForceKey((k) => k + 1);
    }
  }, [viewDesc]);

  async function adicionar() {
    if (!descricao || !valor || !tipo || !data || !categoria) {
      alert("Preencha todos os campos!");
      return;
    }

    if (moedaParaNumero(valor) <= 0) {
      alert("Valor inválido!");
      return;
    }

    setLoadingNewTransection(true);

    const novaTransacao = {
      id: `temp-${Date.now()}`,
      descricao,
      valor: moedaParaNumero(valor),
      tipo,
      categoria_id: categorias.find((c) => c.nome === categoria)?.id,
      data,
      parent_id: null,
    };

    setTransacoes((prev) => [novaTransacao, ...prev]);

    setDescricao("");
    setValor("");
    setData("");
    setTipo("");
    setCategoria("");

    try {
      const res = await apiCriarTransacao(TOKEN, novaTransacao);

      if (!res.ok) {
        throw new Error("Erro ao criar");
      }

      const criada = await res.json();

      setTransacoes((prev) =>
        prev.map((t) => (t.id === novaTransacao.id ? criada : t))
      );

      setLoadingNewTransection(false);

      requestAnimationFrame(() => {
        scrollToItem(criada.id);
      });
    } catch {
      setTransacoes((prev) => prev.filter((t) => t.id !== novaTransacao.id));
    }
  }

  async function deletarTransacao(id) {
    if (!confirm("Tem certeza que deseja deletar esta transação?")) return;

    const backup = transacoes;

    // Remove a transação e seus filhos (cascade local).
    setTransacoes((prev) => prev.filter((t) => t.id !== id && t.parent_id !== id));

    try {
      const res = await apiDeletarTransacao(TOKEN, id);

      if (!res.ok) {
        throw new Error("Erro ao deletar");
      }
    } catch {
      setTransacoes(backup);
    }
  }

  function iniciarEdicaoInline(t, acao) {
    const categoriaEncontrada = categorias.find((c) => c.id === t.categoria_id);
    setEditingTransactionId(t.id);
    setEditDescricao(t.descricao);
    setEditValor(numeroParaMoeda(t.valor));
    setEditTipo(t.tipo);
    setEditCategoria(categoriaEncontrada?.nome || categorias[0]?.nome || "");
    setEditData(acao == "edit" ? t.data : somarMes(t.data));
    setEditLable(acao == "edit" ? "Editar" : "Criar");
    // Preserva parent_id ao editar; copia cria raiz.
    setEditParentId(acao == "edit" ? (t.parent_id || null) : null);
    setEditParentDescricao("");
    setShowModal(true);
  }

  function abrirModalFilho(pai) {
    const categoriaEncontrada = categorias.find((c) => c.id === pai.categoria_id);
    setEditingTransactionId(null);
    setEditDescricao("");
    setEditValor("");
    setEditTipo(pai.tipo);
    setEditCategoria(categoriaEncontrada?.nome || categorias[0]?.nome || "");
    setEditData(pai.data);
    setEditLable("Sub-Transação");
    setEditParentId(pai.id);
    setEditParentDescricao(pai.descricao);
    setValores([""]);
    setShowModal(true);
  }

  function iniciarCopiaSubTransacao(filho) {
    const pai = transacoes.find((t) => t.id === filho.parent_id);
    if (!pai) return;

    const candidatos = transacoes.filter(
      (t) => !t.parent_id && t.categoria_id === pai.categoria_id && t.data > pai.data
    );

    setCopiarFilhoTemp(filho);
    setCandidatosPai(candidatos);
    setShowModalSelecionarPai(true);
  }

  function confirmarCopiaSubTransacao(paiSelecionado) {
    setShowModalSelecionarPai(false);

    const filho = copiarFilhoTemp;
    const categoriaEncontrada = categorias.find((c) => c.id === filho.categoria_id);

    setEditingTransactionId(null);
    setEditDescricao(filho.descricao);
    setEditValor(numeroParaMoeda(filho.valor));
    setEditTipo(filho.tipo);
    setEditCategoria(categoriaEncontrada?.nome || categorias[0]?.nome || "");
    setEditData(somarMes(filho.data));
    setEditLable("Criar");
    setEditParentId(paiSelecionado.id);
    setEditParentDescricao(paiSelecionado.descricao);
    setValores([""]);
    setShowModal(true);

    setCopiarFilhoTemp(null);
    setCandidatosPai([]);
  }

  function cancelarSelecionarPai() {
    setShowModalSelecionarPai(false);
    setCopiarFilhoTemp(null);
    setCandidatosPai([]);
  }

  function toggleExpandir(id) {
    setExpandidos((prev) => {
      const novo = new Set(prev);
      if (novo.has(id)) novo.delete(id);
      else novo.add(id);
      return novo;
    });
  }

  function cancelarEdicaoInline() {
    setEditingTransactionId(null);
    setEditDescricao("");
    setEditValor("");
    setEditTipo("despesa");
    setEditCategoria(categorias[0]?.nome || "");
    setEditData("");
    setEditParentId(null);
    setEditParentDescricao("");
    setValores([""]);
    setRepeticoes("");
    setShowModal(false);
  }

  function cancelarCriacaoCategoriaInline() {
    setShowModalCategoria(false);
    setCatNome("");
    setCatPermiteFilhos(false);
    setCatTemFundo(false);
    setCatCorFundo("#ffffff");
    setFileUpload(null);
  }

  async function salvarEdicaoInline() {
    const soma = valores
      .filter((v) => v !== "")
      .reduce((acc, v) => acc + moedaParaNumero(v), 0);

    const novaTransacao = {
      descricao: editDescricao,
      valor: moedaParaNumero(editValor) + soma,
      tipo: editTipo,
      categoria_id: categorias.find((c) => c.nome === editCategoria)?.id,
      data: editData,
      parent_id: editParentId,
    };

    const backup = transacoes;

    setTransacoes((prev) =>
      prev.map((t) =>
        t.id === editingTransactionId ? { ...t, ...novaTransacao } : t
      )
    );

    cancelarEdicaoInline();

    try {
      await apiAtualizarTransacao(TOKEN, editingTransactionId, novaTransacao);
    } catch {
      setTransacoes(backup);
    }
  }

  async function criarTransacao() {
    const categoria_id = categorias.find((c) => c.nome === editCategoria)?.id;
    const valor = moedaParaNumero(editValor);

    // Replicação de transação raiz: permite repetir com iterador {i} na
    // descrição, criando uma transação por mês. Sub-transações (parent_id)
    // e o caso sem repetição continuam criando um único registro.
    const n = parseInt(repeticoes, 10);
    const ehRepeticao = !editParentId && Number.isFinite(n) && n >= 1;

    const ocorrencias = ehRepeticao
      ? gerarRepeticoes(editDescricao, editData, n)
      : [{ descricao: editDescricao, data: editData }];

    // Único registro: mantém o comportamento otimista original.
    if (ocorrencias.length === 1) {
      const novaTransacao = {
        id: `temp-${Date.now()}`,
        descricao: ocorrencias[0].descricao,
        valor,
        tipo: editTipo,
        categoria_id,
        data: ocorrencias[0].data,
        parent_id: editParentId,
      };

      setTransacoes((prev) => [novaTransacao, ...prev]);
      cancelarEdicaoInline();

      try {
        const res = await apiCriarTransacao(TOKEN, novaTransacao);
        const criada = await res.json();
        setTransacoes((prev) =>
          prev.map((t) => (t.id === novaTransacao.id ? criada : t))
        );
      } catch {
        setTransacoes((prev) => prev.filter((t) => t.id !== novaTransacao.id));
      }
      return;
    }

    // Várias ocorrências (meses diferentes): cria tudo e recarrega o período
    // para reagrupar corretamente por dia/mês.
    cancelarEdicaoInline();
    setLoadingNewTransection(true);

    try {
      for (const oc of ocorrencias) {
        const res = await apiCriarTransacao(TOKEN, {
          descricao: oc.descricao,
          valor,
          tipo: editTipo,
          categoria_id,
          data: oc.data,
          parent_id: null,
        });
        if (!res.ok) throw new Error("Erro ao criar repetição");
      }
      await carregarDados();
    } catch {
      alert("Não foi possível criar todas as repetições.");
      await carregarDados();
    } finally {
      setLoadingNewTransection(false);
    }
  }

  async function criarCategoria() {
    if (!fileUpload || !catNome) {
      alert("Preencha os campos obrigatórios");
      return;
    }

    const upload = await uploadIcone(fileUpload);

    await apiCriarCategoria(TOKEN, {
      nome: catNome,
      icone_path: upload.path,
      permite_filhos: catPermiteFilhos,
      tem_fundo: catTemFundo,
      cor_fundo: catTemFundo ? catCorFundo : null,
    });

    cancelarCriacaoCategoriaInline();
    carregarDados();
  }

  async function uploadIcone(file) {
    return await enviarIcone(TOKEN, file);
  }

  /**
   * Animação 3D que revela a descrição da transação ao tocar no ícone
   * (telas estreitas). Manipula diretamente o conteúdo do elemento, igual ao
   * comportamento original.
   */
  function espetinhoDesc(el, desc, id) {
    if (!el) return;

    setViewDesc((prev) => (prev.includes(id) ? prev : [...prev, id]));

    const original = el.innerHTML;

    if (el._clickHandler) {
      el.removeEventListener("click", el._clickHandler);
    }

    el.style.transition = "transform 0.4s";
    el.style.transformStyle = "preserve-3d";
    el.style.wordBreak = "break-all";

    // gira metade
    el.style.transform = "rotateX(90deg)";

    setTimeout(() => {
      // troca conteúdo no meio da rotação
      el.innerHTML = desc;

      // completa a rotação
      el.style.transform = "rotateX(0deg)";
    }, 350);

    // volta ao normal depois
    setTimeout(() => {
      el.style.transform = "rotateX(90deg)";

      setTimeout(() => {
        el.innerHTML = original;
        el.style.transform = "rotateX(0deg)";

        el._clickHandler = () => espetinhoDesc(el, desc, id);
        el.addEventListener("click", el._clickHandler);

        setTimeout(() => {
          setViewDesc((prev) =>
            prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
          );
        }, 100);
      }, 350);
    }, 2300);
  }

  function scrollToItem(id) {
    const el = refs.current[id];
    if (!el) return;

    let timeout;

    const onScroll = () => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        window.removeEventListener("scroll", onScroll);
        setHighlightId(id);
        setTimeout(() => {
          setHighlightId(null);
        }, 800);
      }, 20);
    };

    window.addEventListener("scroll", onScroll);

    el.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }

  const scrollTopo = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Alterna a desconsideração de uma transação nos totais (duplo clique).
  const handleDoubleCLick = (item) => {
    const id = parseInt(item.currentTarget.dataset.id);
    const contabilizado = itensDesconsiderar.includes(id);
    if (contabilizado) {
      return setItensDesconsiderar((prev) => prev.filter((i) => i !== id));
    }
    setItensDesconsiderar((prev) => [...prev, id]);
    setForceKey((k) => k + 1);
  };

  // Mantém os campos "Somar" do modal de edição, criando um novo campo vazio
  // sempre que o último é preenchido.
  const handleChange = (index, value) => {
    const novos = [...valores];
    novos[index] = value;

    if (index === valores.length - 1 && value !== "") {
      novos.push("");
    }

    const filtrado = novos.filter((v, i) => {
      if (v !== "") return true;
      return i === novos.length - 1;
    });

    setValores(filtrado);
  };

  // Carrega o período anterior (botão "..."). Salta direto ao mês de lastData para
  // evitar requisições em meses vazios.
  function carregarMais() {
    const base = lastData || dataInicio;
    const [ano, mes] = base.split("-").map(Number);

    // Primeiro dia do mês de lastData
    let d = new Date(ano, mes - 1, 1);
    let candidato =
      d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-01";

    // Se o candidato não recuou (lastData igual ou posterior a dataInicio), tenta o mês anterior
    if (candidato >= dataInicio) {
      d = new Date(ano, mes - 2, 1);
      candidato =
        d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-01";
    }

    // Se ainda assim não há para onde recuar, oculta o botão sem disparar requisição
    if (candidato >= dataInicio) {
      setDataFinal(false);
      return;
    }

    setLoadingDataInicio(true);
    setDataInicio(candidato);
  }

  // -------------------- Dados derivados (regras de negócio) --------------------

  // Pizza de distribuição (receitas x despesas).
  const dadosDistribuicao = montarDadosGraficoDistribuicao(saldo);

  // Raízes filtradas: aparece se a própria raiz bate em AMBOS os filtros,
  // ou se algum filho bate no filtro que a raiz não bate.
  const transacoesFiltradas = transacoes.filter((t) => {
    if (t.parent_id) return false;

    const cat = Number(filtroCategoria);
    const passaCategoria =
      filtroCategoria === "todas" ||
      t.categoria_id === cat ||
      transacoes.some((f) => f.parent_id === t.id && f.categoria_id === cat);

    const texto = filtroTexto.toLowerCase().trim();
    const passaTexto =
      !texto ||
      t.descricao.toLowerCase().includes(texto) ||
      transacoes.some((f) => f.parent_id === t.id && f.descricao.toLowerCase().includes(texto));

    return passaCategoria && passaTexto;
  });

  // Gráfico de saldo acumulado e seus ticks.
  const dadosSaldo = montarDadosGraficoSaldo(transacoes, itensDesconsiderar, totalAntes);
  const ticksSaldo = calcularTicksGraficoSaldo(dadosSaldo, isWide);

  // Linhas da lista (agrupamento por dia, totais, flags, filhos) já calculadas.
  const linhas = montarLinhasTransacoes({
    transacoesFiltradas,
    transacoes,
    categorias,
    itensDesconsiderar,
    diaMaisRecente,
    totalAntes,
    expandidos,
    filtroCategoria,
    filtroTexto,
  });

  // -------------------- Handlers de linha --------------------
  const aoClicarIcone = (index, descricao) => {
    const el = document.getElementById(`transection-${index}`);
    espetinhoDesc(el, descricao, index);
  };

  // Registra o elemento de cada linha (para rolar/destacar). A escrita no
  // ref fica aqui, onde `refs` é local — as linhas só recebem o callback.
  const registrarRef = (id) => (el) => {
    refs.current[id] = el;
  };

  // -------------------- Telas de carregamento --------------------
  if (!TOKEN) {
    return (
      <div className="page page-bg" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, minHeight: "100vh" }}>
        <div className="spinner"></div>
        <span style={{ color: "var(--text-dim)" }}>Validando acesso...</span>
      </div>
    );
  }

  if (!charged) {
    return (
      <div className="page page-bg" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, minHeight: "100vh" }}>
        <div className="spinner"></div>
        <span style={{ color: "var(--text-dim)" }}>Carregando dados...</span>
      </div>
    );
  }

  // Replicação de transação raiz permite repetir (iterador {i}). Sub-cópias não.
  const mostrarRepeticao = showModal && editLable === "Criar" && !editParentId;
  const previewRepeticao =
    mostrarRepeticao && editData && parseInt(repeticoes, 10) >= 1
      ? gerarRepeticoes(editDescricao, editData, parseInt(repeticoes, 10))
      : [];

  const cardsResumo = (
    <ResumoCards
      saldo={saldo}
      transacoes={transacoes}
      modoSaldo={modoSaldo}
      setModoSaldo={setModoSaldo}
      diaHoje={diaHoje}
    />
  );

  return (
    <div className="app-shell">
      <Sidebar view={view} setView={setView} ciclarTema={ciclarTema} />

      <main className="app-main">
        <div className="page" key={view}>
          {view === "config" && <DashboardHeader titulo="Configurações" subtitulo="Personalize o visual do seu financeiro" />}
          {view === "relatorios" && <DashboardHeader titulo="Relatórios" subtitulo="Visão geral das suas finanças" />}
          {view === "inicio" && <DashboardHeader />}

          {view === "config" ? (
            <Configuracoes tema={tema} setTema={setTema} token={TOKEN} usuario={usuario} />
          ) : view === "relatorios" ? (
            <>
              {cardsResumo}
              <div className="relatorios-grid">
                <div className="panel">
                  <h2>📊 Distribuição</h2>
                  <div style={{ width: "100%", height: 320 }}>
                    <GraficoDistribuicao dados={dadosDistribuicao} />
                  </div>
                </div>
                <div className="panel">
                  <h2>📍 Valores das Transações</h2>
                  <div style={{ width: "100%", height: 320 }}>
                    <GraficoSaldo dados={dadosSaldo} ticks={ticksSaldo} />
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              {cardsResumo}

              <div className="grid">
                <PainelNovaTransacao
                  descricao={descricao}
                  setDescricao={setDescricao}
                  valor={valor}
                  setValor={setValor}
                  tipo={tipo}
                  setTipo={setTipo}
                  categoria={categoria}
                  setCategoria={setCategoria}
                  data={data}
                  setData={setData}
                  tiposTransacao={tiposTransacao}
                  categorias={categorias}
                  loadingNewTransection={loadingNewTransection}
                  aoAdicionar={adicionar}
                  aoAbrirModalCategoria={() => setShowModalCategoria(true)}
                />

                <CarrosselGraficos
                  graficoAtual={graficoAtual}
                  setGraficoAtual={setGraficoAtual}
                  dadosDistribuicao={dadosDistribuicao}
                  dadosSaldo={dadosSaldo}
                  ticksSaldo={ticksSaldo}
                />
              </div>

              <ListaTransacoes
                categorias={categorias}
                filtroCategoria={filtroCategoria}
                setFiltroCategoria={setFiltroCategoria}
                filtroTexto={filtroTexto}
                setFiltroTexto={setFiltroTexto}
                mostrarMensal={mostrarMensal}
                setMostrarMensal={setMostrarMensal}
                transacoesFiltradas={transacoesFiltradas}
                linhas={linhas}
                dataFinal={dataFinal}
                loadingDataInicio={loadingDataInicio}
                totalAntes={totalAntes}
                receitasAntes={receitasAntes}
                despesasAntes={despesasAntes}
                dataInicio={dataInicio}
                aoCarregarMais={carregarMais}
                isWide={isWide}
                highlightId={highlightId}
                forceKey={forceKey}
                registrarRef={registrarRef}
                aoDuploClique={handleDoubleCLick}
                aoClicarIcone={aoClicarIcone}
                aoEditar={(t) => iniciarEdicaoInline(t, "edit")}
                aoCopiar={(t) => iniciarEdicaoInline(t, "add")}
                aoDeletar={(id) => deletarTransacao(id)}
                aoToggleExpandir={toggleExpandir}
                aoAdicionarFilho={abrirModalFilho}
                aoCopiarFilho={iniciarCopiaSubTransacao}
              />
            </>
          )}
        </div>
      </main>

      <MobileNav view={view} setView={setView} />

      {showModal && (
        <ModalTransacao
          editLable={editLable}
          editDescricao={editDescricao}
          setEditDescricao={setEditDescricao}
          editValor={editValor}
          setEditValor={setEditValor}
          valores={valores}
          handleChange={handleChange}
          editTipo={editTipo}
          setEditTipo={setEditTipo}
          editCategoria={editCategoria}
          setEditCategoria={setEditCategoria}
          editData={editData}
          setEditData={setEditData}
          tiposTransacao={tiposTransacao}
          categorias={categorias}
          aoSalvar={editLable === "Editar" ? salvarEdicaoInline : criarTransacao}
          aoCancelar={cancelarEdicaoInline}
          editParentDescricao={editParentDescricao}
          mostrarRepeticao={mostrarRepeticao}
          repeticoes={repeticoes}
          setRepeticoes={setRepeticoes}
          previewRepeticao={previewRepeticao}
        />
      )}

      {showModalSelecionarPai && (
        <ModalSelecionarPai
          candidatos={candidatosPai}
          categorias={categorias}
          subTransacao={copiarFilhoTemp}
          aoCancelar={cancelarSelecionarPai}
          aoSelecionar={confirmarCopiaSubTransacao}
        />
      )}

      {showModalCategoria && (
        <ModalCategoria
          catNome={catNome}
          setCatNome={setCatNome}
          fileUpload={fileUpload}
          setFileUpload={setFileUpload}
          catPermiteFilhos={catPermiteFilhos}
          setCatPermiteFilhos={setCatPermiteFilhos}
          catTemFundo={catTemFundo}
          setCatTemFundo={setCatTemFundo}
          catCorFundo={catCorFundo}
          setCatCorFundo={setCatCorFundo}
          aoSalvar={criarCategoria}
          aoCancelar={cancelarCriacaoCategoriaInline}
        />
      )}

      <BotaoTopo aoClicar={scrollTopo} />
    </div>
  );
}
