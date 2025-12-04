/**
 * ============================================================================
 * RENDERER.JS - PROCESSO DE RENDERIZAÇÃO
 * ============================================================================
 *
 * Este arquivo controla toda a lógica da interface do usuário.
 * Ele roda no renderer process do Electron e é responsável por:
 * - Gerenciar a navegação entre telas
 * - Manipular eventos de botões e formulários
 * - Carregar e exibir dados da receita
 * - Controlar o timer de cozimento
 * - Comunicar-se com o main process via IPC
 */

// ============================================================================
// VARIÁVEIS GLOBAIS
// ============================================================================

/**
 * Armazena a receita atualmente carregada.
 * Este objeto é atualizado quando a receita é carregada ou modificada.
 * @type {Object}
 */
let currentRecipe = {};

// ============================================================================
// MAPEAMENTO DE ELEMENTOS DO DOM
// ============================================================================

// --- Telas principais ---
const telas = document.querySelectorAll(".tela");

// --- Botões de navegação ---
const startBtn = document.getElementById("start-btn");
const toTimerBtn = document.getElementById("to-timer-btn");
const finishBtn = document.getElementById("finish-btn");
const restartBtn = document.getElementById("restart-btn");

// --- Elementos de conteúdo ---
const ingredientList = document.getElementById("ingredient-list");
const timerDisplay = document.getElementById("timer-display");
const assandoTitle = document.getElementById("assando-title");

// --- Controles da janela ---
const closeAppBtn = document.getElementById("close-btn");
const settingsIcon = document.getElementById("settings-icon");

// --- Modais ---
const settingsModal = document.getElementById("settings-modal");
const successModal = document.getElementById("success-modal");

// --- Botões dos modais ---
const saveSettingsBtn = document.getElementById("save-settings-btn");
const closeSuccessBtn = document.getElementById("close-success-btn");

// --- Formulário de configurações ---
const settingsForm = document.getElementById("settings-form");
const bakingTimeInput = document.getElementById("baking-time-input");

// --- Áudio ---
const somAlarme = document.getElementById("som-alarme");

// ============================================================================
// FUNÇÕES DE NAVEGAÇÃO
// ============================================================================

/**
 * Exibe uma tela específica e esconde todas as outras.
 *
 * Esta função gerencia a navegação entre as diferentes telas do aplicativo,
 * garantindo que apenas uma tela seja visível por vez.
 *
 * @param {string} screenId - O ID da div da tela a ser exibida
 *
 * @example
 * showScreen('tela-ingredientes'); // Mostra a tela de ingredientes
 */
function showScreen(screenId) {
  // Remove a classe 'visivel' de todas as telas
  telas.forEach((tela) => {
    tela.classList.remove("visivel");

    // Adiciona a classe 'visivel' apenas na tela desejada
    if (tela.id === screenId) {
      tela.classList.add("visivel");

      // Atualiza o atributo aria-hidden para acessibilidade
      tela.setAttribute("aria-hidden", "false");
    } else {
      tela.setAttribute("aria-hidden", "true");
    }
  });

  // console.log(`Tela alterada para: ${screenId}`);
}

// ============================================================================
// FUNÇÕES DE GERENCIAMENTO DE RECEITA
// ============================================================================

/**
 * Carrega a receita do arquivo JSON e exibe na interface.
 *
 * Esta função assíncrona busca a receita através do IPC,
 * atualiza a variável global e reconstrói a lista de ingredientes no HTML.
 *
 * @async
 * @returns {Promise<void>}
 * @throws {Error} Se houver erro ao carregar a receita
 */
async function loadAndDisplayRecipe() {
  try {
    // Busca a receita através da API exposta pelo preload.js
    currentRecipe = await window.api.getRecipe();

    // Limpa a lista antes de adicionar novos itens
    ingredientList.innerHTML = "";

    // Verifica se há ingredientes
    if (!currentRecipe.ingredients || currentRecipe.ingredients.length === 0) {
      ingredientList.innerHTML = "<li>Nenhum ingrediente encontrado.</li>";
      console.warn("⚠️ Receita sem ingredientes");
      return;
    }

    // Cria um item de lista para cada ingrediente
    currentRecipe.ingredients.forEach((ing, index) => {
      const li = document.createElement("li");
      li.setAttribute("role", "listitem");

      // Cria o checkbox
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.id = `ingredient-${index}`;
      checkbox.setAttribute("aria-label", `${ing.quantity} de ${ing.name}`);

      // Cria o label
      const label = document.createElement("label");
      label.htmlFor = `ingredient-${index}`;
      label.textContent = `${ing.quantity} de ${ing.name}`;

      // Adiciona ao item da lista
      li.appendChild(checkbox);
      li.appendChild(label);
      ingredientList.appendChild(li);
    });

    // console.log("Receita carregada e exibida");
  } catch (error) {
    console.error("❌ Erro ao carregar receita:", error);
    ingredientList.innerHTML = "<li>Erro ao carregar ingredientes.</li>";
  }
}

// ============================================================================
// FUNÇÕES DO TIMER
// ============================================================================

