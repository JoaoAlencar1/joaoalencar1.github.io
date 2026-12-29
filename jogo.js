
"use strict";

// =====================================
// A JORNADA DA FÉ — MOTOR DO JOGO
// =====================================

const personagens = [
  { id: "joao", nome: "Dom João Alencar", simbolo: "✠", imagem: "assets/jogo/dom-joao.png" },
  { id: "carlo", nome: "São Carlo Acutis", simbolo: "✦", imagem: "assets/jogo/sao-carlo-acutis.png" },
  { id: "pio", nome: "São Padre Pio", simbolo: "✝", imagem: "assets/jogo/sao-padre-pio.png" },
  { id: "agostinho", nome: "Santo Agostinho", simbolo: "✦", imagem: "assets/jogo/santo-agostinho.png" },
  { id: "teresinha", nome: "Santa Teresinha", simbolo: "🌹", imagem: "assets/jogo/santa-teresinha.png" },
  { id: "rafael", nome: "Dom Rafael Souza", simbolo: "✠", imagem: "assets/jogo/dom-rafael-souza.png" },
  { id: "glaucio", nome: "Dom Gláucio Sampaio", simbolo: "✠", imagem: "assets/jogo/dom-glaucio-sampaio.png" },
  { id: "jesus", nome: "Jesus Cristo", simbolo: "✝", imagem: "assets/jogo/jesus-cristo.png" },
  { id: "maria", nome: "Nossa Senhora", simbolo: "✧", imagem: "assets/jogo/nossa-senhora.png" },
  { id: "joaopaulo", nome: "São João Paulo II", simbolo: "✠", imagem: "assets/jogo/sao-joao-paulo-ii.png" }
];

let personagemSelecionado = personagens[0];

const iniciarBotao = document.getElementById("iniciarJogo");

iniciarBotao.addEventListener("click", mostrarSelecao);

function mostrarSelecao() {
  const apresentacao = document.querySelector(".apresentacao");

  apresentacao.innerHTML = `
    <p class="subtitulo">A JORNADA COMEÇA AQUI</p>
    <h1>ESCOLHA SEU<br><span>PERSONAGEM</span></h1>
    <p class="descricao">Quem acompanhará você nesta aventura?</p>
    <div id="selecaoPersonagens"></div>
    <p id="personagemEscolhido">Dom João Alencar selecionado.</p>
    <button id="confirmarPersonagem">COMEÇAR A AVENTURA</button>
    <button id="voltarInicio">VOLTAR</button>
  `;

  const grade = document.getElementById("selecaoPersonagens");

  personagens.forEach(personagem => {
    const cartao = document.createElement("button");
    cartao.type = "button";
    cartao.className = "cartao-personagem";
    cartao.dataset.id = personagem.id;

    cartao.innerHTML = `
      <span class="retrato-personagem">
        ${personagem.simbolo}
      </span>
      <strong>${personagem.nome}</strong>
    `;

    cartao.addEventListener("click", () => {
      personagemSelecionado = personagem;

      document.querySelectorAll(".cartao-personagem")
        .forEach(c => c.classList.toggle(
          "selecionado",
          c.dataset.id === personagem.id
        ));

      document.getElementById("personagemEscolhido").textContent =
        personagem.nome + " selecionado.";
    });

    grade.appendChild(cartao);
  });

  document.querySelector(
    `[data-id="${personagemSelecionado.id}"]`
  ).classList.add("selecionado");

  document.getElementById("confirmarPersonagem")
    .addEventListener("click", iniciarJogo);

  document.getElementById("voltarInicio")
    .addEventListener("click", () => location.reload());
}

// =====================================
// CONFIGURAÇÕES DA FASE
// =====================================

const LARGURA = 960;
const ALTURA = 540;
const MUNDO = 3400;
const GRAVIDADE = 0.65;

let canvas, ctx;
let jogador, camera;
let moedas, inimigos;
let pontuacao = 0;
let vidas = 3;
let jogoAtivo = false;
let teclas = {};
let ultimoTempo = 0;

