"use strict";

const STORAGE_KEY = "diario-de-bordo:entradas:v1";
const form = document.getElementById("formulario-entrada");
const campoTitulo = document.getElementById("titulo");
const campoDescricao = document.getElementById("descricao");
const campoData = document.getElementById("data");
const listaEntradas = document.getElementById("lista-entradas");
const estadoVazio = document.getElementById("estado-vazio");
const contador = document.getElementById("contador");
const mensagem = document.getElementById("mensagem-formulario");
const botaoSalvar = document.getElementById("botao-salvar");
const botaoCancelar = document.getElementById("botao-cancelar");
const botaoInstalar = document.getElementById("botao-instalar");
const statusConexao = document.getElementById("status-conexao");

let entradas = carregarEntradas();
let edicaoId = null;
let eventoInstalacao = null;

function dataLocalHoje() {
  const agora = new Date();
  const local = new Date(agora.getTime() - agora.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function carregarEntradas() {
  try {
    const dados = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(dados)) return [];
    return dados.filter((item) =>
      item && typeof item.id === "string" &&
      typeof item.titulo === "string" &&
      typeof item.descricao === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(item.data)
    );
  } catch (erro) {
    console.warn("Não foi possível ler os registros salvos:", erro);
    return [];
  }
}

function persistirEntradas() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entradas));
    return true;
  } catch (erro) {
    console.warn("Não foi possível salvar os registros:", erro);
    mensagem.textContent = "Não foi possível salvar neste navegador. Verifique o armazenamento disponível.";
    return false;
  }
}

function formatarData(data) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit", month: "long", year: "numeric"
  }).format(new Date(`${data}T12:00:00`));
}

function criarBotao(acao, texto, id, extraClasse = "") {
  const botao = document.createElement("button");
  botao.type = "button";
  botao.className = `acao-pequena ${extraClasse}`.trim();
  botao.dataset.acao = acao;
  botao.dataset.id = id;
  botao.textContent = texto;
  botao.setAttribute("aria-label", `${texto} registro`);
  return botao;
}

function renderizar() {
  listaEntradas.replaceChildren();
  const ordenadas = [...entradas].sort((a, b) =>
    b.data.localeCompare(a.data) || b.id.localeCompare(a.id)
  );

  for (const entrada of ordenadas) {
    const artigo = document.createElement("article");
    artigo.className = "entrada";

    const topo = document.createElement("div");
    topo.className = "entrada-topo";

    const data = document.createElement("time");
    data.className = "data-entrada";
    data.dateTime = entrada.data;
    data.textContent = formatarData(entrada.data);

    const acoes = document.createElement("div");
    acoes.className = "acoes-entrada";
    acoes.append(
      criarBotao("editar", "Editar", entrada.id),
      criarBotao("excluir", "Excluir", entrada.id, "acao-excluir")
    );
    topo.append(data, acoes);

    const titulo = document.createElement("h3");
    titulo.textContent = entrada.titulo;

    const descricao = document.createElement("p");
    descricao.className = "entrada-descricao";
    descricao.textContent = entrada.descricao;

    artigo.append(topo, titulo, descricao);
    listaEntradas.append(artigo);
  }

  contador.textContent = `${entradas.length} ${entradas.length === 1 ? "registro" : "registros"}`;
  estadoVazio.hidden = entradas.length !== 0;
}

function sairDaEdicao() {
  edicaoId = null;
  form.reset();
  campoData.value = dataLocalHoje();
  botaoSalvar.textContent = "Salvar registro";
  botaoCancelar.hidden = true;
}

form.addEventListener("submit", (evento) => {
  evento.preventDefault();
  mensagem.textContent = "";

  const titulo = campoTitulo.value.trim();
  const descricao = campoDescricao.value.trim();
  const data = campoData.value;

  if (!titulo || !descricao || !/^\d{4}-\d{2}-\d{2}$/.test(data)) {
    mensagem.textContent = "Preencha título, descrição e data válidos.";
    return;
  }

  if (edicaoId) {
    entradas = entradas.map((entrada) => entrada.id === edicaoId
      ? { ...entrada, titulo, descricao, data }
      : entrada
    );
    mensagem.textContent = "Registro atualizado com sucesso!";
  } else {
    entradas.push({
      id: typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      titulo, descricao, data
    });
    mensagem.textContent = "Registro salvo com sucesso!";
  }

  persistirEntradas();
  sairDaEdicao();
  renderizar();
});

listaEntradas.addEventListener("click", (evento) => {
  const botao = evento.target.closest("button[data-acao]");
  if (!botao) return;
  const entrada = entradas.find((item) => item.id === botao.dataset.id);
  if (!entrada) return;

  if (botao.dataset.acao === "editar") {
    edicaoId = entrada.id;
    campoTitulo.value = entrada.titulo;
    campoDescricao.value = entrada.descricao;
    campoData.value = entrada.data;
    botaoSalvar.textContent = "Salvar alterações";
    botaoCancelar.hidden = false;
    mensagem.textContent = "Editando registro selecionado.";
    form.scrollIntoView({ behavior: "smooth", block: "center" });
    campoTitulo.focus({ preventScroll: true });
  }

  if (botao.dataset.acao === "excluir") {
    entradas = entradas.filter((item) => item.id !== entrada.id);
    if (edicaoId === entrada.id) sairDaEdicao();
    persistirEntradas();
    renderizar();
    mensagem.textContent = "Registro excluído.";
  }
});

botaoCancelar.addEventListener("click", () => {
  sairDaEdicao();
  mensagem.textContent = "Edição cancelada.";
});

function atualizarConexao() {
  const offline = !navigator.onLine;
  statusConexao.textContent = offline ? "Modo offline" : "Online e disponível";
  statusConexao.classList.toggle("offline", offline);
}

window.addEventListener("online", atualizarConexao);
window.addEventListener("offline", atualizarConexao);

window.addEventListener("beforeinstallprompt", (evento) => {
  evento.preventDefault();
  eventoInstalacao = evento;
  botaoInstalar.hidden = false;
});

botaoInstalar.addEventListener("click", async () => {
  if (!eventoInstalacao) return;
  const convite = eventoInstalacao;
  eventoInstalacao = null;
  botaoInstalar.hidden = true;
  await convite.prompt();
});

window.addEventListener("appinstalled", () => {
  eventoInstalacao = null;
  botaoInstalar.hidden = true;
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch((erro) => {
      console.warn("Service Worker não pôde ser registrado:", erro);
    });
  });
}

campoData.value = dataLocalHoje();
atualizarConexao();
renderizar();
