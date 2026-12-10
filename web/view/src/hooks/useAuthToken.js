import { useEffect, useState } from "react";
import { validarToken } from "../services/api";

/**
 * Hook de autenticação por token.
 *
 * Ao montar, tenta obter um token válido seguindo a mesma estratégia do
 * código original:
 * - reaproveita o token salvo em `localStorage`, se houver;
 * - em desenvolvimento, usa automaticamente o token de desenvolvimento;
 * - caso contrário, pede o token ao usuário via `prompt`, repetindo enquanto
 *   o token for inválido.
 *
 * @returns {string|null} o token válido, ou `null` enquanto valida.
 */
export function useAuthToken() {
  const [token, setToken] = useState(null);

  useEffect(() => {
    async function init() {
      const tokenValido = await obterTokenValido();
      setToken(tokenValido);
    }

    init();
  }, []);

  return token;
}

async function obterTokenValido() {
  let token = localStorage.getItem("token");

  while (true) {
    if (!token) {
      if (import.meta.env.DEV) {
        token = "development-token";
        localStorage.setItem("token", token);
        return token;
      }
      token = prompt("Digite o token de acesso:");
    }

    const res = await validarToken(token);

    if (res.ok) {
      localStorage.setItem("token", token);
      return token;
    }

    if (!res.ok) {
      alert("Token inválido");
      token = null;
      localStorage.removeItem("token");
    } else {
      throw new Error("Erro ao conectar com servidor");
    }
  }
}
