
"use strict";

// =============================================
// A JORNADA DA FÉ — MOTOR 2.0
// =============================================

const personagens = [
const personagens = [
  { id: "joao", nome: "Dom João Alencar", simbolo: "✠", imagem: "assets/jogo/dom-joao.png.jpeg" },
  { id: "carlo", nome: "São Carlo Acutis", simbolo: "✦", imagem: "assets/jogo/sao-carlo-acutis.png.jpeg" },
  { id: "pio", nome: "São Padre Pio", simbolo: "✝", imagem: "assets/jogo/sao-padre-pio.png.jpeg" },
  { id: "agostinho", nome: "Santo Agostinho", simbolo: "✦", imagem: "assets/jogo/santo-agostinho.png.jpeg" },
  { id: "teresinha", nome: "Santa Teresinha", simbolo: "🌹", imagem: "assets/jogo/santa-teresinha.png.jpeg" },
  { id: "rafael", nome: "Dom Rafael Souza", simbolo: "✠", imagem: "assets/jogo/dom-rafael-souza.png.jpeg" },
  { id: "glaucio", nome: "Dom Gláucio Sampaio", simbolo: "✠", imagem: "assets/jogo/dom-glaucio-sampaio.png.jpeg" },
  { id: "jesus", nome: "Jesus Cristo", simbolo: "✝", imagem: "assets/jogo/jesus-cristo.png.jpeg" },
  { id: "maria", nome: "Nossa Senhora", simbolo: "✧", imagem: "assets/jogo/nossa-senhora.png.jpeg" },
  { id: "joaopaulo", nome: "São João Paulo II", simbolo: "✠", imagem: "assets/jogo/sao-joao-paulo-ii.png.jpeg" }
];

const LARGURA = 960;
const ALTURA = 540;
const MUNDO = 3400;
const GRAVIDADE = 0.62;

let personagemSelecionado = personagens[0];
let imagensPersonagens = {};

let canvas, ctx;
let jogador, camera;
let moedas = [];
let inimigos = [];
let particulas = [];
let pontuacao = 0;
let vidas = 3;
let jogoAtivo = false;
let teclas = {};
let ultimoTempo = 0;
let habilidadeTempo = 0;
let protecao = 0;
let animacao = 0;
let direcaoJogador = 1;

const controles = {
  esquerda: false,
  direita: false,
  pulo: false,
  habilidade: false
};

// =============================================
// CARREGAR PERSONAGENS
// =============================================

personagens.forEach(personagem => {
  const img = new Image();
  img.src = personagem.imagem;
  imagensPersonagens[personagem.id] = img;
});

// =============================================
// SELEÇÃO DE PERSONAGENS
// =============================================

document.getElementById("iniciarJogo")
  ?.addEventListener("click", mostrarSelecao);

function mostrarSelecao() {
  const apresentacao = document.querySelector(".apresentacao");

  apresentacao.innerHTML = `
    <p class="subtitulo">SUA JORNADA COMEÇA AQUI</p>
    <h1>ESCOLHA SEU<br><span>PERSONAGEM</span></h1>
    <p class="descricao">Escolha quem acompanhará você nesta aventura.</p>

    <div id="selecaoPersonagens"></div>

    <p id="personagemEscolhido"></p>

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
        <img src="${personagem.imagem}" alt="${personagem.nome}"
          onerror="this.style.display='none';this.parentElement.textContent='${personagem.simbolo}'">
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

      atualizarDescricaoPersonagem();
    });

    grade.appendChild(cartao);
  });

  document.querySelector(
    `[data-id="${personagemSelecionado.id}"]`
  )?.classList.add("selecionado");

  atualizarDescricaoPersonagem();

  document.getElementById("confirmarPersonagem")
    .addEventListener("click", iniciarJogo);

  document.getElementById("voltarInicio")
    .addEventListener("click", () => location.reload());
}

function atualizarDescricaoPersonagem() {
  const elemento = document.getElementById("personagemEscolhido");
  if (!elemento) return;

  let descricao = personagemSelecionado.nome + " selecionado.";

  if (personagemSelecionado.id === "jesus") {
    descricao += " Habilidade: Luz Divina.";
  }

  if (personagemSelecionado.id === "maria") {
    descricao += " Habilidade: Manto de Proteção.";
  }

  elemento.textContent = descricao;
}

// =============================================
// PLATAFORMAS
// =============================================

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

// =============================================
// INICIAR JOGO
// =============================================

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
        <button data-control="habilidade">PODER</button>
      </div>

      <p class="game-instrucoes">
        PC: A/D ou SETAS para andar · ESPAÇO para pular · E para habilidade
        <br>
        CELULAR: utilize os botões na tela
      </p>
    </div>
  `;

  canvas = document.getElementById("gameCanvas");
  ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  jogador = {
    x: 70,
    y: 350,
    w: 42,
    h: 76,
    vx: 0,
    vy: 0,
    velocidade: 4.5,
    noChao: false,
    invencivel: 0
  };

  camera = 0;
  pontuacao = 0;
  vidas = 3;
  habilidadeTempo = 0;
  protecao = 0;
  animacao = 0;
  particulas = [];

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
    { x: 540, y: 425, vx: 1.2, inicio: 500, fim: 730, vivo: true },
    { x: 1100, y: 425, vx: 1.5, inicio: 1050, fim: 1300, vivo: true },
    { x: 1650, y: 425, vx: 1.8, inicio: 1600, fim: 1850, vivo: true },
    { x: 2300, y: 425, vx: 2, inicio: 2250, fim: 2500, vivo: true }
  ];

  configurarControles();

  jogoAtivo = true;
  ultimoTempo = 0;

  requestAnimationFrame(loop);
}

