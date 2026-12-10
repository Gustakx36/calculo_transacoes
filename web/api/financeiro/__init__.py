"""
Fábrica da aplicação Flask.

``create_app`` monta a aplicação juntando as peças:
- CORS liberado para os cabeçalhos usados pelo front;
- ciclo de vida do banco (fechamento automático de conexão);
- autenticação/seleção de banco por token (``before_request``);
- todas as rotas de recursos (categorias, tipos, transações, saldo, ícones).
"""

from flask import Flask
from flask_cors import CORS

from . import database
from . import control
from . import auth
from . import routes


def create_app():
    """Cria e configura a aplicação Flask."""
    app = Flask(__name__)
    CORS(app, allow_headers=["Content-Type", "Authorization"])

    database.init_app(app)
    control.init_app(app)
    auth.init_app(app)
    routes.init_app(app)

    return app
