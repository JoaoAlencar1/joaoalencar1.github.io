
(() => {
  "use strict";

  const $ = id => document.getElementById(id);
  const abrir = $("abrirRosario");
  const tela = $("telaRosario");
  const fechar = $("fecharRosario");
  const cena = $("rosarioCena");

  if (!abrir || !tela || !cena || !window.THREE) {
    console.error("Rosário: elementos ou Three.js não encontrados.");
    return;
  }

  if (window.__rosarioMarianoIniciado) return;
  window.__rosarioMarianoIniciado = true;

  const THREE = window.THREE;
  const STORAGE = "capela_rosario_progresso_v2";

  let scene, camera, renderer, rosario, raycaster, pointer;
  let contas = [];
  let objetosSelecionaveis = [];
  let sequencia = [];
  let etapa = 0;
  let iniciado = false;
  let arrastando = false;
  let movendo = false;
  let inicioX = 0, inicioY = 0;
  let rotY = 0, rotX = 0;
  let velocidadeY = 0, velocidadeX = 0;
  let ultimoX = 0, ultimoY = 0;
  let escalaZoom = 1;
  let frame = null;
  let ultimaContaSelecionada = null;

// MADEIRA NOBRE — VINHO ESCURO
const madeira = new THREE.MeshPhysicalMaterial({
  color: 0x3b101b,
  roughness: 0.19,
  metalness: 0.02,
  clearcoat: 1,
  clearcoatRoughness: 0.12,
  sheen: 0.35,
  sheenColor: new THREE.Color(0x8c3545),
  sheenRoughness: 0.3
});

// MADEIRA DOS DETALHES
const madeiraClara = new THREE.MeshPhysicalMaterial({
  color: 0x521d28,
  roughness: 0.24,
  metalness: 0.04,
  clearcoat: 0.95,
  clearcoatRoughness: 0.16
});

// OURO ENVELHECIDO
const ouro = new THREE.MeshStandardMaterial({
  color: 0xb18a43,
  metalness: 0.95,
  roughness: 0.24
});

// OURO POLIDO
const ouroClaro = new THREE.MeshStandardMaterial({
  color: 0xe6c477,
  metalness: 0.92,
  roughness: 0.16
});

  const marfim = new THREE.MeshPhysicalMaterial({
    color: 0xf0e5d0,
    roughness: 0.3,
    clearcoat: 0.6
  });

  const peleCristo = new THREE.MeshStandardMaterial({
    color: 0xc5a17e,
    roughness: 0.6
  });

  function esfera(x, y, z, raio, material, nome = "") {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(raio, 40, 32),
      material.clone()
    );

    mesh.position.set(x, y, z);
    mesh.name = nome;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    rosario.add(mesh);

    if (nome) objetosSelecionaveis.push(mesh);
    return mesh;
  }

  function cilindroEntre(a, b, raio, material, segmentos = 12) {
    const inicio = new THREE.Vector3(...a);
    const fim = new THREE.Vector3(...b);
    const direcao = new THREE.Vector3().subVectors(fim, inicio);

    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(
        raio, raio, direcao.length(), segmentos
      ),
      material
    );

    mesh.position.copy(inicio).add(fim).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direcao.clone().normalize()
    );

    mesh.castShadow = true;
    rosario.add(mesh);
    return mesh;
  }

  function elo(a, b) {
    cilindroEntre(a, b, 0.018, ouro, 10);
  }

  function argola(x, y, z, tamanho = 0.045) {
    const mesh = new THREE.Mesh(
      new THREE.TorusGeometry(tamanho, 0.012, 8, 24),
      ouroClaro
    );
    mesh.position.set(x, y, z);
    rosario.add(mesh);
    return mesh;
  }