// =============================================
// CONTROLES
// =============================================

function configurarControles() {
  window.onkeydown = e => {
    teclas[e.code] = true;

    if ([
      "ArrowLeft", "ArrowRight",
      "ArrowUp", "Space"
    ].includes(e.code)) {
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

// =============================================
// ATUALIZAÇÃO DA FÍSICA
// =============================================

function atualizar() {
  if (!jogoAtivo) return;

  animacao++;

  const esquerda =
    teclas.ArrowLeft || teclas.KeyA || controles.esquerda;

  const direita =
    teclas.ArrowRight || teclas.KeyD || controles.direita;

  const pulo =
    teclas.Space || teclas.ArrowUp ||
    teclas.KeyW || controles.pulo;

  const habilidade =
    teclas.KeyE || teclas.KeyX || controles.habilidade;

  jogador.vx = 0;

  if (esquerda) {
    jogador.vx = -jogador.velocidade;
    direcaoJogador = -1;
  }

  if (direita) {
    jogador.vx = jogador.velocidade;
    direcaoJogador = 1;
  }

  if (pulo && jogador.noChao) {
    jogador.vy = -13;
    jogador.noChao = false;
  }

  if (habilidade && habilidadeTempo <= 0) {
    usarHabilidade();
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

  // Moedas
  moedas.forEach(m => {
    if (m.pega) return;

    const dx = jogador.x + jogador.w / 2 - m.x;
    const dy = jogador.y + jogador.h / 2 - m.y;

    if (Math.hypot(dx, dy) < 38) {
      m.pega = true;
      pontuacao += 10;
      atualizarHUD();
      criarParticulas(m.x, m.y, "#ffd75b", 9);
    }
  });

  // Inimigos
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
        antigoY + jogador.h < inimigo.y + 24) {
      inimigo.vivo = false;
      jogador.vy = -9;
      pontuacao += 50;
      atualizarHUD();
      criarParticulas(inimigo.x, inimigo.y, "#e6a1a1", 15);
    } else if (colidiu && jogador.invencivel <= 0 && protecao <= 0) {
      perderVida();
    }
  });

  if (jogador.invencivel > 0) jogador.invencivel--;
  if (habilidadeTempo > 0) habilidadeTempo--;
  if (protecao > 0) protecao--;

  atualizarParticulas();

  if (jogador.y > ALTURA + 100) perderVida();

  camera = Math.max(0, Math.min(
    MUNDO - LARGURA,
    jogador.x - 300
  ));

  if (jogador.x > MUNDO - 120) {
    finalizarFase();
  }
}

// =============================================
// HABILIDADES ESPECIAIS
// =============================================

function usarHabilidade() {
  if (personagemSelecionado.id === "jesus") {
    criarParticulas(
      jogador.x + 20,
      jogador.y + 35,
      "#ffe9a1",
      35
    );

    inimigos.forEach(inimigo => {
      if (inimigo.vivo &&
          Math.abs(inimigo.x - jogador.x) < 230) {
        inimigo.vivo = false;
        pontuacao += 50;
      }
    });

    mostrarAviso("LUZ DIVINA!");
    atualizarHUD();
    habilidadeTempo = 300;
  }

  else if (personagemSelecionado.id === "maria") {
    protecao = 240;

    criarParticulas(
      jogador.x + 20,
      jogador.y + 35,
      "#9edbff",
      35
    );

    mostrarAviso("MANTO DE PROTEÇÃO!");
    habilidadeTempo = 300;
  }
}

// =============================================
// PARTÍCULAS E EFEITOS
// =============================================

function criarParticulas(x, y, cor, quantidade) {
  for (let i = 0; i < quantidade; i++) {
    particulas.push({
      x, y,
      vx: (Math.random() - 0.5) * 6,
      vy: (Math.random() - 0.5) * 6,
      vida: 35 + Math.random() * 20,
      cor,
      tamanho: 3 + Math.random() * 5
    });
  }
}

function atualizarParticulas() {
  particulas.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.vida--;
  });

  particulas = particulas.filter(p => p.vida > 0);
}

