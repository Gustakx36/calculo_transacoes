/**
 * Botão flutuante que rola a página suavemente até o topo.
 *
 * @param {Object} props
 * @param {Function} props.aoClicar handler do clique
 */
export default function BotaoTopo({ aoClicar }) {
  return (
    <button className="btn-topo" onClick={aoClicar}>
      ↑
    </button>
  );
}
