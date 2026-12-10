const ICONE_PADRAO = "/icon/not_found/8480293.png";

export default function ModalSelecionarPai({ candidatos, categorias, subTransacao, aoCancelar, aoSelecionar }) {
  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2>Duplicar em qual transação?</h2>

        {subTransacao && (
          <div className="sub-modal-info" style={{ marginBottom: 16 }}>
            Duplicando: <strong>{subTransacao.descricao}</strong>
            &nbsp;·&nbsp;
            <span style={{ color: subTransacao.tipo === "receita" ? "var(--mint)" : "var(--coral)" }}>
              R$ {subTransacao.valor.toFixed(2)}
            </span>
          </div>
        )}

        {candidatos.length === 0 ? (
          <p style={{ color: "var(--text-dim)", fontSize: "0.9rem", marginBottom: 16 }}>
            Nenhuma transação compatível encontrada.
          </p>
        ) : (
          <div className="selecionar-pai-lista">
            {candidatos.map((t) => {
              const cat = categorias.find((c) => c.id === t.categoria_id);
              return (
                <button key={t.id} className="selecionar-pai-item" onClick={() => aoSelecionar(t)}>
                  <span className="selecionar-pai-icone">
                    <img
                      src={cat ? "/icon/" + cat.icone_path : ICONE_PADRAO}
                      alt={cat?.nome || ""}
                      style={{ width: 28, height: 28, objectFit: "contain", borderRadius: 4 }}
                    />
                  </span>
                  <span className="selecionar-pai-desc">{t.descricao}</span>
                  <span className="selecionar-pai-data">
                    {new Date(t.data + "T12:00:00").toLocaleDateString("pt-BR", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "2-digit",
                    })}
                  </span>
                  <span
                    className="selecionar-pai-valor"
                    style={{ color: t.tipo === "receita" ? "var(--mint)" : "var(--coral)" }}
                  >
                    R$ {t.valor.toFixed(2)}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <div className="modal-buttons">
          <button className="button cancel" onClick={aoCancelar}>
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
