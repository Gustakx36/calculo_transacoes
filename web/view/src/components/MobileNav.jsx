import { NAV_ITENS } from "./Sidebar";

/**
 * Barra de navegação inferior (mobile). Reaproveita os itens do rail lateral.
 *
 * @param {Object} props
 * @param {string} props.view visão ativa
 * @param {Function} props.setView troca a visão
 */
export default function MobileNav({ view, setView }) {
  return (
    <nav className="mobile-nav">
      {NAV_ITENS.map(({ id, label, Icone }) => (
        <button
          key={id}
          type="button"
          className={`mobile-nav-item ${view === id ? "active" : ""}`}
          onClick={() => setView(id)}
          aria-current={view === id ? "page" : undefined}
        >
          <Icone />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}