// =====================================
// CARREGAMENTO DOS 10 PERSONAGENS
// =====================================

const imagensPersonagens = {};

personagens.forEach(personagem => {
  const imagem = new Image();
  imagem.src = personagem.imagem;
  imagensPersonagens[personagem.id] = imagem;
});

// Mantém compatibilidade com o código atual
const spriteJoao = imagensPersonagens.joao;

const controles = {
  esquerda: false,
  direita: false,
  pulo: false
};

// =====================================
// INICIALIZAÇÃO
// =====================================

function iniciarJogo() {
  const tela = document.querySelector(".tela-inicial");

  tela.innerHTML = `
    <div id="gameInterface">
      <header class="game-hud">
        <strong>A JORNADA DA FÉ</strong>
        <span>VIDAS: <b id="vidas">3</b></span>
        <span>MOEDAS: <b id="moedas">0</b></span>
        <span>FASE 1 — A CAMINHO DA CATEDRAL</span>
      </header>

      <div id="gameArea">
        <canvas id="gameCanvas" width="960" height="540"></canvas>
      </div>

      <div id="mensagemJogo"></div>

      <div class="controles-mobile">
        <button data-control="esquerda">◀</button>
        <button data-control="direita">▶</button>
        <button data-control="pulo">PULAR</button>
      </div>

      <p class="game-instrucoes">
        PC: A/D ou SETAS para andar · ESPAÇO para pular
        <br>
        CELULAR: utilize os botões na tela
      </p>
    </div>
  `;

  canvas = document.getElementById("gameCanvas");
  ctx = canvas.getContext("2d");

  jogador = {
    x: 70,
    y: 350,
    w: 42,
    h: 76,
    vx: 0,
    vy: 0,
    velocidade: 4.2,
    noChao: false,
    invencivel: 0
  };

  camera = 0;
  pontuacao = 0;
  vidas = 3;

  moedas = [
    { x: 350, y: 350, pega: false },
    { x: 430, y: 350, pega: false },
    { x: 620, y: 280, pega: false },
    { x: 680, y: 280, pega: false },
    { x: 970, y: 350, pega: false },
    { x: 1250, y: 280, pega: false },
    { x: 1450, y: 350, pega: false },
    { x: 1780, y: 280, pega: false },
    { x: 2100, y: 350, pega: false },
    { x: 2400, y: 280, pega: false },
    { x: 2750, y: 350, pega: false }
  ];

  inimigos = [
    { x: 540, y: 440, vx: 1.2, inicio: 500, fim: 730, vivo: true },
    { x: 1100, y: 440, vx: 1.5, inicio: 1050, fim: 1300, vivo: true },
    { x: 1650, y: 440, vx: 1.8, inicio: 1600, fim: 1850, vivo: true },
    { x: 2300, y: 440, vx: 2, inicio: 2250, fim: 2500, vivo: true }
  ];

  configurarControles();
  jogoAtivo = true;
  ultimoTempo = 0;

  requestAnimationFrame(loop);
}

// =====================================
// PLATAFORMAS
// =====================================

const plataformas = [
  { x: 0, y: 460, w: 650, h: 100 },
  { x: 730, y: 460, w: 500, h: 100 },
  { x: 1320, y: 460, w: 550, h: 100 },
  { x: 1960, y: 460, w: 550, h: 100 },
  { x: 2600, y: 460, w: 800, h: 100 },

  { x: 370, y: 390, w: 140, h: 18 },
  { x: 590, y: 320, w: 150, h: 18 },
  { x: 900, y: 390, w: 140, h: 18 },
  { x: 1200, y: 320, w: 150, h: 18 },
  { x: 1500, y: 390, w: 160, h: 18 },
  { x: 1740, y: 320, w: 150, h: 18 },
  { x: 2100, y: 390, w: 160, h: 18 },
  { x: 2380, y: 320, w: 160, h: 18 },
  { x: 2750, y: 390, w: 180, h: 18 }
];

