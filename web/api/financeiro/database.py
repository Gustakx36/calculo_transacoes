"""
Camada de acesso ao banco de dados (SQLite).

Responsável por:
- abrir e reaproveitar uma conexão por requisição (guardada em ``flask.g``);
- fechar a conexão automaticamente quando a requisição termina;
- criar o arquivo ``.db`` na primeira vez que ele for necessário;
- criar as tabelas (apenas se ainda não existirem) e popular os tipos
  de transação padrão.

O banco usado em cada requisição é definido por ``g.DB`` (preenchido na
etapa de autenticação, em ``auth.py``).
"""

import os
import sqlite3

from flask import g


def get_db():
    """Retorna a conexão SQLite da requisição atual, criando-a se preciso."""
    conn = g.get("conn")

    if conn is None:
        conn = sqlite3.connect(g.DB)
        conn.row_factory = sqlite3.Row
        g.conn = conn

    return conn


def fechar_conexao(error=None):
    """Fecha a conexão ao final da requisição (registrado no teardown)."""
    conn = g.pop("conn", None)

    if conn is not None:
        conn.close()


def criar_arquivo_db():
    """Cria o arquivo do banco caso ele ainda não exista."""
    if not hasattr(g, "DB"):
        return  # Sem banco definido, não há o que criar.

    if not os.path.exists(g.DB):
        # Apenas conectar já cria o arquivo automaticamente.
        conn = sqlite3.connect(g.DB)
        conn.close()


def criar_tabelas():
    """Cria as tabelas (se não existirem) e semeia os tipos de transação.

    Usa ``g.tabelas_ok`` para garantir que isso rode no máximo uma vez por
    requisição, evitando trabalho repetido.
    """
    if getattr(g, "tabelas_ok", False):
        return

    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS categorias (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT,
        tipo TEXT,
        icone_path TEXT,
        permite_filhos INTEGER DEFAULT 0,
        tem_fundo INTEGER DEFAULT 0,
        cor_fundo TEXT DEFAULT NULL
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS tipos_transacao (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS transacoes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        descricao TEXT,
        valor REAL,
        tipo TEXT,
        categoria_id INTEGER,
        data TEXT,
        parent_id INTEGER REFERENCES transacoes(id)
    )
    """)

    cursor.execute("INSERT OR IGNORE INTO tipos_transacao (id, nome) VALUES (1,'receita')")
    cursor.execute("INSERT OR IGNORE INTO tipos_transacao (id, nome) VALUES (2,'despesa')")

    conn.commit()

    # Migrações em bancos existentes (falha silenciosa se a coluna já existir).
    for ddl in [
        "ALTER TABLE transacoes ADD COLUMN parent_id INTEGER",
        "ALTER TABLE categorias ADD COLUMN permite_filhos INTEGER DEFAULT 0",
        "ALTER TABLE categorias ADD COLUMN tem_fundo INTEGER DEFAULT 0",
        "ALTER TABLE categorias ADD COLUMN cor_fundo TEXT DEFAULT NULL",
    ]:
        try:
            cursor.execute(ddl)
            conn.commit()
        except Exception:
            pass

    g.tabelas_ok = True


def preparar_banco():
    """Garante que o arquivo e as tabelas existam antes de atender a rota."""
    criar_arquivo_db()
    criar_tabelas()


def init_app(app):
    """Registra o fechamento automático da conexão no ciclo de vida do app."""
    app.teardown_appcontext(fechar_conexao)
