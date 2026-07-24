// 1. IDENTIFICAÇÃO DE ELEMENTOS FIXOS
const botaoAnterior = document.getElementById("btn-anterior");
const botaoProximo = document.getElementById("btn-proximo");
const navegacaoAgenda = document.querySelector(".navegacao-agenda");

// 2. FUNÇÃO DE SALVAR DADOS (ESTRUTURADA E SEM BUGS)
function salvarDados() {
    const containers = document.querySelectorAll(".container");
    const dadosSalvar = [];
    let indiceAtivo = 0;

    containers.forEach((container, index) => {
        if (container.classList.contains("ativo")) {
            indiceAtivo = index;
        }

        const data = container.querySelector('input[type="date"]')?.value || "";
        const inputsTime = container.querySelectorAll('input[type="time"]');
        const inicio = inputsTime[0]?.value || "";
        const termino = inputsTime[1]?.value || "";

        const treinos = [];
        const blocosTreino = container.querySelectorAll(".container2");
        
        blocosTreino.forEach(bloco => {
            const nomeTreino = bloco.querySelector(".bloco-nota textarea")?.value || "";
            const series = [];
            const linhasSerie = bloco.querySelectorAll(".linha-serie");
            
            linhasSerie.forEach(linha => {
                const textareas = linha.querySelectorAll("textarea");
                const reps = textareas[0]?.value || "";
                const carga = textareas[1]?.value || "";
                series.push({ reps, carga });
            });
            treinos.push({ nomeTreino, series });
        });

        dadosSalvar.push({ data, inicio, termino, treinos });
    });

    localStorage.setItem("meusTreinos", JSON.stringify(dadosSalvar));
    localStorage.setItem("paginaAtual", indiceAtivo);
}

// 3. CARREGAR DADOS AO ABRIR A PÁGINA (F5) - RECRIA A ESTRUTURA DINAMICAMENTE
window.onload = () => {
    const dadosSalvos = JSON.parse(localStorage.getItem("meusTreinos"));
    if (!dadosSalvos || dadosSalvos.length === 0) return;

    const primeiroContainer = document.querySelector(".container");
    document.querySelectorAll(".container").forEach((c, idx) => {
        if (idx > 0) c.remove();
    });

    dadosSalvos.forEach((dia, idxDia) => {
        let containerDia;
        if (idxDia === 0) {
            containerDia = primeiroContainer;
        } else {
            containerDia = primeiroContainer.cloneNode(true);
            containerDia.classList.remove("ativo");
            navegacaoAgenda.insertBefore(containerDia, botaoProximo);
        }

        containerDia.querySelector('input[type="date"]').value = dia.data;
        const inputsTime = containerDia.querySelectorAll('input[type="time"]');
        if (inputsTime[0]) inputsTime[0].value = dia.inicio;
        if (inputsTime[1]) inputsTime[1].value = dia.termino;

        const primeiroTreinoModelo = containerDia.querySelector(".container2");
        containerDia.querySelectorAll(".container2").forEach((t, idx) => {
            if (idx > 0) t.remove();
        });

        dia.treinos.forEach((treino, idxTreino) => {
            let blocoTreino;
            if (idxTreino === 0) {
                blocoTreino = primeiroTreinoModelo;
            } else {
                blocoTreino = primeiroTreinoModelo.cloneNode(true);
                const todosH4 = containerDia.querySelectorAll("h4");
                const terminoLabel = todosH4[todosH4.length - 1];
                containerDia.insertBefore(blocoTreino, terminoLabel);
            }

            blocoTreino.querySelector(".bloco-nota textarea").value = treino.nomeTreino;

            const primeiraSerieModelo = blocoTreino.querySelector(".linha-serie");
            blocoTreino.querySelectorAll(".linha-serie").forEach((s, idx) => {
                if (idx > 0) s.remove();
            });

            treino.series.forEach((serie, idxSerie) => {
                let linhaSerie;
                if (idxSerie === 0) {
                    linhaSerie = primeiraSerieModelo;
                } else {
                    linhaSerie = primeiraSerieModelo.cloneNode(true);
                    blocoTreino.appendChild(linhaSerie);
                }

                const textareas = linhaSerie.querySelectorAll("textarea");
                if (textareas[0]) textareas[0].value = serie.reps;
                if (textareas[1]) textareas[1].value = serie.carga;
            });
        });
    });

    const paginaParaAbrir = localStorage.getItem("paginaAtual") || 0;
    const todosOsContainersFinais = document.querySelectorAll(".container");
    todosOsContainersFinais.forEach(c => c.classList.remove("ativo"));
    if (todosOsContainersFinais[paginaParaAbrir]) {
        todosOsContainersFinais[paginaParaAbrir].classList.add("ativo");
    }
};

