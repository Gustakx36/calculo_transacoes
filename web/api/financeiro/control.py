"""
Banco de controle (gestão de usuários) + autenticação por chave.

Cada usuário tem uma CHAVE de acesso, guardada aqui apenas como hash SHA-256
(a chave em si aparece uma única vez, quando o admin a gera). O usuário aponta
para o seu próprio banco de dados (``<algo>.db``), preservando o isolamento de
dados do modelo antigo.

O banco de controle fica em ``config.CONTROL_DB`` (no mesmo diretório de
trabalho dos bancos de usuário). Na primeira execução ele é semeado com os
usuários de ``config.SEED_USERS`` para que quem já usa o sistema continue
entrando com a mesma chave e vendo os mesmos dados.
"""

import hashlib
import secrets
import sqlite3
import time

from flask import g

from . import config

# Cache em processo: hash da chave -> dict do usuário (ou None se inválida).
# Invalida inteiro a cada mudança de usuário (operações de admin são raras).
_cache = {}


def hash_chave(chave: str) -> str:
    """Hash SHA-256 (hex) da chave de acesso."""
    return hashlib.sha256(chave.strip().encode("utf-8")).hexdigest()


def gerar_chave() -> str:
    """Gera uma nova chave de acesso aleatória (prefixo + hex)."""
    return config.PREFIXO_CHAVE + secrets.token_hex(16)


def limpar_cache():
    """Esvazia o cache de resolução de chaves (após mudanças de usuário)."""
    _cache.clear()


# ---------------------------------------------------------------------------
# Conexão / schema
# ---------------------------------------------------------------------------
def get_control_db():
    """Conexão com o banco de controle para a requisição atual."""
    conn = g.get("control_conn")
    if conn is None:
        conn = sqlite3.connect(config.CONTROL_DB)
        conn.row_factory = sqlite3.Row
        g.control_conn = conn
        _garantir_schema(conn)
    return conn


def fechar_control(error=None):
    """Fecha a conexão do banco de controle no fim da requisição."""
    conn = g.pop("control_conn", None)
    if conn is not None:
        conn.close()


