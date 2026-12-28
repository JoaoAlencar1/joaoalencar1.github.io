
import json
import re
import sys
import urllib.request
from datetime import date, datetime
from pathlib import Path
from zoneinfo import ZoneInfo
from html.parser import HTMLParser

BASE_URL = "https://liturgia.santaigreja-minecraft.com/"
PASTA_DADOS = Path("dados/liturgia")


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
    VAZIAS = {
        "br", "img", "hr", "meta", "link",
        "input", "area", "base", "embed",
        "source", "track", "wbr"
    }

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.raiz = Node("root", {})
        self.pilha = [self.raiz]

    def handle_starttag(self, tag, attrs):
        no = Node(tag, attrs)
        self.pilha[-1].children.append(no)

        if tag not in self.VAZIAS:
            self.pilha.append(no)

    def handle_startendtag(self, tag, attrs):
        no = Node(tag, attrs)
        self.pilha[-1].children.append(no)

    def handle_endtag(self, tag):
        for i in range(len(self.pilha) - 1, 0, -1):
            if self.pilha[i].tag == tag:
                self.pilha = self.pilha[:i]
                break

    def handle_data(self, data):
        self.pilha[-1].children.append(data)


def tem_classe(no, classe):
    return classe in no.attrs.get("class", "").split()


def encontrar(no, classe):
    encontrados = []

    if tem_classe(no, classe):
        encontrados.append(no)

    for filho in no.children:
        if isinstance(filho, Node):
            encontrados.extend(encontrar(filho, classe))

    return encontrados


def primeiro_texto(no, classe):
    itens = encontrar(no, classe)
    return itens[0].texto() if itens else ""


def baixar_pagina(data_liturgica):
    url = f"{BASE_URL}?data={data_liturgica}"

    requisicao = urllib.request.Request(
        url,
        headers={"User-Agent": "Mozilla/5.0"}
    )

    with urllib.request.urlopen(requisicao, timeout=40) as resposta:
        html = resposta.read().decode("utf-8", errors="replace")

    return url, html


def extrair_liturgia(data_liturgica, html, url):
    parser = LeitorHTML()
    parser.feed(html)

    raiz = parser.raiz

    cabecalho = {
        "titulo": primeiro_texto(raiz, "topo-titulo"),
        "data": primeiro_texto(raiz, "topo-data-texto"),
        "tempo_liturgico": primeiro_texto(raiz, "tempo-semana"),
        "cor_liturgica": primeiro_texto(raiz, "resumo-cor")
    }

    partes = []

    for parte in encontrar(raiz, "parte"):
        tipo = primeiro_texto(parte, "leitura-eyebrow")
        titulo = primeiro_texto(parte, "leitura-titulo")

        referencias = [
            no.texto() for no in encontrar(parte, "leitura-ref")
        ]

        corpos = [
            no.texto() for no in encontrar(parte, "leitura-corpo")
        ]

        refroes = [
            no.texto() for no in encontrar(parte, "leitura-refrao")
        ]

        dialogos = [
            no.texto() for no in encontrar(parte, "leitura-dialogo")
        ]

        musicas = [
            no.texto() for no in encontrar(parte, "sugestao-musica-titulo")
        ]

        partes.append({
            "tipo": tipo,
            "titulo": titulo,
            "referencias": referencias,
            "refroes": refroes,
            "textos": corpos,
            "dialogos": dialogos,
            "musicas": musicas
        })

    secoes = [
        no.texto() for no in encontrar(raiz, "secao-titulo")
    ]

    resultado = {
        "data_consultada": data_liturgica,
        "fonte": url,
        "atualizado_em": datetime.now(
            ZoneInfo("America/Fortaleza")
        ).isoformat(),
        "cabecalho": cabecalho,
        "secoes": secoes,
        "partes": partes
    }

    return resultado


def salvar(resultado, data_liturgica):
    PASTA_DADOS.mkdir(parents=True, exist_ok=True)

    destino = PASTA_DADOS / f"{data_liturgica}.json"

    with destino.open("w", encoding="utf-8") as arquivo:
        json.dump(
            resultado,
            arquivo,
            ensure_ascii=False,
            indent=2
        )

    return destino


def main():
    if len(sys.argv) > 1:
        data_liturgica = sys.argv[1]
    else:
        data_liturgica = date.today().isoformat()

    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", data_liturgica):
        raise ValueError("Data inválida. Utilize AAAA-MM-DD.")

    datetime.strptime(data_liturgica, "%Y-%m-%d")

    print("Consultando a liturgia:", data_liturgica)

    url, html = baixar_pagina(data_liturgica)

    if len(html) < 1000:
        raise RuntimeError("A página retornou conteúdo insuficiente.")

    resultado = extrair_liturgia(data_liturgica, html, url)

    if not resultado["partes"]:
        raise RuntimeError("Nenhuma parte da celebração foi encontrada.")

    if not resultado["cabecalho"]["data"]:
        raise RuntimeError("Data da celebração não encontrada.")

    destino = salvar(resultado, data_liturgica)

    print("\nLITURGIA EXTRAÍDA:")
    print("Data:", resultado["cabecalho"]["data"])
    print("Tempo:", resultado["cabecalho"]["tempo_liturgico"])
    print("Cor:", resultado["cabecalho"]["cor_liturgica"])
    print("Partes encontradas:", len(resultado["partes"]))
    print("Seções:", len(resultado["secoes"]))

    print("\nArquivo salvo:", destino)


if __name__ == "__main__":
    main()
