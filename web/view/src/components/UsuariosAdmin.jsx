import { useEffect, useState } from "react";
import {
  adminListarUsuarios,
  adminCriarUsuario,
  adminAtualizarUsuario,
  adminRotacionarChave,
  adminRevogarUsuario,
} from "../services/api";

/**
 * Gestão de usuários (somente admin).
 *
 * Lista os usuários, permite criar (gerando uma chave mostrada UMA vez),
 * alternar onde cada um salva os dados (servidor/local), gerar nova chave e
 * revogar/reativar o acesso.
 *
 * @param {Object} props
 * @param {string} props.token chave do admin (para as chamadas)
 * @param {number} [props.meId] id do próprio admin (bloqueia ações em si mesmo)
 */
export default function UsuariosAdmin({ token, meId }) {
  const [usuarios, setUsuarios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  // Chave recém-gerada a exibir (uma vez).
  const [chaveReveal, setChaveReveal] = useState(null); // { nome, chave }
  const [copiado, setCopiado] = useState(false);

  // Formulário de novo usuário.
  const [criando, setCriando] = useState(false);
  const [novoNome, setNovoNome] = useState("");

  async function recarregar() {
    setCarregando(true);
    try {
      const lista = await adminListarUsuarios(token);
      setUsuarios(Array.isArray(lista) ? lista : []);
      setErro("");
    } catch {
      setErro("Não foi possível carregar os usuários.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    if (token) recarregar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  function revelarChave(nome, chave) {
    setChaveReveal({ nome, chave });
    setCopiado(false);
  }

  async function copiar(texto) {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
    } catch {
      /* clipboard pode falhar — o usuário ainda vê a chave para copiar à mão */
    }
  }

  async function criarUsuario() {
    const nome = novoNome.trim();
    if (!nome) return;
    const res = await adminCriarUsuario(token, { nome });
    if (res.ok) {
      setNovoNome("");
      setCriando(false);
      revelarChave(res.body.usuario.nome, res.body.chave);
      recarregar();
    } else {
      alert(res.body?.erro || "Erro ao criar usuário.");
    }
  }

  async function rotacionar(u) {
    if (!confirm(`Gerar nova chave para ${u.nome}? A chave atual deixará de funcionar.`))
      return;
    const res = await adminRotacionarChave(token, u.id);
    if (res.ok) {
      revelarChave(res.body.usuario.nome, res.body.chave);
      recarregar();
    } else alert(res.body?.erro || "Erro ao gerar chave.");
  }

  async function revogar(u) {
    if (!confirm(`Revogar o acesso de ${u.nome}? Os dados são preservados.`)) return;
    const res = await adminRevogarUsuario(token, u.id);
    if (res.ok) recarregar();
    else alert(res.body?.erro || "Erro ao revogar.");
  }

  async function reativar(u) {
    const res = await adminAtualizarUsuario(token, u.id, { ativo: true });
    if (res.ok) recarregar();
    else alert(res.body?.erro || "Erro ao reativar.");
  }

  return (
    <section className="panel">
      <div className="usuarios-head">
        <h2>👥 Usuários</h2>
        <button
          type="button"
          className="btn-mini"
          onClick={() => setCriando((v) => !v)}
        >
          {criando ? "Cancelar" : "+ Novo usuário"}
        </button>
      </div>

      {chaveReveal && (
        <div className="chave-box">
          <div className="chave-box-tit">
            Chave de <strong>{chaveReveal.nome}</strong> — anote agora, ela não
            aparece de novo:
          </div>
          <div className="chave-box-row">
            <code className="chave-valor">{chaveReveal.chave}</code>
            <button
              type="button"
              className="btn-mini"
              onClick={() => copiar(chaveReveal.chave)}
            >
              {copiado ? "Copiado ✓" : "Copiar"}
            </button>
            <button
              type="button"
              className="btn-mini ghost"
              onClick={() => setChaveReveal(null)}
            >
              Fechar
            </button>
          </div>
        </div>
      )}

      {criando && (
        <div className="novo-usuario">
          <input
            className="input"
            placeholder="Nome do usuário"
            value={novoNome}
            onChange={(e) => setNovoNome(e.target.value)}
          />
          <button className="button" onClick={criarUsuario}>
            Criar e gerar chave
          </button>
        </div>
      )}

      {erro && <p className="config-sub">{erro}</p>}
      {carregando ? (
        <div className="spinner"></div>
      ) : (
        <ul className="usuarios-lista">
          {usuarios.map((u) => (
            <li key={u.id} className={`usuario-item ${u.ativo ? "" : "inativo"}`}>
              <div className="usuario-info">
                <span className="usuario-nome">
                  {u.nome}
                  {u.admin && <span className="tag-admin">admin</span>}
                  {!u.ativo && <span className="tag-inativo">revogado</span>}
                </span>
                <span className="usuario-meta">
                  chave ••••{u.chave_last4 || "----"}
                  {u.id === meId && " · você"}
                </span>
              </div>

              <div className="usuario-acoes">
                <button
                  type="button"
                  className="btn-mini"
                  onClick={() => rotacionar(u)}
                >
                  Nova chave
                </button>
                {u.ativo ? (
                  u.id !== meId && (
                    <button
                      type="button"
                      className="btn-mini danger"
                      onClick={() => revogar(u)}
                    >
                      Revogar
                    </button>
                  )
                ) : (
                  <button
                    type="button"
                    className="btn-mini"
                    onClick={() => reativar(u)}
                  >
                    Reativar
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
