"""
Rotas de transações.

Concentra o CRUD de transações. O destaque é a listagem paginada por data:
além das transações a partir de ``data_inicio``, ela informa se ainda existem
transações mais antigas (para o botão "carregar mais") e devolve os totais
acumulados de tudo que veio *antes* do período carregado, para que o saldo
exibido continue correto mesmo sem trazer o histórico inteiro de uma vez.

Sub-transações (parent_id != NULL) são retornadas junto com as raízes mas
excluídas dos cálculos de paginação e saldo, pois são apenas desmembramentos
visuais da transação-pai.
"""

from flask import Blueprint, request, jsonify

from ..database import get_db

transacoes_bp = Blueprint("transacoes", __name__)


@transacoes_bp.route("/transacoes", methods=["POST"])
def criar_transacao():
    """Insere uma nova transação (raiz ou sub-transação) e devolve o registro criado."""
    data = request.json

    conn = get_db()
    cursor = conn.cursor()

    parent_id = data.get("parent_id")

    cursor.execute("""
        INSERT INTO transacoes
        (descricao, valor, tipo, categoria_id, data, parent_id)
        VALUES (?,?,?,?,?,?)
    """, (
        data["descricao"],
        data["valor"],
        data["tipo"],
        data["categoria_id"],
        data["data"],
        parent_id,
    ))

    conn.commit()

    id_criado = cursor.lastrowid

    return jsonify({
        "id": id_criado,
        "descricao": data["descricao"],
        "valor": data["valor"],
        "tipo": data["tipo"],
        "categoria_id": data["categoria_id"],
        "data": data["data"],
        "parent_id": parent_id,
    })


@transacoes_bp.route("/transacoes", methods=["GET"])
def listar_transacoes():
    """Lista transações a partir de ``data_inicio`` com metadados de paginação.

    Retorna:
    - ``dados``: transações (raízes + filhos) com data >= ``data_inicio``;
    - ``more``: se existe alguma transação-raiz anterior ao período carregado;
    - ``last_data``: data da transação-raiz imediatamente anterior ao período;
    - ``total_antes`` / ``despesas_antes`` / ``receitas_antes``: somatórios
      apenas das transações-raiz antes do período (sub-transações não contam
      para o saldo).
    """
    data_inicio = request.args.get("data_inicio")

    conn = get_db()
    cursor = conn.cursor()

    # Retorna transações do período + todos os filhos das raízes retornadas,
    # independente da data do filho (parcelas podem ter datas anteriores ao período).
    cursor.execute("""
        SELECT id, descricao, valor, tipo, data, categoria_id, parent_id
        FROM transacoes
        WHERE data >= ?
           OR parent_id IN (
               SELECT id FROM transacoes
               WHERE data >= ? AND parent_id IS NULL
           )
        ORDER BY data DESC
    """, (data_inicio, data_inicio))

    rows = cursor.fetchall()

    # Menor data das transações-RAIZ retornadas (paginação ignora filhos).
    raizes = [r for r in rows if r["parent_id"] is None]
    menor_data = raizes[-1]["data"] if raizes else data_inicio

    cursor.execute("""
        SELECT data FROM transacoes
        WHERE data < ? AND parent_id IS NULL
        ORDER BY data DESC
        LIMIT 1
    """, (menor_data,))

    row = cursor.fetchone()
    last_data = row["data"] if row else None
    more = last_data is not None

    cursor.execute("""
        SELECT
            SUM(CASE WHEN tipo = 'receita' THEN valor ELSE 0 END) -
            SUM(CASE WHEN tipo = 'despesa' THEN valor ELSE 0 END) AS total,
            SUM(CASE WHEN tipo = 'despesa' THEN valor ELSE 0 END) AS despesas_antes,
            SUM(CASE WHEN tipo = 'receita' THEN valor ELSE 0 END) AS receitas_antes
        FROM transacoes
        WHERE data < ? AND parent_id IS NULL
    """, (menor_data,))

    resultado = cursor.fetchone()
    total_antes = resultado["total"] if resultado["total"] else 0
    despesas_antes = resultado["despesas_antes"] if resultado["despesas_antes"] else 0
    receitas_antes = resultado["receitas_antes"] if resultado["receitas_antes"] else 0

    return jsonify({
        "dados": [dict(r) for r in rows],
        "more": more,
        "last_data": last_data,
        "total_antes": total_antes,
        "despesas_antes": despesas_antes,
        "receitas_antes": receitas_antes,
    })


@transacoes_bp.route("/transacoes/<int:id>", methods=["DELETE"])
def deletar_transacao(id):
    """Remove a transação informada e suas sub-transações (cascade)."""
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("DELETE FROM transacoes WHERE parent_id=?", (id,))
    cursor.execute("DELETE FROM transacoes WHERE id=?", (id,))
    conn.commit()

    return jsonify({"status": "transacao deletada"})


@transacoes_bp.route("/transacoes/<int:id>", methods=["PUT"])
def atualizar_transacao(id):
    """Atualiza todos os campos da transação informada, preservando parent_id."""
    data = request.json

    conn = get_db()
    cursor = conn.cursor()

    parent_id = data.get("parent_id")

    cursor.execute("""
        UPDATE transacoes
        SET descricao=?, valor=?, tipo=?, categoria_id=?, data=?, parent_id=?
        WHERE id=?
    """, (
        data["descricao"],
        data["valor"],
        data["tipo"],
        data["categoria_id"],
        data["data"],
        parent_id,
        id,
    ))

    conn.commit()

    return jsonify({"status": "transacao atualizada"})
