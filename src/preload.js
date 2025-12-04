/**
 * ============================================================================
 * PRELOAD.JS - SCRIPT DE PRELOAD DO ELECTRON
 * ============================================================================
 *
 * Este arquivo é executado ANTES do renderer process carregar.
 * Ele serve como uma ponte entre o main process e o renderer process.
 *
 * ARQUITETURA DO ELECTRON:
 * O Electron separa a aplicação em dois processos:
 *
 * 1. MAIN PROCESS (main.js):
 *    - Roda em Node.js completo
 *    - Tem acesso ao sistema de arquivos (fs)
 *    - Gerencia janelas e ciclo de vida do app
 *    - Não tem acesso ao DOM
 *
 * 2. RENDERER PROCESS (renderer.js):
 *    - Roda no navegador (Chromium)
 *    - Tem acesso ao DOM e interface
 *    - NÃO tem acesso ao Node.js por padrão
 *    - Não pode acessar sistema de arquivos diretamente
 *
 * PAPEL DO PRELOAD:
 * Como o renderer não pode acessar o sistema de arquivos diretamente,
 * o preload cria uma "ponte" segura usando contextBridge e IPC.
 *
 * FLUXO DE COMUNICAÇÃO:
 * renderer.js → window.api.getRecipe() → IPC → main.js → fs.readFile()
 *
 * SEGURANÇA:
 * O contextBridge expõe APENAS as funções específicas que definimos,
 * sem dar acesso total ao Node.js (o que seria perigoso).
 */

// ============================================================================
// IMPORTAÇÕES
// ============================================================================

const { contextBridge, ipcRenderer } = require("electron");

// ============================================================================
// EXPOSIÇÃO DE API PARA O RENDERER
// ============================================================================

/**
 * Expõe uma API limitada e segura para o renderer process.
 *
 * O contextBridge cria uma ponte isolada entre os processos,
 * permitindo que o renderer acesse APENAS estas funções específicas.
 */
contextBridge.exposeInMainWorld("api", {
  /**
   * Obtém a receita do arquivo JSON.
   *
   * Como funciona:
   * 1. renderer.js chama window.api.getRecipe()
   * 2. Esta função envia uma mensagem IPC para o main process
   * 3. main.js lê o arquivo usando fs.readFileSync()
   * 4. main.js retorna os dados via IPC
   * 5. Esta função retorna os dados para o renderer
   *
   * @returns {Promise<Object>} Promise que resolve com o objeto da receita
   *
   * @example
   * const recipe = await window.api.getRecipe();
   * console.log(recipe.ingredients);
   */
  getRecipe: () => ipcRenderer.invoke("get-recipe"),

  /**
   * Salva uma receita atualizada no arquivo JSON.
   *
   * Como funciona:
   * 1. renderer.js chama window.api.saveRecipe(recipe)
   * 2. Esta função envia os dados via IPC para o main process
   * 3. main.js valida e salva usando fs.writeFileSync()
   * 4. main.js retorna o resultado via IPC
   * 5. Esta função retorna o resultado para o renderer
   *
   * @param {Object} recipe - Objeto contendo a receita completa
   * @param {Array} recipe.ingredients - Array de ingredientes
   * @param {number} recipe.bakingTimeMinutes - Tempo de forno em minutos
   * @returns {Promise<Object>} Promise que resolve com o resultado da operação
   *
   * @example
   * const result = await window.api.saveRecipe({
   *   ingredients: [...],
   *   bakingTimeMinutes: 40
   * });
   * if (result.success) {
   *   console.log('Receita salva!');
   * }
   */
  saveRecipe: (recipe) => ipcRenderer.invoke("save-recipe", recipe),

  /**
   * Fecha o aplicativo.
   *
   * Como funciona:
   * 1. renderer.js chama window.api.closeApp()
   * 2. Esta função envia uma mensagem IPC para o main process
   * 3. main.js executa app.quit()
   *
   * Útil para janelas sem moldura (frameless) que não têm
   * o botão de fechar padrão do sistema operacional.
   *
   * @returns {void}
   *
   * @example
   * window.api.closeApp();
   */
  closeApp: () => ipcRenderer.send("close-app"),
});

// ============================================================================
// RESUMO DA ARQUITETURA
// ============================================================================

/**
 * POR QUE ESTA ARQUITETURA?
 *
 * Separação de responsabilidades:
 * - Main process: Lógica de sistema e arquivos
 * - Renderer process: Interface e interação do usuário
 * - Preload: Ponte segura entre os dois
 *
 * Benefícios:
 * ✅ Renderer não precisa de acesso ao Node.js completo
 * ✅ Main process não precisa lidar com DOM
 * ✅ Comunicação controlada e documentada via IPC
 * ✅ Mais seguro contra código malicioso
 * ✅ Arquitetura clara e manutenível
 *
 * REFERÊNCIAS:
 * https://www.electronjs.org/docs/latest/tutorial/process-model
 * https://www.electronjs.org/docs/latest/tutorial/context-isolation
 * https://www.electronjs.org/docs/latest/api/context-bridge
 */

// ============================================================================
// FIM DO ARQUIVO
// ============================================================================
