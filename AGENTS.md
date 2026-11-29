# AGENTS.md

Regras para agentes que trabalham neste repositório:

- Escreva apenas em `D:\RPG\rpg-mcn`; nenhum outro diretório é destino de escrita.
- `C:\RRPG\SDK3\GoTMCN\` é referência Lua **somente leitura** (nunca alterar).
- Zero dependências npm: `dependencies` e `devDependencies` permanecem vazios.
- Testes apenas com `node --test`; nada de frameworks externos.
- Nada de scripts descartáveis (`.py`, `.sh`, `.ps1`) no repositório.
- Sem `git commit` e sem `git push`.
- Strings de domínio apenas em `src/core/Constantes.mjs`; o resto importa de lá.
- Fluxo de trabalho: ler a referência Lua -> implementar -> testar -> relatar.