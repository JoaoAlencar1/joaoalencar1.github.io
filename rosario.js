
(() => {
  const abrir = document.getElementById("abrirRosario");
  const tela = document.getElementById("telaRosario");
  const fechar = document.getElementById("fecharRosario");
  const cena = document.getElementById("rosarioCena");

  if (!abrir || !tela || !cena || !window.THREE) return;

  let renderer, camera, scene, rosario;
  let animacao;
  let arrastando = false;
  let moveu = false;
  let inicioX = 0;
  let inicioY = 0;
  let rotacaoInicial = 0;
  let rotacaoXInicial = 0;
  let contas = [];
  let raycaster;
  let ponteiro;

  const materialMadeira = new THREE.MeshPhysicalMaterial({
    color: 0x542a24,
    roughness: 0.29,
    metalness: 0.02,
    clearcoat: 0.8,
    clearcoatRoughness: 0.18
  });

  const materialDourado = new THREE.MeshStandardMaterial({
    color: 0xc5a15b,
    metalness: 0.82,
    roughness: 0.24
  });

  const materialCristo = new THREE.MeshStandardMaterial({
    color: 0xb99b7d,
    roughness: 0.65
  });

  function esfera(x, y, z, raio, material, nome) {
    const geometria = new THREE.SphereGeometry(raio, 32, 24);
    const objeto = new THREE.Mesh(geometria, material);
    objeto.position.set(x, y, z);
    objeto.name = nome || "";
    rosario.add(objeto);
    return objeto;
  }

  function elo(a, b, raio = 0.018) {
    const inicio = new THREE.Vector3(...a);
    const fim = new THREE.Vector3(...b);
    const direcao = new THREE.Vector3().subVectors(fim, inicio);
    const geometria = new THREE.CylinderGeometry(
      raio, raio, direcao.length(), 8
    );
    const objeto = new THREE.Mesh(geometria, materialDourado);
    objeto.position.copy(inicio).add(fim).multiplyScalar(0.5);
    objeto.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direcao.normalize()
    );
    rosario.add(objeto);
  }

  function conta(x, y, grande, identificacao) {
    const raio = grande ? 0.145 : 0.092;
    const objeto = esfera(
      x, y, 0,
      raio,
      materialMadeira.clone(),
      identificacao
    );

    objeto.userData.contaRosario = true;
    objeto.userData.original = objeto.material.color.clone();
    contas.push(objeto);
    return objeto;
  }

  function criarVoltaPrincipal() {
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
        conta(
          x, y, grande,
          grande
            ? `Pai-Nosso da dezena ${dezena + 1}`
            : `Ave-Maria ${posicao} da dezena ${dezena + 1}`
        );
      }
    }

    for (let i = 0; i < pontos.length; i++) {
      const atual = pontos[i];
      const proximo = pontos[(i + 1) % pontos.length];
      elo([atual[0], atual[1], 0], [proximo[0], proximo[1], 0]);
    }
  }

  function criarHaste() {
    const posicoes = [
      [0, -2.35],
      [0, -2.75],
      [0, -3.12],
      [0, -3.49]
    ];

    const medalhaY = -2.15;

    esfera(0, medalhaY, 0, 0.25, materialDourado, "Medalha central");

    const centro = esfera(
      0, medalhaY, 0.045, 0.17,
      new THREE.MeshStandardMaterial({
        color: 0x6a2639,
        roughness: 0.45
      }),
      "Medalha mariana"
    );

    // Detalhe central simbólico da medalha.
    esfera(0, medalhaY + 0.055, 0.19, 0.055, materialDourado);
    esfera(-0.055, medalhaY - 0.025, 0.19, 0.035, materialDourado);
    esfera(0.055, medalhaY - 0.025, 0.19, 0.035, materialDourado);

    let anterior = [0, medalhaY - 0.22, 0];

    posicoes.forEach((p, i) => {
      const grande = i === 0;
      const raio = grande ? 0.145 : 0.092;

      const atual = [p[0], p[1], 0];
      elo(anterior, atual);

      conta(p[0], p[1], grande, grande
        ? "Pai-Nosso inicial"
        : `Ave-Maria inicial ${i}`);

      anterior = atual;
    });

    // Corrente que liga a última conta ao crucifixo.
    elo(anterior, [0, -3.88, 0]);

    criarCrucifixo(0, -4.48);
  }

  function criarCrucifixo(x, y) {
    const madeira = materialMadeira;

    const haste = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 1.05, 0.13),
      madeira
    );
    haste.position.set(x, y, 0);
    rosario.add(haste);

    const travessa = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.14, 0.14),
      madeira
    );
    travessa.position.set(x, y + 0.22, 0);
    rosario.add(travessa);

    const corpo = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.43, 0.055),
      materialCristo
    );
    corpo.position.set(x, y + 0.16, 0.105);
    rosario.add(corpo);

    esfera(x, y + 0.43, 0.12, 0.085, materialCristo);
  }

  function criarRosario() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf7f4ee);

    camera = new THREE.PerspectiveCamera(
      42, 1, 0.1, 100
    );
    camera.position.set(0, 0, 12.5);

    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    cena.innerHTML = "";
    cena.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 1.5));

    const luz = new THREE.DirectionalLight(0xffffff, 3);
    luz.position.set(-4, 6, 8);
    scene.add(luz);

    const preenchimento = new THREE.PointLight(0xd8b879, 1.5);
    preenchimento.position.set(4, -3, 5);
    scene.add(preenchimento);

    rosario = new THREE.Group();
    scene.add(rosario);

    criarVoltaPrincipal();
    criarHaste();

    raycaster = new THREE.Raycaster();
    ponteiro = new THREE.Vector2();

    redimensionar();
    animar();
  }

  function redimensionar() {
    if (!renderer || !camera) return;

    const largura = cena.clientWidth || 600;
    const altura = Math.max(420, cena.clientHeight || 620);

    renderer.setSize(largura, altura);
    camera.aspect = largura / altura;
    camera.updateProjectionMatrix();

    const escala = largura < 600 ? 0.82 : 1;
    rosario.scale.setScalar(escala);
  }

  function animar() {
    animacao = requestAnimationFrame(animar);

    if (rosario && !arrastando) {
      rosario.rotation.y += 0.0007;
    }

    renderer.render(scene, camera);
  }

  function selecionar(evento) {
    const retangulo = renderer.domElement.getBoundingClientRect();

    ponteiro.x =
      ((evento.clientX - retangulo.left) / retangulo.width) * 2 - 1;
    ponteiro.y =
      -((evento.clientY - retangulo.top) / retangulo.height) * 2 + 1;

    raycaster.setFromCamera(ponteiro, camera);

    const atingidos = raycaster.intersectObjects(contas);

    if (!atingidos.length) return;

    const escolhida = atingidos[0].object;

    contas.forEach(c => {
      c.material.emissive.setHex(0x000000);
      c.material.color.copy(c.userData.original);
    });

    escolhida.material.emissive.setHex(0x5c2614);
    escolhida.material.color.setHex(0xd6a16c);

    const oracao = document.getElementById("oracaoAtual");
    const contador = document.getElementById("contadorRosario");

    if (oracao) oracao.textContent = escolhida.name;
    if (contador) contador.textContent = "Conta selecionada";
  }

  function iniciarArraste(evento) {
    arrastando = true;
    moveu = false;
    inicioX = evento.clientX;
    inicioY = evento.clientY;
    rotacaoInicial = rosario.rotation.y;
    rotacaoXInicial = rosario.rotation.x;
    renderer.domElement.setPointerCapture(evento.pointerId);
  }

  function moverArraste(evento) {
    if (!arrastando) return;

    const dx = evento.clientX - inicioX;
    const dy = evento.clientY - inicioY;

    if (Math.abs(dx) + Math.abs(dy) > 5) moveu = true;

    rosario.rotation.y = rotacaoInicial + dx * 0.008;
    rosario.rotation.x = Math.max(
      -0.5,
      Math.min(0.5, rotacaoXInicial + dy * 0.004)
    );
  }

  function terminarArraste(evento) {
    if (!arrastando) return;
    arrastando = false;

    if (!moveu) selecionar(evento);
  }

  function abrirRosario() {
    tela.hidden = false;

    if (!renderer) {
      criarRosario();
    } else {
      redimensionar();
    }
  }

  function fecharRosario() {
    tela.hidden = true;
  }

  abrir.addEventListener("click", abrirRosario);
  fechar.addEventListener("click", fecharRosario);

  window.addEventListener("resize", redimensionar);

  cena.addEventListener("pointerdown", iniciarArraste);
  cena.addEventListener("pointermove", moverArraste);
  cena.addEventListener("pointerup", terminarArraste);
  cena.addEventListener("pointercancel", () => {
    arrastando = false;
  });
})();

