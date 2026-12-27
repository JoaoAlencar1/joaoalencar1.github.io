
const Rosario = {
  iniciado: false,
  contaAtual: 0,

  iniciar() {
    const tela = document.getElementById("telaRosario");
    const botaoAbrir = document.getElementById("abrirRosario");
    const botaoFechar = document.getElementById("fecharRosario");

    if (!tela || !botaoAbrir || !botaoFechar) {
      console.error("Elementos do Rosário não encontrados.");
      return;
    }

    botaoAbrir.addEventListener("click", () => {
      tela.hidden = false;
      this.iniciado = true;
      document.getElementById("oracaoAtual").textContent =
        "Em nome do Pai, do Filho e do Espírito Santo. Amém.";
    });

    botaoFechar.addEventListener("click", () => {
      tela.hidden = true;
    });
  }
};

document.addEventListener("DOMContentLoaded", () => {
  Rosario.iniciar();
});

window.Rosario = Rosario;
