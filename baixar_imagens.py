#!/usr/bin/env python3
"""
Baixa as imagens originais das cartas do Spectromancer para a pasta 'imagens/'.
Uso (na mesma pasta do simulador.html):   python baixar_imagens.py

As imagens são salvas com o nome original do site (ex.: GoblinBerserkerBig.jpg).
O cartas.html já aceita esse nome. Para trocar por versões HD, basta salvar o novo
arquivo como NomeDaCarta.png / .jpg / .jpeg (ex.: GoblinBerserker.png) na pasta imagens/;
ele tem prioridade sobre o arquivo original "...Big.jpg".
"""
import os
import re
import sys
import time
import urllib.request

BASE = "https://spectromancer.com/img/cards/"
HERE = os.path.dirname(os.path.abspath(__file__))
HTML = os.path.join(HERE, "dados_cartas.js")
OUT = os.path.join(HERE, "imagens")

with open(HTML, encoding="utf-8") as f:
    src = f.read()

# pega a chave de imagem (2º argumento) de cada C(...), S(...) e X(...)
keys = sorted(set(re.findall(r"\b(?:cr|sp)\('[^']+','([A-Za-z0-9]+)'", src) + re.findall(r"\bab\('([A-Za-z0-9]+)'", src)))
os.makedirs(OUT, exist_ok=True)

ok = skipped = failed = 0
for k in keys:
    name = f"{k}Big.jpg"
    dest = os.path.join(OUT, name)
    if os.path.exists(dest):
        skipped += 1
        continue
    try:
        req = urllib.request.Request(BASE + name, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=30) as r, open(dest, "wb") as out:
            out.write(r.read())
        ok += 1
        print("ok     ", name)
    except Exception as e:
        failed += 1
        print("FALHOU ", name, "-", e, file=sys.stderr)
    time.sleep(0.2)  # gentil com o servidor

print(f"\nBaixadas: {ok} | já existiam: {skipped} | falharam: {failed} | total: {len(keys)}")
