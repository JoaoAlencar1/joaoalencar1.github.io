
import json
import urllib.request
from html.parser import HTMLParser

DATA = "2026-12-27"
URL = f"https://liturgia.santaigreja-minecraft.com/?data={DATA}"

class Node:
    def __init__(self, tag, attrs):
        self.tag = tag
        self.attrs = dict(attrs)
        self.children = []

    def texto(self):
        return "".join(
            item.texto() if isinstance(item, Node) else item
            for item in self.children
        ).strip()

class LeitorHTML(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.raiz = Node("root", {})
        self.pilha = [self.raiz]

    def handle_starttag(self, tag, attrs):
        no = Node(tag, attrs)
        self.pilha[-1].children.append(no)

        if tag not in ["br", "img", "hr", "meta", "link", "input"]:
            self.pilha.append(no)

    def handle_endtag(self, tag):
        for i in range(len(self.pilha) - 1, 0, -1):
            if self.pilha[i].tag == tag:
                self.pilha = self.pilha[:i]
                break

    def handle_data(self, data):
        self.pilha[-1].children.append(data)

def possui_classe(no, classe):
    classes = no.attrs.get("class", "").split()
    return classe in classes

def encontrar(no, classe):
    resultado = []

    if possui_classe(no, classe):
        resultado.append(no)

    for filho in no.children:
        if isinstance(filho, Node):
            resultado.extend(encontrar(filho, classe))

    return resultado

def primeiro_texto(no, classe):
    encontrados = encontrar(no, classe)
    return encontrados[0].texto() if encontrados else ""

print("Consultando:", URL)

try:
    req = urllib.request.Request(
        URL,
        headers={"User-Agent": "Mozilla/5.0"}
    )

    with urllib.request.urlopen(req, timeout=30) as resposta:
        html = resposta.read().decode("utf-8", errors="replace")

    parser = LeitorHTML()
    parser.feed(html)

    print("\nDADOS DO CABEÇALHO E CALENDÁRIO:")

    def inspecionar(no):
        if not isinstance(no, Node):
            return

        identificadores = (
            no.attrs.get("class", "") + " " +
            no.attrs.get("id", "")
        ).lower()

        palavras = [
            "celebr", "tempo", "cor",
            "liturg", "data", "header", "titulo"
        ]

        if any(p in identificadores for p in palavras):
            texto = no.texto()
            if texto:
                print(
                    f"\nElemento: {no.tag}"
                    f"\nClasse/ID: {identificadores}"
                    f"\nConteúdo: {texto[:700]}"
                )

        for filho in no.children:
            inspecionar(filho)

    inspecionar(parser.raiz)

    secoes = []

    tipos_validos = [
        "PRIMEIRA LEITURA",
        "SALMO RESPONSORIAL",
        "SEGUNDA LEITURA",
        "EVANGELHO"
    ]

    for parte in encontrar(parser.raiz, "parte"):
        tipo = primeiro_texto(parte, "leitura-eyebrow").upper()

        if tipo not in tipos_validos:
            continue

        referencias = encontrar(parte, "leitura-ref")
        corpos = encontrar(parte, "leitura-corpo")
        refroes = encontrar(parte, "leitura-refrao")

        secao = {
            "tipo": tipo,
            "titulo": primeiro_texto(parte, "leitura-titulo"),
            "referencia": referencias[0].texto() if referencias else "",
            "refrao": [no.texto() for no in refroes],
            "texto": [no.texto() for no in corpos]
        }

        secoes.append(secao)

    resultado = {
        "data": DATA,
        "fonte": URL,
        "leituras": secoes
    }

    with open(
        "teste_liturgia.json",
        "w",
        encoding="utf-8"
    ) as arquivo:
        json.dump(resultado, arquivo, ensure_ascii=False, indent=2)

    print("\nRESULTADO DA EXTRAÇÃO:")

    for secao in secoes:
        print("\n", secao["tipo"])
        print("Título:", secao["titulo"])
        print("Referência:", secao["referencia"])
        print("Parágrafos encontrados:", len(secao["texto"]))

    print("\nTotal de seções:", len(secoes))
    print("Arquivo criado: teste_liturgia.json")

except Exception as erro:
    print("ERRO:", erro)
