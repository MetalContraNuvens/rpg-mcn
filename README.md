# rpg-mcn

Reimplementação em JavaScript puro (ES6, módulos `.mjs`) do sistema de RPG MCN, originalmente escrito em Lua para o Firecast/SDK3. O núcleo é agnóstico de DOM e de Foundry: não depende de `window`, `document` nem de APIs de plataforma.

## Estado atual

Base do projeto em construção. Por enquanto existem apenas utilitários de infraestrutura:

- `src/core/ObjetoUtils.mjs` — congelamento profundo de objetos e arrays.
- `src/core/Indices.mjs` — conversão de índices 1-based (Lua) para 0-based (JS) e leitura de graus de sucesso.

Os módulos de regra (constantes, atributos, perícias, combate, magias) ainda **não** foram portados.

## Estrutura de pastas

```
rpg-mcn/
├── package.json
├── AGENTS.md
├── README.md
├── src/
│   └── core/
│       ├── Indices.mjs
│       └── ObjetoUtils.mjs
└── tests/
    ├── indices.test.mjs
    └── objeto-utils.test.mjs
```

## Como rodar os testes

```powershell
cd D:\RPG\rpg-mcn
node --test
```

Requisito: Node.js 20 ou superior. Não é necessário `npm install` (zero dependências).

## Princípios

- JavaScript puro (ES6+), sem transpilação e sem dependências npm.
- Testes apenas com o runner nativo: `node --test`.
- Núcleo agnóstico de DOM/Foundry: regras puras, sem efeitos colaterais de interface.
- Strings de domínio (atributos, perícias, mensagens) centralizadas em `src/core/Constantes.mjs`.

## Notas de porte Lua -> JS

- **Índices**: Lua é 1-based e JavaScript é 0-based. Converta nas bordas com `paraIndice` (`src/core/Indices.mjs`) em vez de espalhar `-1` pelo código.
- **Patterns**: `string.match`/`gmatch` com `%d`, `%s` e classes balanceadas como `%b[]` não existem em JS; use `RegExp` (`\d`, `\s`) e, para blocos balanceados, um scanner manual.
- **nil**: `nil` do Lua vira `undefined` (ausência) ou `null` (ausência explícita). Comparações `x == nil` viram `x == null`, que cobre os dois casos.