def _garantir_schema(conn):
    """Cria a tabela de usuários (se preciso) e semeia os usuários iniciais."""
    cur = conn.cursor()
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS usuarios (
            id            INTEGER PRIMARY KEY AUTOINCREMENT,
            nome          TEXT NOT NULL,
            admin         INTEGER NOT NULL DEFAULT 0,
            chave_hash    TEXT NOT NULL UNIQUE,
            chave_last4   TEXT,
            db_name       TEXT NOT NULL,
            data_location TEXT NOT NULL DEFAULT 'servidor',
            ativo         INTEGER NOT NULL DEFAULT 1,
            migrado       INTEGER NOT NULL DEFAULT 0,
            criado_por    TEXT,
            criado_em     TEXT
        )
        """
    )
    conn.commit()

    # Semeia os usuários iniciais (idempotente: ignora hash já existente).
    for chave, nome, admin, local in config.SEED_USERS:
        h = hash_chave(chave)
        existe = cur.execute(
            "SELECT 1 FROM usuarios WHERE chave_hash = ?", (h,)
        ).fetchone()
        if existe:
            continue
        cur.execute(
            """
            INSERT INTO usuarios
                (nome, admin, chave_hash, chave_last4, db_name, data_location,
                 ativo, migrado, criado_por, criado_em)
            VALUES (?,?,?,?,?,?,1,1,?,?)
            """,
            (
                nome,
                1 if admin else 0,
                h,
                chave[-4:],
                f"{chave}.db",
                local,
                "seed",
                _agora(),
            ),
        )
    conn.commit()


def _agora() -> str:
    return time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())


# ---------------------------------------------------------------------------
# Resolução / serialização
# ---------------------------------------------------------------------------
def _row_para_dict(row):
    return {
        "id": row["id"],
        "nome": row["nome"],
        "admin": bool(row["admin"]),
        "db_name": row["db_name"],
        "data_location": row["data_location"],
        "ativo": bool(row["ativo"]),
        "migrado": bool(row["migrado"]),
        "chave_last4": row["chave_last4"],
        "criado_por": row["criado_por"],
        "criado_em": row["criado_em"],
    }


def resolver_usuario(chave: str):
    """Resolve a chave para um usuário ATIVO (ou None). Usa cache."""
    if not chave:
        return None
    chave = chave.strip()
    if not chave or len(chave) > 200:
        return None

    h = hash_chave(chave)
    if h in _cache:
        return _cache[h]

    conn = get_control_db()
    row = conn.execute(
        "SELECT * FROM usuarios WHERE chave_hash = ? AND ativo = 1", (h,)
    ).fetchone()

    usuario = _row_para_dict(row) if row else None
    _cache[h] = usuario
    return usuario


# ---------------------------------------------------------------------------
# CRUD (usado pelas rotas de admin)
# ---------------------------------------------------------------------------
def listar_usuarios():
    """Lista todos os usuários (sem expor hash/chave)."""
    conn = get_control_db()
    rows = conn.execute(
        "SELECT * FROM usuarios ORDER BY admin DESC, nome COLLATE NOCASE"
    ).fetchall()
    return [_row_para_dict(r) for r in rows]


def criar_usuario(nome, data_location="servidor", admin=False, criado_por=None):
    """Cria um usuário com uma chave nova. Retorna (usuario_dict, chave)."""
    if data_location not in config.LOCAIS_DADOS:
        data_location = "servidor"

    chave = gerar_chave()
    h = hash_chave(chave)

    conn = get_control_db()
    cur = conn.cursor()
    cur.execute(
        """
        INSERT INTO usuarios
            (nome, admin, chave_hash, chave_last4, db_name, data_location,
             ativo, migrado, criado_por, criado_em)
        VALUES (?,?,?,?,?,?,1,0,?,?)
        """,
        (
            nome,
            1 if admin else 0,
            h,
            chave[-4:],
            "pendente",  # db_name definido abaixo com o id real
            data_location,
            criado_por,
            _agora(),
        ),
    )
    novo_id = cur.lastrowid
    db_name = f"u_{novo_id}.db"
    cur.execute("UPDATE usuarios SET db_name = ? WHERE id = ?", (db_name, novo_id))
    conn.commit()
    limpar_cache()

    row = conn.execute("SELECT * FROM usuarios WHERE id = ?", (novo_id,)).fetchone()
    return _row_para_dict(row), chave


def atualizar_usuario(user_id, nome=None, data_location=None, ativo=None):
    """Atualiza campos do usuário. Retorna o usuário atualizado (ou None)."""
    conn = get_control_db()
    row = conn.execute("SELECT * FROM usuarios WHERE id = ?", (user_id,)).fetchone()
    if not row:
        return None

    novo_nome = nome if nome else row["nome"]
    novo_local = (
        data_location
        if data_location in config.LOCAIS_DADOS
        else row["data_location"]
    )
    novo_ativo = row["ativo"] if ativo is None else (1 if ativo else 0)

    conn.execute(
        "UPDATE usuarios SET nome = ?, data_location = ?, ativo = ? WHERE id = ?",
        (novo_nome, novo_local, novo_ativo, user_id),
    )
    conn.commit()
    limpar_cache()

    row = conn.execute("SELECT * FROM usuarios WHERE id = ?", (user_id,)).fetchone()
    return _row_para_dict(row)


def rotacionar_chave(user_id):
    """Gera uma chave nova para o usuário (invalida a anterior). Retorna (usuario, chave)."""
    conn = get_control_db()
    row = conn.execute("SELECT * FROM usuarios WHERE id = ?", (user_id,)).fetchone()
    if not row:
        return None, None

    chave = gerar_chave()
    conn.execute(
        "UPDATE usuarios SET chave_hash = ?, chave_last4 = ? WHERE id = ?",
        (hash_chave(chave), chave[-4:], user_id),
    )
    conn.commit()
    limpar_cache()

    row = conn.execute("SELECT * FROM usuarios WHERE id = ?", (user_id,)).fetchone()
    return _row_para_dict(row), chave


def contar_admins_ativos():
    conn = get_control_db()
    r = conn.execute(
        "SELECT COUNT(*) AS n FROM usuarios WHERE admin = 1 AND ativo = 1"
    ).fetchone()
    return r["n"]


def buscar_usuario(user_id):
    conn = get_control_db()
    row = conn.execute("SELECT * FROM usuarios WHERE id = ?", (user_id,)).fetchone()
    return _row_para_dict(row) if row else None


def init_app(app):
    """Registra o fechamento da conexão de controle no teardown."""
    app.teardown_appcontext(fechar_control)
