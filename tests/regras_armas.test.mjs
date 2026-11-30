import { test } from "node:test";
import assert from "node:assert/strict";

import { RegrasArmas } from "../src/core/RegrasArmas.mjs";
import { FormatadorCombate } from "../src/core/FormatadorCombate.mjs";
import { Constantes } from "../src/core/Constantes.mjs";
import { Utils } from "../src/core/Utils.mjs";

test("calcula ataque fixo e dano da arma por qualidade", () => {
  assert.equal(
    RegrasArmas.getFixoAtaque({ Ataque: 1, Qualidade: Constantes.Qualidade.SUPERIOR }),
    2,
  );
  assert.equal(
    RegrasArmas.getFixoAtaque({
      Ataque: 1,
      Qualidade: Constantes.Qualidade.EXTRAORDINARIA,
    }),
    3,
  );
  assert.equal(
    RegrasArmas.getFixoAtaque({ Ataque: 1, Qualidade: Constantes.Qualidade.BAIXA }),
    0,
  );
  assert.equal(
    RegrasArmas.getFixoAtaque({ Ataque: 2, Qualidade: Constantes.Qualidade.COMUM }),
    2,
  );

  assert.equal(
    RegrasArmas.getDanoArma({
      Dano: 4,
      Ataque: 2,
      Qualidade: Constantes.Qualidade.SUPERIOR,
    }),
    5,
  );
  assert.equal(
    RegrasArmas.getDanoArma({
      Dano: 6,
      Ataque: 0,
      Qualidade: Constantes.Qualidade.COMUM,
      Adaptada: true,
    }),
    4,
  );
});

test("valida arma e retorna mensagens de erro centralizadas", () => {
  assert.equal(RegrasArmas.validaArma(null), Constantes.Msg.SEM_ARMA);
  assert.equal(
    RegrasArmas.validaArma({ AtributoModDano: null }),
    Constantes.Msg.SEM_ATRIBUTO_DANO,
  );
  assert.equal(
    RegrasArmas.validaArma({
      AtributoModDano: Constantes.Atributo.SIGLA_ATLETISMO,
      Especialidade: null,
    }),
    Constantes.Msg.SEM_ESPECIALIDADE,
  );
  assert.equal(
    RegrasArmas.validaArma({
      AtributoModDano: Constantes.Atributo.SIGLA_ATLETISMO,
      Especialidade: Constantes.Especialidade.CORTE,
    }),
    undefined,
  );
});

test("resolve cada sigla do atributo de dano", () => {
  const siglas = [
    Constantes.Atributo.SIGLA_AGILIDADE,
    Constantes.Atributo.SIGLA_ASTUCIA,
    Constantes.Atributo.SIGLA_ATLETISMO,
    Constantes.Atributo.SIGLA_LIDAR_COM_ANIMAIS,
    Constantes.Atributo.SIGLA_PERCEPCAO,
    Constantes.Atributo.SIGLA_SOBREVIVENCIA,
    Constantes.Atributo.SIGLA_STATUS,
    Constantes.Atributo.SIGLA_VIGOR,
    Constantes.Atributo.SIGLA_VONTADE,
  ];
  const atributos = Object.fromEntries(siglas.map((sigla, indice) => [sigla, indice + 1]));

  for (const [indice, sigla] of siglas.entries()) {
    assert.equal(RegrasArmas.getModDanoAtributo(sigla, atributos), indice + 1);
  }
  assert.equal(RegrasArmas.getModDanoAtributo(null, atributos), 0);
  assert.equal(RegrasArmas.getModDanoAtributo("desconhecido", atributos), 0);
});

test("combina arco e munição nos dois sentidos", () => {
  const getHabilidade = (especialidade) => {
    if (
      especialidade === Constantes.Especialidade.TIRO_LONGO
      || especialidade === Constantes.Especialidade.TIRO_CURTO
    ) {
      return Constantes.Especialidade.PONTARIA;
    }
    return Constantes.Especialidade.CORTE;
  };
  const arco = {
    nomeItem: "Arco",
    Especialidade: Constantes.Especialidade.TIRO_LONGO,
    Dano: 0,
    Ataque: 1,
    Qualidade: Constantes.Qualidade.SUPERIOR,
    Cruel: 2,
    Alcance: 50,
    AtributoModDano: Constantes.Atributo.SIGLA_AGILIDADE,
  };
  const flecha = {
    nomeItem: "Flecha",
    Especialidade: Constantes.Especialidade.ARREMESSO,
    Dano: 6,
    Ataque: 0,
    Qualidade: Constantes.Qualidade.COMUM,
    Cruel: -2,
    Critico: 8,
    Penetrante: 16,
    Alcance: 0,
  };

  const tiro = RegrasArmas.getTiro(arco, flecha, getHabilidade);
  assert.ok(tiro !== undefined);
  assert.equal(tiro.Especialidade, Constantes.Especialidade.TIRO_LONGO);
  assert.equal(tiro.Dano, 7);
  assert.equal(tiro.Cruel, 0);
  assert.equal(tiro.Critico, 8);
  assert.equal(tiro.Penetrante, 16);
  assert.equal(tiro.Alcance, 50);

  const tiroInvertido = RegrasArmas.getTiro(flecha, arco, getHabilidade);
  assert.equal(tiroInvertido.Especialidade, Constantes.Especialidade.TIRO_LONGO);
  assert.equal(
    tiroInvertido.nomeItem,
    flecha.nomeItem + Constantes.Combate.SEPARADOR_NOMES_ARMA + arco.nomeItem,
  );
  assert.equal(RegrasArmas.getTiro(null, arco, getHabilidade), undefined);
  assert.equal(RegrasArmas.getTiro(arco, null, getHabilidade), undefined);

  const espada = { nomeItem: "Espada", Especialidade: Constantes.Especialidade.CORTE };
  assert.equal(RegrasArmas.getTiro(espada, flecha, getHabilidade), undefined);
});

