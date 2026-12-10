"""
Autenticação por CHAVE e seleção de banco por usuário.

A cada requisição (antes de chegar na rota), a chave enviada no cabeçalho
``Authorization`` é resolvida para um usuário no banco de controle
(``control.py``):

- Em desenvolvimento, a chave de desenvolvimento entra como um admin sintético
  e usa sempre o banco ``financeiro.db``.
- Em produção, a chave precisa corresponder a um usuário ATIVO; ``g.DB`` passa
  a apontar para o banco daquele usuário e ``g.user`` carrega seus dados
  (inclusive se é admin e onde salva os dados — servidor/local).

Requisições ``OPTIONS`` (preflight de CORS) passam direto, sem validação.
Chaves inválidas resultam em ``403``.
"""

from flask import Blueprint, request, abort, g

from . import config
from . import control
from .database import preparar_banco

auth_bp = Blueprint("auth", __name__)


def _usuario_dev():
    """Usuário sintético de desenvolvimento (admin, banco de dev)."""
    return {
        "id": 0,
        "nome": "Dev",
        "admin": True,
        "db_name": config.BANCO_DESENVOLVIMENTO,
        "data_location": "servidor",
        "ativo": True,
        "migrado": True,
        "chave_last4": "dev",
    }


def definir_banco_por_token():
    """Valida a chave e define ``g.DB`` e ``g.user`` para a requisição atual."""
    if request.method == "OPTIONS":
        return

    chave = request.headers.get("Authorization")

    if config.em_desenvolvimento():
        if chave not in config.TOKENS_DESENVOLVIMENTO:
            abort(403)
        g.user = _usuario_dev()
        g.DB = config.BANCO_DESENVOLVIMENTO
        preparar_banco()
        return

    usuario = control.resolver_usuario(chave)
    if not usuario:
        abort(403)

    g.user = usuario
    g.DB = usuario["db_name"]
    preparar_banco()


@auth_bp.get("/auth/validate")
def auth_validate():
    """Endpoint usado pelo front para confirmar se a chave é aceita."""
    return {"ok": True}


@auth_bp.get("/auth/me")
def auth_me():
    """Dados do usuário logado (sem expor chave/hash)."""
    u = getattr(g, "user", None)
    if not u:
        abort(403)
    return {
        "id": u["id"],
        "nome": u["nome"],
        "admin": u["admin"],
        "data_location": u["data_location"],
        "migrado": u.get("migrado", False),
    }


def init_app(app):
    """Liga a verificação de chave ao ``before_request`` do app."""
    app.before_request(definir_banco_por_token)
    app.register_blueprint(auth_bp)
