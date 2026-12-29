
"use strict";

const iniciarBotao = document.getElementById("iniciarJogo");

iniciarBotao.addEventListener("click", iniciarJornada);

function iniciarJornada() {
  const apresentacao = document.querySelector(".apresentacao");

  apresentacao.innerHTML = `
    <p class="subtitulo">A JORNADA COMEÇA AQUI</p>

    <h1>ESCOLHA<br><span>SEU PERSONAGEM</span></h1>

    <p class="descricao">
      Prepare-se para atravessar os territórios da fé.
      Escolha quem acompanhará você nesta aventura.
    </p>

    <div id="selecaoPersonagens">
      <p>OS DEZ PERSONAGENS ESTARÃO AQUI!</p>
    </div>

    <button id="voltarInicio">VOLTAR</button>
  `;

  document.getElementById("voltarInicio")
    .addEventListener("click", voltarInicio);
}

function voltarInicio() {
  location.reload();
}
