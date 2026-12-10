import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import NetInfo from "@react-native-community/netinfo";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { STORAGE } from "../constants/config";
import { Transacao, Categoria, TipoTransacao, Usuario } from "../types";
import { primeiroDiaDoMesAtualISO } from "../utils/datas";
import { calcularResumo, inicioAnterior, recortarPeriodo, Periodo, Resumo } from "../utils/transacoes";
import {
  carregarLocal,
  salvarLocal,
  proximoIdLocal,
  categoriasPadrao,
  DadosLocais,
} from "../services/local";
import * as api from "../services/api";

const TIPOS_PADRAO: TipoTransacao[] = [
  { id: 1, nome: "receita", text: "Receita" },
  { id: 2, nome: "despesa", text: "Despesa" },
];

interface DataCtx {
  pronto: boolean;
  modoServidor: boolean;
  online: boolean;
  chave: string | null;
  usuario: Usuario | null;
  transacoes: Transacao[];
  categorias: Categoria[];
  tipos: TipoTransacao[];
  /** recorte a partir de dataInicio (igual à paginação do web) */
  periodo: Periodo;
  resumo: Resumo;
  dataInicio: string;
  carregarMais: () => void;
  modoSaldo: "total" | "atual";
  setModoSaldo: (m: "total" | "atual") => void;
  pendentes: number;
  temLocais: boolean;
  autoSync: boolean;
  carregando: boolean;

  desconsiderados: (string | number)[];
  adicionar: (t: Omit<Transacao, "id">) => Promise<Transacao["id"] | null>;
  adicionarLote: (
    base: Pick<Transacao, "valor" | "tipo" | "categoria_id">,
    ocorrencias: { descricao: string; data: string }[]
  ) => Promise<void>;
  editar: (id: Transacao["id"], t: Partial<Transacao>) => Promise<void>;
  excluir: (id: Transacao["id"]) => Promise<void>;
  adicionarCategoria: (nome: string, opts: { cor: string; permiteFilhos: boolean }) => Promise<void>;
  toggleDesconsiderar: (id: Transacao["id"]) => void;
  recarregar: () => Promise<void>;

  vincular: (chave: string) => Promise<{ ok: boolean; erro?: string }>;
  desvincular: () => Promise<void>;
  migrarParaServidor: () => Promise<{ ok: boolean; enviadas: number; erro?: string }>;
  sincronizar: () => Promise<{ ok: boolean; enviadas: number }>;
  setAutoSync: (v: boolean) => void;
}

const Ctx = createContext<DataCtx | null>(null);

export function useData(): DataCtx {
  const v = useContext(Ctx);
  if (!v) throw new Error("useData fora do DataProvider");
  return v;
}

