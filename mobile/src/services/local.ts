/** Armazenamento LOCAL (offline-first) via AsyncStorage. */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { STORAGE } from "../constants/config";
import { Transacao, Categoria } from "../types";

export interface DadosLocais {
  transacoes: Transacao[]; // itens locais/pendentes (no modo local = tudo)
  categorias: Categoria[];
  seq: number; // gerador de ids locais
  cacheServidor?: Transacao[]; // último snapshot do servidor (p/ abrir offline sem zerar)
  cacheCategorias?: Categoria[];
}

/** Categorias padrão para uso 100% offline (sem servidor). */
export function categoriasPadrao(): Categoria[] {
  return [
    { id: 1, nome: "Geral", cor_fundo: "#64748b", tem_fundo: 1 },
    { id: 2, nome: "Alimentação", cor_fundo: "#f59e0b", tem_fundo: 1 },
    { id: 3, nome: "Transporte", cor_fundo: "#3b82f6", tem_fundo: 1 },
    { id: 4, nome: "Moradia", cor_fundo: "#8b5cf6", tem_fundo: 1 },
    { id: 5, nome: "Lazer", cor_fundo: "#ec4899", tem_fundo: 1 },
    { id: 6, nome: "Salário", cor_fundo: "#10b981", tem_fundo: 1 },
  ];
}

export async function carregarLocal(): Promise<DadosLocais> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE.local);
    if (raw) {
      const d = JSON.parse(raw) as DadosLocais;
      if (!d.categorias || d.categorias.length === 0) d.categorias = categoriasPadrao();
      if (!d.seq) d.seq = 1;
      if (!d.transacoes) d.transacoes = [];
      return d;
    }
  } catch {
    /* fallback abaixo */
  }
  return { transacoes: [], categorias: categoriasPadrao(), seq: 1 };
}

export async function salvarLocal(d: DadosLocais): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE.local, JSON.stringify(d));
  } catch {
    /* ignora falha de escrita */
  }
}

export async function limparLocal(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE.local);
  } catch {
    /* ignora */
  }
}

/** Próximo id local (negativo, para não colidir com ids do servidor). */
export function proximoIdLocal(d: DadosLocais): number {
  const id = -(d.seq || 1);
  d.seq = (d.seq || 1) + 1;
  return id;
}