function desenharParticulas() {
  particulas.forEach(p => {
    ctx.globalAlpha = Math.min(1, p.vida / 20);
    ctx.fillStyle = p.cor;
    ctx.fillRect(
      p.x - camera,
      p.y,
      p.tamanho,
      p.tamanho
    );
  });

  ctx.globalAlpha = 1;
}

function mostrarAviso(texto) {
  const mensagem = document.getElementById("mensagemJogo");
  if (!mensagem) return;

  mensagem.innerHTML = `<div class="aviso-habilidade">${texto}</div>`;

  setTimeout(() => {
    if (mensagem.querySelector(".aviso-habilidade")) {
      mensagem.innerHTML = "";
    }
  }, 1600);
}

// =============================================
// VIDAS E FINALIZAÇÃO
// =============================================

function atualizarHUD() {
  const moedasHUD = document.getElementById("moedas");
  const vidasHUD = document.getElementById("vidas");

  if (moedasHUD) moedasHUD.textContent = pontuacao;
  if (vidasHUD) vidasHUD.textContent = vidas;
}

function perderVida() {
  if (jogador.invencivel > 0 || protecao > 0) return;

  vidas--;
  atualizarHUD();

  if (vidas <= 0) {
    jogoAtivo = false;
    mostrarMensagem("FIM DE JOGO — TENTE NOVAMENTE", true);
    return;
  }

  jogador.x = Math.max(50, jogador.x - 100);
  jogador.y = 350;
  jogador.vy = 0;
  jogador.invencivel = 110;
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

  document.getElementById("recomecar")
    ?.addEventListener("click", () => location.reload());
}

// =============================================
// CENÁRIO — CÉU E PAISAGEM
// =============================================

