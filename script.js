let cartas = [];
let placar = carregarPlacar();
let jogando = false;

const elCartas = document.getElementById("cartas");
const elResultados = document.getElementById("resultados");
const elCarregamento = document.getElementById("carregamento");
const elPontosJogador = document.getElementById("pontosJogador");
const elPontosComputador = document.getElementById("pontosComputador");

// Carrega as cartas do arquivo JSON
async function carregarCartas() {
    try {
        const resposta = await fetch("./cartas.json");

        if (!resposta.ok) {
            throw new Error("Erro ao carregar JSON");
        }

        cartas = await resposta.json();
        mostrarCartas();
    } catch (erro) {
        console.error(erro);
        elCartas.textContent = "Não foi possível carregar as cartas.";
    } finally {
        elCarregamento.hidden = true;
    }
}

// Mostra as cartas na tela
function mostrarCartas() {
    elCartas.innerHTML = "";

    cartas.forEach((carta, indice) => {
        const elemento = document.createElement("div");
        elemento.classList.add("carta", classeRaridade(carta.raridade));
        elemento.setAttribute("role", "button");
        elemento.setAttribute("tabindex", "0");
        elemento.setAttribute("aria-label", `Jogar ${carta.nome}`);

        elemento.innerHTML = `
            <h2>${carta.nome}</h2>
            <img src="${carta.imagem}" alt="${carta.nome}"
                 onerror="this.alt='Imagem não encontrada'">
            <p>${carta.descricao}</p>
            <p>Ataque: ${carta.ataque}</p>
            <p>Defesa: ${carta.defesa}</p>
            <p>Raridade: ${carta.raridade}</p>
        `;

        elemento.addEventListener("click", () => jogar(indice));
        elemento.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                jogar(indice);
            }
        });

        elCartas.appendChild(elemento);
    });
}

function classeRaridade(raridade) {
    return String(raridade).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

// Batalha: cada carta ataca a outra; vence quem causar mais dano
function jogar(indice) {
    if (jogando || cartas.length === 0) return;
    jogando = true;

    const minha = cartas[indice];
    const dele = cartas[Math.floor(Math.random() * cartas.length)];

    const danoNele = Math.max(0, minha.ataque - dele.defesa);
    const danoEmMim = Math.max(0, dele.ataque - minha.defesa);
    const confronto = `${minha.nome} (dano ${danoNele}) × ${dele.nome} (dano ${danoEmMim})`;

    if (danoNele > danoEmMim) {
        placar.jogador++;
        adicionarResultado(`${confronto}: você venceu a batalha!`, "vitoria");
    } else if (danoEmMim > danoNele) {
        placar.computador++;
        adicionarResultado(`${confronto}: o computador venceu.`, "derrota");
    } else {
        adicionarResultado(`${confronto}: empate.`);
    }

    atualizarPlacar();
    salvarPlacar();
    jogando = false;
}

function adicionarResultado(texto, classe) {
    const linha = document.createElement("p");
    linha.textContent = texto;
    if (classe) linha.className = classe;
    elResultados.prepend(linha);
}

function carregarPlacar() {
    try {
        const salvo = JSON.parse(localStorage.getItem("placarRpg"));
        if (salvo && Number.isInteger(salvo.jogador) && Number.isInteger(salvo.computador)) return salvo;
    } catch { /* ignora */ }
    return { jogador: 0, computador: 0 };
}

function salvarPlacar() {
    try { localStorage.setItem("placarRpg", JSON.stringify(placar)); } catch { /* ignora */ }
}

function atualizarPlacar() {
    elPontosJogador.textContent = placar.jogador;
    elPontosComputador.textContent = placar.computador;
}

function reiniciarPlacar() {
    placar = { jogador: 0, computador: 0 };
    salvarPlacar();
    atualizarPlacar();
    elResultados.replaceChildren();
}

// Inicia o carregamento
document.getElementById("reiniciar").addEventListener("click", reiniciarPlacar);
atualizarPlacar();
carregarCartas();