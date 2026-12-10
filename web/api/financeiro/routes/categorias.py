"""
Rotas de categorias.

Categorias são os "donos" do ícone exibido em cada transação (ex.: Nubank,
Itaú, Salário). Aqui é possível listar todas e cadastrar uma nova.
"""

from flask import Blueprint, request, jsonify

from ..database import get_db

categorias_bp = Blueprint("categorias", __name__)


@categorias_bp.route("/categorias", methods=["GET"])
def listar_categorias():
    """Retorna todas as categorias cadastradas."""
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM categorias")
    rows = cursor.fetchall()

    return jsonify([dict(r) for r in rows])


@categorias_bp.route("/add-categorias", methods=["POST"])
def criar_categoria():
    """Cadastra uma nova categoria com nome e caminho do ícone."""
    data = request.json

    nome = data["nome"]
    icone = data.get("icone_path")
    permite_filhos = 1 if data.get("permite_filhos") else 0
    tem_fundo = 1 if data.get("tem_fundo") else 0
    cor_fundo = data.get("cor_fundo") or None

    conn = get_db()
    conn.execute(
        "INSERT INTO categorias (nome, tipo, icone_path, permite_filhos, tem_fundo, cor_fundo) VALUES (?, ?, ?, ?, ?, ?)",
        (nome, "", icone, permite_filhos, tem_fundo, cor_fundo)
    )
    conn.commit()

    return {"success": True}
