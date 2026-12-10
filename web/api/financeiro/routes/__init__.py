"""
Agrupa e registra todos os blueprints de rotas da aplicação.

Centralizar o registro aqui mantém a função de criação do app (``create_app``)
limpa: basta chamar ``rotas.init_app(app)`` para plugar todas as rotas.
"""

from .categorias import categorias_bp
from .tipos_transacao import tipos_transacao_bp
from .transacoes import transacoes_bp
from .saldo import saldo_bp
from .icones import icones_bp
from .admin import admin_bp


def init_app(app):
    """Registra os blueprints de todos os recursos no app."""
    app.register_blueprint(categorias_bp)
    app.register_blueprint(tipos_transacao_bp)
    app.register_blueprint(transacoes_bp)
    app.register_blueprint(saldo_bp)
    app.register_blueprint(icones_bp)
    app.register_blueprint(admin_bp)
