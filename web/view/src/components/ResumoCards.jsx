import { formatarDataBR } from "../utils/datas";
import { IconeReceita, IconeDespesa, IconeSaldo } from "./Icones";

/**
 * Intervalo de datas exibido ao lado dos títulos quando o modo é "total".
 * Vai da transação mais antiga à mais recente do período carregado.
 *
 * Como `transacoes` vem em ordem decrescente, o último item é o mais antigo
 * e o primeiro é o mais recente — exatamente como no layout original.
 */
function IntervaloPeriodo({ transacoes }) {
  const opcoes = { day: "2-digit", month: "2-digit" };

  return (
    <span className="card-periodo">
      {formatarDataBR(transacoes[transacoes.length - 1]?.data, opcoes)}
      &nbsp;–&nbsp;
      {formatarDataBR(transacoes[0]?.data, opcoes)}
    </span>
  );
}

/**
 * Cards de resumo financeiro: Receitas, Despesas e Saldo.
 *
 * O card de Saldo traz a alternância entre o saldo total e o saldo retroativo
 * a partir do dia de hoje (modoSaldo "total" x "atual"). As regras de cálculo
 * ficam no componente principal; aqui só exibimos.
 */
export default function ResumoCards({
  saldo,
  transacoes,
  modoSaldo,
  setModoSaldo,
  diaHoje,
}) {
  const mostrarIntervalo = modoSaldo === "total";

  return (
    <div className="cards">
      <div className="card card-receita">
        <div className="card-head">
          <span className="card-badge receita">
            <IconeReceita />
          </span>
          <span className="card-label">Receitas</span>
        </div>
        <p className="green card-value">R$ {saldo.receita.toFixed(2)}</p>
        {mostrarIntervalo && (
          <p className="card-sub">
            Período <IntervaloPeriodo transacoes={transacoes} />
          </p>
        )}
      </div>

      <div className="card card-despesa">
        <div className="card-head">
          <span className="card-badge despesa">
            <IconeDespesa />
          </span>
          <span className="card-label">Despesas</span>
        </div>
        <p className="red card-value">R$ {saldo.despesa.toFixed(2)}</p>
        {mostrarIntervalo && (
          <p className="card-sub">
            Período <IntervaloPeriodo transacoes={transacoes} />
          </p>
        )}
      </div>

      <div className="card card-saldo">
        <div className="card-head">
          <span className="card-badge saldo">
            <IconeSaldo />
          </span>
          <span className="card-label">Saldo</span>
        </div>
        <p className="balance card-value">R$ {saldo.saldo}</p>
        <div className="saldo-toggle">
          <label>
            <input
              type="checkbox"
              checked={modoSaldo === "atual"}
              onChange={(e) => {
                setModoSaldo(e.target.checked ? "atual" : "total");
              }}
            />
            Retroativo a partir do dia {diaHoje}
          </label>
        </div>
      </div>
    </div>
  );
}
