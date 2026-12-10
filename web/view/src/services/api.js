/**
 * Camada de comunicação com o backend.
 *
 * Concentra todas as chamadas HTTP em um único lugar. Cada função recebe o
 * `token` de acesso (enviado no cabeçalho `Authorization`) e devolve os dados
 * já convertidos de JSON, mantendo o componente livre de detalhes de `fetch`.
 *
 * O prefixo `/api` é resolvido pelo nginx, que encaminha para o backend.
 */

const API = "/api";

/** Cabeçalho de autenticação. */
function authHeaders(token) {
  return { Authorization: token };
}

/** Cabeçalho de autenticação + JSON (para corpos enviados como JSON). */
function jsonHeaders(token) {
  return { "Content-Type": "application/json", Authorization: token };
}

/**
 * Valida um token de acesso.
 * @returns {Promise<Response>} resposta crua (o chamador checa `res.ok`)
 */
export function validarToken(token) {
  return fetch(`${API}/auth/validate`, { headers: authHeaders(token) });
}

/** Dados do usuário logado (nome, admin, data_location). */
export function buscarMe(token) {
  return fetch(`${API}/auth/me`, { headers: authHeaders(token) }).then((r) =>
    r.ok ? r.json() : null
  );
}

/* -------------------- Administração de usuários (admin) -------------------- */

/** Lista os usuários (somente admin). */
export function adminListarUsuarios(token) {
  return fetch(`${API}/admin/usuarios`, { headers: authHeaders(token) }).then(
    (r) => r.json()
  );
}

/** Cria um usuário; a resposta traz a chave (exibida uma única vez). */
export function adminCriarUsuario(token, dados) {
  return fetch(`${API}/admin/usuarios`, {
    method: "POST",
    headers: jsonHeaders(token),
    body: JSON.stringify(dados),
  }).then(async (r) => ({ ok: r.ok, status: r.status, body: await r.json() }));
}

/** Atualiza um usuário (nome, data_location, ativo). */
export function adminAtualizarUsuario(token, id, patch) {
  return fetch(`${API}/admin/usuarios/${id}`, {
    method: "PATCH",
    headers: jsonHeaders(token),
    body: JSON.stringify(patch),
  }).then(async (r) => ({ ok: r.ok, status: r.status, body: await r.json() }));
}

/** Gera uma nova chave para o usuário (invalida a anterior). */
export function adminRotacionarChave(token, id) {
  return fetch(`${API}/admin/usuarios/${id}/rotacionar-chave`, {
    method: "POST",
    headers: authHeaders(token),
  }).then(async (r) => ({ ok: r.ok, status: r.status, body: await r.json() }));
}

/** Revoga (desativa) um usuário, preservando os dados. */
export function adminRevogarUsuario(token, id) {
  return fetch(`${API}/admin/usuarios/${id}`, {
    method: "DELETE",
    headers: authHeaders(token),
  }).then(async (r) => ({ ok: r.ok, status: r.status, body: await r.json() }));
}

/** Busca as transações a partir de uma data inicial (com metadados). */
export function buscarTransacoes(token, dataInicio) {
  return fetch(`${API}/transacoes?data_inicio=${dataInicio}`, {
    headers: authHeaders(token),
  }).then((r) => r.json());
}

/** Busca todas as categorias. */
export function buscarCategorias(token) {
  return fetch(`${API}/categorias`, { headers: authHeaders(token) }).then((r) =>
    r.json()
  );
}

/** Busca os tipos de transação (receita/despesa). */
export function buscarTiposTransacao(token) {
  return fetch(`${API}/tipos-transacao`, { headers: authHeaders(token) }).then(
    (r) => r.json()
  );
}

/**
 * Cria uma transação.
 * @returns {Promise<Response>} resposta crua (o chamador checa `res.ok`)
 */
export function criarTransacao(token, transacao) {
  return fetch(`${API}/transacoes`, {
    method: "POST",
    headers: jsonHeaders(token),
    body: JSON.stringify(transacao),
  });
}

/** Atualiza uma transação existente. */
export function atualizarTransacao(token, id, transacao) {
  return fetch(`${API}/transacoes/${id}`, {
    method: "PUT",
    headers: jsonHeaders(token),
    body: JSON.stringify(transacao),
  });
}

/** Remove uma transação. */
export function deletarTransacao(token, id) {
  return fetch(`${API}/transacoes/${id}`, {
    method: "DELETE",
    headers: authHeaders(token),
  });
}

/** Cadastra uma nova categoria. */
export function criarCategoria(token, categoria) {
  return fetch(`${API}/add-categorias`, {
    method: "POST",
    headers: jsonHeaders(token),
    body: JSON.stringify(categoria),
  });
}

/**
 * Envia o arquivo de ícone de uma categoria.
 * @returns {Promise<{path:string}>} caminho do arquivo salvo
 */
export function enviarIcone(token, file) {
  const formData = new FormData();
  formData.append("icone", file);

  return fetch(`${API}/upload-icone`, {
    method: "POST",
    headers: authHeaders(token),
    body: formData,
  }).then((r) => r.json());
}