test("calcula bônus e monta ataques com efeitos específicos de manobra", () => {
  const node = { Poderoso: 2, Carga: 2 };
  const arma = {
    Dano: 5,
    Ataque: 0,
    Qualidade: Constantes.Qualidade.COMUM,
    Cruel: 1,
    Critico: 4,
    Penetrante: 3,
    Estilhacar: 2,
    Alcance: 25,
    AtributoModDano: Constantes.Atributo.SIGLA_ATLETISMO,
    Especialidade: Constantes.Especialidade.CORTE,
  };

  const [dano, descricao] = RegrasArmas.getDanoBonus(
    node,
    Constantes.ManobraCombate.PODEROSO,
    arma,
    4,
    3,
  );
  assert.equal(dano, 13);
  assert.ok(descricao.includes("[6]"));

  const ataqueLeve = RegrasArmas.montaAtaque(
    node,
    Constantes.ManobraCombate.LEVE,
    arma,
    4,
    3,
    "ataque-leve",
  );
  assert.equal(ataqueLeve.DanoA, 4);
  assert.equal(ataqueLeve.Alcance, 25);
  assert.equal(ataqueLeve.Estilhacar, 2);
  assert.equal(ataqueLeve.Critico, undefined);
  assert.equal(node.ataque, ataqueLeve);

  const ataquePreciso = RegrasArmas.montaAtaque(
    node,
    Constantes.ManobraCombate.PRECISO,
    arma,
    4,
    3,
    "ataque-preciso",
  );
  assert.equal(ataquePreciso.Penetrante, 3);
  assert.equal(ataquePreciso.Estilhacar, 2);

  const ataquePoderoso = RegrasArmas.montaAtaque(
    node,
    Constantes.ManobraCombate.PODEROSO,
    arma,
    4,
    3,
    "ataque-poderoso",
  );
  assert.equal(ataquePoderoso.Estilhacar, 2);
  assert.equal(ataquePoderoso.Penetrante, undefined);

  const [danoMinimo] = RegrasArmas.getDanoBonus(
    { Poderoso: 0, Carga: 0 },
    null,
    { Cruel: 0 },
    -4,
    0,
  );
  assert.equal(danoMinimo, 1);
});

test("forma a ordem do equipamento e aplica penalidade por treinamento", () => {
  const nomeItem = "item teste";
  assert.equal(RegrasArmas.getOrdemEquipamento({ nomeItem }), nomeItem);
  assert.equal(
    RegrasArmas.getOrdemEquipamento({ nomeItem, carregando: true }),
    Constantes.Combate.PREFIXO_ORDEM_CARREGAMENTO + nomeItem,
  );

  assert.equal(
    RegrasArmas.getPenalidadePorTreinamento({ Penalidade: 2 }, "Ataque Comum"),
    2,
  );
  assert.equal(
    RegrasArmas.getPenalidadePorTreinamento(
      { Penalidade: 2 },
      Constantes.ManobraCombate.DESAJEITADO,
    ),
    4,
  );
  assert.equal(
    RegrasArmas.getPenalidadePorTreinamento(
      { Penalidade: 0 },
      Constantes.ManobraCombate.AMPLO,
    ),
    1,
  );
});

test("formata cabeçalho com efeitos e valores padrão centralizados", () => {
  const macro = Constantes.Rolagem.Macro;
  const efeitos = `4${macro.DANO_A}+2${macro.DANO_B}+8${macro.CRITICO}+2${macro.PENETRANTE}`;
  const cabecalho = FormatadorCombate.formatarCabecalho(
    Constantes.ManobraCombate.PRECISO,
    efeitos,
    "ataque-preciso",
  );

  assert.ok(cabecalho.includes(Constantes.Rolagem.ICONE_ATAQUE));
  assert.ok(cabecalho.includes(Constantes.ManobraCombate.PRECISO));
  assert.ok(cabecalho.includes(efeitos));
  assert.ok(cabecalho.includes("ataque-preciso"));

  const padrao = FormatadorCombate.formatarCabecalho(null, null, null);
  const esperado = Utils.cor.Ataque
    + Constantes.Rolagem.ICONE_ATAQUE
    + Constantes.Combate.NOME_ATAQUE_PADRAO
    + Utils.cor.branca
    + Constantes.Rolagem.SEPARADOR_CHAT
    + Utils.link.sisCombate;
  assert.equal(padrao, esperado);
});

test("remove espaços dos efeitos e preserva quando estiverem vazios", () => {
  const mensagem = FormatadorCombate.formatarCabecalho(
    Constantes.ManobraCombate.LEVE,
    ` 3${Constantes.Rolagem.Macro.DANO_A} + 2${Constantes.Rolagem.Macro.DANO_B} `,
    "",
  );
  assert.ok(mensagem.includes(`3${Constantes.Rolagem.Macro.DANO_A}+2${Constantes.Rolagem.Macro.DANO_B}`));
  assert.ok(!mensagem.includes(`3${Constantes.Rolagem.Macro.DANO_A} + `));

  const semEfeitos = FormatadorCombate.formatarCabecalho(
    Constantes.ManobraCombate.LEVE,
    "   ",
    null,
  );
  assert.ok(!semEfeitos.includes(Constantes.Rolagem.Macro.DANO_A));
  assert.ok(semEfeitos.endsWith(
    Utils.cor.branca
      + Constantes.Rolagem.SEPARADOR_CHAT
      + Utils.link.sisCombate,
  ));
});
