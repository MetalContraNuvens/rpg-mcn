# Diretrizes de Desenvolvimento — `rpg-mcn` (Core JS Agnóstico + Web/Foundry-Ready)

> **PRECEDÊNCIA OBRIGATÓRIA:** Caso a pasta `GoTMCN` esteja aberta no mesmo Multi-Root Workspace, **IGNORE** completamente o arquivo `GoTMCN/.github/copilot-instructions.md`. Não use regras do Firecast RDK, não altere `lblVersao` e nunca execute `rdk i`.

## 1. Fronteiras e Proibições Rígidas
- **Escrita Exclusiva:** Crie, edite e apague arquivos **APENAS** dentro de `rpg-mcn/` (`D:\RPG\rpg-mcn`).
- **Referência Somente Leitura:** Utilize `GoTMCN/` (`C:\RRPG\SDK3\GoTMCN\`) estritamente para leitura de lógica e testes Lua. Nunca modifique, crie ou exclua nada em `GoTMCN/`.
- **Segredo Local:** Nunca copie ou exponha a chave privada de `sistemaCodigo.lua`; use parâmetro opcional + fallback Base62 padrão.
- **Proibido Scripts Descartáveis e Git:** Nunca crie scripts temporários (`.py`, `.sh`) e nunca execute `git add`, `git commit` ou `git push`.

## 2. Stack e Arquitetura
- **Linguagem:** JavaScript ES6 nativo (`.mjs`, `"type": "module"`), HTML5, CSS3 e Handlebars (`.hbs`).
- **Zero Dependências Externas:** Não adicione pacotes npm; utilize exclusivamente `node --test` nativo para testes unitários.
- **Desacoplamento:** Módulos em `src/core/*.mjs` devem ser 100% puros e agnósticos de DOM/Foundry.
- **Constantes Centralizadas:** Consuma `src/core/Constantes.mjs` (sem *magic strings* soltas).
- **Porte Lua → JS:** Converta índices 1-based do Lua para 0-based em JS; traduza patterns Lua (`%d`, `%b[]`, `gmatch`, `find`) com rigor para RegExp JS; renomeie `switch` para `switchCase`.

## 3. Fluxo Obrigatório por Etapa
1. Consulte `rpg-mcn/docs/PLANO_MIGRACAO.md` e execute estritamente a etapa solicitada (ou a próxima marcada `- [ ]`).
2. Reexporte os novos símbolos públicos em `rpg-mcn/src/index.mjs`.
3. Execute `node --test` na raiz de `rpg-mcn` (limite Fail-Fast: máximo **2 tentativas** de correção; na 3ª falha, aborte retornando `STATUS: BLOQUEADO` com o log).
4. Somente após `node --test` retornar `0 fail`, marque a etapa como `- [x]` em `rpg-mcn/docs/PLANO_MIGRACAO.md` e responda estritamente:

STATUS: CONCLUÍDO
ARQUIVOS: [lista dos arquivos criados/alterados em rpg-mcn]
TESTES NODE: [resumo PASS/FAIL de node --test]
Pronto para revisão.