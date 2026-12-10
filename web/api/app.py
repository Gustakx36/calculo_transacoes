"""
Ponto de entrada do backend.

Cria a aplicação através da fábrica ``create_app`` e a expõe em ``app`` para
que tanto ``python app.py`` (produção) quanto ``flask run`` (desenvolvimento,
via ``FLASK_APP=app.py``) consigam inicializá-la.
"""

from financeiro import create_app

app = create_app()


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