// =====================================
// CONTROLES PC E CELULAR
// =====================================

function configurarControles() {
  window.onkeydown = e => {
    teclas[e.code] = true;

    if (["ArrowLeft", "ArrowRight", "ArrowUp", "Space"].includes(e.code)) {
      e.preventDefault();
    }
  };

  window.onkeyup = e => {
    teclas[e.code] = false;
  };

  document.querySelectorAll("[data-control]").forEach(botao => {
    const controle = botao.dataset.control;

    const pressionar = e => {
      e.preventDefault();
      controles[controle] = true;
      botao.classList.add("pressionado");
    };

    const soltar = e => {
      e.preventDefault();
      controles[controle] = false;
      botao.classList.remove("pressionado");
    };

    botao.addEventListener("pointerdown", pressionar);
    botao.addEventListener("pointerup", soltar);
    botao.addEventListener("pointerleave", soltar);
    botao.addEventListener("pointercancel", soltar);
  });
}

// =====================================
// ATUALIZAÇÃO DO JOGO
// =====================================

function atualizar() {
  if (!jogoAtivo) return;

  const esquerda =
    teclas.ArrowLeft || teclas.KeyA || controles.esquerda;

  const direita =
    teclas.ArrowRight || teclas.KeyD || controles.direita;

  const pulo =
    teclas.Space || teclas.ArrowUp ||
    teclas.KeyW || controles.pulo;

  jogador.vx = 0;

  if (esquerda) jogador.vx = -jogador.velocidade;
  if (direita) jogador.vx = jogador.velocidade;

  if (pulo && jogador.noChao) {
    jogador.vy = -13;
    jogador.noChao = false;
  }

  jogador.x += jogador.vx;
  jogador.x = Math.max(0, Math.min(MUNDO - jogador.w, jogador.x));

  const antigoY = jogador.y;
  jogador.vy += GRAVIDADE;
  jogador.y += jogador.vy;
  jogador.noChao = false;

  plataformas.forEach(p => {
    const dentroX =
      jogador.x + jogador.w > p.x &&
      jogador.x < p.x + p.w;

    const caiuSobre =
      antigoY + jogador.h <= p.y &&
      jogador.y + jogador.h >= p.y;

    if (dentroX && caiuSobre && jogador.vy >= 0) {
      jogador.y = p.y - jogador.h;
      jogador.vy = 0;
      jogador.noChao = true;
    }
  });

  moedas.forEach(m => {
    if (m.pega) return;

    const dx = jogador.x + jogador.w / 2 - m.x;
    const dy = jogador.y + jogador.h / 2 - m.y;

    if (Math.hypot(dx, dy) < 35) {
      m.pega = true;
      pontuacao += 10;
      document.getElementById("moedas").textContent = pontuacao;
    }
  });

  inimigos.forEach(inimigo => {
    if (!inimigo.vivo) return;

    inimigo.x += inimigo.vx;

    if (inimigo.x < inimigo.inicio ||
        inimigo.x > inimigo.fim) {
      inimigo.vx *= -1;
    }

    const colidiu =
      jogador.x + jogador.w > inimigo.x &&
      jogador.x < inimigo.x + 35 &&
      jogador.y + jogador.h > inimigo.y &&
      jogador.y < inimigo.y + 35;

    if (colidiu && jogador.vy > 1 &&
        jogador.y + jogador.h < inimigo.y + 24) {
      inimigo.vivo = false;
      jogador.vy = -9;
      pontuacao += 50;
      document.getElementById("moedas").textContent = pontuacao;
    } else if (colidiu && jogador.invencivel <= 0) {
      perderVida();
    }
  });

  if (jogador.invencivel > 0) jogador.invencivel--;

  if (jogador.y > ALTURA + 100) perderVida();

  camera = Math.max(0, Math.min(
    MUNDO - LARGURA,
    jogador.x - 300
  ));

  if (jogador.x > MUNDO - 120) {
    finalizarFase();
  }
}

