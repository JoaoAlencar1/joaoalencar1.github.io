
const tela = document.getElementById("telaLiturgia");
const abrir = document.getElementById("abrirLiturgia");
const fechar = document.getElementById("fecharLiturgia");

const campoData = document.getElementById("dataLiturgia");
const consultar = document.getElementById("abrirDataLiturgia");

const tempo = document.getElementById("livroTempo");
const titulo = document.getElementById("livroTitulo");
const dataTexto = document.getElementById("livroData");
const cor = document.getElementById("livroCor");

const leituraTitulo = document.getElementById("leituraTitulo");
const leituraTexto = document.getElementById("leituraTexto");
const numeroPagina = document.getElementById("numeroPagina");

const anterior = document.getElementById("paginaAnterior");
const proxima = document.getElementById("proximaPagina");

let paginas = [];
let paginaAtual = 0;

function dataDeHoje() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Fortaleza",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date());
}

function criarParagrafo(texto, destaque = false) {
  const p = document.createElement("p");
  p.textContent = texto;
  if (destaque) {
    p.style.color = "#8a6b36";
    p.style.fontWeight = "bold";
    p.style.textAlign = "center";
  }
  leituraTexto.appendChild(p);
}

function mostrarPagina() {
  const parte = paginas[paginaAtual];

  leituraTitulo.textContent =
    parte.titulo || parte.tipo || "Celebração";

  leituraTexto.innerHTML = "";

  (parte.referencias || []).forEach(ref => {
    criarParagrafo(ref, true);
  });

  (parte.refroes || []).forEach(refrao => {
    criarParagrafo(refrao, true);
  });

  (parte.textos || []).forEach(texto => {
    criarParagrafo(texto);
  });

  (parte.dialogos || []).forEach(dialogo => {
    criarParagrafo(dialogo);
  });

  (parte.musicas || []).forEach(musica => {
    criarParagrafo("Canto: " + musica, true);
  });

  if (!leituraTexto.textContent.trim()) {
    criarParagrafo("Conteúdo não disponível nesta página.");
  }

  numeroPagina.textContent =
    `Página ${paginaAtual + 1} de ${paginas.length}`;

  anterior.disabled = paginaAtual === 0;
  proxima.disabled = paginaAtual === paginas.length - 1;
}

function virarPagina(direcao) {
let animandoPagina = false;

function virarPagina(direcao) {
  if (animandoPagina) return;

  const novoIndice = paginaAtual + direcao;

  if (novoIndice < 0 || novoIndice >= paginas.length) return;

  const livro = document.querySelector(".livro-liturgico");

  // Cria uma cópia visual da página atual.
  const folha = livro.cloneNode(true);

  folha.classList.add("folha-virando");

  folha.style.position = "absolute";
  folha.style.inset = "0";
  folha.style.width = "100%";
  folha.style.height = "100%";
  folha.style.margin = "0";
  folha.style.zIndex = "20";
  folha.style.pointerEvents = "none";

  // Atualiza a página que ficará por baixo.
  paginaAtual = novoIndice;
  mostrarPagina();

  // Coloca a folha antiga sobre a nova.
  livro.appendChild(folha);

  animandoPagina = true;

  // Executa a rotação tridimensional.
  folha.classList.add(
    direcao > 0 ? "frente" : "verso"
  );

  folha.addEventListener("animationend", () => {
    folha.remove();
    animandoPagina = false;
  }, { once: true });
}

async function carregarLiturgia(data) {
  dataTexto.textContent = "Consultando a liturgia...";
  leituraTitulo.textContent = "Carregando...";
  leituraTexto.textContent = "";

  try {
    const resposta = await fetch(
      `./dados/liturgia/${data}.json`
    );

    if (!resposta.ok) {
      throw new Error("Liturgia não encontrada.");
    }

    const dados = await resposta.json();

    tempo.textContent =
      (dados.cabecalho.tempo_liturgico || "").toUpperCase();

    titulo.textContent = "Liturgia Diária";
    dataTexto.textContent = dados.cabecalho.data || data;

    cor.textContent =
      "Cor litúrgica: " + (dados.cabecalho.cor_liturgica || "Não informada");

    paginas = (dados.partes || []).filter(parte =>
      parte.tipo ||
      parte.titulo ||
      (parte.textos && parte.textos.length) ||
      (parte.refroes && parte.refroes.length) ||
      (parte.dialogos && parte.dialogos.length) ||
      (parte.musicas && parte.musicas.length)
    );

    if (!paginas.length) {
      throw new Error("Não há conteúdo disponível para esta data.");
    }

    paginaAtual = 0;
    mostrarPagina();

  } catch (erro) {
    dataTexto.textContent = data;
    leituraTitulo.textContent = "Liturgia indisponível";
    leituraTexto.textContent =
      "Não encontramos uma liturgia salva para esta data. " +
      "Escolha outro dia ou tente novamente mais tarde.";
    numeroPagina.textContent = "Sem páginas";
    anterior.disabled = true;
    proxima.disabled = true;
  }
}

abrir.addEventListener("click", () => {
  tela.hidden = false;
  campoData.value = dataDeHoje();
  carregarLiturgia(campoData.value);
});

fechar.addEventListener("click", () => {
  tela.hidden = true;
});

consultar.addEventListener("click", () => {
  if (campoData.value) {
    carregarLiturgia(campoData.value);
  }
});

anterior.addEventListener("click", () => virarPagina(-1));
proxima.addEventListener("click", () => virarPagina(1));
