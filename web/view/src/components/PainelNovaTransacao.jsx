import {
  IconeDescricao,
  IconeTag,
  IconeLista,
  IconeGrid,
  IconeCalendario,
} from "./Icones";
import { mascararMoeda } from "../utils/moeda";

/**
 * Painel "Nova Transação".
 *
 * Formulário de criação rápida (descrição, valor, tipo, categoria e data) com
 * o botão Adicionar, além do atalho para abrir o modal de nova categoria.
 * Enquanto uma transação está sendo enviada, exibe um overlay com spinner.
 *
 * Cada campo tem um ícone à esquerda (igual ao layout de referência). Todo o
 * estado e as validações permanecem no componente principal.
 */
export default function PainelNovaTransacao({
  descricao,
  setDescricao,
  valor,
  setValor,
  tipo,
  setTipo,
  categoria,
  setCategoria,
  data,
  setData,
  tiposTransacao,
  categorias,
  loadingNewTransection,
  aoAdicionar,
  aoAbrirModalCategoria,
}) {
  return (
    <div className="panel rel">
      {loadingNewTransection && (
        <div className="overlay">
          <div className="spinner"></div>
        </div>
      )}
      <h2>+ Nova Transação</h2>

      <div className="field fade-up">
        <span className="field-icon">
          <IconeDescricao width={18} height={18} />
        </span>
        <input
          className="input with-icon"
          placeholder="Descrição"
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
        />
      </div>

      <div className="field fade-up">
        <span className="field-icon">
          <IconeTag width={18} height={18} />
        </span>
        <input
          className="input with-icon"
          placeholder="0,00"
          value={valor}
          inputMode="numeric"
          onChange={(e) => setValor(mascararMoeda(e.target.value))}
        />
        <span className="field-suffix">R$</span>
      </div>

      <div className="field fade-up">
        <span className="field-icon">
          <IconeLista width={18} height={18} />
        </span>
        <select
          className="input with-icon"
          value={tipo}
          onChange={(e) => setTipo(e.target.value)}
        >
          <option value="">Selecione o tipo</option>
          {tiposTransacao.map((t) => (
            <option key={t.id} value={t.nome}>
              {t.text}
            </option>
          ))}
        </select>
      </div>

      <div className="field fade-up">
        <span className="field-icon">
          <IconeGrid width={18} height={18} />
        </span>
        <select
          className="input with-icon"
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
        >
          <option value="">Selecione a categoria</option>
          {categorias.map((c) => (
            <option key={c.id} value={c.nome}>
              {c.nome}
            </option>
          ))}
        </select>
      </div>

      <div className="field fade-up">
        <span className="field-icon">
          <IconeCalendario width={18} height={18} />
        </span>
        <input
          className="input with-icon"
          type="date"
          value={data}
          onChange={(e) => setData(e.target.value)}
        />
      </div>

      <button className="button fade-up" onClick={aoAdicionar}>
        + Adicionar
      </button>

      <div className="linha-divisao"></div>

      <button onClick={aoAbrirModalCategoria}>+ Categoria</button>
    </div>
  );
}