function perderVida() {
  if (jogador.invencivel > 0) return;

  vidas--;
  document.getElementById("vidas").textContent = vidas;

  if (vidas <= 0) {
    jogoAtivo = false;
    mostrarMensagem("FIM DE JOGO — TENTE NOVAMENTE", true);
    return;
  }

  jogador.x = Math.max(50, jogador.x - 100);
  jogador.y = 350;
  jogador.vy = 0;
  jogador.invencivel = 100;
}

function finalizarFase() {
  jogoAtivo = false;
  mostrarMensagem("PARABÉNS! VOCÊ CONCLUIU A PRIMEIRA FASE!", true);
}

function mostrarMensagem(texto, mostrarBotao) {
  const mensagem = document.getElementById("mensagemJogo");

  mensagem.innerHTML = `
    <div class="mensagem-final">
      <h2>${texto}</h2>
      <p>Pontuação: ${pontuacao}</p>
      ${mostrarBotao ? '<button id="recomecar">JOGAR NOVAMENTE</button>' : ""}
    </div>
  `;

  const botao = document.getElementById("recomecar");
  if (botao) botao.addEventListener("click", () => location.reload());
}

// =====================================
// DESENHO DO CENÁRIO
// =====================================

function desenharFundo() {
  const gradiente = ctx.createLinearGradient(0, 0, 0, ALTURA);
  gradiente.addColorStop(0, "#6d83ce");
  gradiente.addColorStop(1, "#f5b77c");

  ctx.fillStyle = gradiente;
  ctx.fillRect(0, 0, LARGURA, ALTURA);

  // Sol
  ctx.fillStyle = "#ffe6a0";
  ctx.beginPath();
  ctx.arc(760 - camera * 0.12, 100, 48, 0, Math.PI * 2);
  ctx.fill();

  // Montanhas distantes
  ctx.fillStyle = "#637b77";

  for (let i = 0; i < 12; i++) {
    const x = i * 300 - (camera * 0.25 % 300);

    ctx.beginPath();
    ctx.moveTo(x, 370);
    ctx.lineTo(x + 150, 170);
    ctx.lineTo(x + 300, 370);
    ctx.fill();
  }

  // Catedral ao fundo
  const catedralX = 1050 - camera * 0.55;

  ctx.fillStyle = "#e9cba5";
  ctx.fillRect(catedralX, 230, 190, 170);

  ctx.fillRect(catedralX - 30, 190, 55, 210);
  ctx.fillRect(catedralX + 165, 190, 55, 210);

  ctx.fillStyle = "#7a5260";
  ctx.beginPath();
  ctx.moveTo(catedralX - 35, 190);
  ctx.lineTo(catedralX - 2, 110);
  ctx.lineTo(catedralX + 30, 190);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(catedralX + 155, 190);
  ctx.lineTo(catedralX + 192, 110);
  ctx.lineTo(catedralX + 225, 190);
  ctx.fill();

  ctx.fillStyle = "#744354";
  ctx.fillRect(catedralX + 80, 320, 38, 80);

  ctx.fillStyle = "#f8df9c";
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(catedralX + 20 + i * 35, 260, 15, 25);
  }

  // Nuvens
  ctx.fillStyle = "#fff0d4";

  for (let i = 0; i < 10; i++) {
    const x = i * 350 - camera * 0.4 % 350;
    ctx.beginPath();
    ctx.arc(x, 100 + (i % 3) * 35, 25, 0, Math.PI * 2);
    ctx.arc(x + 25, 95 + (i % 3) * 35, 32, 0, Math.PI * 2);
    ctx.arc(x + 55, 105 + (i % 3) * 35, 22, 0, Math.PI * 2);
    ctx.fill();
  }
}

