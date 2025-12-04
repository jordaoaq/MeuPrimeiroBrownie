/**
 * ============================================================================
 * MAIN.JS - PROCESSO PRINCIPAL DO ELECTRON
 * ============================================================================
 *
 * Este arquivo é o processo principal (main process) do Electron.
 * Ele é responsável por:
 * - Criar e gerenciar janelas do aplicativo
 * - Gerenciar o ciclo de vida da aplicação
 * - Lidar com operações de sistema de arquivos
 * - Comunicar-se com o processo de renderização via IPC
 */

// ============================================================================
// IMPORTAÇÕES DE MÓDULOS
// ============================================================================

const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("node:path");
const fs = require("node:fs");

// ============================================================================
// CONSTANTES E CONFIGURAÇÕES
// ============================================================================

/**
 * Receita padrão de brownie que será criada na primeira execução do app.
 * Esta receita serve como template inicial para o usuário.
 */
const DEFAULT_RECIPE = {
  ingredients: [
    { name: "Cacau em pó", quantity: "2/3 xícara" },
    { name: "Açúcar", quantity: "2 xícaras" },
    { name: "Sal", quantity: "3/4 colher de chá" },
    { name: "Farinha de Trigo", quantity: "3/4 de xícaras" },
    { name: "Ovos (bater com a água)", quantity: "2 unidades" },
    { name: "Água", quantity: "2 colheres de sopa" },
    { name: "Óleo", quantity: "1/2 xícara" },
    { name: "Chocolate quebrado", quantity: "1 barra" },
  ],
  bakingTimeMinutes: 40,
};

/**
 * Configurações da janela principal do aplicativo
 */
const WINDOW_CONFIG = {
  width: 600,
  height: 600,
  frame: false, // Remove a moldura padrão do Windows
  resizable: false, // Impede redimensionamento
  maximizable: false, // Impede maximizar (importante para evitar efeito de double-click)
  fullscreenable: false, // Desabilita modo tela cheia
  fullscreen: false, // Garante que não inicia em fullscreen
  webPreferences: {
    preload: path.join(__dirname, "preload.js"),
    nodeIntegration: false, // Segurança: não expõe Node.js ao renderer
    contextIsolation: true, // Segurança: isola contextos
  },
};

// ============================================================================
// CAMINHOS DE ARQUIVOS
// ============================================================================

/**
 * Obtém o caminho para a pasta de dados do usuário.
 * No Windows: C:\Users\[Usuario]\AppData\Roaming\[nome-do-app]
 * Isso garante que cada usuário tenha sua própria receita.
 */
const userDataPath = app.getPath("userData");

/**
 * Caminho completo para o arquivo JSON que armazena a receita personalizada
 */
const recipeFilePath = path.join(userDataPath, "minha-receita-brownie.json");

// ============================================================================
// FUNÇÕES DE GERENCIAMENTO DE ARQUIVOS
// ============================================================================

/**
 * Inicializa o arquivo de receita se ele não existir.
 *
 * Esta função verifica se o arquivo JSON da receita existe.
 * Se não existir, cria um novo arquivo com a receita padrão.
 *
 * @throws {Error} Se houver erro ao escrever o arquivo
 */
function initializeRecipeFile() {
  try {
    // Verifica se o arquivo já existe
    if (!fs.existsSync(recipeFilePath)) {
      // Cria o arquivo com a receita padrão
      fs.writeFileSync(
        recipeFilePath,
        JSON.stringify(DEFAULT_RECIPE, null, 2),
        "utf-8"
      );
      // console.log("Arquivo de receita criado em:", recipeFilePath);
    } else {
      // console.log("Arquivo de receita já existe em:", recipeFilePath);
    }
  } catch (error) {
    console.error("❌ Erro ao inicializar arquivo de receita:", error);
    throw error;
  }
}

/**
 * Valida se os dados da receita estão no formato correto.
 *
 * @param {Object} recipe - Objeto da receita a ser validado
 * @returns {boolean} true se a receita é válida, false caso contrário
 */
function isValidRecipe(recipe) {
  // Verifica se o objeto existe e tem as propriedades necessárias
  if (!recipe || typeof recipe !== "object") {
    return false;
  }

  // Verifica se tem array de ingredientes
  if (!Array.isArray(recipe.ingredients) || recipe.ingredients.length === 0) {
    return false;
  }

  // Verifica se cada ingrediente tem nome e quantidade
  for (const ingredient of recipe.ingredients) {
    if (!ingredient.name || !ingredient.quantity) {
      return false;
    }
  }

  // Verifica se o tempo de forno é um número válido
  if (
    typeof recipe.bakingTimeMinutes !== "number" ||
    recipe.bakingTimeMinutes <= 0 ||
    recipe.bakingTimeMinutes > 300
  ) {
    return false;
  }

  return true;
}

// ============================================================================
// CRIAÇÃO DA JANELA PRINCIPAL
// ============================================================================

