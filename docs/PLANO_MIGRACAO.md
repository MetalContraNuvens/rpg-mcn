# Plano de Migração — `rpg-mcn` (Core JS Agnóstico + Sandbox Web Foundry-Ready)

## Regras Inegociáveis de Execução (Para Todo Novo Chat)
- **Escrita Exclusiva:** Crie e edite arquivos APENAS dentro de `rpg-mcn/` (`D:\RPG\rpg-mcn`).
- **Referência Somente Leitura:** Leia `GoTMCN/` (`C:\RRPG\SDK3\GoTMCN\`) apenas para consultar lógica e testes originais. NUNCA modifique, crie ou apague arquivos em `GoTMCN/`, nem rode `rdk i`.
- **Segredo Local:** NUNCA copie ou exponha a chave privada de `sistemaCodigo.lua`; use parâmetro opcional + fallback Base62 padrão.
- **Stack:** JavaScript ES6 puro (`.mjs`, `"type": "module"`), HTML5, CSS3 e Handlebars (`.hbs`). Zero dependências npm externas; use exclusivamente `node --test`.
- **Porte Lua → JS:** Converta índices 1-based do Lua para 0-based em JS; converta patterns Lua (`%d`, `%b[]`, `gmatch`) com rigor para RegExp JS; renomeie `switch` para `switchCase`; consuma `src/core/Constantes.mjs` (sem *magic strings*).
- **Proibido Git e Scripts:** Nunca crie scripts temporários (`.py`, `.sh`) e nunca execute `git add`, `git commit` ou `git push`.

## Protocolo por Etapa
1. Execute estritamente **apenas a próxima etapa marcada `- [ ]`**.
2. Reexporte os novos módulos públicos em `src/index.mjs`.
3. Execute `node --test` na raiz de `rpg-mcn` e garanta `0 fail` (máximo 2 tentativas de correção; se falhar na 3ª, aborte com `STATUS: BLOQUEADO`).
4. Somente após `node --test` passar com `0 fail`, marque a etapa como `- [x]` neste arquivo e encerre retornando: `STATUS`, `ARQUIVOS` e resumo do `node --test`.

---

## Checklist de Migração

- [x] **Etapa 0 — Base Inicial:** `package.json` ESM, `src/core/Constantes.mjs`, `src/index.mjs` e testes base (`19 pass`).

- [x] **Etapa 1 — Utilitários (`Utils.mjs`):**
  - Ler `GoTMCN/Ficha/Sistema/sistemaUtils.lua` e `GoTMCN/.tests/test_sistema_utils.lua`.
  - Criar `src/core/Utils.mjs` (com `switchCase` no lugar de `switch` e fallback Base62 sem segredo real) e `tests/utils.test.mjs`.
  - Reexportar `Utils` em `src/index.mjs` e validar com `node --test`.

- [x] **Etapa 2 — Dano de Combate (`DanoMatriz.mjs`):**
  - Ler `GoTMCN/Ficha/Abas/Combate/DanoMatriz.lua` e `GoTMCN/.tests/test_dano_matriz.lua`.
  - Criar `src/core/DanoMatriz.mjs` (consumindo `Utils.mjs` e `Constantes.mjs`) e `tests/dano_matriz.test.mjs`.
  - Reexportar `DanoMatriz` em `src/index.mjs` e validar com `node --test`.

- [x] **Etapa 3 — Parser de Macros (`MacroParser.mjs`):**
  - Ler `GoTMCN/Ficha/Sistema/MacroParser.lua` e `GoTMCN/.tests/test_macro_parser.lua`.
  - Criar `src/core/MacroParser.mjs` (atenção estrita a RegExp JS e índices 0-based) e `tests/macro_parser.test.mjs`.
  - Reexportar `MacroParser` em `src/index.mjs` e validar com `node --test`.

- [ ] **Etapa 4 — Condições de Saúde (`CondicoesSaude.mjs`):**
  - Ler `GoTMCN/Ficha/Sistema/CondicoesSaude.lua` e `GoTMCN/.tests/test_condicoes_saude.lua`.
  - Criar `src/core/CondicoesSaude.mjs` e `tests/condicoes_saude.test.mjs`.
  - Reexportar `CondicoesSaude` em `src/index.mjs` e validar com `node --test`.

- [ ] **Etapa 5 — Armas e Formatador de Combate (`RegrasArmas.mjs` + `FormatadorCombate.mjs`):**
  - Ler `GoTMCN/Ficha/Abas/Combate/RegrasArmas.lua`, `FormatadorCombate.lua` e `GoTMCN/.tests/test_regras_armas.lua`.
  - Criar `src/core/RegrasArmas.mjs`, `src/core/FormatadorCombate.mjs` e `tests/regras_armas.test.mjs`.
  - Reexportar ambos em `src/index.mjs` e validar com `node --test`.

- [ ] **Etapa 6 — Corpo e Armadura (`RegrasCorpoArmadura.mjs`):**
  - Ler `GoTMCN/Ficha/Abas/Combate/RegrasCorpoArmadura.lua` e `GoTMCN/.tests/test_regras_corpo_armadura.lua`.
  - Criar `src/core/RegrasCorpoArmadura.mjs` e `tests/regras_corpo_armadura.test.mjs`.
  - Reexportar `RegrasCorpoArmadura` em `src/index.mjs` e validar com `node --test`.

- [ ] **Etapa 7 — Influência e Iniciativas de Intriga (`InfluenciaMatriz.mjs` + `EfeitosIniciativaIntriga.mjs`):**
  - Ler `GoTMCN/Ficha/Abas/Intriga/InfluenciaMatriz.lua`, `EfeitosIniciativaIntriga.lua` e a parte correspondente de `GoTMCN/.tests/test_intriga.lua`.
  - Criar `src/core/InfluenciaMatriz.mjs`, `src/core/EfeitosIniciativaIntriga.mjs` e `tests/intriga_efeitos.test.mjs`.
  - Reexportar ambos em `src/index.mjs` e validar com `node --test`.

- [ ] **Etapa 8 — Regras e Formatador de Intriga (`RegrasIntriga.mjs` + `FormatadorIntriga.mjs`):**
  - Ler `GoTMCN/Ficha/Abas/Intriga/RegrasIntriga.lua`, `FormatadorIntriga.lua` e a parte restante de `GoTMCN/.tests/test_intriga.lua`.
  - Criar `src/core/RegrasIntriga.mjs`, `src/core/FormatadorIntriga.mjs` e `tests/intriga_regras.test.mjs`.
  - Reexportar ambos em `src/index.mjs` e validar com `node --test`.

- [ ] **Etapa 9 — Novas Regras: Padrão de Vida e Frustração (`PadraoDeVida.mjs` + `FrustracaoIntriga.mjs`):**
  - Ler `GoTMCN/docs/AUDITORIA_REGRAS.md` (Seções B.1 e B.4) antes de implementar (confirmando eventuais decisões pendentes com o usuário se necessário).
  - Criar `src/core/PadraoDeVida.mjs`, `src/core/FrustracaoIntriga.mjs`, `tests/padrao_de_vida.test.mjs` e `tests/frustracao.test.mjs`.
  - Reexportar em `src/index.mjs` e validar com `node --test`.

- [ ] **Etapa 10 — Novas Regras: Catálogos (`CatalogoQualidades.mjs` + `CatalogoArmas.mjs` + `QualidadeItem.mjs`):**
  - Ler `GoTMCN/docs/AUDITORIA_REGRAS.md` (Seções B.2 e B.3) antes de implementar.
  - Criar os módulos de catálogo em `src/core/` com seus respectivos testes de schema/cálculo em `tests/`.
  - Reexportar em `src/index.mjs` e validar com `node --test`.

- [ ] **Etapa 11 — Sandbox Visual Parte 1 (Shell, HUD 2 Etapas, Personagem e Atributos):**
  - Criar `index.html`, `styles/rpg-mcn.css` (Flat Dark moderno), `src/preview/mock-actor.json`, `src/preview/sandbox.js` (simulador local de dados R1/R6 + chat), `src/templates/sheet-shell.hbs` (HUD fixo de rolagem em 2 etapas), `src/templates/tab-personagem.hbs` e `src/templates/tab-atributos.hbs` (grid 4x5 alfabético com contraste seletivo).

- [ ] **Etapa 12 — Sandbox Visual Parte 2 (Combate, Intriga e Itens/PV):**
  - Criar `src/templates/tab-combate.hbs`, `src/templates/tab-intriga.hbs` e `src/templates/tab-itens.hbs` (com Padrão de Vida) integradas ao simulador no Chrome.