function desenharPlataformas() {
  plataformas.forEach(p => {
    const x = p.x - camera;

    if (x + p.w < 0 || x > LARGURA) return;

    ctx.fillStyle = "#684a40";
    ctx.fillRect(x, p.y, p.w, p.h);

    ctx.fillStyle = "#6b9b55";
    ctx.fillRect(x, p.y, p.w, 12);

    ctx.fillStyle = "#8a6650";

    for (let i = 0; i < p.w; i += 40) {
      ctx.fillRect(x + i, p.y + 25, 25, 5);
    }
  });
}

function desenharMoedas() {
  moedas.forEach(m => {
    if (m.pega) return;

    const x = m.x - camera;

    if (x < -30 || x > LARGURA + 30) return;

    ctx.fillStyle = "#ffd64f";
    ctx.beginPath();
    ctx.arc(x, m.y, 11, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#fff2a1";
    ctx.lineWidth = 3;
    ctx.stroke();
  });
}

function desenharInimigos() {
  inimigos.forEach(i => {
    if (!i.vivo) return;

    const x = i.x - camera;

    if (x < -50 || x > LARGURA + 50) return;

    // Diabinho cartunizado
    ctx.fillStyle = "#9c3546";
    ctx.beginPath();
    ctx.arc(x + 17, i.y + 17, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f0b0a1";

    ctx.beginPath();
    ctx.moveTo(x + 5, i.y + 5);
    ctx.lineTo(x - 2, i.y - 12);
    ctx.lineTo(x + 13, i.y + 1);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x + 25, i.y + 5);
    ctx.lineTo(x + 35, i.y - 12);
    ctx.lineTo(x + 30, i.y + 9);
    ctx.fill();

    ctx.fillStyle = "white";
    ctx.fillRect(x + 8, i.y + 12, 5, 6);
    ctx.fillRect(x + 21, i.y + 12, 5, 6);

    ctx.fillStyle = "#24131a";
    ctx.fillRect(x + 10, i.y + 14, 2, 3);
    ctx.fillRect(x + 23, i.y + 14, 2, 3);
  });
}

function desenharJogador() {
  const x = jogador.x - camera;

  if (jogador.invencivel > 0 &&
      Math.floor(jogador.invencivel / 6) % 2 === 0) return;

  if (personagemSelecionado.id === "joao" && spriteJoao.complete &&
      spriteJoao.naturalWidth > 0) {
    ctx.drawImage(
      spriteJoao,
      x - 8,
      jogador.y - 5,
      58,
      88
    );
  } else {
    ctx.fillStyle = "#641d32";
    ctx.fillRect(x + 7, jogador.y + 15, 30, 60);

    ctx.fillStyle = "#f1c49b";
    ctx.fillRect(x + 10, jogador.y, 25, 25);

    ctx.fillStyle = "#d42a91";
    ctx.fillRect(x + 9, jogador.y - 3, 26, 7);

    ctx.fillStyle = "#d7b46a";
    ctx.fillRect(x + 19, jogador.y + 31, 5, 15);
  }
}

// =====================================
// LOOP PRINCIPAL
// =====================================

function desenhar() {
  ctx.clearRect(0, 0, LARGURA, ALTURA);

  desenharFundo();
  desenharPlataformas();
  desenharMoedas();
  desenharInimigos();
  desenharJogador();

  // Bandeira de chegada
  const chegada = MUNDO - 100 - camera;

  ctx.fillStyle = "#e4c36e";
  ctx.fillRect(chegada, 290, 8, 170);

  ctx.fillStyle = "#641d32";
  ctx.beginPath();
  ctx.moveTo(chegada + 8, 290);
  ctx.lineTo(chegada + 65, 310);
  ctx.lineTo(chegada + 8, 330);
  ctx.fill();
}

function loop(tempo) {
  if (!jogoAtivo) return;

  const delta = Math.min((tempo - ultimoTempo) / 16.67 || 1, 2);
  ultimoTempo = tempo;

  atualizar();
  desenhar();

  requestAnimationFrame(loop);
}
