import { mascararMoeda } from "../utils/moeda";

export default function ModalTransacao({
  editLable,
  editDescricao,
  setEditDescricao,
  editValor,
  setEditValor,
  valores,
  handleChange,
  editTipo,
  setEditTipo,
  editCategoria,
  setEditCategoria,
  editData,
  setEditData,
  tiposTransacao,
  categorias,
  aoSalvar,
  aoCancelar,
  editParentDescricao,
  mostrarRepeticao = false,
  repeticoes = "",
  setRepeticoes,
  previewRepeticao = [],
}) {
  const ehSubTransacao = editLable === "Sub-Transação";

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2>{editLable === "Sub-Transação" ? "Nova Sub-Transação" : `${editLable} Transação`}</h2>

        {ehSubTransacao && editParentDescricao && (
          <div className="sub-modal-info">
            Vinculada a: <strong>{editParentDescricao}</strong>
          </div>
        )}

        <input
          className="input"
          placeholder="Descrição"
          value={editDescricao}
          onChange={(e) => setEditDescricao(e.target.value)}
        />

        <input
          className="input"
          placeholder="0,00"
          inputMode="numeric"
          value={editValor}
          onChange={(e) => setEditValor(mascararMoeda(e.target.value))}
        />

        {editLable === "Editar" &&
          valores.map((valor, index) => (
            <input
              key={index}
              className="input"
              placeholder="Somar"
              inputMode="numeric"
              value={valor}
              onChange={(e) => handleChange(index, mascararMoeda(e.target.value))}
            />
          ))}

        <select
          className="input"
          value={editTipo}
          onChange={(e) => setEditTipo(e.target.value)}
        >
          {tiposTransacao.map((t) => (
            <option key={t.id} value={t.nome}>
              {t.text}
            </option>
          ))}
        </select>

        <select
          className="input"
          value={editCategoria}
          onChange={(e) => setEditCategoria(e.target.value)}
        >
          {categorias.map((c) => (
            <option key={c.id} value={c.nome}>
              {c.nome}
            </option>
          ))}
        </select>

        <input
          className="input"
          type="date"
          value={editData}
          onChange={(e) => setEditData(e.target.value)}
        />

        {mostrarRepeticao && (
          <div className="repeticao-box">
            <label className="repeticao-label">Repetir até (nº)</label>
            <input
              className="input"
              placeholder="Ex.: 10"
              type="number"
              min="1"
              value={repeticoes}
              onChange={(e) => setRepeticoes(e.target.value)}
            />

            {previewRepeticao.length > 1 && (
              <div className="repeticao-preview">
                <span className="repeticao-preview-tit">
                  {previewRepeticao.length} transações:
                </span>
                <ul>
                  {previewRepeticao.slice(0, 3).map((o, i) => (
                    <li key={i}>
                      {o.descricao} · {o.data.split("-").reverse().join("/")}
                    </li>
                  ))}
                  {previewRepeticao.length > 4 && <li>…</li>}
                  {previewRepeticao.length > 3 && (
                    <li>
                      {previewRepeticao[previewRepeticao.length - 1].descricao} ·{" "}
                      {previewRepeticao[previewRepeticao.length - 1].data
                        .split("-")
                        .reverse()
                        .join("/")}
                    </li>
                  )}
                </ul>
              </div>
            )}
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
