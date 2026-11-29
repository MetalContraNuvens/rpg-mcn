import { test } from "node:test";
import assert from "node:assert/strict";

import { Constantes } from "../src/core/Constantes.mjs";

const GRUPOS_ESPERADOS = [
  "Qualidade",
  "Especialidade",
  "Habilidade",
  "ManobraCombate",
  "ManobraIntriga",
  "IniciativaIntriga",
  "Atributo",
  "Rolagem",
  "RotuloHint",
  "Combate",
  "Intriga",
  "Msg",
];

test("grupos de topo são exatamente os esperados", () => {
  assert.deepEqual(Object.keys(Constantes), GRUPOS_ESPERADOS);
});

test("nenhum valor é undefined, NaN ou função, e todo objeto está congelado", () => {
  const visitados = new Set();
  const problemas = [];

  function varrer(valor, caminho) {
    if (valor === undefined) {
      problemas.push(caminho + " é undefined");
      return;
    }
    if (typeof valor === "function") {
      problemas.push(caminho + " é função");
      return;
    }
    if (typeof valor === "number" && Number.isNaN(valor)) {
      problemas.push(caminho + " é NaN");
      return;
    }
    if (valor === null || typeof valor !== "object") {
      return;
    }
    if (visitados.has(valor)) {
      return;
    }
    visitados.add(valor);

    if (!Object.isFrozen(valor)) {
      problemas.push(caminho + " não está congelado");
    }

    for (const chave of Object.keys(valor)) {
      varrer(valor[chave], caminho + "." + chave);
    }
  }

  varrer(Constantes, "Constantes");

  assert.deepEqual(problemas, []);
});

test("strings frágeis permanecem idênticas ao Lua", () => {
  assert.equal(Constantes.Rolagem.CODIGO_PASSIVOS, "1d20+9");
  assert.equal(Constantes.RotuloHint.HINT_CORRIDA_SEPARADOR, "\n\n");
  assert.equal(Constantes.Intriga.Rotulo.SEPARADOR, "🎭 • ");
  assert.equal(Constantes.Combate.MSG_DANO_MORTE, "stá MORTO! 💀");
  assert.equal(Constantes.Atributo.SIGLA_LIDAR_COM_ANIMAIS, "LcA");
  assert.equal(
    Constantes.Msg.LESAO_PC_SUFIXO,
    " PCs (Pontos de Cura). Ao final da semana, recupere 1 lesão para cada 3 PCs acumulados.",
  );
  assert.equal(Constantes.Qualidade.EXTRAORDINARIA, "Extraordinária");
  assert.equal(Constantes.Intriga.Rotulo.HINT_ASTUCIA, "Astucia");
  assert.equal(Constantes.Rolagem.ICONE_INTRIGA, "🎭 ");
  assert.equal(Constantes.Combate.ICONE_CORRIDA, "🏃‍♂️ ");
});

test("Intriga.Emocoes mantém os 7 nomes na ordem do Lua", () => {
  assert.deepEqual(Constantes.Intriga.Emocoes, [
    "Afetuosa",
    "Amigável",
    "Afável",
    "Indiferente",
    "Desgostosa",
    "Inamistosa",
    "Maliciosa",
  ]);
  assert.ok(Object.isFrozen(Constantes.Intriga.Emocoes));
});

test("toda manobra de intriga tem BuscaManobra e NEI com 4 graus", () => {
  const manobras = Object.values(Constantes.ManobraIntriga);
  const busca = Object.values(Constantes.Intriga.BuscaManobra);

  assert.equal(manobras.length, 7);

  for (const manobra of manobras) {
    assert.ok(busca.includes(manobra), "sem BuscaManobra para " + manobra);
    assert.ok(Object.hasOwn(Constantes.Intriga.NEI, manobra), "sem NEI para " + manobra);
    assert.equal(Constantes.Intriga.NEI[manobra].length, 4, "NEI incompleto para " + manobra);
  }
});

test("chaves de DicionarioNomeTeste correspondem a iniciativas do Lua", () => {
  // No Lua, "Coagir" e "Empatia" vêm de BuscaIniciativa (COACAO/EMPATIA);
  // as demais chaves coincidem com valores de IniciativaIntriga.
  const iniciativas = new Set([
    ...Object.values(Constantes.IniciativaIntriga),
    ...Object.values(Constantes.Intriga.BuscaIniciativa),
  ]);

  assert.deepEqual(Object.keys(Constantes.Intriga.DicionarioNomeTeste).sort(), [
    "Coagir",
    "Empatia",
    "Etiqueta",
    "Fugir",
    "Imposicao",
    "Ponderar",
    "Reputacao",
    "Tagarelar",
    "Teimar",
  ]);

  for (const chave of Object.keys(Constantes.Intriga.DicionarioNomeTeste)) {
    assert.ok(iniciativas.has(chave), "sem iniciativa correspondente: " + chave);
  }
});

test("cada efeito de iniciativa tem 4 graus e falha crítica", () => {
  const efeitos = Constantes.Intriga.EfeitosIniciativa;

  assert.deepEqual(Object.keys(efeitos).sort(), [
    "Apoiar",
    "Coacao",
    "Etiqueta",
    "Fugir",
    "Imposicao",
    "Ponderar",
    "Reputacao",
    "SentirMotivacao",
    "Tagarelar",
    "Teimar",
  ]);

  for (const [nome, efeito] of Object.entries(efeitos)) {
    assert.equal(efeito.graus.length, 4, nome + " sem 4 graus");
    for (const grau of efeito.graus) {
      assert.equal(typeof grau, "string", nome + " com grau não textual");
      assert.ok(grau.length > 0, nome + " com grau vazio");
    }
    assert.equal(typeof efeito.falhaCritica, "string", nome + " sem falhaCritica");
    assert.ok(efeito.falhaCritica.length > 0, nome + " com falhaCritica vazia");
  }
});

test("Intriga.NEI cobre as 7 manobras com 4 graus cada", () => {
  const nei = Constantes.Intriga.NEI;

  assert.deepEqual(Object.keys(nei).sort(), [
    "Barganha",
    "Charme",
    "Convencer",
    "Incitar",
    "Intimidar",
    "Provocar",
    "Seduzir",
  ]);

  for (const [manobra, graus] of Object.entries(nei)) {
    assert.equal(graus.length, 4, manobra + " sem 4 graus");
    for (const grau of graus) {
      assert.equal(typeof grau, "string");
      assert.ok(grau.length > 0, manobra + " com grau vazio");
    }
  }
});

test("especialidades e manobras de combate incluem as atribuições avulsas do Lua", () => {
  assert.deepEqual(Object.keys(Constantes.Especialidade).sort(), [
    "ARREMESSO",
    "CAVALGAR",
    "CONTUSAO",
    "COORDENAR",
    "CORTE",
    "MECANICA",
    "PERFURACAO",
    "PONTARIA",
    "PRESTIDIGITACAO",
    "TIRO_CURTO",
    "TIRO_LONGO",
  ]);
  assert.equal(Constantes.Especialidade.TIRO_CURTO, "TiroCurto");
  assert.equal(Constantes.Especialidade.CONTUSAO, "Contusao");
  assert.equal(Constantes.ManobraCombate.CONTRA_ATAQUE, "Contra-Ataque");
  assert.equal(Object.keys(Constantes.ManobraCombate).length, 6);
});
