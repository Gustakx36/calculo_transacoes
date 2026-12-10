import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { CORES_GRAFICO } from "../../utils/transacoes";

/**
 * Gráfico de distribuição (donut): proporção entre receitas e despesas.
 *
 * A legenda é HTML próprio (não a do recharts) para ser responsiva: fica à
 * direita do donut em telas largas e desce para baixo em telas estreitas,
 * sem sobrepor o gráfico.
 *
 * @param {Object} props
 * @param {Array<{name:string, value:number}>} props.dados fatias do gráfico
 */
export default function GraficoDistribuicao({ dados }) {
  return (
    <div className="donut-wrap">
      <div className="donut-chart">
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={dados}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius="58%"
              outerRadius="92%"
              paddingAngle={2}
              cornerRadius={6}
              label={false}
              labelLine={false}
              animationDuration={900}
              animationBegin={0}
              stroke="none"
              strokeWidth={0}
            >
              {dados.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={CORES_GRAFICO[entry.name]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>

      <ul className="donut-legend">
        {dados.map((entry) => (
          <li key={entry.name}>
            <span
              className="legend-dot"
              style={{ background: CORES_GRAFICO[entry.name] }}
            />
            <span className="legend-name">{entry.name}</span>
            <span className="legend-value">R$ {entry.value.toFixed(2)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
