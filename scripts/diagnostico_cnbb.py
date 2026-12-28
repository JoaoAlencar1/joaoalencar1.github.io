
import json
import urllib.request
from html.parser import HTMLParser

URL = "https://liturgia.santaigreja-minecraft.com/?data=2026-12-27"

req = urllib.request.Request(
    URL,
    headers={
        "User-Agent": "Mozilla/5.0"
    }
)

print("Consultando a página da liturgia...")

try:
    with urllib.request.urlopen(req, timeout=30) as resposta:
        html = resposta.read().decode("utf-8", errors="replace")

    print("Acesso à página: OK")
    print("Tamanho do HTML:", len(html), "caracteres")

    with open("diagnostico_liturgia.html", "w", encoding="utf-8") as arquivo:
        arquivo.write(html)

    termos = {
        "Data": ["27/12/2026", "2026-12-27"],
        "Primeira leitura": ["Primeira Leitura", "primeira leitura"],
        "Salmo": ["Salmo Responsorial", "salmo"],
        "Segunda leitura": ["Segunda Leitura", "segunda leitura"],
        "Evangelho": ["Evangelho", "evangelho"],
    }

    print("\nVERIFICAÇÃO DO CONTEÚDO:")

    for nome, palavras in termos.items():
        encontrado = any(palavra in html for palavra in palavras)
        print(f"{nome}: {'Encontrado' if encontrado else 'Não encontrado no HTML inicial'}")

    print("\nDiagnóstico concluído.")

except Exception as erro:
    print("ERRO AO CONSULTAR A PÁGINA:")
    print(erro)