/**
 * Cria a janela principal do aplicativo.
 *
 * Esta função configura e cria a BrowserWindow com todas as
 * configurações necessárias para o aplicativo de brownie.
 *
 * @returns {BrowserWindow} A janela criada
 */
function createWindow() {
  // Cria a janela com as configurações definidas
  const mainWindow = new BrowserWindow({
    ...WINDOW_CONFIG,
    webPreferences: {
      // Define o script de preload para comunicação segura
      preload: path.join(__dirname, "preload.js"),
      // Segurança: desabilita integração com Node.js no renderer
      nodeIntegration: false,
      // Segurança: habilita isolamento de contexto
      contextIsolation: true,
    },
  });

  // Carrega o arquivo HTML principal
  mainWindow.loadFile("index.html");

  // Opcional: Abre as ferramentas de desenvolvedor (comentar em produção)
  // mainWindow.webContents.openDevTools();

  // console.log("Janela principal criada");

  return mainWindow;
}

// ============================================================================
// HANDLERS IPC (COMUNICAÇÃO COM O RENDERER)
// ============================================================================

/**
 * Configura os handlers IPC para comunicação entre processos.
 *
 * IPC (Inter-Process Communication) permite que o renderer process
 * se comunique de forma segura com o main process.
 */
function setupIpcHandlers() {
  /**
   * Handler: 'get-recipe'
   * Lê e retorna a receita do arquivo JSON.
   *
   * @returns {Promise<Object>} A receita em formato de objeto
   * @throws {Error} Se houver erro ao ler ou parsear o arquivo
   */
  ipcMain.handle("get-recipe", async () => {
    try {
      // Lê o conteúdo do arquivo
      const data = fs.readFileSync(recipeFilePath, "utf-8");

      // Converte de JSON para objeto JavaScript
      const recipe = JSON.parse(data);

      // Valida a receita antes de retornar
      if (!isValidRecipe(recipe)) {
        console.warn("⚠️ Receita inválida detectada, usando padrão");
        return DEFAULT_RECIPE;
      }

      // console.log("Receita carregada com sucesso");
      return recipe;
    } catch (error) {
      console.error("❌ Erro ao carregar receita:", error);
      // Em caso de erro, retorna a receita padrão
      return DEFAULT_RECIPE;
    }
  });

  /**
   * Handler: 'save-recipe'
   * Salva a receita atualizada no arquivo JSON.
   *
   * @param {Event} event - Evento do IPC (não utilizado)
   * @param {Object} updatedRecipe - Objeto com a receita atualizada
   * @returns {Promise<Object>} Objeto com status da operação
   * @throws {Error} Se houver erro ao salvar o arquivo
   */
  ipcMain.handle("save-recipe", async (event, updatedRecipe) => {
    try {
      // Valida a receita antes de salvar
      if (!isValidRecipe(updatedRecipe)) {
        throw new Error("Receita inválida. Verifique os dados.");
      }

      // Converte o objeto para JSON formatado
      const jsonData = JSON.stringify(updatedRecipe, null, 2);

      // Salva no arquivo
      fs.writeFileSync(recipeFilePath, jsonData, "utf-8");

      // console.log("Receita salva com sucesso");

      return { success: true, message: "Receita salva com sucesso!" };
    } catch (error) {
      console.error("❌ Erro ao salvar receita:", error);
      return {
        success: false,
        message: `Erro ao salvar: ${error.message}`,
      };
    }
  });

  /**
   * Handler: 'close-app'
   * Fecha o aplicativo quando solicitado pelo usuário.
   */
  ipcMain.on("close-app", () => {
    // console.log("Fechando aplicativo...");
    app.quit();
  });

  // console.log("Handlers IPC configurados");
}

// ============================================================================
// CICLO DE VIDA DO APLICATIVO
// ============================================================================

/**
 * Evento: 'ready'
 * Executado quando o Electron termina de inicializar.
 */
app.whenReady().then(() => {
  // console.log("Aplicativo iniciando...");

  // 1. Inicializa o arquivo de receita
  initializeRecipeFile();

  // 2. Configura os handlers de comunicação IPC
  setupIpcHandlers();

  // 3. Cria a janela principal
  createWindow();

  // console.log("Aplicativo pronto!");
});

/**
 * Evento: 'window-all-closed'
 * Executado quando todas as janelas são fechadas.
 *
 * No macOS, é comum que aplicativos continuem rodando mesmo
 * sem janelas abertas. Em outras plataformas, fechamos o app.
 */
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    // console.log("Todas as janelas fechadas, encerrando aplicativo");
    app.quit();
  }
});

/**
 * Evento: 'activate' (macOS)
 * No macOS, recria a janela quando o ícone do dock é clicado
 * e não há outras janelas abertas.
 */
app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// ============================================================================
// FIM DO ARQUIVO
// ============================================================================