function criarConta(x, y, grande, identificacao, tipo) {
  const raio = grande ? 0.155 : 0.091;
  const material = tipo === "marfim" ? marfim : madeira;

  const mesh = esfera(
    x, y, 0,
    raio,
    material,
    identificacao
  );

  // Acabamento arredondado e polido
  mesh.scale.set(1, 1, 0.82);

  // Pequeno reflexo de luz na superfície
  mesh.material.roughness = 0.16;
  mesh.material.clearcoat = 1;
  mesh.material.clearcoatRoughness = 0.10;

  mesh.userData = {
    ...mesh.userData,
    tipo,
    grande,
    identificacao,
    original: mesh.material.color.clone(),
    emissivoOriginal: mesh.material.emissive.clone()
  };

  mesh.userData.conta = true;
  contas.push(mesh);

  return mesh;
}

  function criarContasDoRosario() {
    const rx = 2.45;
    const ry = 2.05;
    const total = 55;
    const pontos = [];

    for (let dezena = 0; dezena < 5; dezena++) {
      for (let posicao = 0; posicao < 11; posicao++) {
        const indice = dezena * 11 + posicao;
        const angulo = -Math.PI / 2 +
          (indice / total) * Math.PI * 2;

        const x = Math.cos(angulo) * rx;
        const y = Math.sin(angulo) * ry;

        pontos.push([x, y]);

        const grande = posicao === 0;
        const nome = grande
          ? `Pai-Nosso da ${dezena + 1}ª dezena`
          : `Ave-Maria ${posicao} da ${dezena + 1}ª dezena`;

        criarConta(x, y, grande, nome, "madeira");
      }
    }

    for (let i = 0; i < pontos.length; i++) {
      const a = pontos[i];
      const b = pontos[(i + 1) % pontos.length];

      elo([a[0], a[1], 0], [b[0], b[1], 0]);
      argola(a[0], a[1], 0, 0.035);
    }
  }

function criarMedalha() {
  const grupo = new THREE.Group();
  grupo.position.set(0, -2.24, 0);
  rosario.add(grupo);

  // Corpo principal em ouro envelhecido
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.27, 0.27, 0.10, 96),
    ouro
  );
  base.rotation.x = Math.PI / 2;
  base.castShadow = true;
  base.receiveShadow = true;
  grupo.add(base);

  // Centro em esmalte vinho
  const centro = new THREE.Mesh(
    new THREE.CircleGeometry(0.215, 96),
    new THREE.MeshPhysicalMaterial({
      color: 0x541522,
      roughness: 0.2,
      metalness: 0.18,
      clearcoat: 1,
      clearcoatRoughness: 0.08
    })
  );
  centro.position.z = 0.058;
  grupo.add(centro);

  // Aro externo
  const aro = new THREE.Mesh(
    new THREE.TorusGeometry(0.235, 0.018, 16, 96),
    ouroClaro
  );
  aro.position.z = 0.065;
  grupo.add(aro);

  // Filete interno
  const filete = new THREE.Mesh(
    new THREE.TorusGeometry(0.205, 0.006, 10, 96),
    ouro
  );
  filete.position.z = 0.068;
  grupo.add(filete);

  // Pequenos detalhes ornamentais na borda
  for (let i = 0; i < 16; i++) {
    const angulo = (i / 16) * Math.PI * 2;

    const detalhe = new THREE.Mesh(
      new THREE.SphereGeometry(0.012, 16, 12),
      ouroClaro
    );

    detalhe.position.set(
      Math.cos(angulo) * 0.235,
      Math.sin(angulo) * 0.235,
      0.073
    );

    grupo.add(detalhe);
  }

  // Manto mariano
  const manto = new THREE.Mesh(
    new THREE.ConeGeometry(0.105, 0.25, 48),
    ouroClaro
  );
  manto.position.set(0, -0.035, 0.085);
  grupo.add(manto);

  // Cabeça
  const cabeca = new THREE.Mesh(
    new THREE.SphereGeometry(0.052, 32, 24),
    ouroClaro
  );
  cabeca.position.set(0, 0.105, 0.09);
  grupo.add(cabeca);

  // Auréola
  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(0.075, 0.009, 12, 48),
    ouroClaro
  );
  halo.position.set(0, 0.105, 0.09);
  grupo.add(halo);

  // Argola superior
  const argolaSuperior = new THREE.Mesh(
    new THREE.TorusGeometry(0.065, 0.012, 12, 32),
    ouro
  );
  argolaSuperior.position.set(0, 0.32, 0);
  grupo.add(argolaSuperior);

  return grupo;
}

  function criarHaste() {
    const medalhaY = -2.24;
    const pontos = [
      [0, -2.68],
      [0, -3.08],
      [0, -3.45],
      [0, -3.82]
    ];

    elo([0, medalhaY - 0.29, 0], [0, -2.68, 0]);

    pontos.forEach((p, i) => {
      const grande = i === 0;

      criarConta(
        p[0], p[1], grande,
        grande
          ? "Pai-Nosso inicial"
          : `Ave-Maria inicial ${i}`,
        "madeira"
      );

      if (i < pontos.length - 1) {
        elo([p[0], p[1], 0], [pontos[i + 1][0], pontos[i + 1][1], 0]);
      }
    });

    elo([0, -3.82, 0], [0, -4.02, 0]);
    criarCrucifixo();
  }

