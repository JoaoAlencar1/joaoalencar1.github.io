
import re
import urllib.request

URL = "https://liturgia.santaigreja-minecraft.com/?data=2026-12-27"

req = urllib.request.Request(
    URL,
    headers={"User-Agent": "Mozilla/5.0"}
)

print("Investigando a estrutura da página...")

try:
    with urllib.request.urlopen(req, timeout=30) as resposta:
        html = resposta.read().decode("utf-8", errors="replace")

    print("\nACESSO:", "OK")
    print("TAMANHO:", len(html))

    print("\nARQUIVOS JAVASCRIPT ENCONTRADOS:")

    scripts = re.findall(
        r'<script[^>]+src=["\']([^"\']+)',
        html,
        re.IGNORECASE
    )

    for script in scripts:
        print(script)

    print("\nENDEREÇOS DE API OU DADOS ENCONTRADOS:")

    urls = re.findall(
        r'https?://[^"\'\s<>]+',
        html
    )

    for url in sorted(set(urls)):
        if any(p in url.lower() for p in ["api", "liturgia", "json"]):
            print(url)

    print("\nTRECHOS RELACIONADOS ÀS LEITURAS:")

    termos = [
        "primeira leitura",
        "segunda leitura",
        "salmo",
        "evangelho"
    ]

    for termo in termos:
        posicao = html.lower().find(termo)

        print(f"\n{termo.upper()}:")

        if posicao >= 0:
            inicio = max(0, posicao - 250)
            fim = min(len(html), posicao + 500)
            print(html[inicio:fim])
        else:
            print("Não encontrado no HTML inicial.")

    print("\nINVESTIGAÇÃO CONCLUÍDA.")

except Exception as erro:
    print("ERRO:", erro)
