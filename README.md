# SIGNALS (SGL) // 048 GRAJAÚ → BRÁS — Street Supply Chain & Drop 01

Aplicação web full-stack desenvolvida para operar o lançamento e a cadeia de produção (**100% focada em camisetas**) da marca **SIGNALS (`SGL`)** a partir do **Grajaú (Zona Sul de São Paulo)** com baixo investimento inicial e estética **Underground Streetwear Zine & Neo-Brutalista**.

## Stack Tecnológica Multi-Linguagem

- **Frontend Interativo (`TypeScript` + `React 19` + `Vite 8`):**
  - Arquitetura modular fortemente tipada em [`src/types/sgl.ts`](src/types/sgl.ts) e [`src/data/sglData.ts`](src/data/sglData.ts).
  - **HTML5 `<canvas>` Engine:** Calculadora visual de aproveitamento e encaixe de 1 metro de filme DTF (`57×100cm`) em [`src/components/DtfStudioMockup.tsx`](src/components/DtfStudioMockup.tsx).
  - **Vetores Dinâmicos `SVG`:** Mockup interativo de Camiseta Boxy Heavyweight + Curva financeira de Payback/Ponto de Equilíbrio em [`src/components/FinancialSimulator.tsx`](src/components/FinancialSimulator.tsx).
- **Design System (`CSS3` Neo-Brutalist Zine):**
  - Retícula halftone, marcas de registro gráfico (`+`), tipografia street (`Archivo Black`, `Syne`, `Space Grotesk`, `JetBrains Mono`), sombras duras de sticker e folha de impressão limpa (`@media print`) em [`src/styles/street.css`](src/styles/street.css).
- **Backend & Banco Relacional (`Python 3.12` + `SQL / SQLite 3`):**
  - API REST multi-thread em [`backend/server.py`](backend/server.py) e modelagem relacional em [`backend/schema.sql`](backend/schema.sql) (`signals_sgl.db`) para persistir rota favorita de fornecedores, anotações de campo por loja, cenários financeiros comparativos e progresso das missões de campo (com fallback automático em `localStorage`).

## Como Executar Localmente

```bash
# 1. Instalar dependências Front-End
npm install

# 2. Iniciar API Python 3 + SQLite (porta 8000)
npm run api

# 3. Iniciar Front-End Vite + React/TS com proxy /api (porta 5173)
npm run dev
```
