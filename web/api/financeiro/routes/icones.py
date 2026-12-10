"""
Rota de upload de ícones.

Recebe a imagem de uma categoria, gera um nome único baseado no horário atual
(em milissegundos), salva o arquivo na pasta de ícones e devolve o nome gerado
para que o front consiga referenciá-lo depois.
"""

import os
import time

from flask import Blueprint, request, jsonify

from .. import config

icones_bp = Blueprint("icones", __name__)

# Garante que a pasta de destino exista assim que o módulo é carregado.
os.makedirs(config.PASTA_UPLOAD_ICONES, exist_ok=True)


@icones_bp.route("/upload-icone", methods=["POST"])
def upload_icone():
    """Salva o ícone enviado e retorna o nome do arquivo gerado."""
    if "icone" not in request.files:
        return jsonify({"error": "Arquivo não enviado"}), 400

    file = request.files["icone"]

    if file.filename == "":
        return jsonify({"error": "Arquivo inválido"}), 400

    ext = os.path.splitext(file.filename)[1]
    nome = f"{int(time.time() * 1000)}{ext}"
    caminho = os.path.join(config.PASTA_UPLOAD_ICONES, nome)

    file.save(caminho)

    return jsonify({
        "path": f"{nome}"
    })
