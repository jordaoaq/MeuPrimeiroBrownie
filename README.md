# 🍫 MeuPrimeiroBrownie

> **Aplicativo desktop de receita de brownie com timer integrado e checklist personalizável**

Um assistente de cozinha simples e prático para fazer o brownie perfeito, toda vez! Desenvolvido com Electron para funcionar offline no Windows.

📸 **[Ver Screenshots](#-screenshots)** | 🚀 **[Como Usar](#-como-usar)** | 📖 **[Funcionalidades](#-funcionalidades)**

---

## ✨ Destaques

### 📁 **Receita Armazenada Localmente**

- ✅ Seus dados ficam **100% no seu computador**
- ✅ Funciona **completamente offline** - sem internet necessária
- ✅ Personalize ingredientes e tempo de forno - as alterações são salvas automaticamente
- 📍 Arquivo armazenado em: `C:\Users\[Usuário]\AppData\Roaming\meuPrimeiroBrownie\minha-receita-brownie.json`
- 📄 Veja o formato em [`receita-exemplo.json`](receita-exemplo.json)

### ♿ **Acessibilidade em Primeiro Lugar**

- ✅ **Navegação completa por teclado** - use Tab, Enter e ESC
- ✅ **Atributos ARIA** para leitores de tela
- ✅ **Foco visual claro** para navegação por teclado
- ✅ **Labels descritivos** em todos os elementos interativos
- ✅ **Anúncios de timer** para tecnologias assistivas
- ✅ **Semântica HTML5** adequada

### 🎯 **Utilidade no Dia a Dia**

#### Para Iniciantes na Cozinha

- 📋 **Checklist interativo** - marque cada ingrediente conforme separa
- ⏱️ **Timer visual** - nunca mais queime seu brownie!
- 🔔 **Alarme sonoro** - avisa quando está pronto
- 📝 **Instruções claras** - dicas importantes sempre visíveis

#### Para Quem Já Cozinha

- ⚙️ **Personalizável** - adapte a receita ao seu gosto
- 🔄 **Reutilizável** - suas alterações são salvas
- 🎨 **Interface limpa** - sem distrações, foco na receita
- 💾 **Sempre disponível** - não precisa procurar a receita em cadernos

## 🚀 Como Usar

### Instalação

1. **Clone o repositório:**

```bash
git clone https://github.com/jordaoaq/MeuPrimeiroBrownie.git
cd MeuPrimeiroBrownie
```

2. **Instale as dependências:**

```bash
npm install
```

3. **Execute o aplicativo:**

```bash
npm start
```

### Gerar Instalador (Windows)

```bash
npm run build
```

O instalador `.exe` será gerado na pasta `dist/`.

---

## 📖 Funcionalidades

### 1️⃣ **Tela Inicial**

- Boas-vindas com dicas importantes
- Instruções sobre mistura de ingredientes
- Temperatura ideal do forno

### 2️⃣ **Checklist de Ingredientes**

- Lista completa de ingredientes com quantidades
- Checkboxes interativos para marcar o que já separou
- Botão para avançar quando tudo estiver pronto

### 3️⃣ **Timer do Forno**

- Contagem regressiva em tempo real
- Display grande e legível
- Alarme sonoro ao finalizar
- Título "Assando..." desaparece quando pronto

### 4️⃣ **Brownie Pronto!**

- Mensagem de conclusão
- Dica para desenformar
- Botão para fazer novamente

### ⚙️ **Configurações**

- Edite quantidades de ingredientes
- Ajuste o tempo de forno (1-300 minutos)
- Alterações salvas automaticamente no seu computador

---

## 🛠️ Tecnologias

- **[Electron](https://www.electronjs.org/)** - Framework para aplicativos desktop
- **HTML5** - Estrutura semântica
- **CSS3** - Estilização com variáveis CSS
- **JavaScript** - Lógica da aplicação
- **Node.js** - Gerenciamento de arquivos local

---

## 📂 Estrutura do Projeto

```
MeuPrimeiroBrownie/
├── src/
│   ├── main.js           # Processo principal do Electron
│   ├── preload.js        # Ponte segura entre processos
│   ├── renderer.js       # Lógica da interface
│   ├── style.css         # Estilos da aplicação
│   └── assets/
│       ├── brownie-background.png
│       ├── brownie.ico
│       ├── som-alarme.mp3
│       └── screenshots/
│           ├── meuprimeirobrownie_titulo.png
│           ├── meuprimeirobrownie_receita.png
│           └── meuprimeirobrownie_pronto.png
├── index.html            # Interface principal
├── package.json          # Configurações do projeto
├── receita-exemplo.json  # Exemplo do formato da receita
└── README.md             # Este arquivo
```

---

## 🎨 Características de Design

- **Tema Brownie** - Paleta de cores em tons de marrom aconchegantes
- **Fonte Fredoka** - Tipografia amigável e legível
- **Animações Suaves** - Transições entre telas com fadeIn
- **Responsivo** - Interface otimizada para 600x600px
- **Janela Sem Moldura** - Design moderno e clean

---

## 🔐 Privacidade e Segurança

### Armazenamento Local

- ✅ Todos os dados ficam no seu computador
- ✅ Nenhuma conexão com internet é necessária
- ✅ Nenhum dado é coletado ou enviado
- ✅ Você tem controle total sobre suas informações

### Arquitetura Segura

- ✅ `contextIsolation: true` - Isolamento de contexto
- ✅ `nodeIntegration: false` - Node.js não exposto ao renderer
- ✅ `contextBridge` - Comunicação segura entre processos
- ✅ Validação de dados antes de salvar

---

## 🤝 Contribuindo

Contribuições são bem-vindas! Sinta-se à vontade para:

1. Fazer um fork do projeto
2. Criar uma branch para sua feature (`git checkout -b feature/MinhaFeature`)
3. Commit suas mudanças (`git commit -m 'Adiciona MinhaFeature'`)
4. Push para a branch (`git push origin feature/MinhaFeature`)
5. Abrir um Pull Request

---

## 📸 Screenshots

### Tela Inicial

Interface acolhedora com instruções claras e botão de início.

<img src="src/assets/screenshots/meuprimeirobrownie_titulo.png" width="70%" alt="Tela Inicial">

### Configurações de Receita

Receita de brownie editável, salva localmente.

<img src="src/assets/screenshots/meuprimeirobrownie_receita.png" width="70%" alt="Configurações de Receita">

### Brownie Pronto!

Mensagem de conclusão com dica para desenformar.

<img src="src/assets/screenshots/meuprimeirobrownie_pronto.png" width="70%" alt="Brownie Pronto">

---

## 📝 Licença

Este projeto está sob a licença ISC.

## 👨‍💻 Autor

**Jordão Quirino**
