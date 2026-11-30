import { test } from "node:test";
import assert from "node:assert/strict";

import { Constantes } from "../src/core/Constantes.mjs";
import { EfeitosIniciativaIntriga } from "../src/core/EfeitosIniciativaIntriga.mjs";
import { InfluenciaMatriz } from "../src/core/InfluenciaMatriz.mjs";
import { Utils } from "../src/core/Utils.mjs";

test("gera códigos de efeitos para Influência, Crítico e VP", () => {
  const macro = Constantes.Rolagem.Macro;
  assert.equal(
    InfluenciaMatriz.gerarCodigoEfeitos(4, 2, 1),
    `4${macro.INFLUENCIA}+2${macro.CRITICO}+1${macro.VP}`,
  );
  assert.equal(
    InfluenciaMatriz.gerarCodigoEfeitos(3, 0, null),
    `3${macro.INFLUENCIA}`,
  );
  assert.equal(
    InfluenciaMatriz.gerarCodigoEfeitos(3, 0, 0),
    `3${macro.INFLUENCIA}+0${macro.VP}`,
  );
});

test("calcula Influência líquida e lista apenas saldos NEI positivos", () => {
  const rotulo = Constantes.Intriga.Rotulo;
  const msgAlta = InfluenciaMatriz.calcular({ Influencia: 4, VP: 0 }, 2);
  assert.ok(msgAlta.includes("8"));
  assert.ok(msgAlta.includes(`${Utils.cor.negrito}8${Utils.cor.negrito}`));
  assert.ok(msgAlta.includes(
    rotulo.SEPARADOR_LISTA
      + ["6", "3"].join(rotulo.SEPARADOR_SALDO)
      + rotulo.FECHAMENTO_LISTA,
  ));
  assert.ok(msgAlta.includes(rotulo.LINK_INFLUENCIA));

  const msgBaixa = InfluenciaMatriz.calcular({ Influencia: 2, VP: 0 }, 1);
  assert.ok(msgBaixa.includes(`${Utils.cor.negrito}2${Utils.cor.negrito}`));
  assert.ok(!msgBaixa.includes(rotulo.SEPARADOR_LISTA));
});

test("gera linhas NEI conforme sucesso, Influência líquida e manobra identificada", () => {
  const rotulo = Constantes.Intriga.Rotulo;
  const node = { MostrarSucesso: true, Influencia: 4, VP: 0 };
  const linhas = InfluenciaMatriz.obterLinhasNEI(
    Constantes.ManobraIntriga.CONVENCER,
    2,
    node,
  );
  assert.equal(linhas.length, 3);
  assert.ok(linhas[0].includes(`1${rotulo.ROTULO_NEI}`));
  assert.ok(!linhas[0].includes(`[1${rotulo.ROTULO_NEI}]`));
  assert.ok(linhas[1].includes(`2${rotulo.ROTULO_NEI}`));

  assert.deepEqual(
    InfluenciaMatriz.obterLinhasNEI(
      Constantes.ManobraIntriga.CONVENCER,
      2,
      { MostrarSucesso: false, Influencia: 4, VP: 0 },
    ),
    [],
  );
  assert.deepEqual(
    InfluenciaMatriz.obterLinhasNEI(
      Constantes.ManobraIntriga.CONVENCER,
      1,
      { MostrarSucesso: true, Influencia: 2, VP: 5 },
    ),
    [],
  );
  assert.equal(InfluenciaMatriz.tabelaNEI, Constantes.Intriga.NEI);
});

test("identifica todas as manobras de intriga", () => {
  const busca = Constantes.Intriga.BuscaManobra;
  const manobras = [
    [busca.BARGANHA, Constantes.ManobraIntriga.BARGANHA],
    [busca.CHARME, Constantes.ManobraIntriga.CHARME],
    [busca.CONVENCER, Constantes.ManobraIntriga.CONVENCER],
    [busca.INCITAR, Constantes.ManobraIntriga.INCITAR],
    [busca.INTIMIDAR, Constantes.ManobraIntriga.INTIMIDAR],
    [busca.PROVOCAR, Constantes.ManobraIntriga.PROVOCAR],
    [busca.SEDUZIR, Constantes.ManobraIntriga.SEDUZIR],
  ];
  for (const [nome, esperado] of manobras) {
    assert.equal(InfluenciaMatriz.identificarManobra(nome), esperado);
  }
  assert.equal(InfluenciaMatriz.identificarManobra(null), null);
  assert.equal(InfluenciaMatriz.identificarManobra("sem manobra"), null);
});

