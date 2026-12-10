import { Fragment } from "react";
import { formatarDataBR } from "../utils/datas";

const ICONE_PADRAO = "/icon/not_found/8480293.png";

const ESTILO_ICONE = {
  width: "50px",
  height: "50px",
  objectFit: "contain",
  borderRadius: "5px",
};

const ESTILO_ICONE_FILHO = {
  width: "35px",
  height: "35px",
  objectFit: "contain",
  borderRadius: "4px",
  margin: "3px",
};

export default function LinhaTransacao({
  linha,
  isWide,
  mostrarMensal,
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
  const {
    t,
    index,
    categoriaEncontrada,
    dateView,
    class_,
    mudouData,
    selecionado,
    idTemp,
    igualDiaAnterior,
    igualDiaDepois,
    existeMesmoDiaDepois,
    total,
    totalMensal,
    dataMesInicio,
    dataMesFim,
    filhos,
    expandido,
  } = linha;

  const mostrarTotais =
    !selecionado &&
    ((igualDiaAnterior && !igualDiaDepois) ||
      (!igualDiaAnterior && !igualDiaDepois) ||
      !existeMesmoDiaDepois);

  const mostrarData =
    (!igualDiaAnterior && igualDiaDepois) ||
    (!igualDiaAnterior && !igualDiaDepois);

  const opcoesMes = { day: "2-digit", month: "2-digit", year: "2-digit" };
  const temFilhos = filhos && filhos.length > 0;

  const totalDesp = filhos.reduce((s, { t: f }) => f.tipo === "despesa" ? s + f.valor : s, 0);
  const totalRec  = filhos.reduce((s, { t: f }) => f.tipo === "receita" ? s + f.valor : s, 0);
  const liquido   = Math.round((totalDesp - totalRec) * 100) / 100;
  const bate      = Math.abs(liquido - t.valor) < 0.05;

  return (
    <Fragment key={`${t.id}-${forceKey}`}>
      {mudouData && (
        <div style={{ display: "flex", justifyContent: "start", marginTop: "1.5rem" }}>
          <span style={{ fontSize: "0.7em" }}>
            (
            {formatarDataBR(dataMesInicio, opcoesMes)}
            &nbsp;até&nbsp;
            {formatarDataBR(dataMesFim, opcoesMes)}
            )
          </span>
        </div>
      )}

      <div
        ref={registrarRef(t.id)}
        data-id={t.id}
        className={`transaction-row ${mudouData ? "mes-novo" : ""} ${class_} ${
          selecionado ? "selecionado" : ""
        } ${highlightId === t.id || idTemp ? "blink" : ""}`}
        id={`transection-${index}`}
      >
        <span
          className="transaction-icon"
          onClick={
            !isWide && !selecionado
              ? () => aoClicarIcone(index, t.descricao)
              : undefined
          }
          style={{
            cursor: !isWide && !selecionado ? "pointer" : "default",
            background: categoriaEncontrada?.tem_fundo ? categoriaEncontrada.cor_fundo : "transparent",
            borderRadius: categoriaEncontrada?.tem_fundo ? "8px" : "0",
            padding: categoriaEncontrada?.tem_fundo ? "4px" : "0",
          }}
        >
          {categoriaEncontrada ? (
            <img
              src={"/icon/" + categoriaEncontrada.icone_path}
              alt={categoriaEncontrada.nome}
              style={ESTILO_ICONE}
            />
          ) : (
            <img src={ICONE_PADRAO} alt="not_found" style={ESTILO_ICONE} />
          )}
        </span>

        <div className="transaction-right">
          <span
            className="transaction-value saldo-dia"
            style={{ color: t.tipo === "receita" ? "var(--mint)" : "var(--coral)" }}
          >
            {t.tipo === "receita" ? "+ R$ " : "- R$ "} {t.valor.toFixed(2)}
            {mostrarTotais && (
              <>
                <span
                  style={{
                    fontSize: "0.7em",
                    backgroundColor: total < 0 ? "var(--coral-soft)" : "var(--mint-soft)",
                    color: total < 0 ? "var(--coral)" : "var(--mint)",
                  }}
                >
                  Total : R$ {total.toFixed(2)}
                </span>

                {mostrarMensal && (
                  <span
                    style={{
                      fontSize: "0.7em",
                      backgroundColor:
                        totalMensal < 0 ? "rgba(255,207,92,0.18)" : "var(--cyan-soft)",
                      color: totalMensal < 0 ? "var(--amber)" : "var(--cyan)",
                    }}
                  >
                    Mensal : R$ {totalMensal.toFixed(2)}
                  </span>
                )}
              </>
            )}
          </span>

          <button className="edit-button" onClick={() => aoEditar(t)}>
            ✏️
          </button>

          <button className="delete-button" onClick={() => aoDeletar(t.id)}>
            🗑️
          </button>

          <button className="copy-button" onClick={() => aoCopiar(t)}>
            📰
          </button>

          <div className="row-acoes-extras">
            {!idTemp && categoriaEncontrada?.permite_filhos ? (
              <button
                className="add-filho-btn"
                title="Adicionar sub-transação"
                onClick={() => aoAdicionarFilho(t)}
              >
                +
              </button>
            ) : null}

            {(temFilhos || (!idTemp && filhos !== undefined)) && temFilhos && (
              <button
                className={`expand-btn ${bate ? 'bateColorGreen' : 'bateColorRed'}`}
                title={expandido ? "Recolher" : "Expandir sub-transações"}
                onClick={() => aoToggleExpandir(t.id)}
              >
                {expandido ? "▼" : "▶"}{filhos.length}
              </button>
            )}
          </div>

          <span
            className="transaction-date"
            style={{ fontWeight: "bold", cursor: "pointer" }}
            data-id={t.id}
            onDoubleClick={aoDuploClique}
          >
            {mostrarData ? dateView : "•"}
          </span>
        </div>

        {isWide && (
          <span
            className="transaction-desc-wrapper"
            data-tooltip={t.descricao}
            data-id={t.id}
            onDoubleClick={aoDuploClique}
            style={{ cursor: "pointer" }}
          >
            <span className="transaction-desc">{t.descricao}</span>
          </span>
        )}
      </div>

      {expandido && temFilhos && (
        <div className="sub-lista">
          {(() => {
            return (
              <div className="sub-resumo">
                <span className="sub-resumo-item">
                  <span style={{ color: "var(--coral)" }}>Despesas</span>
                  &nbsp;R$ {totalDesp.toFixed(2)}
                </span>
                {totalRec > 0 && (
                  <span className="sub-resumo-item">
                    <span style={{ color: "var(--mint)" }}>Créditos</span>
                    &nbsp;R$ {totalRec.toFixed(2)}
                  </span>
                )}
                <span className="sub-resumo-item">
                  <span style={{ color: "var(--cyan)" }}>Líquido</span>
                  &nbsp;R$ {liquido.toFixed(2)}
                </span>
                <span
                  className="sub-resumo-badge"
                  style={{
                    background: bate ? "var(--mint-soft)" : "var(--coral-soft)",
                    color: bate ? "var(--mint)" : "var(--coral)",
                  }}
                >
                  {bate ? "✓ bate" : `Δ ${(liquido - t.valor).toFixed(2)}`}
                </span>
              </div>
            );
          })()}
          {filhos.map(({ t: filho, categoriaEncontrada: catFilho }) => {
            const idFilhoTemp = /^temp/.test(filho.id);
            return (
              <div
                key={filho.id}
                ref={registrarRef(filho.id)}
                className={`sub-row ${
                  highlightId === filho.id || idFilhoTemp ? "blink" : ""
                }`}
                data-id={filho.id}
              >
                <div className="sub-row-top">
                  <span
                    className="sub-icon"
                    style={{
                      background: catFilho?.tem_fundo ? catFilho.cor_fundo : "transparent",
                      borderRadius: catFilho?.tem_fundo ? "6px" : "0",
                      padding: catFilho?.tem_fundo ? "3px" : "0",
                    }}
                  >
                    {catFilho ? (
                      <img
                        src={"/icon/" + catFilho.icone_path}
                        alt={catFilho.nome}
                        style={ESTILO_ICONE_FILHO}
                      />
                    ) : (
                      <img src={ICONE_PADRAO} alt="not_found" style={ESTILO_ICONE_FILHO} />
                    )}
                  </span>

                  <span className="sub-desc">{filho.descricao}</span>
                </div>

                <div className="sub-row-bottom">
                  <span className="sub-data">
                    {new Date(filho.data + "T12:00:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}
                  </span>

                  <span
                    className="sub-valor"
                    style={{
                      color: filho.tipo === "receita" ? "var(--mint)" : "var(--coral)",
                    }}
                  >
                    {filho.tipo === "receita" ? "+" : "-"} R$ {filho.valor.toFixed(2)}
                  </span>

                  <button className="edit-button" onClick={() => aoEditar(filho)}>
                    ✏️
                  </button>

                  <button className="delete-button" onClick={() => aoDeletar(filho.id)}>
                    🗑️
                  </button>

                  {!idFilhoTemp && (
                    <button className="copy-button" title="Duplicar sub-transação" onClick={() => aoCopiarFilho(filho)}>
                      📰
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Fragment>
  );
}