function desenharFundo() {
  const gradiente = ctx.createLinearGradient(0, 0, 0, ALTURA);
  gradiente.addColorStop(0, "#354c83");
  gradiente.addColorStop(0.52, "#8999bd");
  gradiente.addColorStop(1, "#f0bb83");

  ctx.fillStyle = gradiente;
  ctx.fillRect(0, 0, LARGURA, ALTURA);

  // Sol
  ctx.fillStyle = "#ffe6ad";
  ctx.beginPath();
  ctx.arc(760 - camera * 0.08, 105, 43, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(255,230,173,0.12)";
  ctx.beginPath();
  ctx.arc(760 - camera * 0.08, 105, 65, 0, Math.PI * 2);
  ctx.fill();

  desenharNuvens();
  desenharMontanhas();
  desenharColinas();
  desenharCatedrais();
  desenharArvores();
}

function desenharNuvens() {
  for (let i = 0; i < 9; i++) {
    const x = ((i * 290 - camera * 0.22) % 1200 + 1200) % 1200 - 100;
    const y = 75 + (i % 3) * 45;

    ctx.fillStyle = "rgba(255,244,226,0.75)";
    ctx.fillRect(x, y + 10, 78, 20);
    ctx.fillRect(x + 15, y, 35, 25);
    ctx.fillRect(x + 42, y + 5, 28, 20);
  }
}

function desenharMontanhas() {
  for (let i = 0; i < 12; i++) {
    const x = i * 300 - camera * 0.25;

    ctx.fillStyle = i % 2 ? "#526d79" : "#607b83";
    ctx.beginPath();
    ctx.moveTo(x - 100, 370);
    ctx.lineTo(x + 100, 190 + (i % 3) * 25);
    ctx.lineTo(x + 300, 370);
    ctx.fill();

    ctx.fillStyle = "#9cabb0";
    ctx.beginPath();
    ctx.moveTo(x + 55, 245 + (i % 3) * 25);
    ctx.lineTo(x + 100, 190 + (i % 3) * 25);
    ctx.lineTo(x + 145, 245 + (i % 3) * 25);
    ctx.fill();
  }
}

function desenharColinas() {
  for (let i = 0; i < 10; i++) {
    const x = i * 390 - camera * 0.42;

    ctx.fillStyle = i % 2 ? "#647d58" : "#748b60";
    ctx.beginPath();
    ctx.moveTo(x - 100, 410);
    ctx.quadraticCurveTo(x + 100, 290, x + 330, 410);
    ctx.fill();
  }
}

// =============================================
// CATEDRAIS AO FUNDO
// =============================================

function desenharCatedrais() {
  const posicoes = [1050, 2350, 3100];

  posicoes.forEach((posicao, indice) => {
    const x = posicao - camera * 0.58;
    const y = indice === 1 ? 235 : 220;

    if (x < -350 || x > LARGURA + 250) return;

    // Corpo
    ctx.fillStyle = "#d5b994";
    ctx.fillRect(x, y + 75, 220, 150);

    // Telhado
    ctx.fillStyle = "#76525a";
    ctx.beginPath();
    ctx.moveTo(x - 15, y + 78);
    ctx.lineTo(x + 110, y + 15);
    ctx.lineTo(x + 235, y + 78);
    ctx.fill();

    // Torres
    [x + 5, x + 165].forEach(torre => {
      ctx.fillStyle = "#e8d0ac";
      ctx.fillRect(torre, y + 15, 50, 210);

      ctx.fillStyle = "#76525a";
      ctx.beginPath();
      ctx.moveTo(torre - 7, y + 15);
      ctx.lineTo(torre + 25, y - 55);
      ctx.lineTo(torre + 57, y + 15);
      ctx.fill();

      ctx.fillStyle = "#e6c77e";
      ctx.fillRect(torre + 22, y - 76, 5, 23);
    });

    // Rosácea
    ctx.fillStyle = "#8c6474";
    ctx.beginPath();
    ctx.arc(x + 110, y + 110, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f3d9a6";
    ctx.beginPath();
    ctx.arc(x + 110, y + 110, 13, 0, Math.PI * 2);
    ctx.fill();

    // Porta principal
    ctx.fillStyle = "#513a43";
    ctx.fillRect(x + 88, y + 158, 44, 67);

    ctx.fillStyle = "#e3c88e";
    ctx.fillRect(x + 108, y + 158, 4, 67);

    // Janelas
    ctx.fillStyle = "#8babc0";
    [x + 18, x + 184].forEach(janela => {
      ctx.fillRect(janela, y + 95, 18, 38);
    });
  });
}

// =============================================
// VEGETAÇÃO
// =============================================

function desenharArvores() {
  for (let i = 0; i < 25; i++) {
    const x = i * 180 - camera * 0.72;

    if (x < -50 || x > LARGURA + 50) continue;

    const y = 410 + (i % 2) * 12;

    ctx.fillStyle = "#654c3d";
    ctx.fillRect(x + 13, y - 25, 13, 35);

    ctx.fillStyle = i % 2 ? "#315d45" : "#3e704c";
    ctx.fillRect(x, y - 65, 40, 35);
    ctx.fillRect(x + 6, y - 83, 27, 25);
    ctx.fillRect(x - 7, y - 48, 52, 23);

    ctx.fillStyle = "#76955a";
    ctx.fillRect(x + 8, y - 65, 8, 8);
  }
}

// =============================================
// PLATAFORMAS E TERRENO
// =============================================

function desenharPlataformas() {
  plataformas.forEach(p => {
    const x = p.x - camera;

    if (x + p.w < 0 || x > LARGURA) return;

    ctx.fillStyle = "#59483d";
    ctx.fillRect(x, p.y, p.w, p.h);

    ctx.fillStyle = "#47794a";
    ctx.fillRect(x, p.y, p.w, 12);

    ctx.fillStyle = "#80a65d";
    ctx.fillRect(x, p.y, p.w, 4);

    ctx.fillStyle = "#98745b";

    for (let i = 0; i < p.w; i += 38) {
      ctx.fillRect(x + i + 5, p.y + 26, 22, 5);
      ctx.fillRect(x + i + 15, p.y + 55, 13, 5);
    }

    ctx.fillStyle = "#403b36";

    for (let i = 0; i < p.w; i += 70) {
      ctx.fillRect(x + i + 30, p.y + 38, 4, 4);
    }
  });
}

// =============================================
// MOEDAS
// =============================================

function desenharMoedas() {
  moedas.forEach(m => {
    if (m.pega) return;

    const x = m.x - camera;
    if (x < -30 || x > LARGURA + 30) return;

    const pulsar = Math.sin(animacao * 0.09 + m.x) * 2;

    ctx.fillStyle = "#b77b22";
    ctx.fillRect(x - 9, m.y - 12 + pulsar, 18, 25);

    ctx.fillStyle = "#ffdc59";
    ctx.fillRect(x - 6, m.y - 11 + pulsar, 12, 22);

    ctx.fillStyle = "#fff1a7";
    ctx.fillRect(x - 2, m.y - 7 + pulsar, 4, 14);
  });
}

// =============================================
// INIMIGOS
// =============================================

function desenharInimigos() {
  inimigos.forEach(i => {
    if (!i.vivo) return;

    const x = i.x - camera;
    if (x < -50 || x > LARGURA + 50) return;

    const balanço = Math.sin(animacao * 0.13 + i.x) * 2;

    // Corpo
    ctx.fillStyle = "#8c2e45";
    ctx.fillRect(x + 4, i.y + 8 + balanço, 27, 25);

    // Cabeça
    ctx.fillStyle = "#c34b56";
    ctx.fillRect(x + 4, i.y + balanço, 28, 22);

    // Chifres
    ctx.fillStyle = "#e4b7a0";
    ctx.fillRect(x, i.y - 9 + balanço, 7, 13);
    ctx.fillRect(x + 29, i.y - 9 + balanço, 7, 13);

    // Olhos
    ctx.fillStyle = "#fff4d9";
    ctx.fillRect(x + 9, i.y + 7 + balanço, 6, 7);
    ctx.fillRect(x + 22, i.y + 7 + balanço, 6, 7);

    ctx.fillStyle = "#24131a";
    ctx.fillRect(x + 11, i.y + 9 + balanço, 3, 4);
    ctx.fillRect(x + 24, i.y + 9 + balanço, 3, 4);

    // Pés
    ctx.fillStyle = "#49232f";
    ctx.fillRect(x + 7, i.y + 30 + balanço, 8, 7);
    ctx.fillRect(x + 22, i.y + 30 + balanço, 8, 7);
  });
}

// =============================================
// PERSONAGEM DO JOGADOR
// =============================================

function desenharJogador() {
  const x = jogador.x - camera;

  if (jogador.invencivel > 0 &&
      Math.floor(jogador.invencivel / 6) % 2 === 0) {
    return;
  }

  const img = imagensPersonagens[personagemSelecionado.id];

  let balanço = 0;

  if (jogador.noChao && Math.abs(jogador.vx) > 0) {
    balanço = Math.sin(animacao * 0.28) * 4;
  } else if (jogador.noChao) {
    balanço = Math.sin(animacao * 0.06) * 1.5;
  }

  let altura = 84;
  if (!jogador.noChao) altura = 88;

  // Proteção de Nossa Senhora
  if (protecao > 0) {
    ctx.strokeStyle = "#a9dcff";
    ctx.lineWidth = 5;
    ctx.globalAlpha = 0.65 + Math.sin(animacao * 0.15) * 0.2;
    ctx.beginPath();
    ctx.ellipse(x + 21, jogador.y + 39, 39, 49, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  if (img && img.complete && img.naturalWidth > 0) {
    const proporcao = img.naturalWidth / img.naturalHeight;

    let largura = altura * proporcao;
    largura = Math.min(largura, 90);

    const posX = x + jogador.w / 2 - largura / 2;

    ctx.save();

    if (direcaoJogador < 0) {
      ctx.translate(x + jogador.w / 2, 0);
      ctx.scale(-1, 1);
      ctx.translate(-(x + jogador.w / 2), 0);
    }

    // Mantém a imagem original, sem apagar a roupa escura.
    ctx.drawImage(
      img,
      posX,
      jogador.y + jogador.h - altura + balanço,
      largura,
      altura
    );

    ctx.restore();
  } else {
    // Reserva visual enquanto a imagem carrega
    ctx.fillStyle = "#25212a";
    ctx.fillRect(x + 7, jogador.y + 15, 30, 60);

    ctx.fillStyle = "#f1c49b";
    ctx.fillRect(x + 10, jogador.y, 25, 25);

    ctx.fillStyle = "#d7b46a";
    ctx.fillRect(x + 19, jogador.y + 31, 5, 15);
  }

  // Brilho da Luz Divina
  if (personagemSelecionado.id === "jesus" &&
      habilidadeTempo > 260) {
    ctx.strokeStyle = "#ffe8a0";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + 21, jogador.y + 35, 52 + Math.sin(animacao * 0.3) * 5, 0, Math.PI * 2);
    ctx.stroke();
  }
}

// =============================================
// BANDEIRA DE CHEGADA
// =============================================

function desenharChegada() {
  const x = MUNDO - 100 - camera;

  ctx.fillStyle = "#c5a15e";
  ctx.fillRect(x, 270, 9, 190);

  ctx.fillStyle = "#8c263f";
  ctx.fillRect(x + 9, 275, 60, 38);

  ctx.fillStyle = "#f1d78d";
  ctx.fillRect(x + 9, 275, 60, 5);

  ctx.fillStyle = "#f1d78d";
  ctx.fillRect(x + 30, 284, 5, 18);
}

// =============================================
// DESENHO GERAL
// =============================================

function desenhar() {
  ctx.clearRect(0, 0, LARGURA, ALTURA);

  desenharFundo();
  desenharPlataformas();
  desenharArvores();
  desenharMoedas();
  desenharInimigos();
  desenharParticulas();
  desenharChegada();
  desenharJogador();

  // Indicador de habilidade
  if (personagemSelecionado.id === "jesus" ||
      personagemSelecionado.id === "maria") {
    ctx.fillStyle = "rgba(20,15,28,0.75)";
    ctx.fillRect(15, 15, 185, 35);

    ctx.fillStyle = "#ffe4a0";
    ctx.font = "bold 15px monospace";

    const nome = personagemSelecionado.id === "jesus"
      ? "E — LUZ DIVINA"
      : "E — MANTO DE PROTEÇÃO";

    ctx.fillText(nome, 24, 38);

    ctx.fillStyle = "#e2c47e";
    ctx.fillRect(15, 54, 185, 6);

    const progresso = 1 - habilidadeTempo / 300;

    ctx.fillStyle = "#79b8df";
    ctx.fillRect(15, 54, 185 * Math.max(0, progresso), 6);
  }
}

// =============================================
// LOOP PRINCIPAL
// =============================================

function loop(tempo) {
  if (!jogoAtivo) return;

  const delta = Math.min((tempo - ultimoTempo) / 16.67 || 1, 2);
  ultimoTempo = tempo;

  atualizar();
  desenhar();

  requestAnimationFrame(loop);
}