/**
 * Inicia o timer de cozimento com base no tempo definido na receita.
 *
 * O timer faz contagem regressiva e:
 * - Atualiza o display a cada segundo
 * - Toca um alarme quando termina
 * - Exibe o botão de finalização
 *
 * @returns {void}
 */
function startTimer() {
  // Converte minutos para segundos
  let durationInSeconds = currentRecipe.bakingTimeMinutes * 60;

  // Esconde o botão de finalizar inicialmente
  finishBtn.style.display = "none";

  // Garante que o título "Assando..." esteja visível
  if (assandoTitle) {
    assandoTitle.style.display = "block";
  }

  // console.log(`Timer iniciado: ${currentRecipe.bakingTimeMinutes} minutos`);

  /**
   * Intervalo que executa a cada 1 segundo (1000ms)
   * para atualizar o display do timer
   */
  const timer = setInterval(() => {
    // Verifica se o tempo acabou
    if (durationInSeconds < 0) {
      clearInterval(timer);

      // Atualiza o display
      timerDisplay.textContent = "PRONTO!";
      timerDisplay.setAttribute(
        "aria-label",
        "Timer finalizado, brownie pronto"
      );

      // Mostra o botão de finalizar
      finishBtn.style.display = "block";

      // Esconde o título "Assando..."
      if (assandoTitle) {
        assandoTitle.style.display = "none";
      }

      // Toca o som de alarme
      try {
        somAlarme.play();
        // console.log("Alarme tocando!");
      } catch (error) {
        console.error("❌ Erro ao tocar alarme:", error);
      }

      return;
    }

    // Calcula minutos e segundos restantes
    const minutes = Math.floor(durationInSeconds / 60);
    const seconds = durationInSeconds % 60;

    // Formata com zero à esquerda se necessário
    const minutesFormatted = minutes < 10 ? `0${minutes}` : minutes;
    const secondsFormatted = seconds < 10 ? `0${seconds}` : seconds;

    // Atualiza o display
    const timeString = `${minutesFormatted}:${secondsFormatted}`;
    timerDisplay.textContent = timeString;
    timerDisplay.setAttribute(
      "aria-label",
      `Tempo restante: ${minutes} minutos e ${seconds} segundos`
    );

    // Decrementa o contador
    durationInSeconds--;
  }, 1000); // Executa a cada 1 segundo
}

/**
 * Para o som do alarme e reseta para o início.
 *
 * @returns {void}
 */
function stopAlarm() {
  try {
    somAlarme.pause();
    somAlarme.currentTime = 0;
    // console.log("Alarme parado");
  } catch (error) {
    console.error("❌ Erro ao parar alarme:", error);
  }
}

// ============================================================================
// FUNÇÕES DO MODAL DE CONFIGURAÇÕES
// ============================================================================

/**
 * Abre o modal de configurações e preenche com os dados atuais da receita.
 *
 * @returns {void}
 */
function openSettingsModal() {
  // Limpa o formulário
  settingsForm.innerHTML = "";

  // Preenche o formulário com os ingredientes atuais
  currentRecipe.ingredients.forEach((ing, index) => {
    const div = document.createElement("div");
    div.className = "settings-ingredient-item";

    const label = document.createElement("label");
    label.htmlFor = `ingredient-input-${index}`;
    label.textContent = `${ing.name}:`;

    const input = document.createElement("input");
    input.type = "text";
    input.id = `ingredient-input-${index}`;
    input.value = ing.quantity;
    input.setAttribute("data-index", index);
    input.setAttribute("aria-label", `Quantidade de ${ing.name}`);

    div.appendChild(label);
    div.appendChild(input);
    settingsForm.appendChild(div);
  });

  // Preenche o campo de tempo de forno
  bakingTimeInput.value = currentRecipe.bakingTimeMinutes;

  // Mostra o modal
  settingsModal.style.display = "flex";
  settingsModal.setAttribute("aria-hidden", "false");

  // Foca no primeiro input para acessibilidade
  const firstInput = settingsForm.querySelector("input");
  if (firstInput) {
    firstInput.focus();
  }

  // console.log("Modal de configurações aberto");
}

/**
 * Fecha o modal de configurações.
 *
 * @returns {void}
 */
function closeSettingsModal() {
  settingsModal.style.display = "none";
  settingsModal.setAttribute("aria-hidden", "true");
  // console.log("Modal de configurações fechado");
}

/**
 * Salva as alterações feitas no modal de configurações.
 *
 * @async
 * @returns {Promise<void>}
 */
