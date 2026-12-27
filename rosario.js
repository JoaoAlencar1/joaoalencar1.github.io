// SANTO ROSÁRIO — módulo interativo
// Estrutura inicial do sistema.

const Rosario = {
  iniciado: false,
  contaAtual: 0,
  oracoes: [],

  iniciar() {
    this.iniciado = true;
    console.log("Santo Rosário iniciado.");
  }
};

window.Rosario = Rosario;
