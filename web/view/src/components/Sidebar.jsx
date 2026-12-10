import { APP_VERSION } from "../constants";
import {
  IconeLogo,
  IconeInicio,
  IconeRelatorios,
  IconeConfig,
  IconeTema,
} from "./Icones";

/** Itens de navegação (desktop e mobile compartilham esta lista). */
export const NAV_ITENS = [
  { id: "inicio", label: "Início", Icone: IconeInicio },
  { id: "relatorios", label: "Relatórios", Icone: IconeRelatorios },
  { id: "config", label: "Configurações", Icone: IconeConfig },
];

/**
 * Rail de navegação lateral (desktop). No mobile fica oculto e dá lugar à
 * barra inferior (MobileNav).
 *
 * @param {Object} props
 * @param {string} props.view visão ativa ("inicio" | "relatorios" | "config")
 * @param {Function} props.setView troca a visão
 * @param {Function} props.ciclarTema avança para o próximo tema (bolha animada)
 */
export default function Sidebar({ view, setView, ciclarTema }) {
  return (
    <aside className="app-sidebar">
      <div className="sidebar-logo" aria-hidden="true">
        <IconeLogo width={26} height={26} />
      </div>

      <nav className="sidebar-nav">
        {NAV_ITENS.map(({ id, label, Icone }) => (
          <button
            key={id}
            type="button"
            className={`sidebar-item ${view === id ? "active" : ""}`}
            onClick={() => setView(id)}
            title={label}
            aria-current={view === id ? "page" : undefined}
          >
            <Icone />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-foot">
        <span className="sidebar-version">v{APP_VERSION}</span>
        <button
          type="button"
          className="theme-toggle"
          onClick={(e) => ciclarTema(e)}
          title="Trocar tema"
          aria-label="Trocar tema"
        >
          <IconeTema width={20} height={20} />
        </button>
      </div>
    </aside>
  );
}