async function saveSettings() {
  try {
    // Obtém todos os inputs de ingredientes
    const inputs = settingsForm.querySelectorAll("input");

    // Atualiza as quantidades no objeto da receita
    inputs.forEach((input) => {
      const index = parseInt(input.getAttribute("data-index"));
      const newQuantity = input.value.trim();

      // Valida que a quantidade não está vazia
      if (newQuantity) {
        currentRecipe.ingredients[index].quantity = newQuantity;
      }
    });

    // Atualiza o tempo de forno
    const newBakingTime = parseInt(bakingTimeInput.value);

    // Valida o tempo de forno
    if (isNaN(newBakingTime) || newBakingTime <= 0 || newBakingTime > 300) {
      alert("⚠️ Por favor, insira um tempo de forno válido (1-300 minutos).");
      return;
    }

    currentRecipe.bakingTimeMinutes = newBakingTime;

    // Salva a receita atualizada via IPC
    const result = await window.api.saveRecipe(currentRecipe);

    if (result.success) {
      // Fecha o modal de configurações
      closeSettingsModal();

      // Recarrega a lista de ingredientes
      await loadAndDisplayRecipe();

      // Mostra o modal de sucesso
      showSuccessModal();

      // console.log("Configurações salvas com sucesso");
    } else {
      alert(`❌ Erro ao salvar: ${result.message}`);
    }
  } catch (error) {
    console.error("❌ Erro ao salvar configurações:", error);
    alert("❌ Erro ao salvar as configurações. Tente novamente.");
  }
}

/**
 * Mostra o modal de confirmação de sucesso.
 *
 * @returns {void}
 */
function showSuccessModal() {
  successModal.style.display = "flex";
  successModal.setAttribute("aria-hidden", "false");

  // Foca no botão OK para acessibilidade
  closeSuccessBtn.focus();

  // console.log("Modal de sucesso exibido");
}

/**
 * Fecha o modal de sucesso.
 *
 * @returns {void}
 */
function closeSuccessModal() {
  successModal.style.display = "none";
  successModal.setAttribute("aria-hidden", "true");
  // console.log("Modal de sucesso fechado");
}

// ============================================================================
// EVENT LISTENERS - NAVEGAÇÃO PRINCIPAL
// ============================================================================

/**
 * Botão "Começar!" - Vai para a tela de ingredientes
 */
startBtn.addEventListener("click", () => {
  showScreen("tela-ingredientes");
});

/**
 * Botão "Tudo pronto! Para o forno!" - Vai para a tela do timer e inicia contagem
 */
toTimerBtn.addEventListener("click", () => {
  showScreen("tela-timer");
  startTimer();
});

/**
 * Botão "O cheiro está incrível!" - Para o alarme e vai para tela final
 */
finishBtn.addEventListener("click", () => {
  stopAlarm();
  showScreen("tela-final");
});

/**
 * Botão "Fazer de novo" - Volta para a tela inicial
 */
restartBtn.addEventListener("click", () => {
  showScreen("tela-titulo");
});

// ============================================================================
// EVENT LISTENERS - CONTROLES DA JANELA
// ============================================================================

/**
 * Botão de fechar (X) - Fecha o aplicativo
 */
closeAppBtn.addEventListener("click", () => {
  window.api.closeApp();
});

// ============================================================================
// EVENT LISTENERS - MODAL DE CONFIGURAÇÕES
// ============================================================================

/**
 * Ícone de configurações - Abre o modal
 */
settingsIcon.addEventListener("click", openSettingsModal);

/**
 * Botão "Salvar alterações" - Salva as configurações
 */
saveSettingsBtn.addEventListener("click", saveSettings);

/**
 * Botão "OK" do modal de sucesso - Fecha o modal
 */
closeSuccessBtn.addEventListener("click", closeSuccessModal);

/**
 * Fecha modais ao clicar fora deles (no fundo escuro)
 */
settingsModal.addEventListener("click", (event) => {
  if (event.target === settingsModal) {
    closeSettingsModal();
  }
});

successModal.addEventListener("click", (event) => {
  if (event.target === successModal) {
    closeSuccessModal();
  }
});

/**
 * Previne que cliques no conteúdo do modal (incluindo scrollbar) fechem o modal
 */
document.querySelectorAll(".modal-content").forEach((modalContent) => {
  modalContent.addEventListener("click", (event) => {
    event.stopPropagation();
  });
});

/**
 * Propaga eventos de scroll do modal para o modal-content
 * Isso permite que o scroll funcione mesmo quando o cursor está sobre o fundo
 */
[settingsModal, successModal].forEach((modal) => {
  modal.addEventListener(
    "wheel",
    (event) => {
      const modalContent = modal.querySelector(".modal-content");
      if (modalContent) {
        // Previne o scroll da página de fundo
        event.preventDefault();
        // Aplica o scroll no conteúdo do modal
        modalContent.scrollTop += event.deltaY;
      }
    },
    { passive: false }
  );
});

/**
 * Suporte para tecla ESC fechar modais (acessibilidade)
 */
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (settingsModal.style.display === "flex") {
      closeSettingsModal();
    }
    if (successModal.style.display === "flex") {
      closeSuccessModal();
    }
  }
});

// ============================================================================
// INICIALIZAÇÃO DO APLICATIVO
// ============================================================================

/**
 * Quando o DOM estiver completamente carregado, carrega a receita inicial.
 * Este é o ponto de entrada do aplicativo.
 */
window.addEventListener("DOMContentLoaded", () => {
  // console.log("Aplicativo de Brownie iniciado");
  loadAndDisplayRecipe();
});

// ============================================================================
// FIM DO ARQUIVO
// ============================================================================
