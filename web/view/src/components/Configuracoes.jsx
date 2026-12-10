import { TEMAS } from "../hooks/useTheme";
import { APP_VERSION } from "../constants";
import UsuariosAdmin from "./UsuariosAdmin";

/**
 * Tela de Configurações.
 *
 * Por ora concentra o seletor de tema (os 4 temas com prévia) e as
 * informações do app. Clicar num tema dispara a animação de bolha a partir
 * do ponto do clique.
 *
 * @param {Object} props
 * @param {string} props.tema tema atual
 * @param {Function} props.setTema troca o tema (recebe id e o evento do clique)
 */
export default function Configuracoes({ tema, setTema, token, usuario }) {
  return (
    <div className="config-view">
      {usuario && (
        <section className="panel">
          <h2>Minha conta</h2>
          <div className="config-info">
            <div>
              <span className="config-info-label">Usuário</span>
              <span className="config-info-valor">
                {usuario.nome}
                {usuario.admin && <span className="tag-admin">admin</span>}
              </span>
            </div>
          </div>
        </section>
      )}

      {usuario?.admin && <UsuariosAdmin token={token} meId={usuario.id} />}

      <section className="panel">
        <h2>Aparência</h2>
        <p className="config-sub">Escolha o tema. A troca é animada a partir do seu clique.</p>

        <div className="tema-grid">
          {TEMAS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`tema-card ${tema === t.id ? "active" : ""}`}
              onClick={(e) => setTema(t.id, e)}
              aria-pressed={tema === t.id}
            >
              <span className="tema-preview" data-theme={t.id}>
                {t.swatch.map((cor, i) => (
                  <span
                    key={i}
                    className="tema-dot"
                    style={{ background: cor }}
                  />
                ))}
              </span>
              <span className="tema-nome">{t.label}</span>
              {tema === t.id && <span className="tema-check">✓</span>}
            </button>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>Sobre</h2>
        <div className="config-info">
          <div>
            <span className="config-info-label">Aplicativo</span>
            <span className="config-info-valor">Meu Financeiro</span>
          </div>
          <div>
            <span className="config-info-label">Versão</span>
            <span className="config-info-valor">v{APP_VERSION}</span>
          </div>
        </div>
      </section>
    </div>
  );
}