test("gera linhas progressivas para iniciativa e trata falhas", () => {
  const busca = Constantes.Intriga.BuscaIniciativa;
  const rotulo = Constantes.Intriga.Rotulo;
  const node = { MostrarSucesso: true };

  const linhasMotivacao = EfeitosIniciativaIntriga.obterLinhas(
    `${busca.PREFIXO} ${busca.MOTIVACAO}`,
    2,
    node,
  );
  assert.equal(linhasMotivacao.length, 2);
  assert.ok(linhasMotivacao[0].includes(`1${rotulo.ROTULO_GRAU}`));
  assert.ok(linhasMotivacao[1].includes(`2${rotulo.ROTULO_GRAU}`));

  const linhasPonderar = EfeitosIniciativaIntriga.obterLinhas(
    `${busca.PREFIXO} ${busca.PONDERAR}`,
    0,
    node,
  );
  assert.equal(linhasPonderar.length, 1);
  assert.ok(linhasPonderar[0].includes(rotulo.ROTULO_FALHA));

  assert.deepEqual(
    EfeitosIniciativaIntriga.obterLinhas(`${busca.PREFIXO} ${busca.COACAO}`, 0, node),
    [],
  );

  const linhasTeimar = EfeitosIniciativaIntriga.obterLinhas(
    `${busca.PREFIXO} ${busca.TEIMAR}`,
    -1,
    node,
  );
  assert.equal(linhasTeimar.length, 1);
  assert.ok(linhasTeimar[0].includes(rotulo.ROTULO_FALHA_CRITICA));

  assert.deepEqual(EfeitosIniciativaIntriga.obterLinhas("", 3, node), []);
  assert.deepEqual(
    EfeitosIniciativaIntriga.obterLinhas(
      `${busca.PREFIXO} ${busca.MOTIVACAO}`,
      2,
      { MostrarSucesso: false },
    ),
    [],
  );
  assert.equal(
    EfeitosIniciativaIntriga.tabela,
    Constantes.Intriga.EfeitosIniciativa,
  );
});

test("identifica todas as iniciativas e o alias de Empatia", () => {
  const busca = Constantes.Intriga.BuscaIniciativa;
  const iniciativas = [
    [busca.APOIAR, Constantes.IniciativaIntriga.APOIAR],
    [busca.COACAO, Constantes.IniciativaIntriga.COACAO],
    [busca.ETIQUETA, Constantes.IniciativaIntriga.ETIQUETA],
    [busca.IMPOSICAO, Constantes.IniciativaIntriga.IMPOSICAO],
    [busca.PONDERAR, Constantes.IniciativaIntriga.PONDERAR],
    [busca.REPUTACAO, Constantes.IniciativaIntriga.REPUTACAO],
    [busca.MOTIVACAO, Constantes.IniciativaIntriga.SENTIR_MOTIVACAO],
    [busca.TAGARELAR, Constantes.IniciativaIntriga.TAGARELAR],
    [busca.TEIMAR, Constantes.IniciativaIntriga.TEIMAR],
    [busca.FUGIR, Constantes.IniciativaIntriga.FUGIR],
  ];
  for (const [nome, esperado] of iniciativas) {
    assert.equal(
      EfeitosIniciativaIntriga.identificarIniciativa(`${busca.PREFIXO} ${nome}`),
      esperado,
    );
  }
  assert.equal(
    EfeitosIniciativaIntriga.identificarIniciativa(`${busca.PREFIXO} ${busca.EMPATIA}`),
    Constantes.IniciativaIntriga.SENTIR_MOTIVACAO,
  );
  assert.equal(EfeitosIniciativaIntriga.identificarIniciativa(null), null);
  assert.equal(EfeitosIniciativaIntriga.identificarIniciativa("teste comum"), null);
});
