"""
Rotas de tipos de transação.

Os tipos definem se uma transação é uma ``receita`` ou uma ``despesa``.
São semeados automaticamente na criação das tabelas.
"""

from flask import Blueprint, jsonify

from ..database import get_db

tipos_transacao_bp = Blueprint("tipos_transacao", __name__)


@tipos_transacao_bp.route("/tipos-transacao", methods=["GET"])
def listar_tipos_transacao():
    """Retorna todos os tipos de transação disponíveis."""
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM tipos_transacao")
    rows = cursor.fetchall()

    return jsonify([dict(r) for r in rows])
