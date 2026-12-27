
const Rosario = {
  iniciado: false,
  contaAtual: 0,
  cena: null,
  camera: null,
  renderizador: null,
  grupo: null,
  contas: [],
  animacao: null,

  oracoes: [
    ["Sinal da Cruz", "Em nome do Pai, do Filho e do Espírito Santo. Amém."],
    ["Creio", "Creio em Deus Pai todo-poderoso, criador do céu e da terra..."],
    ["Pai-Nosso", "Pai nosso que estais nos céus, santificado seja o vosso nome..."],
    ["Ave-Maria 1", "Ave Maria, cheia de graça, o Senhor é convosco..."],
    ["Ave-Maria 2", "Ave Maria, cheia de graça, o Senhor é convosco..."],
    ["Ave-Maria 3", "Ave Maria, cheia de graça, o Senhor é convosco..."],
    ["Glória ao Pai", "Glória ao Pai, ao Filho e ao Espírito Santo. Amém."]
  ],

  iniciar() {
    const tela = document.getElementById("telaRosario");
    const abrir = document.getElementById("abrirRosario");
    const fechar = document.getElementById("fecharRosario");
    const avancar = document.getElementById("avancarRosario");

    abrir.addEventListener("click", () => {
      tela.hidden = false;
      this.iniciado = true;
      this.contaAtual = 0;
      this.atualizar();

      if (!this.cena) this.criarCena();
      else this.redimensionar();
    });

    fechar.addEventListener("click", () => {
      tela.hidden = true;
    });

    avancar.addEventListener("click", () => {
      if (this.contaAtual < this.oracoes.length - 1) {
        this.contaAtual++;
        this.atualizar();
        this.destacarConta(this.contaAtual);
      }
    });
  },

  criarCena() {
    const area = document.getElementById("rosarioCena");
    const largura = area.clientWidth || 600;
    const altura = 380;

    this.cena = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(45, largura / altura, 0.1, 100);
    this.camera.position.z = 12;

    this.renderizador = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true
    });

    this.renderizador.setSize(largura, altura);
    this.renderizador.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderizador.shadowMap.enabled = true;
    this.renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
    area.appendChild(this.renderizador.domElement);

    this.grupo = new THREE.Group();
    this.cena.add(this.grupo);

    this.cena.add(new THREE.AmbientLight(0xffffff, 1.8));

    const luz = new THREE.DirectionalLight(0xffffff, 3);
    luz.position.set(-4, 6, 8);
    this.cena.add(luz);

    this.criarContas();
    this.criarCrucifixo();
    this.configurarInteracao();
    this.animar();
  },

  criarContas() {
    const quantidade = 60;
    const raioX = 4;
    const raioY = 2.4;

    const geometria = new THREE.SphereGeometry(0.13, 32, 32);

    for (let i = 0; i < quantidade; i++) {
      const angulo = (i / quantidade) * Math.PI * 2;

      const material = new THREE.MeshPhysicalMaterial({
        color: i % 5 === 0 ? 0x641d32 : 0x3c2922,
        roughness: 0.19,
        metalness: 0.08,
        clearcoat: 1,
        clearcoatRoughness: 0.08
      });

      const conta = new THREE.Mesh(geometria, material);

      conta.position.set(
        Math.cos(angulo) * raioX,
        Math.sin(angulo) * raioY,
        0
      );

      conta.userData.indice = i;
      this.grupo.add(conta);
      this.contas.push(conta);
    }
  },

  criarCrucifixo() {
    const material = new THREE.MeshStandardMaterial({
      color: 0xc5a15b,
      metalness: 0.85,
      roughness: 0.2
    });

    const vertical = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 1.1, 0.16),
      material
    );

    vertical.position.set(0, -3.1, 0);
    this.grupo.add(vertical);

    const horizontal = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.15, 0.16),
      material
    );

    horizontal.position.set(0, -2.95, 0);
    this.grupo.add(horizontal);
  },

  configurarInteracao() {
    const canvas = this.renderizador.domElement;
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    let arrastando = false;
    let anteriorX = 0;
    let anteriorY = 0;

    const iniciar = (evento) => {
      arrastando = true;
      anteriorX = evento.clientX;
      anteriorY = evento.clientY;
    };

    const mover = (evento) => {
      if (!arrastando) return;

      this.grupo.rotation.y += (evento.clientX - anteriorX) * 0.008;
      this.grupo.rotation.x += (evento.clientY - anteriorY) * 0.008;

      anteriorX = evento.clientX;
      anteriorY = evento.clientY;
    };

    const terminar = (evento) => {
      if (!arrastando) return;
      arrastando = false;

      const retangulo = canvas.getBoundingClientRect();
      mouse.x = ((evento.clientX - retangulo.left) / retangulo.width) * 2 - 1;
      mouse.y = -((evento.clientY - retangulo.top) / retangulo.height) * 2 + 1;

      raycaster.setFromCamera(mouse, this.camera);
      const intersecoes = raycaster.intersectObjects(this.contas);

      if (intersecoes.length) {
        const indice = intersecoes[0].object.userData.indice;
        this.destacarConta(indice);
      }
    };

    canvas.addEventListener("pointerdown", iniciar);
    canvas.addEventListener("pointermove", mover);
    canvas.addEventListener("pointerup", terminar);
    canvas.addEventListener("pointercancel", () => arrastando = false);
    canvas.style.touchAction = "none";
    canvas.style.cursor = "grab";
  },

  destacarConta(indice) {
    this.contas.forEach((conta) => {
      conta.scale.setScalar(1);
      conta.material.emissive.setHex(0x000000);
    });

    const selecionada = this.contas[indice];

    if (selecionada) {
      selecionada.scale.setScalar(1.7);
      selecionada.material.emissive.setHex(0x641d32);
    }

    document.getElementById("contadorRosario").textContent =
      "Conta selecionada: " + (indice + 1);
  },

  atualizar() {
    const atual = this.oracoes[this.contaAtual];
    document.getElementById("oracaoAtual").textContent = atual[1];
    document.getElementById("contadorRosario").textContent =
      atual[0] + " — " + (this.contaAtual + 1) + " de " + this.oracoes.length;
  },

  redimensionar() {
    const area = document.getElementById("rosarioCena");
    const largura = area.clientWidth;
    if (!largura) return;

    this.camera.aspect = largura / 380;
    this.camera.updateProjectionMatrix();
    this.renderizador.setSize(largura, 380);
  },

  animar() {
    this.animacao = requestAnimationFrame(() => this.animar());

    this.grupo.rotation.z += 0.0015;
    this.renderizador.render(this.cena, this.camera);
  }
};

document.addEventListener("DOMContentLoaded", () => {
  Rosario.iniciar();
});

window.Rosario = Rosario;
