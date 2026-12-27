
const Rosario = {
  cena: null,
  camera: null,
  renderizador: null,
  grupo: null,
  contas: [],
  animacao: null,
  contaAtual: 0,
  arrastando: false,
  movimento: false,
  anterior: { x: 0, y: 0 },
  rotacao: { x: 0, y: 0 },

  oracoes: [
    ["Sinal da Cruz", "Em nome do Pai, do Filho e do Espírito Santo. Amém."],
    ["Creio", "Creio em Deus Pai todo-poderoso, criador do céu e da terra..."],
    ["Pai-Nosso", "Pai nosso que estais nos céus, santificado seja o vosso nome..."],
    ["Ave-Maria", "Ave Maria, cheia de graça, o Senhor é convosco..."],
    ["Glória ao Pai", "Glória ao Pai, ao Filho e ao Espírito Santo. Amém."]
  ],

  iniciar() {
    document.getElementById("abrirRosario").addEventListener("click", () => {
      document.getElementById("telaRosario").hidden = false;

      if (!this.cena) this.criarCena();

      this.atualizar();
    });

    document.getElementById("fecharRosario").addEventListener("click", () => {
      document.getElementById("telaRosario").hidden = true;
    });

    document.getElementById("avancarRosario").addEventListener("click", () => {
      this.contaAtual++;
      this.atualizar();
      this.destacarConta(this.contaAtual % this.contas.length);
    });

    window.addEventListener("resize", () => this.redimensionar());
  },

  criarCena() {
    const area = document.getElementById("rosarioCena");

    area.innerHTML = "";
    area.style.width = "100%";
    area.style.height = "620px";
    area.style.maxWidth = "900px";
    area.style.margin = "0 auto";

    const largura = area.clientWidth || 700;
    const altura = 620;

    this.cena = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(42, largura / altura, 0.1, 100);
    this.camera.position.set(0, -0.3, 14);

    this.renderizador = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true
    });

    this.renderizador.setSize(largura, altura);
    this.renderizador.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderizador.shadowMap.enabled = true;
    this.renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderizador.outputColorSpace = THREE.SRGBColorSpace;
    this.renderizador.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderizador.toneMappingExposure = 1.2;

    area.appendChild(this.renderizador.domElement);

    this.grupo = new THREE.Group();
    this.cena.add(this.grupo);

    const ambiente = new THREE.HemisphereLight(0xffead5, 0x39212a, 2.2);
    this.cena.add(ambiente);

    const luzPrincipal = new THREE.DirectionalLight(0xffe1b5, 3.5);
    luzPrincipal.position.set(-4, 7, 9);
    this.cena.add(luzPrincipal);

    const luzFrontal = new THREE.PointLight(0xffffff, 45, 30);
    luzFrontal.position.set(4, 2, 8);
    this.cena.add(luzFrontal);

    this.criarTerco();
    this.configurarInteracao();
    this.animar();
  },

  criarTerco() {
    const madeira = new THREE.MeshPhysicalMaterial({
      color: 0x501522,
      roughness: 0.2,
      metalness: 0.05,
      clearcoat: 1,
      clearcoatRoughness: 0.12
    });

    const madeiraClara = new THREE.MeshPhysicalMaterial({
      color: 0x702d32,
      roughness: 0.24,
      clearcoat: 0.9
    });

    const ouro = new THREE.MeshStandardMaterial({
      color: 0xc5a15b,
      metalness: 0.9,
      roughness: 0.2
    });

    const geometriaPequena = new THREE.SphereGeometry(0.125, 40, 40);
    const geometriaGrande = new THREE.SphereGeometry(0.19, 48, 48);

    // Formato oval tradicional do terço.
    const pontos = [];

    for (let i = 0; i < 80; i++) {
      const a = (i / 80) * Math.PI * 2;

      pontos.push(new THREE.Vector3(
        Math.cos(a) * 2.25,
        Math.sin(a) * 2.55 + 1.35,
        0
      ));
    }

    const curva = new THREE.CatmullRomCurve3(pontos, true);

    // Corrente fina entre as contas.
    const caminho = new THREE.Mesh(
      new THREE.TubeGeometry(curva, 240, 0.027, 8, true),
      ouro
    );

    this.grupo.add(caminho);

    // Cinco dezenas: cinquenta contas pequenas e cinco grandes.
    for (let i = 0; i < 55; i++) {
      const t = i / 55;
      const posicao = curva.getPointAt(t);
      const grande = i % 11 === 0;

      const conta = new THREE.Mesh(
        grande ? geometriaGrande : geometriaPequena,
        grande ? madeiraClara : madeira
      );

      conta.position.copy(posicao);
      conta.castShadow = true;
      conta.receiveShadow = true;
      conta.userData.indice = i;
      conta.userData.grande = grande;

      this.grupo.add(conta);
      this.contas.push(conta);
    }

    // Haste inferior com as contas da oração inicial.
    const inicio = new THREE.Vector3(0, -1.2, 0);
    const fim = new THREE.Vector3(0, -2.95, 0);

    const correnteInferior = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 1.75, 12),
      ouro
    );

    correnteInferior.position.set(0, -2.075, 0);
    this.grupo.add(correnteInferior);

    for (let i = 0; i < 4; i++) {
      const conta = new THREE.Mesh(
        i === 3 ? geometriaGrande : geometriaPequena,
        i === 3 ? madeiraClara : madeira
      );

      conta.position.set(0, -1.45 - i * 0.37, 0);
      conta.userData.indice = 55 + i;

      this.grupo.add(conta);
      this.contas.push(conta);
    }

    // Medalha central.
    const medalha = new THREE.Mesh(
      new THREE.CylinderGeometry(0.29, 0.29, 0.09, 64),
      ouro
    );

    medalha.rotation.x = Math.PI / 2;
    medalha.position.set(0, -3.1, 0);
    this.grupo.add(medalha);

    const centro = new THREE.Mesh(
      new THREE.SphereGeometry(0.19, 32, 32),
      madeiraClara
    );

    centro.position.set(0, -3.1, 0.08);
    this.grupo.add(centro);

    // Crucifixo de madeira e detalhes dourados.
    this.criarCrucifixo(madeira, ouro);

    // Anéis de ligação.
    this.criarAneis(ouro);
  },

  criarAneis(material) {
    for (let i = 0; i < 55; i++) {
      const atual = this.contas[i];
      const proxima = this.contas[(i + 1) % 55];

      const meio = new THREE.Vector3()
        .addVectors(atual.position, proxima.position)
        .multiplyScalar(0.5);

      const anel = new THREE.Mesh(
        new THREE.TorusGeometry(0.055, 0.012, 8, 20),
        material
      );

      anel.position.copy(meio);
      anel.position.z = 0.02;
      this.grupo.add(anel);
    }
  },

  criarCrucifixo(madeira, ouro) {
    const cruz = new THREE.Group();

    const haste = new THREE.Mesh(
      new THREE.BoxGeometry(0.19, 1.55, 0.18),
      madeira
    );

    const travessa = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 0.17, 0.18),
      madeira
    );

    haste.position.y = -0.1;
    travessa.position.y = 0.25;

    cruz.add(haste, travessa);

    const detalhe = new THREE.Mesh(
      new THREE.BoxGeometry(0.035, 1.4, 0.025),
      ouro
    );

    detalhe.position.set(0, -0.1, 0.105);
    cruz.add(detalhe);

    cruz.position.set(0, -4.25, 0);
    this.grupo.add(cruz);

    // Corpo estilizado de Cristo.
    const corpoMaterial = new THREE.MeshStandardMaterial({
      color: 0xd8c6a5,
      metalness: 0.45,
      roughness: 0.35
    });

    const corpo = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.075, 0.34, 8, 16),
      corpoMaterial
    );

    corpo.position.set(0, -4.27, 0.13);
    this.grupo.add(corpo);

    const bracos = new THREE.Mesh(
      new THREE.BoxGeometry(0.67, 0.065, 0.08),
      corpoMaterial
    );

    bracos.position.set(0, -4.1, 0.13);
    this.grupo.add(bracos);
  },

  configurarInteracao() {
    const canvas = this.renderizador.domElement;
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    canvas.style.cursor = "grab";
    canvas.style.touchAction = "none";

    canvas.addEventListener("pointerdown", (e) => {
      this.arrastando = true;
      this.movimento = false;
      this.anterior = { x: e.clientX, y: e.clientY };
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = "grabbing";
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!this.arrastando) return;

      const dx = e.clientX - this.anterior.x;
      const dy = e.clientY - this.anterior.y;

      if (Math.abs(dx) + Math.abs(dy) > 3) this.movimento = true;

      this.rotacao.y += dx * 0.008;
      this.rotacao.x += dy * 0.008;

      this.grupo.rotation.y = this.rotacao.y;
      this.grupo.rotation.x = this.rotacao.x;

      this.anterior = { x: e.clientX, y: e.clientY };
    });

    canvas.addEventListener("pointerup", (e) => {
      if (!this.arrastando) return;

      this.arrastando = false;
      canvas.style.cursor = "grab";

      if (this.movimento) return;

      const rect = canvas.getBoundingClientRect();

      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, this.camera);

      const encontrados = raycaster.intersectObjects(this.contas);

      if (encontrados.length) {
        this.destacarConta(encontrados[0].object.userData.indice);
      }
    });

    canvas.addEventListener("pointercancel", () => {
      this.arrastando = false;
      canvas.style.cursor = "grab";
    });
  },

  destacarConta(indice) {
    this.contas.forEach(conta => {
      conta.scale.setScalar(1);
      conta.material.emissive?.setHex(0x000000);
    });

    const selecionada = this.contas[indice];

    if (selecionada) {
      selecionada.scale.setScalar(1.45);
      if (selecionada.material.emissive) {
        selecionada.material.emissive.setHex(0x48101c);
      }

      document.getElementById("contadorRosario").textContent =
        "Conta " + (indice + 1) + " de " + this.contas.length;
    }
  },

  atualizar() {
    const atual = this.oracoes[this.contaAtual % this.oracoes.length];

    document.getElementById("oracaoAtual").textContent = atual[1];

    document.getElementById("contadorRosario").textContent =
      atual[0] + " — etapa " + (this.contaAtual + 1);
  },

  redimensionar() {
    if (!this.renderizador || !this.camera) return;

    const area = document.getElementById("rosarioCena");
    const largura = area.clientWidth || 700;

    this.camera.aspect = largura / 620;
    this.camera.updateProjectionMatrix();

    this.renderizador.setSize(largura, 620);
  },

  animar() {
    this.animacao = requestAnimationFrame(() => this.animar());

    if (!this.arrastando) {
      this.grupo.rotation.z = Math.sin(Date.now() * 0.0005) * 0.012;
    }

    this.renderizador.render(this.cena, this.camera);
  }
};

document.addEventListener("DOMContentLoaded", () => {
  Rosario.iniciar();
});

window.Rosario = Rosario;

