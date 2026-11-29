import { test } from "node:test";
import assert from "node:assert/strict";

import { congelarProfundo } from "../src/core/ObjetoUtils.mjs";

test("congela objeto aninhado em profundidade", () => {
  const original = { nome: "MCN", atributos: { forca: 3, destreza: 2 }, tags: ["a", "b"] };

  const congelado = congelarProfundo(original);

  assert.equal(congelado, original);
  assert.ok(Object.isFrozen(congelado));
  assert.ok(Object.isFrozen(congelado.atributos));
  assert.ok(Object.isFrozen(congelado.tags));
  assert.throws(() => {
    congelado.atributos.forca = 99;
  }, TypeError);
});

test("congela arrays aninhados", () => {
  const original = [{ x: 1 }, [2, 3]];

  const congelado = congelarProfundo(original);

  assert.equal(congelado, original);
  assert.ok(Object.isFrozen(original));
  assert.ok(Object.isFrozen(original[0]));
  assert.ok(Object.isFrozen(original[1]));
});

test("primitivos passam intactos", () => {
  assert.equal(congelarProfundo(42), 42);
  assert.equal(congelarProfundo("texto"), "texto");
  assert.equal(congelarProfundo(true), true);
  assert.equal(congelarProfundo(null), null);
  assert.equal(congelarProfundo(undefined), undefined);
});

test("estrutura cíclica não estoura a pilha", () => {
  const a = { nome: "a" };
  const b = { nome: "b", a };
  a.b = b;

  const resultado = congelarProfundo(a);

  assert.equal(resultado, a);
  assert.ok(Object.isFrozen(a));
  assert.ok(Object.isFrozen(b));
  assert.equal(a.b.a, a);
});