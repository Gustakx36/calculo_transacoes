import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import GraficoTooltip from "./GraficoTooltip";

/**
 * Gráfico de saldo acumulado (linha).
 *
 * O eixo X é numérico (posição da transação) e exibe a data formatada nos
 * pontos indicados por `ticks`; o eixo Y mostra o saldo acumulado em reais.
 *
 * @param {Object} props
 * @param {Array} props.dados pontos do gráfico (saída de montarDadosGraficoSaldo)
 * @param {Array<number>} props.ticks valores de `x` que recebem rótulo no eixo X
 */
export default function GraficoSaldo({ dados, ticks }) {
  return (
    <ResponsiveContainer>
      <LineChart data={dados} margin={{ top: 20, right: 20, bottom: 55, left: 20 }}>
        <CartesianGrid
          stroke="rgba(255,255,255,0.10)"
          strokeDasharray="0"
          vertical={true}
          horizontal={true}
        />

        <XAxis
          type="number"
          dataKey="x"
          domain={["dataMin", "dataMax"]}
          ticks={ticks}
          tickLine={false}
          axisLine={{ stroke: "rgba(255,255,255,0.25)" }}
          tickMargin={8}
          height={55}
          angle={-45}
          textAnchor="end"
          tick={{ fontSize: 10, fill: "rgba(255,255,255,0.75)" }}
          tickFormatter={(value) => {
            const item = dados[value - 1];
            return item ? item.data : "";
          }}
        />

        <YAxis
          type="number"
          dataKey="saldo"
          width={80}
          tickMargin={10}
          axisLine={{ stroke: "rgba(255,255,255,0.25)" }}
          tickLine={false}
          tick={{ fontSize: 11, fill: "rgba(255,255,255,0.75)" }}
          tickFormatter={(value) => `R$ ${value}`}
        />

        <Tooltip content={<GraficoTooltip />} />

        <Line
          type="natural"
          dataKey="saldo"
          stroke="#38e0ff"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 5, stroke: "#fff", strokeWidth: 2, fill: "#38e0ff" }}
          animationDuration={900}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
