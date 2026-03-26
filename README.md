# Blog do Agi — Search Automation Test Suite

Projeto de automação de testes para a funcionalidade de busca do [Blog do Agi](https://blog.agibank.com.br/), desenvolvido com **Playwright** e **TypeScript**, seguindo arquitetura **Page Object Model (POM)**.

---

## Índice

- [Descrição do projeto](#descrição-do-projeto)
- [Cenários automatizados](#cenários-automatizados)
- [Tecnologias utilizadas](#tecnologias-utilizadas)
- [Pré-requisitos](#pré-requisitos)
- [Instalação](#instalação)
- [Como executar os testes](#como-executar-os-testes)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Decisões técnicas](#decisões-técnicas)
- [Melhorias futuras](#melhorias-futuras)

---

## Descrição do projeto

Este projeto valida a funcionalidade de busca de artigos do Blog do Agi — uma das features mais críticas para a descoberta de conteúdo financeiro e, consequentemente, para a conversão de leitores em clientes do Agibank.

A suite cobre dois cenários de risco alto:

1. **Busca com resultados** — fluxo completo desde a abertura do ícone de lupa até a exibição de artigos relevantes.
2. **Busca sem resultados** — validação do empty state para termos sem conteúdo correspondente.

---

## Cenários automatizados

### Cenário 1 — Busca com termo válido retorna resultados relevantes

| Atributo         | Detalhe |
|-----------------|---------|
| **O que testa**  | Fluxo completo: abrir overlay de busca → digitar termo → submeter → verificar resultados |
| **Por que crítico** | Search é o principal mecanismo de descoberta de conteúdo; falha impacta diretamente leads e SEO |
| **Risco coberto** | Regressão no componente de busca após atualização de tema/plugin WordPress |

**Casos de teste:**
- Abre overlay ao clicar no ícone de lupa
- Redireciona para URL com padrão `?s=<termo>`
- Exibe ao menos 1 artigo para termo de alto tráfego
- Funciona com termos compostos (multi-word)
- Primeiro resultado é um link navegável
- Resultado é consistente entre requisições (determinismo)

---

### Cenário 2 — Busca com termo desconhecido exibe empty state adequado

| Atributo         | Detalhe |
|-----------------|---------|
| **O que testa**  | Comportamento do sistema quando nenhum artigo corresponde ao termo pesquisado |
| **Por que crítico** | Empty states quebrados causam confusão no usuário e são indexados negativamente pelo Google |
| **Risco coberto** | Template "nothing found" do WordPress não renderizado após atualização de tema |

**Casos de teste:**
- URL ainda segue padrão `?s=<termo>` (sem redirect para 404)
- Mensagem de "nenhum resultado" está visível
- Nenhum `<article>` renderizado na página
- HTTP status é 200 (não 404)
- Formulário de busca secundário está disponível para retry
- Retry via formulário inline funciona corretamente

---

## Tecnologias utilizadas

| Tecnologia     | Versão    | Propósito |
|---------------|-----------|-----------|
| [Playwright](https://playwright.dev/) | ^1.44.0 | Framework de automação E2E |
| [TypeScript](https://www.typescriptlang.org/) | ^5.4.5  | Tipagem estática, DX e manutenibilidade |
| [Node.js](https://nodejs.org/) | ≥ 18.x  | Runtime |
| GitHub Actions | —         | Pipeline CI/CD |

---

## Pré-requisitos

- **Node.js** >= 18.x ([download](https://nodejs.org/))
- **npm** >= 9.x (incluso com Node.js)
- Acesso à internet (os testes executam contra o site real)

---

## Instalação

```bash
# 1. Clone o repositório
git clone https://github.com/<seu-usuario>/agi-search-tests.git
cd agi-search-tests

# 2. Instale as dependências Node
npm install

# 3. Instale os browsers do Playwright
npx playwright install --with-deps
```

---

## Como executar os testes

### Execução padrão (headless, todos os browsers)

```bash
npm test
```

### Execução com interface visual do browser

```bash
npm run test:headed
```

### Modo UI interativo (Playwright UI)

```bash
npm run test:ui
```

### Modo debug (passo a passo)

```bash
npm run test:debug
```

### Apenas um arquivo de teste

```bash
npx playwright test tests/search-with-results.spec.ts
```

### Apenas um browser específico

```bash
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit
```

### Executar em mobile (Pixel 5 emulado)

```bash
npx playwright test --project=mobile-chrome
```

### Ver relatório HTML após execução

```bash
npm run test:report
```

### Execução headless (CI)

```bash
npm run test:ci
```

---

## Estrutura do projeto

```
.
├── .github/
│   └── workflows/
│       └── playwright.yml          # Pipeline CI/CD GitHub Actions
│
├── fixtures/
│   └── search-fixtures.ts          # Fixtures com injeção de Page Objects
│
├── pages/
│   ├── BasePage.ts                 # Classe base com navegação e locators compartilhados
│   ├── HomePage.ts                 # Page Object da home (ícone de lupa, input de busca)
│   └── SearchResultsPage.ts       # Page Object da página de resultados
│
├── tests/
│   ├── search-with-results.spec.ts  # Cenário 1: busca com resultados
│   └── search-no-results.spec.ts   # Cenário 2: busca sem resultados (empty state)
│
├── utils/
│   ├── constants.ts                # Constantes globais (URLs, termos, timeouts)
│   └── url-helpers.ts             # Helpers para construção e parsing de URLs
│
├── playwright.config.ts            # Configuração do Playwright
├── tsconfig.json                   # Configuração TypeScript
├── package.json                    # Dependências e scripts npm
└── README.md
```

---

## Decisões técnicas

### 1. Sem `waitForTimeout`
Todos os waits são baseados em eventos do DOM ou de rede (`waitForURL`, `waitFor({ state })`, `waitForLoadState`). Isso elimina flakiness por timing arbitrário e torna os testes determinísticos.

### 2. Locators com semântica acessível
Preferência por `getByRole`, `getByLabel` e `getByPlaceholder` em vez de seletores CSS frágeis como `.search-icon > span:nth-child(2)`. Isso torna os testes resilientes a refatorações de HTML/CSS.

### 3. Fixtures em vez de `beforeEach` repetitivo
O `test.extend` centraliza a construção e setup dos Page Objects. Testes recebem instâncias prontas via injeção de dependência, facilitando troca futura de implementação.

### 4. Page Objects com responsabilidade única
- `HomePage`: apenas home e interações de abertura de busca
- `SearchResultsPage`: apenas assertions e interações na página de resultados
- `BasePage`: apenas comportamento compartilhado (navegação, título)

### 5. Constantes centralizadas
Termos de busca, URLs e timeouts em `utils/constants.ts` — um único ponto de alteração sem "magic strings" espalhadas nos testes.

### 6. Multi-browser por padrão
A configuração inclui Chromium, Firefox, WebKit e Chrome Mobile. Bugs de renderização específicos de engine (comuns em overlays CSS) são capturados antes de chegarem a produção.

### 7. Artifacts em falha
`screenshot: 'only-on-failure'` e `video: 'on-first-retry'` garantem evidências de debugging sem overhead em execuções normais.

---

## Melhorias futuras

| Melhoria | Justificativa |
|---------|--------------|
| Testes de acessibilidade (`@axe-core/playwright`) | Garantir que o overlay de busca é navegável por teclado e leitores de tela |
| Testes de performance (`page.metrics()`) | Medir impacto do carregamento da página de resultados no LCP/FID |
| Mock de API WordPress (`page.route`) | Isolar testes do backend para execução offline e cenários controlados |
| Testes de paginação | Validar que a navegação entre páginas de resultado funciona corretamente |
| Testes de SEO básico | Verificar `<title>` e meta description na página de resultados |
| Visual regression com `toHaveScreenshot` | Detectar regressões visuais no componente de busca |
| Relatório integrado ao Slack/Teams | Notificação automática de falhas para o time de QA |
