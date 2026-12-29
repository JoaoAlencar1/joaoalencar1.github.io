
"use strict";

const personagens = [
  {
    id: "joao",
    nome: "Dom João Alencar",
    descricao: "O bispo peregrino.",
    simbolo: "✠",
    cor: "#641d32",
    habilidade: "Fé e coragem"
  },
  {
    id: "carlo",
    nome: "São Carlo Acutis",
    descricao: "O jovem testemunho da fé.",
    simbolo: "✦",
    cor: "#a52b32",
    habilidade: "A definir"
  },
  {
    id: "pio",
    nome: "São Padre Pio",
    descricao: "O humilde capuchinho.",
    simbolo: "✝",
    cor: "#70513c",
    habilidade: "A definir"
  },
  {
    id: "agostinho",
    nome: "Santo Agostinho",
    descricao: "O grande doutor da Igreja.",
    simbolo: "✦",
    cor: "#a77a35",
    habilidade: "A definir"
  },
  {
    id: "teresinha",
    nome: "Santa Teresinha",
    descricao: "A pequena flor do Carmelo.",
    simbolo: "🌹",
    cor: "#a94e65",
    habilidade: "A definir"
  },
  {
    id: "rafael",
    nome: "Dom Rafael Souza",
    descricao: "Um pastor da Igreja.",
    simbolo: "✠",
    cor: "#762c48",
    habilidade: "A definir"
  },
  {
    id: "glaucio",
    nome: "Dom Gláucio Sampaio",
    descricao: "Um pastor da Igreja.",
    simbolo: "✠",
    cor: "#493044",
    habilidade: "A definir"
  },
  {
    id: "jesus",
    nome: "Jesus Cristo",
    descricao: "O Salvador e Senhor.",
    simbolo: "✝",
    cor: "#bd8135",
    habilidade: "Luz Divina"
  },
  {
    id: "maria",
    nome: "Nossa Senhora",
    descricao: "A Mãe de Deus.",
    simbolo: "✧",
    cor: "#547caa",
    habilidade: "Manto de Proteção"
  },
  {
    id: "joaopaulo",
    nome: "São João Paulo II",
    descricao: "O peregrino da esperança.",
    simbolo: "✠",
    cor: "#a73535",
    habilidade: "A definir"
  }
];

let personagemSelecionado = null;

const iniciarBotao = document.getElementById("iniciarJogo");

iniciarBotao.addEventListener("click", iniciarJornada);

function iniciarJornada() {
  const apresentacao = document.querySelector(".apresentacao");

  apresentacao.innerHTML = `
    <p class="subtitulo">ESCOLHA SEU COMPANHEIRO DE JORNADA</p>

    <h1>SELECIONE<br><span>SEU PERSONAGEM</span></h1>

    <p class="descricao">
      Cada personagem terá sua própria aparência,
      animações e habilidades especiais.
    </p>

    <div id="selecaoPersonagens"></div>

    <p id="personagemEscolhido" aria-live="polite">
      Escolha um personagem para continuar.
    </p>

    <button id="confirmarPersonagem" disabled>
      CONFIRMAR PERSONAGEM
    </button>

    <button id="voltarInicio">
      VOLTAR
    </button>
  `;

  const grade = document.getElementById("selecaoPersonagens");

  personagens.forEach(personagem => {
    const cartao = document.createElement("button");

    cartao.type = "button";
    cartao.className = "cartao-personagem";
    cartao.dataset.id = personagem.id;

    cartao.innerHTML = `
 <span class="retrato-personagem"
  style="--cor-personagem:${personagem.cor}">
  ${
    personagem.id === "joao"
      ? '<img src="assets/jogo/dom-joao-sprite.png.png" alt="Dom João Alencar">'
      : personagem.simbolo
  }
</span>

      <strong>${personagem.nome}</strong>

      <span class="descricao-personagem">
        ${personagem.descricao}
      </span>

      <span class="habilidade-personagem">
        ${personagem.habilidade}
      </span>
    `;

    cartao.addEventListener("click", () => selecionarPersonagem(personagem));

    grade.appendChild(cartao);
  });

  document.getElementById("voltarInicio")
    .addEventListener("click", voltarInicio);

  document.getElementById("confirmarPersonagem")
    .addEventListener("click", confirmarEscolha);
}

function selecionarPersonagem(personagem) {
  personagemSelecionado = personagem;

  document.querySelectorAll(".cartao-personagem").forEach(cartao => {
    cartao.classList.toggle(
      "selecionado",
      cartao.dataset.id === personagem.id
    );
  });

  document.getElementById("personagemEscolhido").textContent =
    `${personagem.nome} escolhido!`;

  document.getElementById("confirmarPersonagem").disabled = false;
}

function confirmarEscolha() {
  if (!personagemSelecionado) return;

  document.getElementById("personagemEscolhido").textContent =
    `${personagemSelecionado.nome} está pronto para a jornada!`;

  document.getElementById("confirmarPersonagem").textContent =
    "PERSONAGEM CONFIRMADO";

  document.getElementById("confirmarPersonagem").disabled = true;
}

function voltarInicio() {
  location.reload();
}