// Desde o "ano 0": há registros com ano digitado errado (ex.: 0026-08-31) e o web os conta no saldo.
const DATA_INICIO = "0000-01-01";

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [pronto, setPronto] = useState(false);
  const [online, setOnline] = useState(true);
  const [chave, setChave] = useState<string | null>(null);
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [autoSync, setAutoSyncState] = useState(true);

  const [transacoes, setTransacoes] = useState<Transacao[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>(categoriasPadrao());
  const [tipos, setTipos] = useState<TipoTransacao[]>(TIPOS_PADRAO);
  const [desconsiderados, setDesconsiderados] = useState<(string | number)[]>([]);
  const [dataInicio, setDataInicio] = useState(primeiroDiaDoMesAtualISO);
  const [modoSaldo, setModoSaldo] = useState<"total" | "atual">("total");

  // Dados locais (fonte offline / modo local).
  const dados = useRef<DadosLocais>({ transacoes: [], categorias: categoriasPadrao(), seq: 1 });

  const modoServidor = !!chave;

  // ---- inicialização ----
  useEffect(() => {
    (async () => {
      dados.current = await carregarLocal();
      const k = await AsyncStorage.getItem(STORAGE.chave);
      const as = await AsyncStorage.getItem(STORAGE.autoSync);
      if (as != null) setAutoSyncState(as === "1");
      if (k) {
        setChave(k);
        aplicarCache(); // mostra o cache na hora; o fetch atualiza depois
      } else {
        aplicarLocal();
      }
      setPronto(true);
    })();

    const unsub = NetInfo.addEventListener((s) => setOnline(!!s.isConnected));
    return () => unsub();
  }, []);

  // Recarrega quando a chave muda (vínculo).
  useEffect(() => {
    if (!pronto) return;
    if (chave) carregarServidor();
    else aplicarLocal();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chave]);

  function aplicarLocal() {
    setTransacoes([...dados.current.transacoes]);
    setCategorias(dados.current.categorias);
    setTipos(TIPOS_PADRAO);
  }

  // Modo servidor: mostra o último snapshot do servidor (cache) + itens locais,
  // para reabrir sem zerar mesmo que o fetch falhe no boot.
  function aplicarCache() {
    const cache = dados.current.cacheServidor || [];
    setTransacoes([...dados.current.transacoes, ...cache]);
    const cats = dados.current.cacheCategorias;
    setCategorias(cats && cats.length ? cats : categoriasPadrao());
    setTipos(TIPOS_PADRAO);
  }

  async function persistir() {
    await salvarLocal(dados.current);
  }

  const carregarServidor = useCallback(async () => {
    if (!chave) return;
    setCarregando(true);
    try {
      const u = await api.me(chave);
      setUsuario(u);
      const [resp, cats, tps] = await Promise.all([
        api.getTransacoes(chave, DATA_INICIO),
        api.getCategorias(chave),
        api.getTipos(chave),
      ]);
      const dadosServidor = Array.isArray(resp?.dados) ? resp.dados : [];
      // Atualiza o cache local (para reabrir offline sem zerar).
      dados.current.cacheServidor = dadosServidor;
      dados.current.cacheCategorias = Array.isArray(cats) ? cats : [];
      await persistir();
      // Display = itens locais/pendentes + snapshot do servidor.
      setTransacoes([...dados.current.transacoes, ...dadosServidor]);
      setCategorias(cats && cats.length ? cats : categoriasPadrao());
      setTipos(tps && tps.length ? tps : TIPOS_PADRAO);
    } catch {
      // Offline/erro: mantém o último snapshot conhecido (não zera).
      aplicarCache();
    } finally {
      setCarregando(false);
    }
  }, [chave]);

  const recarregar = useCallback(async () => {
    if (chave) await carregarServidor();
    else aplicarLocal();
  }, [chave, carregarServidor]);

  // ---- CRUD ----
  const adicionar = useCallback(
    async (t: Omit<Transacao, "id">) => {
      if (modoServidor && online) {
        try {
          const criada = await api.criarTransacao(chave!, t);
          await carregarServidor();
          return criada?.id ?? null;
        } catch {
          /* cai pro modo offline */
        }
      }
      // Local (modo local, ou servidor offline → pendente).
      const id = proximoIdLocal(dados.current);
      const nova: Transacao = { ...t, id, _pendente: modoServidor };
      dados.current.transacoes = [nova, ...dados.current.transacoes];
      await persistir();
      setTransacoes((prev) => [nova, ...prev]);
      return id;
    },
    [modoServidor, online, chave, carregarServidor]
  );

  /** Cria várias de uma vez (repetição {i}): meses diferentes, mesmo valor. */
  const adicionarLote = useCallback(
    async (
      base: Pick<Transacao, "valor" | "tipo" | "categoria_id">,
      ocorrencias: { descricao: string; data: string }[]
    ) => {
      if (modoServidor && online) {
        try {
          for (const oc of ocorrencias) {
            await api.criarTransacao(chave!, {
              descricao: oc.descricao,
              valor: base.valor,
              tipo: base.tipo,
              categoria_id: base.categoria_id,
              data: oc.data,
              parent_id: null,
            });
          }
          await carregarServidor();
          return;
        } catch {
          /* cai pro local */
        }
      }
      const novas: Transacao[] = ocorrencias.map((oc) => ({
        id: proximoIdLocal(dados.current),
        descricao: oc.descricao,
        valor: base.valor,
        tipo: base.tipo,
        categoria_id: base.categoria_id,
        data: oc.data,
        parent_id: null,
        _pendente: modoServidor,
      }));
      dados.current.transacoes = [...novas, ...dados.current.transacoes];
      await persistir();
      setTransacoes((prev) => [...novas, ...prev]);
    },
    [modoServidor, online, chave, carregarServidor]
  );

  const adicionarCategoria = useCallback(
    async (nome: string, { cor, permiteFilhos }: { cor: string; permiteFilhos: boolean }) => {
      if (modoServidor && online) {
        try {
          await api.criarCategoria(chave!, {
            nome,
            cor_fundo: cor,
            tem_fundo: true,
            permite_filhos: permiteFilhos,
            icone_path: "not_found/8480293.png",
          });
          await carregarServidor();
          return;
        } catch {
          /* cai pro local */
        }
      }
      const maxId = dados.current.categorias.reduce((m, c) => Math.max(m, c.id), 0);
      const nova: Categoria = { id: maxId + 1, nome, cor_fundo: cor, tem_fundo: 1, permite_filhos: permiteFilhos ? 1 : 0 };
      dados.current.categorias = [...dados.current.categorias, nova];
      await persistir();
      setCategorias([...dados.current.categorias]);
    },
    [modoServidor, online, chave, carregarServidor]
  );

  const toggleDesconsiderar = useCallback((id: Transacao["id"]) => {
    setDesconsiderados((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }, []);

  const editar = useCallback(
    async (id: Transacao["id"], patch: Partial<Transacao>) => {
      const ehLocal = typeof id === "number" && id < 0;
      if (modoServidor && online && !ehLocal) {
        try {
          const atual = transacoes.find((t) => t.id === id);
          await api.atualizarTransacao(chave!, id, { ...atual, ...patch });
          await carregarServidor();
          return;
        } catch {
          /* ignora, aplica local abaixo */
        }
      }
      dados.current.transacoes = dados.current.transacoes.map((t) =>
        t.id === id ? { ...t, ...patch } : t
      );
      await persistir();
      setTransacoes((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    },
    [modoServidor, online, chave, transacoes, carregarServidor]
  );

  const excluir = useCallback(
    async (id: Transacao["id"]) => {
      const ehLocal = typeof id === "number" && id < 0;
      if (modoServidor && online && !ehLocal) {
        try {
          await api.deletarTransacao(chave!, id);
          await carregarServidor();
          return;
        } catch {
          /* ignora */
        }
      }
      dados.current.transacoes = dados.current.transacoes.filter(
        (t) => t.id !== id && t.parent_id !== id
      );
      await persistir();
      setTransacoes((prev) => prev.filter((t) => t.id !== id && t.parent_id !== id));
    },
    [modoServidor, online, chave, carregarServidor]
  );

  // ---- vínculo / sync ----
  const vincular = useCallback(async (nova: string): Promise<{ ok: boolean; erro?: string }> => {
    const chaveLimpa = nova.trim();
    if (!chaveLimpa) return { ok: false, erro: "Informe a chave." };
    const ok = await api.validar(chaveLimpa);
    if (!ok) return { ok: false, erro: "Chave inválida." };
    await AsyncStorage.setItem(STORAGE.chave, chaveLimpa);
    setChave(chaveLimpa);
    return { ok: true };
  }, []);

  const desvincular = useCallback(async () => {
    await AsyncStorage.removeItem(STORAGE.chave);
    setUsuario(null);
    setChave(null);
  }, []);

  /** Envia as transações locais pendentes (ou todas, na migração). */
  async function enviarPendentes(lista: Transacao[]): Promise<number> {
    if (!chave) return 0;
    let enviadas = 0;
    // Só raízes por ora (sub-transações entram na paridade completa).
    const raizes = lista.filter((t) => !t.parent_id);
    for (const t of raizes) {
      try {
        await api.criarTransacao(chave, {
          descricao: t.descricao,
          valor: t.valor,
          tipo: t.tipo,
          categoria_id: null,
          data: t.data,
          parent_id: null,
        });
        enviadas++;
      } catch {
        break;
      }
    }
    return enviadas;
  }

  const sincronizar = useCallback(async (): Promise<{ ok: boolean; enviadas: number }> => {
    if (!chave || !online) return { ok: false, enviadas: 0 };
    const pend = dados.current.transacoes.filter((t) => t._pendente);
    const n = await enviarPendentes(pend);
    if (n > 0) {
      dados.current.transacoes = dados.current.transacoes.filter((t) => !t._pendente);
      await persistir();
      await carregarServidor();
    }
    return { ok: true, enviadas: n };
  }, [chave, online, carregarServidor]);

  const migrarParaServidor = useCallback(async (): Promise<{
    ok: boolean;
    enviadas: number;
    erro?: string;
  }> => {
    if (!chave) return { ok: false, enviadas: 0, erro: "Vincule uma conta primeiro." };
    if (!online) return { ok: false, enviadas: 0, erro: "Sem conexão." };
    const locais = dados.current.transacoes.slice();
    const n = await enviarPendentes(locais);
    dados.current.transacoes = [];
    dados.current.seq = 1;
    await persistir();
    await AsyncStorage.setItem(STORAGE.migrado, "1");
    await carregarServidor();
    return { ok: true, enviadas: n };
  }, [chave, online, carregarServidor]);

  const setAutoSync = useCallback((v: boolean) => {
    setAutoSyncState(v);
    AsyncStorage.setItem(STORAGE.autoSync, v ? "1" : "0").catch(() => {});
  }, []);

  // Auto-sincroniza ao voltar a ter rede (se configurado).
  useEffect(() => {
    if (online && modoServidor && autoSync) {
      const temPend = dados.current.transacoes.some((t) => t._pendente);
      if (temPend) sincronizar();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online]);

  // ---- derivados ----
  const periodo = useMemo(() => recortarPeriodo(transacoes, dataInicio), [transacoes, dataInicio]);
  const resumo = useMemo(() => calcularResumo(periodo, modoSaldo), [periodo, modoSaldo]);

  const carregarMais = useCallback(() => {
    const novo = inicioAnterior(dataInicio, periodo.ultimaAntes);
    if (novo) setDataInicio(novo);
  }, [dataInicio, periodo.ultimaAntes]);

  const pendentes = useMemo(
    () => transacoes.filter((t) => t._pendente).length,
    [transacoes]
  );
  const temLocais = !modoServidor && transacoes.length > 0;

  const valor: DataCtx = {
    pronto,
    modoServidor,
    online,
    chave,
    usuario,
    transacoes,
    categorias,
    tipos,
    periodo,
    resumo,
    dataInicio,
    carregarMais,
    modoSaldo,
    setModoSaldo,
    pendentes,
    temLocais,
    autoSync,
    carregando,
    desconsiderados,
    adicionar,
    adicionarLote,
    editar,
    excluir,
    adicionarCategoria,
    toggleDesconsiderar,
    recarregar,
    vincular,
    desvincular,
    migrarParaServidor,
    sincronizar,
    setAutoSync,
  };

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}
