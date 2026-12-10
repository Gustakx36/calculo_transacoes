export default function ModalCategoria({
  catNome,
  setCatNome,
  fileUpload,
  setFileUpload,
  catPermiteFilhos,
  setCatPermiteFilhos,
  catTemFundo,
  setCatTemFundo,
  catCorFundo,
  setCatCorFundo,
  aoSalvar,
  aoCancelar,
}) {
  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2>Criar Categoria</h2>

        <input
          className="input"
          placeholder="Nome"
          value={catNome}
          onChange={(e) => setCatNome(e.target.value)}
        />

        <div className="file-upload">
          <label className="file-label">
            <span className="icon">📁</span>
            <span className="text">
              {fileUpload ? fileUpload.name : "Escolher imagem"}
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFileUpload(e.target.files[0])}
            />
          </label>
        </div>

        <div className="saldo-toggle" style={{ marginBottom: "14px" }}>
          <label>
            <input
              type="checkbox"
              checked={!!catPermiteFilhos}
              onChange={(e) => setCatPermiteFilhos(e.target.checked)}
            />
            Permite sub-transações
          </label>
        </div>

        <div className="saldo-toggle" style={{ marginBottom: "8px" }}>
          <label>
            <input
              type="checkbox"
              checked={!!catTemFundo}
              onChange={(e) => setCatTemFundo(e.target.checked)}
            />
            Ícone tem fundo colorido
          </label>
        </div>

        {catTemFundo && (
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px" }}>
            <input
              type="color"
              value={catCorFundo || "#ffffff"}
              onChange={(e) => setCatCorFundo(e.target.value)}
              style={{ width: "48px", height: "36px", padding: "2px", border: "1px solid var(--border)", borderRadius: "6px", background: "var(--surface-soft)", cursor: "pointer" }}
            />
            <span style={{ fontSize: "0.85rem", color: "var(--text-dim)" }}>
              Cor do fundo: <span style={{ fontFamily: "var(--font-mono)", color: "var(--text)" }}>{catCorFundo || "#ffffff"}</span>
            </span>
            <div style={{ width: "28px", height: "28px", borderRadius: "6px", background: catCorFundo || "#ffffff", border: "1px solid var(--border)" }} />
          </div>
        )}

        <div className="modal-buttons">
          <button className="button" onClick={aoSalvar}>
            Salvar
          </button>
          <button className="button cancel" onClick={aoCancelar}>
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
