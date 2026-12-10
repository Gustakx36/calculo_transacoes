import GraficoDistribuicao from "./graficos/GraficoDistribuicao";
import GraficoSaldo from "./graficos/GraficoSaldo";

/** Slides disponíveis no carrossel, na ordem original. */
const SLIDES = ["distribuicao", "transacoes"];

/**
 * Carrossel de gráficos.
 *
 * Mostra um gráfico por vez (distribuição ou saldo acumulado), com setas de
 * navegação no cabeçalho e indicadores (dots) embaixo. A lógica de avançar/
 * voltar é a mesma do original.
 *
 * @param {Object} props
 * @param {number} props.graficoAtual índice do slide visível
 * @param {Function} props.setGraficoAtual atualiza o slide visível
 * @param {Array} props.dadosDistribuicao fatias do gráfico de pizza
 * @param {Array} props.dadosSaldo pontos do gráfico de linha
 * @param {Array<number>} props.ticksSaldo ticks do eixo X do gráfico de linha
 */
export default function CarrosselGraficos({
  graficoAtual,
  setGraficoAtual,
  dadosDistribuicao,
  dadosSaldo,
  ticksSaldo,
}) {
  const slideAtual = SLIDES[graficoAtual];

  return (
    <div className="panel">
      <div className="carousel-header">
        <button
          type="button"
          onClick={() =>
            setGraficoAtual((prev) => (prev === 0 ? SLIDES.length - 1 : prev - 1))
          }
        >
          ‹
        </button>

        <h2>
          {slideAtual === "distribuicao"
            ? "📊 Distribuição"
            : "📍 Valores das Transações"}
        </h2>

        <button
          type="button"
          onClick={() =>
            setGraficoAtual((prev) => (prev === SLIDES.length - 1 ? 0 : prev + 1))
          }
        >
          ›
        </button>
      </div>

      <div style={{ width: "100%", height: 320 }}>
        {slideAtual === "distribuicao" && (
          <GraficoDistribuicao dados={dadosDistribuicao} />
        )}

        {slideAtual === "transacoes" && (
          <GraficoSaldo dados={dadosSaldo} ticks={ticksSaldo} />
        )}
      </div>

      <div className="carousel-dots">
        {SLIDES.map((slide, index) => (
          <button
            key={slide}
            type="button"
            onClick={() => setGraficoAtual(index)}
            className={graficoAtual === index ? "active" : ""}
          />
        ))}
      </div>
    </div>
  );
}
