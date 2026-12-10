"""
Rotas de administração de usuários (somente admin).

O admin (ex.: o dono do sistema) pode listar, criar, editar e revogar
usuários, além de definir onde cada um salva os dados (servidor/local) e
gerar/rotacionar a chave de acesso. A chave só é devolvida UMA vez, no
momento em que é gerada.
"""

from flask import Blueprint, request, jsonify, abort, g

from .. import control

admin_bp = Blueprint("admin", __name__)


def _exigir_admin():
    u = getattr(g, "user", None)
    if not u or not u.get("admin"):
        abort(403)
    return u


@admin_bp.get("/admin/usuarios")
def listar():
    _exigir_admin()
    return jsonify(control.listar_usuarios())


@admin_bp.post("/admin/usuarios")
def criar():
    _exigir_admin()
    data = request.json or {}

    nome = (data.get("nome") or "").strip()
    if not nome:
        return jsonify({"erro": "Informe o nome do usuário."}), 400

    data_location = data.get("data_location", "servidor")
    admin = bool(data.get("admin", False))

    usuario, chave = control.criar_usuario(
        nome=nome,
        data_location=data_location,
        admin=admin,
        criado_por=g.user.get("nome"),
    )
    # A chave só existe nesta resposta.
    return jsonify({"usuario": usuario, "chave": chave}), 201


@admin_bp.patch("/admin/usuarios/<int:user_id>")
def atualizar(user_id):
    admin = _exigir_admin()
    data = request.json or {}

    alvo = control.buscar_usuario(user_id)
    if not alvo:
        return jsonify({"erro": "Usuário não encontrado."}), 404

    # Não deixar o admin se desativar nem derrubar o último admin ativo.
    if "ativo" in data and not data["ativo"]:
        if user_id == admin["id"]:
            return jsonify({"erro": "Você não pode desativar a si mesmo."}), 400
        if alvo["admin"] and control.contar_admins_ativos() <= 1:
            return jsonify({"erro": "Não é possível desativar o último admin."}), 400

    usuario = control.atualizar_usuario(
        user_id,
        nome=data.get("nome"),
        data_location=data.get("data_location"),
        ativo=data.get("ativo"),
    )
    return jsonify(usuario)


@admin_bp.post("/admin/usuarios/<int:user_id>/rotacionar-chave")
def rotacionar(user_id):
    _exigir_admin()
    usuario, chave = control.rotacionar_chave(user_id)
    if not usuario:
        return jsonify({"erro": "Usuário não encontrado."}), 404
    return jsonify({"usuario": usuario, "chave": chave})


@admin_bp.delete("/admin/usuarios/<int:user_id>")
def revogar(user_id):
    admin = _exigir_admin()

    alvo = control.buscar_usuario(user_id)
    if not alvo:
        return jsonify({"erro": "Usuário não encontrado."}), 404
    if user_id == admin["id"]:
        return jsonify({"erro": "Você não pode revogar a si mesmo."}), 400
    if alvo["admin"] and control.contar_admins_ativos() <= 1:
        return jsonify({"erro": "Não é possível revogar o último admin."}), 400

    # Revogação = desativar (preserva os dados do banco do usuário).
    control.atualizar_usuario(user_id, ativo=False)
    return jsonify({"status": "revogado"})
