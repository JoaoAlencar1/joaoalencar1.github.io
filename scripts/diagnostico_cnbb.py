
import urllib.request
from html.parser import HTMLParser

URL = "https://liturgiadiaria.edicoescnbb.com.br/"

class Analisador(HTMLParser):
    def __init__(self):
        super().__init__()
        self.textos = []

    def handle_data(self, data):
        texto = data.strip()
        if texto:
            self.textos.append(texto)

print("Consultando a Liturgia Diária da CNBB...")

requisicao = urllib.request.Request(
    URL,
    headers={"User-Agent": "Mozilla/5.0"}
)

try:
    with urllib.request.urlopen(requisicao, timeout=30) as resposta:
        html = resposta.read().decode("utf-8", errors="replace")

    analisador = Analisador()
    analisador.feed(html)

    conteudo = "\n".join(analisador.textos)

    print("Acesso à CNBB: OK")
    print("Tamanho da página:", len(html), "caracteres")
    print("Título/conteúdo encontrado:")
    print(conteudo[:2500])

    for termo in [
        "PRIMEIRA LEITURA",
        "Salmo responsorial",
        "SEGUNDA LEITURA",
        "EVANGELHO"
    ]:
        print(termo + ":", termo.lower() in conteudo.lower())

except Exception as erro:
    print("Não foi possível acessar a CNBB:")
    print(str(erro))
    raise
