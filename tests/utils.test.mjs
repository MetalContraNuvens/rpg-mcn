import { test } from "node:test";
import assert from "node:assert/strict";

import {
  Utils,
  cor,
  link,
  negrito,
  menorEntre,
  maiorEntre,
  concatVal,
  RemoveSpaces,
  isEmpty,
  strOrNum,
  switchCase,
  removeSub,
  split,
  isLink,
  encode,
  decode,
  logNumber,
} from "../src/core/Utils.mjs";
import { Utilitarios } from "../src/core/Constantes.mjs";

test("tabelas de cor e links são centralizadas e imutáveis", () => {
  assert.equal(cor, Utilitarios.cor);
  assert.equal(link, Utilitarios.link);
  assert.ok(Object.isFrozen(cor));
  assert.ok(Object.isFrozen(link));
  assert.equal(cor.Ataque, "[§K5]");
  assert.equal(link.sisCombate, "http://m.travelrpg.com/sistema-de-combate#");
  assert.equal(Utils.cor, cor);
  assert.equal(Utils.link, link);
});

test("maiorEntre e menorEntre escolhem os limites", () => {
  assert.equal(maiorEntre(10, 5), 10);
  assert.equal(maiorEntre(3, 8), 8);
  assert.equal(menorEntre(10, 5), 5);
  assert.equal(menorEntre(3, 8), 3);
  assert.equal(menorEntre(null, 5), 0);
  assert.equal(maiorEntre(undefined, 5), 5);
});

test("concatVal envolve valores e ignora nil", () => {
  assert.equal(concatVal(7), "[7]");
  assert.equal(concatVal(null), "");
  assert.equal(concatVal(undefined), "");
  assert.equal(concatVal(false), "");
  assert.equal(concatVal(0), "[0]");
});

test("RemoveSpaces e isEmpty tratam espaços, coleções e valores ausentes", () => {
  assert.equal(RemoveSpaces("  teste  com   espacos "), "testecomespacos");
  assert.equal(RemoveSpaces(null), null);
  assert.equal(RemoveSpaces(undefined), undefined);
  assert.equal(isEmpty("   "), true);
  assert.equal(isEmpty([]), true);
  assert.equal(isEmpty({}), true);
  assert.equal(isEmpty("texto"), false);
  assert.equal(isEmpty(["valor"]), false);
  assert.equal(isEmpty(null), true);
  assert.equal(isEmpty(undefined), true);
});

test("negrito envolve o texto com a tag centralizada", () => {
  const resultado = negrito("alfa");
  assert.ok(resultado.includes("alfa"));
  assert.ok(resultado.includes("[§B]"));
  assert.equal(negrito(null), "[§B][§B]");
});

test("strOrNum converte números sem alterar entradas não numéricas", () => {
  assert.equal(strOrNum("12"), 12);
  assert.equal(strOrNum("x"), "x");
  assert.equal(strOrNum(""), "");
  assert.equal(strOrNum(null), null);
  assert.equal(strOrNum(undefined), undefined);
});

test("switchCase converte a chave, aplica default e passa node", () => {
  assert.equal(switchCase("2", { 2: "selecionado", default: "padrão" }), "selecionado");
  assert.equal(switchCase(9, { 2: "selecionado", default: "padrão" }), "padrão");
  assert.equal(
    switchCase(2, {
      2: (node) => node.valor,
      default: () => "padrão",
    }, { valor: "selecionado" }),
    "selecionado",
  );
  assert.equal(
    switchCase(2, {
      2: () => false,
      default: () => "fallback",
    }, {}),
    "fallback",
  );
});

test("removeSub remove o sufixo a partir do primeiro delimitador", () => {
  assert.equal(removeSub("alpha,beta", ","), "alpha");
  assert.equal(removeSub("alpha", ","), "alpha");
  assert.equal(removeSub(null, ","), "");
  assert.equal(removeSub(undefined, ","), "");
});

test("split converte os índices Lua e preserva segmentos intermediários vazios", () => {
  const partes = split("alpha,beta,gamma", ",");
  assert.equal(partes.length, 3);
  assert.equal(partes[0], "alpha");
  assert.equal(partes[2], "gamma");
  assert.deepEqual(split(",alpha,,beta,", ","), ["alpha", "", "beta"]);
  assert.deepEqual(split("alpha, beta", ","), ["alpha", "beta"]);
  assert.deepEqual(split("", ","), []);
});

test("isLink reconhece URLs no formato usado pelo sistema", () => {
  assert.equal(isLink(link.sisCombate), true);
  assert.equal(isLink(null), false);
  assert.equal(isLink(undefined), false);
  assert.equal(isLink("texto"), false);
  assert.equal(isLink("http"), false);
  assert.equal(isLink("http.example"), true);
});

test("encode, decode e logNumber usam Base62 padrão ou dígitos personalizados", () => {
  const codigo = encode(123456);
  assert.equal(typeof codigo, "string");
  assert.ok(codigo.length > 0);
  assert.equal(encode(0, "01"), "0");
  assert.equal(encode(5, "01"), "101");

  const decodificado = decode("aaaaaaa");
  assert.ok(decodificado === undefined || typeof decodificado === "string");
  assert.equal(decode("aaaaaa"), undefined);
  assert.equal(decode("aaaaaaaa"), undefined);
  assert.equal(decode("0000001", "01"), "01");
  assert.throws(() => decode("xxxxxxx", "01"), RangeError);

  assert.equal(typeof logNumber("1234"), "string");
  assert.equal(logNumber("123"), undefined);
  assert.equal(logNumber("0000", "01"), "7");
  assert.equal(logNumber(null), undefined);
  assert.equal(logNumber(undefined), undefined);
});
