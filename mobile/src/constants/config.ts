/** Configuração central do app. */

/** Site do web (carregado dentro do app via WebView — paridade total). */
export const WEB_BASE = "https://financial.cutwise.site";

/** Base da API no servidor (mesmo backend do web). */
export const API_BASE = "https://financial.cutwise.site/api";

/** Base da loja (app-store) para auto-update deste app. */
export const STORE_BASE = "https://app.cutwise.site/financeiro";

/** Chaves de armazenamento local (AsyncStorage). */
export const STORAGE = {
  tema: "@mf/tema",
  chave: "@mf/chave", // chave de acesso vinculada (servidor), se houver
  local: "@mf/local", // dados locais (transações/categorias)
  fila: "@mf/fila", // fila de operações pendentes de envio
  autoSync: "@mf/autoSync", // bool: enviar automaticamente ao ter rede
  migrado: "@mf/migrado", // bool: dados locais já migrados pro servidor
};
