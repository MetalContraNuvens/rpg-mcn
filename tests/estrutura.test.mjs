import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import * as api from "../src/index.mjs";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pacote = JSON.parse(readFileSync(path.join(raiz, "package.json"), "utf8"));

test("package.json está configurado como projeto ESM sem dependências", () => {
  assert.equal(pacote.type, "module");
  assert.deepEqual(pacote.dependencies, {});
  assert.deepEqual(pacote.devDependencies, {});
  assert.equal(pacote.scripts.test, "node --test");
});

test("src/index.mjs reexporta os símbolos públicos", () => {
  assert.equal(typeof api.Constantes, "object");
  assert.equal(typeof api.congelarProfundo, "function");
  assert.equal(typeof api.paraIndice, "function");
  assert.equal(typeof api.grauDeSucesso, "function");
  assert.equal(typeof api.DanoMatriz, "object");
  assert.equal(typeof api.DanoMatriz.calcular, "function");
  assert.equal(typeof api.MacroParser, "object");
  assert.equal(typeof api.MacroParser.getArgsRolagem, "function");
  assert.equal(typeof api.CondicoesSaude, "object");
  assert.equal(typeof api.CondicoesSaude.isDebilitado, "function");
  assert.equal(typeof api.RegrasArmas, "object");
  assert.equal(typeof api.RegrasArmas.getDanoArma, "function");
  assert.equal(typeof api.FormatadorCombate, "object");
  assert.equal(typeof api.FormatadorCombate.formatarCabecalho, "function");
  assert.equal(typeof api.RegrasCorpoArmadura, "object");
  assert.equal(typeof api.RegrasCorpoArmadura.calcularDeslocamentos, "function");
  assert.equal(typeof api.InfluenciaMatriz, "object");
  assert.equal(typeof api.InfluenciaMatriz.obterLinhasNEI, "function");
  assert.equal(typeof api.EfeitosIniciativaIntriga, "object");
  assert.equal(typeof api.EfeitosIniciativaIntriga.obterLinhas, "function");
  assert.equal(typeof api.RegrasIntriga, "object");
  assert.equal(typeof api.RegrasIntriga.calcularDI, "function");
  assert.equal(typeof api.FormatadorIntriga, "object");
  assert.equal(typeof api.FormatadorIntriga.formatarCabecalho, "function");
  assert.equal(api.Constantes.Rolagem.CODIGO_PASSIVOS, "1d20+9");
  assert.ok(Object.isFrozen(api.Constantes));
});
