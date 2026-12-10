import { resumirDescricao } from "../../utils/texto";

/**
 * Tooltip do gráfico de saldo acumulado.
 *
 * Recebe o ponto sob o cursor e mostra data, saldo acumulado, movimento
 * (com sinal) e uma descrição resumida. As regras de exibição são as mesmas
 * do código original; apenas as cores acompanham o tema atual.
 */
export default function GraficoTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const item = payload[0].payload;

  return (
    <div
      style={{
        backgroundColor: "rgba(13, 19, 27, 0.95)",
        border: "1px solid #38e0ff",
        borderRadius: "12px",
        padding: "10px 12px",
        color: "#e8eef4",
        boxShadow: "0 12px 30px rgba(0, 0, 0, 0.55)",
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: "0.8rem",
      }}
    >
      <div style={{ fontWeight: 700, marginBottom: "6px", color: "#e8eef4" }}>
        data: {item.data}
      </div>

      <div style={{ color: "#38e0ff", fontWeight: 600 }}>
        saldo: R$ {Number(item.saldo).toFixed(2)}
      </div>

      <div style={{ color: item.movimento >= 0 ? "#34d39a" : "#fb5a78", fontWeight: 600 }}>
        movimento: {item.movimento >= 0 ? "+" : "-"} R$ {Math.abs(item.movimento).toFixed(2)}
      </div>

      <div style={{ color: "#9aa7b4", fontWeight: 600 }}>
        descricao: {resumirDescricao(item.descricao, 5)}
      </div>
    </div>
  );
}
