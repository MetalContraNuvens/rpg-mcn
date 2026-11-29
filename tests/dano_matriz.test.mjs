import { test } from "node:test";
import assert from "node:assert/strict";

import { DanoMatriz } from "../src/core/DanoMatriz.mjs";
import { Constantes } from "../src/core/Constantes.mjs";
import { Utils } from "../src/core/Utils.mjs";

const { Combate, Rolagem } = Constantes;

test("3 GS não ativa Crítico e aplica Penetrante somente nas projeções", () => {
  const node = {
    DanoA: 3,
    DanoB: 2,
    Critico: 4,
    Penetrante: 2,
    VAAlvo: 5,
    Alcance: 1,
  };
  const mensagem = DanoMatriz.calcular(node, 3);

  assert.ok(mensagem.includes(Combate.ROTULO_DANO_CABECALHO + "11"));
  assert.ok(mensagem.includes("5" + Combate.ICONE_ARMADURA));
  assert.ok(mensagem.includes("6" + Combate.ICONE_DANO));
  assert.ok(mensagem.includes(["5", "2"].join(Combate.ROTULO_DANO_SEPARADOR)));
  assert.ok(mensagem.includes(Combate.ROTULO_ALCANCE_CABECALHO + "1" + Combate.ROTULO_METROS));
});

test("4 GS ativa Crítico no pleno e o remove das projeções abaixo de 4 GS", () => {
  const node = {
    DanoA: 3,
    DanoB: 2,
    Critico: 4,
    Penetrante: 2,
    VAAlvo: 5,
    Alcance: 0,
  };
  const mensagem = DanoMatriz.calcular(node, 4);

  assert.ok(mensagem.includes(Combate.ROTULO_DANO_CABECALHO + "18"));
  assert.ok(mensagem.includes("13" + Combate.ICONE_DANO));
  assert.ok(mensagem.includes(["8", "5", "2"].join(Combate.ROTULO_DANO_SEPARADOR)));
  assert.ok(mensagem.includes(Combate.ICONE_PENETRANTE));
});

test("5 GS mantém Crítico na projeção de 4 GS e o remove nas seguintes", () => {
  const node = {
    DanoA: 3,
    DanoB: 2,
    Critico: 4,
    Penetrante: 2,
    VAAlvo: 5,
    Alcance: 0,
  };
  const mensagem = DanoMatriz.calcular(node, 5);

  assert.ok(mensagem.includes(Combate.ROTULO_DANO_CABECALHO + "21"));
  assert.ok(mensagem.includes("16" + Combate.ICONE_DANO));
  assert.ok(mensagem.includes(["15", "8", "5", "2"].join(Combate.ROTULO_DANO_SEPARADOR)));
});

test("1 GS não exibe projeções e mantém o dano líquido zerado", () => {
  const node = {
    DanoA: 3,
    DanoB: 2,
    Critico: 4,
    Penetrante: 2,
    VAAlvo: 5,
    Alcance: 0,
  };
  const mensagem = DanoMatriz.calcular(node, 1);

  assert.ok(mensagem.includes("0" + Combate.ICONE_DANO));
  assert.ok(!mensagem.includes(Combate.ROTULO_DANO_PROJECAO));
});

test("dano líquido nunca fica negativo quando VA excede dano bruto", () => {
  const node = {
    DanoA: 2,
    DanoB: 1,
    Critico: 0,
    Penetrante: 0,
    VAAlvo: 10,
    Alcance: 0,
  };
  const mensagem = DanoMatriz.calcular(node, 1);

  assert.ok(mensagem.includes("0" + Combate.ICONE_DANO));
});

test("falha crítica usa módulo 1 no DanoA sem exibir dano ou GS negativos", () => {
  const node = {
    DanoA: 3,
    DanoB: 2,
    Critico: 4,
    Penetrante: 2,
    VAAlvo: 0,
  };
  const mensagemZero = DanoMatriz.calcular(node, 0);
  const mensagemNegativa = DanoMatriz.calcular(node, -1);
  const mensagemAusente = DanoMatriz.calcular(node, null);

  assert.ok(mensagemZero.includes(Combate.ROTULO_DANO_CABECALHO + "2"));
  assert.ok(mensagemNegativa.includes(Combate.ROTULO_DANO_CABECALHO + "5"));
  assert.ok(!mensagemNegativa.includes(Combate.ROTULO_DANO_CABECALHO + "-"));
  assert.ok(!mensagemNegativa.includes(Combate.ROTULO_DANO_PROJECAO));
  assert.ok(mensagemAusente.includes(Combate.ROTULO_DANO_CABECALHO + "2"));
  assert.ok(!mensagemAusente.includes(Combate.ROTULO_DANO_PROJECAO));
});

test("node vazio usa os valores padrão e o alcance de fallback", () => {
  const mensagem = DanoMatriz.calcular({}, 2);

  assert.ok(mensagem.includes(Combate.ROTULO_DANO_CABECALHO + "0"));
  assert.ok(mensagem.includes("0" + Combate.ICONE_DANO));
  assert.ok(mensagem.includes(
    Combate.ROTULO_ALCANCE_CABECALHO
      + Combate.FALLBACK_ALCANCE
      + Combate.ROTULO_METROS,
  ));
});

test("DnB aparece mesmo quando DnA é zero", () => {
  const mensagem = DanoMatriz.calcular({ DanoA: 0, DanoB: 4, VAAlvo: 0 }, 1);

  assert.ok(mensagem.includes(Combate.ROTULO_DANO_CABECALHO + "4"));
});

test("resultado mantém a formatação, os símbolos e o alcance do sistema", () => {
  const mensagem = DanoMatriz.calcular({ Alcance: 0 }, 1);

  assert.ok(mensagem.startsWith(Utils.cor.laranja + Combate.ROTULO_DANO_CABECALHO));
  assert.ok(mensagem.includes(Utils.cor.negrito));
  assert.ok(mensagem.endsWith(
    Rolagem.SEPARADOR_CHAT + Utils.cor.cinza + Utils.link.sisCombate + Combate.LINK_DANO,
  ));
  assert.ok(mensagem.includes(Combate.ROTULO_ALCANCE_CABECALHO + "0" + Combate.ROTULO_METROS));
});
