"""
Rota de saldo.

Calcula, direto no banco, o total de receitas, o total de despesas e o saldo
geral (receita - despesa) considerando todas as transações.
"""

from flask import Blueprint, jsonify

from ..database import get_db

saldo_bp = Blueprint("saldo", __name__)


@saldo_bp.route("/saldo", methods=["GET"])
def saldo():
    """Retorna receita total, despesa total e saldo geral."""
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("""
    SELECT
        SUM(CASE WHEN tipo='receita' THEN valor ELSE 0 END) receita,
        SUM(CASE WHEN tipo='despesa' THEN valor ELSE 0 END) despesa
    FROM transacoes
    """)

    row = cursor.fetchone()

    receita = row["receita"] or 0
    despesa = row["despesa"] or 0

    return jsonify({
        "receita": receita,
        "despesa": despesa,
        "saldo": receita - despesa
    })
