/** Modelos de domínio (mesmos contratos do backend). */

export type Tipo = "receita" | "despesa";

export interface Transacao {
  id: string | number;
  descricao: string;
  valor: number;
  tipo: Tipo;
  categoria_id: number | null;
  data: string; // YYYY-MM-DD
  parent_id: number | string | null;
  /** marca local: ainda não enviada ao servidor */
  _pendente?: boolean;
}

export interface Categoria {
  id: number;
  nome: string;
  tipo?: string;
  icone_path?: string;
  permite_filhos?: number | boolean;
  tem_fundo?: number | boolean;
  cor_fundo?: string | null;
}

export interface TipoTransacao {
  id: number;
  nome: string;
  text?: string;
}

export interface Usuario {
  id: number;
  nome: string;
  admin: boolean;
  data_location?: string;
}

export interface Saldo {
  receita: number;
  despesa: number;
  saldo: number;
}
