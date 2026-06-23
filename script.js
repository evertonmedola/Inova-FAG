/* =========================================================
   INOVA FAG 2026 — script.js
   Padrão: variáveis e funções em português, camelCase.
   ========================================================= */

// ---------------------------------------------------------
// 1. REFERÊNCIAS AOS ELEMENTOS DO DOM
// ---------------------------------------------------------
// Guardamos aqui todas as referências que vamos usar mais de uma vez,
// pra não precisar chamar document.getElementById() repetidas vezes.

const formInscricao = document.getElementById("formInscricao");
const inputNome = document.getElementById("inputNome");
const inputEmail = document.getElementById("inputEmail");
const selectCurso = document.getElementById("selectCurso");

const erroNome = document.getElementById("erroNome");
const erroEmail = document.getElementById("erroEmail");
const erroCurso = document.getElementById("erroCurso");

const modalFeedback = document.getElementById("modalFeedback");
const modalIcone = document.getElementById("modalIcone");
const modalTitulo = document.getElementById("modalTitulo");
const modalTexto = document.getElementById("modalTexto");
const btnFecharModal = document.getElementById("btnFecharModal");

const btnNavInscricao = document.getElementById("btnNavInscricao");
const btnHeroInscricao = document.getElementById("btnHeroInscricao");


// ---------------------------------------------------------
// 2. ROLAGEM SUAVE ATÉ O FORMULÁRIO (RF01)
// ---------------------------------------------------------
// Os botões do cabeçalho e do Hero não enviam o formulário:
// eles apenas levam o usuário até a seção de inscrição.

function rolarAteFormulario() {
  const secaoInscricao = document.getElementById("inscricao");
  secaoInscricao.scrollIntoView({ behavior: "smooth", block: "start" });

  // Pequeno atraso pra esperar a rolagem terminar antes de focar o campo.
  // Isso ajuda quem está navegando por teclado ou leitor de tela.
  setTimeout(() => {
    inputNome.focus();
  }, 600);
}

btnNavInscricao.addEventListener("click", rolarAteFormulario);
btnHeroInscricao.addEventListener("click", rolarAteFormulario);


// ---------------------------------------------------------
// 3. FUNÇÕES DE APOIO À VALIDAÇÃO
// ---------------------------------------------------------

// Confere se um e-mail tem um formato básico válido: algo@algo.algo
// Não é uma validação 100% completa (e-mail é complexo), mas cobre
// o caso de uso real: pegar erros de digitação grosseiros.
function emailEhValido(email) {
  const padraoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return padraoEmail.test(email);
}

// Mostra uma mensagem de erro embaixo de um campo específico
// e marca visualmente o input como inválido (borda vermelha).
function exibirErroCampo(elementoInput, elementoErro, mensagem) {
  elementoErro.textContent = mensagem;
  elementoInput.classList.add("fag-form__input--invalido");
}

// Limpa o erro de um campo (usado quando o campo passa a ser válido,
// ou no início de cada nova tentativa de envio).
function limparErroCampo(elementoInput, elementoErro) {
  elementoErro.textContent = "";
  elementoInput.classList.remove("fag-form__input--invalido");
}


// ---------------------------------------------------------
// 4. VALIDAÇÃO PRINCIPAL DO FORMULÁRIO (RF04)
// ---------------------------------------------------------
// Função exigida pelo briefing: validarInscricao().
// Ela verifica os três campos e retorna true/false dizendo
// se o formulário está pronto para ser "enviado".

function validarInscricao() {
  // Começamos assumindo que está tudo certo e vamos invalidando
  // conforme encontramos problemas — assim conseguimos mostrar
  // todos os erros de uma vez, não só o primeiro.
  let formularioValido = true;

  // Lemos os valores atuais e removemos espaços extras nas pontas.
  const nomeDigitado = inputNome.value.trim();
  const emailDigitado = inputEmail.value.trim();
  const cursoSelecionado = selectCurso.value;

  // Antes de validar de novo, limpamos os erros da tentativa anterior.
  limparErroCampo(inputNome, erroNome);
  limparErroCampo(inputEmail, erroEmail);
  limparErroCampo(selectCurso, erroCurso);

  // --- Validação do nome ---
  // Exigimos pelo menos nome e sobrenome (duas palavras), pra evitar
  // que alguém digite só uma letra e a vaga fique sem identificação.
  if (nomeDigitado === "") {
    exibirErroCampo(inputNome, erroNome, "Digite seu nome completo.");
    formularioValido = false;
  } else if (nomeDigitado.split(" ").filter(Boolean).length < 2) {
    exibirErroCampo(inputNome, erroNome, "Digite nome e sobrenome.");
    formularioValido = false;
  }

  // --- Validação do e-mail ---
  if (emailDigitado === "") {
    exibirErroCampo(inputEmail, erroEmail, "Digite seu e-mail.");
    formularioValido = false;
  } else if (!emailEhValido(emailDigitado)) {
    exibirErroCampo(inputEmail, erroEmail, "Digite um e-mail válido (ex: nome@email.com).");
    formularioValido = false;
  }

  // --- Validação do curso/área de interesse ---
  if (cursoSelecionado === "") {
    exibirErroCampo(selectCurso, erroCurso, "Selecione uma opção.");
    formularioValido = false;
  }

  return formularioValido;
}


// ---------------------------------------------------------
// 5. MODAL DE FEEDBACK (sucesso ou erro)
// ---------------------------------------------------------

function abrirModal(tipo, titulo, texto) {
  modalTitulo.textContent = titulo;
  modalTexto.textContent = texto;

  if (tipo === "sucesso") {
    modalIcone.textContent = "🎉";
    modalFeedback.querySelector(".fag-modal__caixa").classList.remove("fag-modal--erro");
  } else {
    modalIcone.textContent = "⚠️";
    modalFeedback.querySelector(".fag-modal__caixa").classList.add("fag-modal--erro");
  }

  // Removemos o atributo "hidden" para o modal aparecer na tela.
  modalFeedback.hidden = false;
}

function fecharModal() {
  modalFeedback.hidden = true;
}

btnFecharModal.addEventListener("click", fecharModal);

// Fecha o modal também se o usuário clicar fora da caixa branca,
// diretamente no fundo escurecido.
modalFeedback.addEventListener("click", function (evento) {
  if (evento.target === modalFeedback) {
    fecharModal();
  }
});

// Fecha o modal com a tecla Esc, importante para acessibilidade.
document.addEventListener("keydown", function (evento) {
  if (evento.key === "Escape" && !modalFeedback.hidden) {
    fecharModal();
  }
});


// ---------------------------------------------------------
// 6. ENVIO DO FORMULÁRIO (RF04)
// ---------------------------------------------------------

formInscricao.addEventListener("submit", function (evento) {
  // Impede o comportamento padrão do navegador (que recarregaria a página).
  evento.preventDefault();

  const inscricaoValida = validarInscricao();

  if (!inscricaoValida) {
    abrirModal(
      "erro",
      "Faltou preencher algo",
      "Confira os campos destacados em vermelho e tente novamente."
    );
    return;
  }

  // Se chegou até aqui, os dados são válidos.
  // Pegamos só o primeiro nome digitado para personalizar a mensagem.
  const nomeCompleto = inputNome.value.trim();
  const primeiroNome = nomeCompleto.split(" ")[0];

  abrirModal(
    "sucesso",
    "Inscrição confirmada!",
    `Parabéns, ${primeiroNome}! Sua vaga no Inova FAG está garantida. Em breve você recebe os detalhes no e-mail cadastrado.`
  );

  // Limpa o formulário para uma possível nova inscrição.
  formInscricao.reset();
});
