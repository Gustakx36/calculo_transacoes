/**
 * Cartão "Total antes do período".
 *
 * Aparece no topo da lista quando ainda há dados anteriores ao período
 * carregado. Mostra o saldo acumulado antes do mês inicial, o detalhamento
 * de receitas/despesas e uma barra proporcional.
 *
 * A largura da barra usa exatamente a mesma fórmula do original
 * (`totalAntes * 100 / receitasAntes`, ou 0 quando o total é negativo).
 *
 * @param {Object} props
 * @param {number} props.totalAntes saldo acumulado antes do período
 * @param {number} props.receitasAntes receitas anteriores ao período
 * @param {number} props.despesasAntes despesas anteriores ao período
 * @param {string} props.dataInicio data inicial do período (YYYY-MM-DD)
 */
export default function SaldoAnteriorCard({
  totalAntes,
  receitasAntes,
  despesasAntes,
  dataInicio,
}) {
  const positivo = totalAntes >= 0;

  return (
    <div className={`saldo-anterior ${positivo ? "positivoDiv" : "negativoDiv"}`}>
      <div className="saldo-icon">💰</div>

      <div className="saldo-info">
        <div className="saldo-titulo">
          Total antes de{" "}
          <span>
            {dataInicio.substring(5, 7)}/{dataInicio.substring(2, 4)}
          </span>
        </div>

        <div className={`saldo-valor ${positivo ? "positivo" : "negativo"}`}>
          {positivo ? "+" : "-"} R$ {totalAntes.toFixed(2)}
        </div>

        <div className="saldo-detalhe">
          Receitas: R$ {receitasAntes.toFixed(2)} | Despesas: R$ {despesasAntes.toFixed(2)}
        </div>

        <div className="saldo-barra">
          <div
            className="saldo-barra-fill"
            style={{ width: `${positivo ? (totalAntes * 100) / receitasAntes : 0}%` }}
          />
        </div>
      </div>
    </div>
  );
}
