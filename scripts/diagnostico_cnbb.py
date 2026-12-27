
import urllib.request
from html.parser import HTMLParser

URL = (
    "https://liturgiadiaria.edicoescnbb.com.br/"
    "app/user/user/UserView.php?ano=17&dia=1&mes=1"
)

class Analisador(HTMLParser):
    def __init__(self):
        super().__init__()
        self.textos = []

    def handle_data(self, data):
        texto = data.strip()
        if texto:
            self.textos.append(texto)

print("Consultando a página de leituras da CNBB...")

requisicao = urllib.request.Request(
    URL,
    headers={"User-Agent": "Mozilla/5.0"}
)

with urllib.request.urlopen(requisicao, timeout=30) as resposta:
    html = resposta.read().decode("utf-8", errors="replace")

analisador = Analisador()
analisador.feed(html)

conteudo = "\n".join(analisador.textos)

print("Acesso à página de leituras: OK")
print("Tamanho recebido:", len(html))

print("\nCONTEÚDO ENCONTRADO:")
print(conteudo[:5000])

for termo in [
    "PRIMEIRA LEITURA",
    "Salmo responsorial",
    "SEGUNDA LEITURA",
    "EVANGELHO"
]:
    encontrado = termo.lower() in conteudo.lower()
    print(termo + ":", encontrado)