// 4. LOGICA DOS BOTÕES DE ADICIONAR E EXCLUIR
navegacaoAgenda.addEventListener("click", (event) => {
    const alvo = event.target;

    // --- ADICIONAR TREINO ---
    if (alvo.classList.contains("btn-add-treino")) {
        const containerDia = alvo.closest(".container");
        const primeiroTreino = containerDia.querySelector(".container2");
        
        if (primeiroTreino) {
            const modeloTreino = primeiroTreino.cloneNode(true);
            
            // Limpa o texto do nome do treino
            modeloTreino.querySelector(".bloco-nota textarea").value = "";
            
            // Correção extra: Garante que o novo treino comece apenas com UMA série em branco
            const seriesNoClone = modeloTreino.querySelectorAll(".linha-serie");
            seriesNoClone.forEach((serie, idx) => {
                if (idx === 0) {
                    serie.querySelectorAll("textarea").forEach(t => t.value = "");
                } else {
                    serie.remove();
                }
            });
            
            const todosH4 = containerDia.querySelectorAll("h4");
            const terminoLabel = todosH4[todosH4.length - 1]; 
            
            containerDia.insertBefore(modeloTreino, terminoLabel);
            salvarDados();
        }
    }

    // --- ADICIONAR SÉRIE ---
    if (alvo.classList.contains("btn-add-serie")) {
        const containerTreino = alvo.closest(".container2");
        const primeiraSerie = containerTreino.querySelector(".linha-serie");
        
        if (primeiraSerie) {
            const modeloSerie = primeiraSerie.cloneNode(true);
            modeloSerie.querySelectorAll("textarea").forEach(t => t.value = "");
            containerTreino.appendChild(modeloSerie);
            salvarDados();
        }
    }

    // --- BOTÕES X (EXCLUIR) ---
    if (alvo.classList.contains("botao-excluir")) {
        
        // 1. O botão de FORA (btn-del-dia) apaga o bloco de treino inteiro (container2)
        if (alvo.classList.contains("btn-del-dia")) {
            const containerDia = alvo.closest(".container");
            const totalTreinos = containerDia.querySelectorAll(".container2");
            
            if (totalTreinos.length > 1) {
                // Remove o último bloco de exercício criado
                totalTreinos[totalTreinos.length - 1].remove();
                salvarDados();
            } else {
                // Se for o único, limpa os campos para o utilizador não ficar bloqueado
                const textareas = totalTreinos[0].querySelectorAll("textarea");
                textareas.forEach(t => t.value = "");
                salvarDados();
            }
        } 
        
        // 2. O botão de DENTRO (btn-del-treino) apaga a linha de séries/repetições (linha-serie)
        else if (alvo.classList.contains("btn-del-treino")) {
            const containerTreino = alvo.closest(".container2");
            const todasSeries = containerTreino.querySelectorAll(".linha-serie");
            
            if (todasSeries.length > 1) {
                // Remove a última linha-serie (com as caixas de repetição e carga juntas)
                todasSeries[todasSeries.length - 1].remove();
                salvarDados();
            } else {
                // Se for a única linha de série, apenas limpa os textos para manter a estrutura
                const textareas = todasSeries[0].querySelectorAll("textarea");
                textareas.forEach(t => t.value = "");
                salvarDados();
            }
        }
    }
});

// 5. BOTÕES DE PRÓXIMO E ANTERIOR
botaoProximo.onclick = () => {
    const atual = document.querySelector(".container.ativo");
    const proximo = atual.nextElementSibling;

    if (proximo && proximo.classList.contains("container")) {
        atual.classList.remove("ativo");
        proximo.classList.add("ativo");
    } else {
        const novo = atual.cloneNode(true);
        novo.querySelectorAll("input, textarea").forEach(campo => campo.value = "");
        
        // Garante que o novo dia venha limpo com apenas 1 treino e 1 série modelo
        const treinosNoNovoDia = novo.querySelectorAll(".container2");
        treinosNoNovoDia.forEach((t, idx) => {
            if (idx > 0) t.remove();
        });
        const seriesNoNovoDia = novo.querySelectorAll(".linha-serie");
        seriesNoNovoDia.forEach((s, idx) => {
            if (idx > 0) s.remove();
        });

        atual.classList.remove("ativo");
        novo.classList.add("ativo");
        navegacaoAgenda.insertBefore(novo, botaoProximo);
    }
    salvarDados();
};

botaoAnterior.onclick = () => {
    const atual = document.querySelector(".container.ativo");
    const anterior = atual.previousElementSibling;

    if (anterior && anterior.classList.contains("container")) {
        atual.classList.remove("ativo");
        anterior.classList.add("ativo");
    }
    salvarDados();
};



