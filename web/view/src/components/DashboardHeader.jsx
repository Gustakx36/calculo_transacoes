/**
 * Cabeçalho do dashboard: título principal e subtítulo.
 *
 * @param {Object} props
 * @param {string} [props.titulo]
 * @param {string} [props.subtitulo]
 */
export default function DashboardHeader({
  titulo = "Meu Financeiro",
  subtitulo = "Acompanhe seus gastos e organize suas finanças",
}) {
  return (
    <header className="dash-header">
      <h1 className="title">{titulo}</h1>
      <p className="dash-subtitle">{subtitulo}</p>
    </header>
  );
}
