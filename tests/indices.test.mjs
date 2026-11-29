import { test } from "node:test";
import assert from "node:assert/strict";

import { grauDeSucesso, paraIndice } from "../src/core/Indices.mjs";

test("paraIndice converte 1-based para 0-based", () => {
  assert.equal(paraIndice(1), 0);
  assert.equal(paraIndice(4), 3);
});

test("paraIndice lança RangeError para valores inválidos", () => {
  assert.throws(() => paraIndice(0), RangeError);
  assert.throws(() => paraIndice(-1), RangeError);
  assert.throws(() => paraIndice(1.5), RangeError);
  assert.throws(() => paraIndice("2"), RangeError);
  assert.throws(() => paraIndice(undefined), RangeError);
});

test("grauDeSucesso devolve o texto do grau", () => {
  const graus = ["a", "b", "c", "d"];

  assert.equal(grauDeSucesso(graus, 1), "a");
  assert.equal(grauDeSucesso(graus, 4), "d");
});

test("grauDeSucesso devolve null fora do intervalo sem lançar", () => {
  const graus = ["a", "b", "c", "d"];

  assert.equal(grauDeSucesso(graus, 0), null);
  assert.equal(grauDeSucesso(graus, 5), null);
  assert.equal(grauDeSucesso(graus, -3), null);
  assert.equal(grauDeSucesso([], 1), null);
});