function criarCrucifixo() {
  const x = 0;
  const y = -4.55;

  const cruz = new THREE.Group();
  cruz.position.set(x, y, 0);
  rosario.add(cruz);

  // Madeira principal
  const haste = new THREE.Mesh(
    new THREE.BoxGeometry(0.17, 1.08, 0.16),
    madeiraClara
  );
  haste.castShadow = true;
  haste.receiveShadow = true;
  cruz.add(haste);

  // Travessa horizontal
  const travessa = new THREE.Mesh(
    new THREE.BoxGeometry(0.70, 0.16, 0.17),
    madeiraClara
  );
  travessa.position.y = 0.22;
  travessa.castShadow = true;
  cruz.add(travessa);

  // Filete dourado superior
  const filete = new THREE.Mesh(
    new THREE.BoxGeometry(0.19, 0.025, 0.018),
    ouroClaro
  );
  filete.position.set(0, 0.47, 0.091);
  cruz.add(filete);

  // Placa INRI
  const placa = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.12, 0.08),
    ouro
  );
  placa.position.set(0, 0.48, 0.11);
  cruz.add(placa);

  // Corpo de Cristo
  const corpo = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.065, 0.34, 8, 24),
    peleCristo
  );
  corpo.position.set(0, 0.18, 0.13);
  corpo.castShadow = true;
  cruz.add(corpo);

  // Cabeça
  const cabeca = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 32, 32),
    peleCristo
  );
  cabeca.position.set(0, 0.43, 0.15);
  cabeca.castShadow = true;
  cruz.add(cabeca);

  // Braço esquerdo
  const bracoEsq = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, 0.39, 24),
    peleCristo
  );
  bracoEsq.position.set(-0.20, 0.29, 0.14);
  bracoEsq.rotation.z = Math.PI / 2.6;
  cruz.add(bracoEsq);

  // Braço direito
  const bracoDir = bracoEsq.clone();
  bracoDir.position.x = 0.20;
  bracoDir.rotation.z = -Math.PI / 2.6;
  cruz.add(bracoDir);

  // Pernas
  const pernas = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, 0.35, 24),
    peleCristo
  );
  pernas.position.set(0, -0.13, 0.14);
  cruz.add(pernas);

  // Pano de pureza
  const detalhe = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.09, 0.08),
    marfim
  );
  detalhe.position.set(0, -0.03, 0.18);
  cruz.add(detalhe);

  // Acabamento dourado nas extremidades
  const ornamentos = [
    [0, 0.52],
    [0, -0.52],
    [-0.32, 0.22],
    [0.32, 0.22]
  ];

  ornamentos.forEach(([ox, oy]) => {
    const peca = new THREE.Mesh(
      new THREE.SphereGeometry(0.035, 20, 16),
      ouroClaro
    );
    peca.position.set(ox, oy, 0.09);
    cruz.add(peca);
  });

  objetosSelecionaveis.push(cruz);
  cruz.userData.nome = "Crucifixo";
}

  const oracoes = {
    sinal: "Pelo sinal da Santa Cruz, livrai-nos, Deus, Nosso Senhor, dos nossos inimigos. Em nome do Pai e do Filho e do Espírito Santo. Amém.",
    oferecimento: "Divino Jesus, nós Vos oferecemos este Terço que vamos rezar, meditando nos mistérios da nossa Redenção. Concedei-nos, pela intercessão de Maria, Vossa Mãe Santíssima, as virtudes que nos são necessárias para bem rezá-lo e a graça de ganharmos as indulgências desta santa devoção. Amém.",
    creio: "Creio em Deus Pai todo-poderoso, criador do céu e da terra; e em Jesus Cristo, seu único Filho, nosso Senhor; que foi concebido pelo poder do Espírito Santo; nasceu da Virgem Maria; padeceu sob Pôncio Pilatos, foi crucificado, morto e sepultado; desceu à mansão dos mortos; ressuscitou ao terceiro dia; subiu aos céus; está sentado à direita de Deus Pai todo-poderoso, donde há de vir a julgar os vivos e os mortos. Creio no Espírito Santo, na Santa Igreja Católica, na comunhão dos santos, na remissão dos pecados, na ressurreição da carne e na vida eterna. Amém.",
    pai: "Pai nosso que estais nos céus, santificado seja o vosso nome; venha a nós o vosso Reino; seja feita a vossa vontade, assim na terra como no céu. O pão nosso de cada dia nos dai hoje; perdoai-nos as nossas ofensas, assim como nós perdoamos a quem nos tem ofendido; e não nos deixeis cair em tentação, mas livrai-nos do mal. Amém.",
    ave: "Ave, Maria, cheia de graça, o Senhor é convosco; bendita sois vós entre as mulheres, e bendito é o fruto do vosso ventre, Jesus. Santa Maria, Mãe de Deus, rogai por nós, pecadores, agora e na hora de nossa morte. Amém.",
    gloria: "Glória ao Pai, ao Filho e ao Espírito Santo. Como era no princípio, agora e sempre. Amém.",
    fatima: "Ó meu Jesus, perdoai-nos, livrai-nos do fogo do inferno, levai as almas todas para o céu e socorrei principalmente as que mais precisarem.",
    agradecimento: "Infinitas graças vos damos, Soberana Rainha, pelos benefícios que todos os dias recebemos de vossas mãos liberais. Dignai-vos, agora e para sempre, tomar-nos debaixo do vosso poderoso amparo e, para mais vos obrigar, vos saudamos com uma Salve-Rainha.",
    salve: "Salve, Rainha, Mãe de misericórdia, vida, doçura e esperança nossa, salve! A vós bradamos, os degredados filhos de Eva. A vós suspiramos, gemendo e chorando neste vale de lágrimas. Eia, pois, advogada nossa, esses vossos olhos misericordiosos a nós volvei. E depois deste desterro, mostrai-nos Jesus, bendito fruto do vosso ventre. Ó clemente, ó piedosa, ó doce sempre Virgem Maria. Rogai por nós, Santa Mãe de Deus, para que sejamos dignos das promessas de Cristo. Amém.",
    resposta: "V. Rogai por nós, Santa Mãe de Deus. R. Para que sejamos dignos das promessas de Cristo. Amém."
  };

  const mistérios = {
    Gozosos: [
      "A Anunciação do Anjo a Maria",
      "A Visitação de Maria a Isabel",
      "O Nascimento de Jesus",
      "A Apresentação de Jesus no Templo",
      "A Perda e o Encontro de Jesus no Templo"
    ],
    Dolorosos: [
      "A Agonia de Jesus no Horto",
      "A Flagelação de Jesus",
      "A Coroação de Espinhos",
      "Jesus carrega a Cruz até o Calvário",
      "A Crucificação e Morte de Jesus"
    ],
    Gloriosos: [
      "A Ressurreição de Jesus",
      "A Ascensão de Jesus ao Céu",
      "A Descida do Espírito Santo",
      "A Assunção de Maria ao Céu",
      "A Coroação de Maria como Rainha do Céu e da Terra"
    ],
    Luminosos: [
      "O Batismo de Jesus no Rio Jordão",
      "A autorrevelação de Jesus nas Bodas de Caná",
      "O Anúncio do Reino de Deus",
      "A Transfiguração de Jesus",
      "A Instituição da Eucaristia"
    ]
  };

  function misterioDoDia() {
    const dia = new Date().getDay();
    const tipos = {
      0: "Gloriosos",
      1: "Gozosos",
      2: "Dolorosos",
      3: "Gloriosos",
      4: "Luminosos",
      5: "Dolorosos",
      6: "Gozosos"
    };
    return tipos[dia];
  }

  function montarSequencia() {
    const lista = [];
    const tipo = misterioDoDia();

    function adicionar(titulo, texto, local, contaIndex = null, categoria = "") {
      lista.push({ titulo, texto, local, contaIndex, categoria });
    }

    adicionar("Sinal da Cruz", oracoes.sinal, "Crucifixo");
    adicionar("Oferecimento do Terço", oracoes.oferecimento, "Crucifixo");
    adicionar("Creio", oracoes.creio, "Crucifixo");
    adicionar("Pai-Nosso inicial", oracoes.pai, "Conta grande da haste", 55);
    adicionar("Primeira Ave-Maria", oracoes.ave, "Primeira conta pequena da haste", 56);
    adicionar("Segunda Ave-Maria", oracoes.ave, "Segunda conta pequena da haste", 57);
    adicionar("Terceira Ave-Maria", oracoes.ave, "Terceira conta pequena da haste", 58);
    adicionar("Glória ao Pai", oracoes.gloria, "Medalha mariana");
    adicionar("Jaculatória de Fátima", oracoes.fatima, "Medalha mariana");

    mistérios[tipo].forEach((nome, dezena) => {
      adicionar(
        `${dezena + 1}º Mistério ${tipo}`,
        `Contemplemos: ${nome}.`,
        "Meditação"
      );

      adicionar(
        `Pai-Nosso — ${dezena + 1}ª dezena`,
        oracoes.pai,
        "Conta grande",
        dezena * 11
      );

      for (let n = 1; n <= 10; n++) {
        adicionar(
          `Ave-Maria ${n}/10 — ${dezena + 1}ª dezena`,
          oracoes.ave,
          `Conta pequena ${n}`,
          dezena * 11 + n
        );
      }

      adicionar(
        "Glória ao Pai",
        oracoes.gloria,
        "Final da dezena"
      );

      adicionar(
        "Jaculatória de Fátima",
        oracoes.fatima,
        "Final da dezena"
      );
    });

    adicionar("Agradecimento", oracoes.agradecimento, "Orações finais");
    adicionar("Salve-Rainha", oracoes.salve, "Orações finais");
    adicionar("Resposta final", oracoes.resposta, "Orações finais");
    adicionar("Sinal da Cruz", oracoes.sinal, "Crucifixo");

    return lista;
  }

  function salvarProgresso() {
    try {
      localStorage.setItem(STORAGE, JSON.stringify({
        etapa,
        data: new Date().toISOString().slice(0, 10)
      }));
    } catch (e) {
      console.warn("Não foi possível salvar o progresso.");
    }
  }

  function restaurarProgresso() {
    try {
      const salvo = JSON.parse(localStorage.getItem(STORAGE));
      if (salvo && salvo.data === new Date().toISOString().slice(0, 10)) {
        etapa = Math.min(Math.max(0, salvo.etapa || 0), sequencia.length - 1);
      }
    } catch (e) {
      etapa = 0;
    }
  }

  function mostrarEtapa() {
    const atual = sequencia[etapa];
    if (!atual) return;

    const titulo = $("oracaoAtual");
    const contador = $("contadorRosario");

    if (titulo) {
      titulo.textContent = atual.titulo;
    }

    if (contador) {
      contador.textContent =
        `${etapa + 1} de ${sequencia.length} · ${atual.local}`;
    }

    let texto = $("textoOracaoRosario");
    if (!texto) {
      texto = document.createElement("p");
      texto.id = "textoOracaoRosario";
      texto.className = "rosario-texto";
      const controles = document.querySelector(".rosario-controles");
      if (controles) controles.appendChild(texto);
    }

    if (texto) texto.textContent = atual.texto;

    const botao = $("avancarRosario");
    if (botao) {
      botao.textContent =
        etapa === sequencia.length - 1
          ? "Concluir Rosário"
          : "Próxima oração";
    }

    const voltar = $("voltarRosario");
    if (voltar) voltar.disabled = etapa === 0;

    destacarContaDaEtapa();
    salvarProgresso();
  }

  function destacarContaDaEtapa() {
    contas.forEach(c => {
      c.material.emissive.setHex(0x000000);
      c.material.color.copy(c.userData.original);
      c.scale.setScalar(1);
    });

    const atual = sequencia[etapa];
    if (!atual || atual.contaIndex === null) return;

    const conta = contas[atual.contaIndex];
    if (!conta) return;

    conta.material.emissive.setHex(0x57210e);
    conta.material.color.setHex(0xe4b77a);
    conta.scale.setScalar(1.16);
    ultimaContaSelecionada = conta;
  }

  function avancar() {
    if (etapa < sequencia.length - 1) {
      etapa++;
      mostrarEtapa();
    } else {
      const titulo = $("oracaoAtual");
      const texto = $("textoOracaoRosario");
      if (titulo) titulo.textContent = "Rosário concluído";
      if (texto) texto.textContent =
        "Que a Santíssima Virgem Maria nos conduza sempre a Jesus. Amém.";
      localStorage.removeItem(STORAGE);
    }
  }

  function voltar() {
    if (etapa > 0) {
      etapa--;
      mostrarEtapa();
    }
  }

  function selecionarObjeto(evento) {
    const rect = renderer.domElement.getBoundingClientRect();

    pointer.x = ((evento.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((evento.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);
    const encontrados = raycaster.intersectObjects(contas, false);

    if (!encontrados.length) return;

    const conta = encontrados[0].object;
    const indice = contas.indexOf(conta);

    const etapaCorrespondente = sequencia.findIndex(
      item => item.contaIndex === indice
    );

    if (etapaCorrespondente >= 0) {
      etapa = etapaCorrespondente;
      mostrarEtapa();
    } else {
      conta.material.emissive.setHex(0x57210e);
      conta.material.color.setHex(0xe4b77a);
    }
  }

  function iniciarArraste(evento) {
    if (evento.target.closest("button")) return;

    arrastando = true;
    movendo = false;
    inicioX = evento.clientX;
    inicioY = evento.clientY;
    ultimoX = evento.clientX;
    ultimoY = evento.clientY;
    rotY = rosario.rotation.y;
    rotX = rosario.rotation.x;
    velocidadeY = 0;
    velocidadeX = 0;

    renderer.domElement.setPointerCapture(evento.pointerId);
  }

  function moverArraste(evento) {
    if (!arrastando) return;

    const dx = evento.clientX - inicioX;
    const dy = evento.clientY - inicioY;

    if (Math.abs(dx) + Math.abs(dy) > 5) movendo = true;

    velocidadeY = (evento.clientX - ultimoX) * 0.0015;
    velocidadeX = (evento.clientY - ultimoY) * 0.001;

    ultimoX = evento.clientX;
    ultimoY = evento.clientY;

    rosario.rotation.y = rotY + dx * 0.006;
    rosario.rotation.x = Math.max(
      -0.45,
      Math.min(0.45, rotX + dy * 0.004)
    );
  }

  function terminarArraste(evento) {
    if (!arrastando) return;
    arrastando = false;

    if (!movendo) selecionarObjeto(evento);
  }

  function zoom(diferenca) {
    escalaZoom = THREE.MathUtils.clamp(
      escalaZoom + diferenca,
      0.65,
      1.75
    );

    camera.position.z = 12.5 / escalaZoom;
  }

  function adicionarControles() {
    const controles = document.querySelector(".rosario-controles");
    if (!controles) return;

    if (!$("voltarRosario")) {
      const voltar = document.createElement("button");
      voltar.id = "voltarRosario";
      voltar.textContent = "Oração anterior";
      voltar.type = "button";
      controles.appendChild(voltar);
      voltar.addEventListener("click", voltarOracao);
    }

    if (!$("zoomMenosRosario")) {
      const menos = document.createElement("button");
      menos.id = "zoomMenosRosario";
      menos.textContent = "−";
      menos.type = "button";
      controles.appendChild(menos);
      menos.addEventListener("click", () => zoom(-0.12));
    }

    if (!$("zoomMaisRosario")) {
      const mais = document.createElement("button");
      mais.id = "zoomMaisRosario";
      mais.textContent = "+";
      mais.type = "button";
      controles.appendChild(mais);
      mais.addEventListener("click", () => zoom(0.12));
    }

    if (!$("reiniciarRosario")) {
      const reiniciar = document.createElement("button");
      reiniciar.id = "reiniciarRosario";
      reiniciar.textContent = "Recomeçar";
      reiniciar.type = "button";
      controles.appendChild(reiniciar);
      reiniciar.addEventListener("click", () => {
        etapa = 0;
        mostrarEtapa();
      });
    }
  }

  function voltarOracao() {
    voltar();
  }

  function adicionarEstilo() {
    if ($("estiloRosarioMariano")) return;

    const css = document.createElement("style");
    css.id = "estiloRosarioMariano";
    css.textContent = `
      #telaRosario {
        position: fixed;
        inset: 0;
        z-index: 9999;
        overflow-y: auto;
        background:
          radial-gradient(ellipse at 50% 35%, #fffdf8 0%, #eee5d7 70%, #dfd1bd 100%);
        padding: 22px;
      }

      #telaRosario .rosario-cabecalho {
        text-align: center;
        color: #542032;
        margin: 0 auto 16px;
      }

      #telaRosario .rosario-cabecalho h2 {
        font-family: Georgia, serif;
        font-weight: 500;
        letter-spacing: 2px;
      }

      #rosarioCena {
        width: min(100%, 900px);
        height: min(70vh, 700px);
        min-height: 430px;
        margin: 0 auto;
        border: 1px solid rgba(151, 113, 62, .28);
        border-radius: 22px;
        overflow: hidden;
        background:
          radial-gradient(circle at 50% 45%, #fffdf8, #e9ddca);
        box-shadow:
          0 22px 65px rgba(58, 35, 26, .17),
          inset 0 0 40px rgba(255,255,255,.7);
        touch-action: none;
        cursor: grab;
      }

      #rosarioCena:active { cursor: grabbing; }

      #rosarioCena canvas {
        width: 100%;
        height: 100%;
        display: block;
        touch-action: none;
      }

      .rosario-controles {
        width: min(100%, 760px);
        margin: 18px auto 30px;
        text-align: center;
        color: #4a2b2c;
      }

      #oracaoAtual {
        font-family: Georgia, serif;
        font-size: 21px;
        font-weight: 600;
        color: #641d32;
        margin: 8px 0;
      }

      #contadorRosario {
        font-size: 13px;
        letter-spacing: .5px;
        color: #8c765b;
      }

      .rosario-texto {
        max-width: 680px;
        margin: 14px auto;
        padding: 17px 22px;
        border-left: 3px solid #c5a15b;
        background: rgba(255,255,255,.55);
        border-radius: 0 12px 12px 0;
        font-family: Georgia, serif;
        font-size: 16px;
        line-height: 1.75;
        color: #44352f;
        text-align: left;
      }

      .rosario-controles button,
      #telaRosario .rosario-cabecalho button {
        border: 1px solid #c5a15b;
        background: #641d32;
        color: #fffaf1;
        border-radius: 30px;
        padding: 11px 20px;
        margin: 5px;
        font-size: 14px;
        cursor: pointer;
        transition: .2s ease;
      }

      .rosario-controles button:hover,
      #telaRosario .rosario-cabecalho button:hover {
        background: #421322;
        transform: translateY(-2px);
      }

      .rosario-controles button:disabled {
        opacity: .4;
        cursor: not-allowed;
      }

      @media(max-width:600px) {
        #telaRosario { padding: 12px; }
        #rosarioCena { height: 55vh; min-height: 380px; }
        .rosario-texto { font-size: 15px; padding: 13px; }
        #oracaoAtual { font-size: 18px; }
      }
    `;
    document.head.appendChild(css);
  }

  function redimensionar() {
    if (!renderer || !camera) return;

    const largura = cena.clientWidth || 700;
    const altura = cena.clientHeight || 600;

    renderer.setSize(largura, altura);
    camera.aspect = largura / altura;
    camera.updateProjectionMatrix();
  }

  function animar() {
    frame = requestAnimationFrame(animar);

    if (!arrastando && rosario) {
      rosario.rotation.y += velocidadeY;
      rosario.rotation.x += velocidadeX;
      velocidadeY *= 0.94;
      velocidadeX *= 0.94;

      if (Math.abs(velocidadeY) < 0.00005) velocidadeY = 0;
      if (Math.abs(velocidadeX) < 0.00005) velocidadeX = 0;
    }

    if (renderer && scene && camera) {
      renderer.render(scene, camera);
    }
  }

function criarCena() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0xe9dfd0);

  camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, -0.15, 12.5);

  renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  cena.innerHTML = "";
  cena.appendChild(renderer.domElement);

  // Luz ambiente quente e suave
  scene.add(
    new THREE.HemisphereLight(0xfff5e8, 0x59402f, 1.8)
  );

  // Luz principal
  const luzPrincipal = new THREE.DirectionalLight(0xfff0d8, 3.5);
  luzPrincipal.position.set(-4, 6, 8);
  luzPrincipal.castShadow = true;
  luzPrincipal.shadow.mapSize.set(2048, 2048);
  scene.add(luzPrincipal);

  // Reflexo dourado lateral
  const luzDourada = new THREE.PointLight(0xe2bd78, 1.5, 20);
  luzDourada.position.set(4, -2, 5);
  scene.add(luzDourada);

  // Luz frontal difusa
  const luzFrontal = new THREE.PointLight(0xfff8ec, 1.1, 20);
  luzFrontal.position.set(0, 2, 8);
  scene.add(luzFrontal);

  // Contraluz delicada
  const contraluz = new THREE.DirectionalLight(0xd5a85d, 1.1);
  contraluz.position.set(3, 4, -5);
  scene.add(contraluz);

  rosario = new THREE.Group();
  scene.add(rosario);

  criarContasDoRosario();
  criarMedalha();
  criarHaste();

  raycaster = new THREE.Raycaster();
  pointer = new THREE.Vector2();

  redimensionar();
  animar();

  renderer.domElement.addEventListener("wheel", evento => {
    evento.preventDefault();
    zoom(evento.deltaY > 0 ? -0.09 : 0.09);
  }, { passive: false });

  renderer.domElement.addEventListener("pointerdown", iniciarArraste);
  renderer.domElement.addEventListener("pointermove", moverArraste);
  renderer.domElement.addEventListener("pointerup", terminarArraste);
  renderer.domElement.addEventListener("pointercancel", () => {
    arrastando = false;
  });
}

  function abrirRosario() {
    tela.hidden = false;
    adicionarEstilo();
    adicionarControles();

    if (!iniciado) {
      criarCena();
      sequencia = montarSequencia();
      restaurarProgresso();
      iniciado = true;
    } else {
      redimensionar();
    }

    mostrarEtapa();
  }

  function fecharRosario() {
    tela.hidden = true;
  }

  abrir.addEventListener("click", abrirRosario);
  fechar?.addEventListener("click", fecharRosario);

  $("avancarRosario")?.addEventListener("click", avancar);

  window.addEventListener("resize", redimensionar);
})();
