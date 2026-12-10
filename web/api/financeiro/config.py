"""
Configurações centrais da aplicação.

Aqui ficam os valores que controlam o comportamento do backend dependendo
do ambiente (desenvolvimento x produção): tokens de acesso aceitos, nome do
banco usado em desenvolvimento e a pasta onde os ícones de categoria são
gravados.

Mantém exatamente os mesmos valores do código original, apenas centralizados
em um único lugar para ficar fácil de achar e ajustar.
"""

import os


def em_desenvolvimento() -> bool:
    """Indica se a aplicação está rodando em ambiente de desenvolvimento."""
    return os.getenv("FLASK_ENV") == "development"


# Token aceito quando o backend roda em modo de desenvolvimento.
TOKENS_DESENVOLVIMENTO = ["development-token"]

# Em desenvolvimento todas as requisições caem sempre neste banco.
BANCO_DESENVOLVIMENTO = "financeiro.db"

# Tokens aceitos em produção (modelo antigo, mantido só como referência de
# semente). Cada token vira o nome do seu próprio banco ("<token>.db").
TOKENS_PRODUCAO = ["9851203007", "696996"]

# Pasta (montada via volume do Docker) onde os ícones enviados são salvos.
PASTA_UPLOAD_ICONES = "/frontend-public/icon"

# ---------------------------------------------------------------------------
# Autenticação por CHAVE + gestão de usuários (banco de controle)
# ---------------------------------------------------------------------------
# Banco central (fica no mesmo diretório de trabalho dos bancos de usuário,
# /var/lib/calculo_transacoes em produção). Guarda a tabela de usuários:
# cada chave de acesso fica só como hash SHA-256; a chave em si aparece uma
# única vez, quando o admin a gera.
CONTROL_DB = "_control.db"

# Usuários semeados na primeira execução, para que quem já usa o sistema
# continue entrando com a MESMA chave e vendo os MESMOS dados (<chave>.db).
# Formato: (chave, nome, admin, data_location). O admin é o dono (gustavo).
SEED_USERS = [
    ("9851203007", "Gustavo", True, "servidor"),
    ("696996", "Amigo", False, "servidor"),
]

# Prefixo das chaves geradas para novos usuários.
PREFIXO_CHAVE = "ct_"

# Locais de dados válidos por usuário.
#   servidor → dados no servidor (acessa no web e no app)
#   local    → dados só no celular (app); no web fica apenas de visualização
LOCAIS_DADOS = ("servidor", "local")
