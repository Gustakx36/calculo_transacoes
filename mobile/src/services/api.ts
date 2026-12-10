/** Chamadas HTTP ao servidor (mesmos endpoints do web). */
import { API_BASE } from "../constants/config";
import { Transacao, Categoria, TipoTransacao, Usuario } from "../types";

function headers(chave: string, json = false): Record<string, string> {
  const h: Record<string, string> = { Authorization: chave };
  if (json) h["Content-Type"] = "application/json";
  return h;
}

export interface RespostaTransacoes {
  dados: Transacao[];
  more: boolean;
  last_data: string | null;
  total_antes: number;
  despesas_antes: number;
  receitas_antes: number;
}

export async function validar(chave: string): Promise<boolean> {
  try {
    const r = await fetch(`${API_BASE}/auth/validate`, { headers: headers(chave) });
    return r.ok;
  } catch {
    return false;
  }
}

export async function me(chave: string): Promise<Usuario | null> {
  try {
    const r = await fetch(`${API_BASE}/auth/me`, { headers: headers(chave) });
    return r.ok ? ((await r.json()) as Usuario) : null;
  } catch {
    return null;
  }
}

export async function getTransacoes(
  chave: string,
  dataInicio: string
): Promise<RespostaTransacoes> {
  const r = await fetch(`${API_BASE}/transacoes?data_inicio=${dataInicio}`, {
    headers: headers(chave),
  });
  return r.json();
}

export async function getCategorias(chave: string): Promise<Categoria[]> {
  const r = await fetch(`${API_BASE}/categorias`, { headers: headers(chave) });
  return r.json();
}

export async function getTipos(chave: string): Promise<TipoTransacao[]> {
  const r = await fetch(`${API_BASE}/tipos-transacao`, { headers: headers(chave) });
  return r.json();
}

export async function criarTransacao(
  chave: string,
  t: Partial<Transacao>
): Promise<Transacao> {
  const r = await fetch(`${API_BASE}/transacoes`, {
    method: "POST",
    headers: headers(chave, true),
    body: JSON.stringify(t),
  });
  return r.json();
}

export async function atualizarTransacao(
  chave: string,
  id: number | string,
  t: Partial<Transacao>
): Promise<void> {
  await fetch(`${API_BASE}/transacoes/${id}`, {
    method: "PUT",
    headers: headers(chave, true),
    body: JSON.stringify(t),
  });
}

export async function deletarTransacao(
  chave: string,
  id: number | string
): Promise<void> {
  await fetch(`${API_BASE}/transacoes/${id}`, {
    method: "DELETE",
    headers: headers(chave),
  });
}

export async function criarCategoria(
  chave: string,
  c: Partial<Categoria>
): Promise<Response> {
  return fetch(`${API_BASE}/add-categorias`, {
    method: "POST",
    headers: headers(chave, true),
    body: JSON.stringify(c),
  });
}

/** URL absoluta de um ícone de categoria servido pelo nginx. */
export function urlIcone(icone_path?: string): string | null {
  if (!icone_path) return null;
  return `${API_BASE.replace(/\/api$/, "")}/icon/${icone_path}`;
}

/* -------------------- Administração de usuários (admin) -------------------- */

export interface UsuarioAdmin {
  id: number;
  nome: string;
  admin: boolean;
  ativo: boolean;
  chave_last4?: string;
  criado_em?: string;
}

export async function adminListar(chave: string): Promise<UsuarioAdmin[]> {
  const r = await fetch(`${API_BASE}/admin/usuarios`, { headers: headers(chave) });
  return r.json();
}

export async function adminCriar(
  chave: string,
  nome: string
): Promise<{ ok: boolean; usuario?: UsuarioAdmin; chave?: string; erro?: string }> {
  const r = await fetch(`${API_BASE}/admin/usuarios`, {
    method: "POST",
    headers: headers(chave, true),
    body: JSON.stringify({ nome }),
  });
  const b = await r.json();
  return { ok: r.ok, ...b };
}

export async function adminAtualizar(
  chave: string,
  id: number,
  patch: Record<string, unknown>
): Promise<boolean> {
  const r = await fetch(`${API_BASE}/admin/usuarios/${id}`, {
    method: "PATCH",
    headers: headers(chave, true),
    body: JSON.stringify(patch),
  });
  return r.ok;
}

export async function adminRotacionar(
  chave: string,
  id: number
): Promise<{ ok: boolean; chave?: string; usuario?: UsuarioAdmin }> {
  const r = await fetch(`${API_BASE}/admin/usuarios/${id}/rotacionar-chave`, {
    method: "POST",
    headers: headers(chave),
  });
  const b = await r.json();
  return { ok: r.ok, ...b };
}

export async function adminRevogar(chave: string, id: number): Promise<boolean> {
  const r = await fetch(`${API_BASE}/admin/usuarios/${id}`, {
    method: "DELETE",
    headers: headers(chave),
  });
  return r.ok;
}
