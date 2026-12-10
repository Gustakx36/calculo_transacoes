import SaldoAnteriorCard from "./SaldoAnteriorCard";
import LinhaTransacao from "./LinhaTransacao";

export default function ListaTransacoes({
  categorias,
  filtroCategoria,
  setFiltroCategoria,
  filtroTexto,
  setFiltroTexto,
  mostrarMensal,
  setMostrarMensal,
  transacoesFiltradas,
  linhas,
  dataFinal,
  loadingDataInicio,
  totalAntes,
  receitasAntes,
  despesasAntes,
  dataInicio,
  aoCarregarMais,
  isWide,
  highlightId,
  forceKey,
  registrarRef,
  aoDuploClique,
  aoClicarIcone,
  aoEditar,
  aoCopiar,
  aoDeletar,
  aoToggleExpandir,
  aoAdicionarFilho,
  aoCopiarFilho,
}) {
  return (
    <div className="panel">
      <h2>📄 Transações</h2>

      <div className="transaction-filters">
        <input
          className="input"
          type="text"
          placeholder="Buscar transação..."
          value={filtroTexto}
          onChange={(e) => setFiltroTexto(e.target.value)}
        />

        <select
          className="input"
          value={filtroCategoria}
          onChange={(e) => setFiltroCategoria(e.target.value)}
        >
          <option value="todas">Todas categorias</option>
          {categorias.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nome}
            </option>
          ))}
        </select>

        <div className="monthly-chip-wrapper">
          <button
            type="button"
            className={`monthly-chip-button ${mostrarMensal ? "active" : ""}`}
            onClick={() => setMostrarMensal((prev) => !prev)}
            onMouseDown={(e) => e.preventDefault()}
            aria-pressed={mostrarMensal}
          >
            Mostrar mensal
          </button>
        </div>
      </div>

      {transacoesFiltradas.length === 0 && <p>Nenhuma transação ainda.</p>}

      <div className="lista-transaction">
        {dataFinal && !loadingDataInicio && (
          <button className="more" disabled={loadingDataInicio} onClick={aoCarregarMais}>
            ...
          </button>
        )}

        {loadingDataInicio && <div className="spinner"></div>}

        {dataFinal && !loadingDataInicio && (
          <SaldoAnteriorCard
            totalAntes={totalAntes}
            receitasAntes={receitasAntes}
            despesasAntes={despesasAntes}
            dataInicio={dataInicio}
          />
        )}

        {linhas.map((linha) => (
          <LinhaTransacao
            key={`${linha.t.id}-${forceKey}`}
            linha={linha}
            isWide={isWide}
            mostrarMensal={mostrarMensal}
            highlightId={highlightId}
            forceKey={forceKey}
            registrarRef={registrarRef}
            aoDuploClique={aoDuploClique}
            aoClicarIcone={aoClicarIcone}
            aoEditar={aoEditar}
            aoCopiar={aoCopiar}
            aoDeletar={aoDeletar}
            aoToggleExpandir={aoToggleExpandir}
            aoAdicionarFilho={aoAdicionarFilho}
            aoCopiarFilho={aoCopiarFilho}
          />
        ))}
      </div>
    </div>
  );
}
