import { test } from "node:test";
import assert from "node:assert/strict";

import { MacroParser } from "../src/core/MacroParser.mjs";
import { Constantes } from "../src/core/Constantes.mjs";
import { Utils } from "../src/core/Utils.mjs";

const { Rolagem, Especialidade, Atributo, Habilidade } = Constantes;

test("separa instruções e efeitos e preserva os valores ausentes", () => {
  const macro = Rolagem.Macro;
  const codigo = `3${macro.DADO}+2${macro.BONUS}${Rolagem.DELIMITADOR_EFEITOS}1${macro.DANO_A}`;

  assert.equal(MacroParser.getInstrucoesTexto(codigo), `3${macro.DADO}+2${macro.BONUS}`);
  assert.equal(MacroParser.getEfeitosDaRolagem(codigo), `1${macro.DANO_A}`);
  assert.equal(MacroParser.getInstrucoesTexto(null), null);
  assert.equal(MacroParser.getEfeitosDaRolagem(null), null);
  assert.equal(MacroParser.getInstrucoesTexto(""), "");
  assert.equal(MacroParser.getEfeitosDaRolagem(""), undefined);
  assert.equal(
    MacroParser.getEfeitosDaRolagem("instrucao:efeito:extra"),
    "efeito:extra",
  );
});

test("altera dificuldade sem apagar os efeitos de rolagem", () => {
  const macro = Rolagem.Macro;
  const separador = Rolagem.SEPARADOR_EFEITOS;
  const delimitador = Rolagem.DELIMITADOR_DIFICULDADE;
  const codigoAtaque = `3${macro.DADO}+2${macro.BONUS}${delimitador}12`
    + `${separador}3${macro.DANO_A}+2${macro.DANO_B}`;
  const ataqueAtualizado = `3${macro.DADO}+2${macro.BONUS}${delimitador}9`
    + `${separador}3${macro.DANO_A}+2${macro.DANO_B}`;

  assert.equal(MacroParser.atualizarDificuldade(codigoAtaque, 9), ataqueAtualizado);

  const codigoIntriga = `4${macro.DADO}+1${macro.BONUS}${delimitador}12`
    + `${separador}4${macro.INFLUENCIA}+0${macro.VP}`;
  const intrigaComModificador = `4${macro.DADO}+1${macro.BONUS}+2`
    + `${separador}4${macro.INFLUENCIA}+0${macro.VP}`;
  const intrigaComPenalidade = `4${macro.DADO}+1${macro.BONUS}-1`
    + `${separador}4${macro.INFLUENCIA}+0${macro.VP}`;

  assert.equal(MacroParser.anexarModificador(codigoIntriga, 2), intrigaComModificador);
  assert.equal(MacroParser.anexarModificador(codigoIntriga, -1), intrigaComPenalidade);

  const codigoSemEfeitos = `3${macro.DADO}+1${macro.BONUS}${delimitador}6`;
  assert.equal(
    MacroParser.atualizarDificuldade(codigoSemEfeitos, 9),
    `3${macro.DADO}+1${macro.BONUS}${delimitador}9`,
  );
  assert.equal(
    MacroParser.anexarModificador(codigoSemEfeitos, 2),
    `3${macro.DADO}+1${macro.BONUS}+2`,
  );
  assert.equal(MacroParser.atualizarDificuldade(null, 9), null);
  assert.equal(MacroParser.anexarModificador(null, 2), null);

  const [codigoOculto, dificuldadeOculta] = MacroParser.removerDificuldade(codigoIntriga);
  assert.equal(dificuldadeOculta, `${delimitador}12`);
  assert.equal(
    codigoOculto,
    `4${macro.DADO}+1${macro.BONUS}${separador}4${macro.INFLUENCIA}+0${macro.VP}`,
  );

  const [codigoSemDificuldade, dificuldade] = MacroParser.removerDificuldade(codigoSemEfeitos);
  assert.equal(dificuldade, `${delimitador}6`);
  assert.equal(codigoSemDificuldade, `3${macro.DADO}+1${macro.BONUS}`);
  assert.deepEqual(MacroParser.removerDificuldade(null), [null, null]);
});

test("remove dificuldade e recompõe espaços e efeitos corretamente", () => {
  const codigo = `3${Rolagem.Macro.DADO}  ${Rolagem.DELIMITADOR_DIFICULDADE} 7 `
    + `${Rolagem.SEPARADOR_EFEITOS} 1${Rolagem.Macro.DANO_A}  `;
  const [semDificuldade, dificuldade] = MacroParser.removerDificuldade(codigo);

  assert.equal(dificuldade, `${Rolagem.DELIMITADOR_DIFICULDADE} 7`);
  assert.equal(
    semDificuldade,
    `3${Rolagem.Macro.DADO}${Rolagem.SEPARADOR_EFEITOS}1${Rolagem.Macro.DANO_A}`,
  );
});

test("usa habilidades padrão e campos de modificadores padronizados", () => {
  assert.equal(
    MacroParser.getHabilidadePadrao(Especialidade.PRESTIDIGITACAO),
    MacroParser.habPadrao[Especialidade.PRESTIDIGITACAO],
  );
  assert.equal(MacroParser.getHabilidadePadrao(null), "");
  assert.equal(
    MacroParser.getModsDe(
      { ModLadinagem: "+1", ModPrestidigitacao: "+2" },
      "Ladinagem",
      Especialidade.PRESTIDIGITACAO,
    ),
    "+1+2",
  );
  assert.equal(
    MacroParser.getHabilidadePadrao(Especialidade.CAVALGAR),
    Atributo.LIDAR_COM_ANIMAIS,
  );
  assert.equal(MacroParser.getHabilidadePadrao(Especialidade.COORDENAR), Habilidade.GUERRA);
  assert.equal(
    MacroParser.getHabilidadePadrao(Especialidade.MECANICA),
    Habilidade.SOBREVIVENCIA,
  );
  assert.equal(
    MacroParser.getModsDe({ ModCavalgar: "+1" }, "", Especialidade.CAVALGAR),
    "+1",
  );
  assert.equal(
    MacroParser.getModsDe({ ModCoordenar: "+2" }, "", Especialidade.COORDENAR),
    "+2",
  );
  assert.equal(
    MacroParser.getModsDe({ ModMecanica: "+3" }, "", Especialidade.MECANICA),
    "+3",
  );
  assert.equal(MacroParser.getModsDe({}, "inexistente", "inexistente"), "");
  assert.equal(MacroParser.getModsDe({ ModArco: "+4" }, "Arco", ""), "");
});

test("soma padrões Lua com sinais e converte o padrão para RegExp", () => {
  const tokenDado = Rolagem.Macro.DADO;
  const pattern = `([%+%-]*)(%d+)${tokenDado}`;

  assert.equal(MacroParser.encontraSomaPadrao("3D-2D+1D", pattern), 2);
  assert.equal(MacroParser.encontraSomaPadrao("", pattern), 0);
  assert.equal(MacroParser.encontraSomaPadrao("2D-3D+4D", pattern), 3);
});

test("interpreta argumentos, penalidades, modificadores e repetição de dados", () => {
  const macro = Rolagem.Macro;
  const codigo = `3${macro.DADO}+2${macro.BONUS}+4>9+2${macro.R1}+1${macro.R6}`;
  const args = MacroParser.getArgsRolagem(codigo);

  assert.equal(args.D, 3);
  assert.equal(args.B, 2);
  assert.equal(args.M, 4);
  assert.equal(args.Dif, 9);
  assert.equal(args.R1, 2);
  assert.equal(args.R6, 1);
  assert.equal(
    MacroParser.getExpressaoRolagem(args),
    `3${Rolagem.DADO_D6}+2${Rolagem.DADO_D6}+4`,
  );
  assert.ok(MacroParser.getDescricaoRolagem(args, true).includes(macro.DADO));

  const argsPenalizados = MacroParser.getArgsRolagem(`3${macro.DADO}-1${macro.BONUS}`);
  assert.equal(argsPenalizados.D, 2);
  assert.equal(argsPenalizados.B, 0);

  const argsPoderoso = MacroParser.getArgsRolagem(
    `3${macro.DADO}-2${Rolagem.Macro.PENALIDADE}`,
  );
  assert.equal(argsPoderoso.P, -2);
  assert.equal(argsPoderoso.D, 1);
  assert.equal(argsPoderoso.B, 0);

  const argsSemPoderoso = MacroParser.getArgsRolagem(`3${macro.DADO}+1${macro.BONUS}`);
  assert.equal(argsSemPoderoso.P, 0);

  const argsVazios = MacroParser.getArgsRolagem("");
  assert.equal(argsVazios.D, 0);
  assert.equal(argsVazios.B, 0);
  assert.equal(argsVazios.M, 0);
  assert.equal(argsVazios.Dif, undefined);
  assert.equal(argsVazios.R1, 0);
  assert.equal(argsVazios.R6, 0);
  assert.equal(MacroParser.getExpressaoRolagem(argsVazios), "");
  assert.equal(MacroParser.getDescricaoRolagem(argsVazios, true), "");
});

test("interpreta efeitos de intriga, dano e ataque sem DanoA positivo", () => {
  const macro = Rolagem.Macro;
  const codigoIntriga = `4${macro.INFLUENCIA}+1${macro.CRITICO}+2${macro.VP}`;
  const efeitosIntriga = MacroParser.interpretaCodigoDeEfeitos(codigoIntriga);

  assert.equal(efeitosIntriga.Influencia, 4);
  assert.equal(efeitosIntriga.VP, 2);
  assert.equal(efeitosIntriga.DanoA, undefined);

  const codigoDano = `3${macro.DANO_A}-2${macro.DANO_B}`
    + `+1${macro.CRITICO}+2${macro.PENETRANTE}`
    + `+1${macro.ESTILHACAR}+4${macro.VA_ALVO}`;
  const efeitosDano = MacroParser.interpretaCodigoDeEfeitos(codigoDano);
  const efeitosDanoSemBase = MacroParser.interpretaCodigoDeEfeitos(
    `0${macro.DANO_A}+4${macro.DANO_B}`,
  );

  assert.equal(efeitosDanoSemBase.temDano, true);
  assert.equal(efeitosDano.DanoA, 3);
  assert.equal(efeitosDano.DanoB, -2);
  assert.equal(efeitosDano.Critico, 1);
  assert.equal(efeitosDano.Penetrante, 2);
  assert.equal(efeitosDano.Estilhacar, 1);
  assert.equal(efeitosDano.VAAlvo, 4);

  assert.deepEqual(MacroParser.interpretaCodigoDeEfeitos(null), {});
  const efeitosVazios = MacroParser.interpretaCodigoDeEfeitos("");
  assert.equal(efeitosVazios.temDano, false);
  assert.equal(efeitosVazios.Influencia, undefined);
  assert.equal(efeitosVazios.DanoA, 0);
  assert.equal(efeitosVazios.Estilhacar, 0);
});

test("separa pools, calcula totais e graus e formata resultados", () => {
  const rolagem = {
    args: { B: 1, M: 2, Dif: 9 },
    dadosRolados: [6, 4, 2],
    resultado: {
      dados: [6, 4],
      total: 12,
      boom: 3,
      bonus: [2],
      descarte: [1],
    },
  };

  assert.equal(MacroParser.splitDados(rolagem).length, 2);
  assert.equal(MacroParser.splitBonus(rolagem).length, 1);
  assert.equal(MacroParser.splitDados(rolagem)[0], 6);
  assert.equal(MacroParser.splitBonus(rolagem)[0], 2);
  assert.equal(MacroParser.calcTotal(rolagem), 12);
  assert.equal(MacroParser.calcBoomDiff(rolagem), 3);
  assert.equal(MacroParser.calcGrausDeSucesso(rolagem, false), 1);

  const resultadoVisivel = MacroParser.interpretaResultados(rolagem, true, true, false, 0, 0);
  assert.ok(resultadoVisivel.includes(Utils.cor.sucesso));
  assert.ok(resultadoVisivel.includes(String(rolagem.resultado.total)));
  assert.equal(
    MacroParser.interpretaResultados(rolagem, false, false, false, 0, 0),
    Utils.cor.verde + Math.floor(rolagem.resultado.total),
  );
  assert.equal(
    MacroParser.getSucesso(false, 12.8, false, false, 0, 0),
    Utils.cor.verde + "12",
  );
  assert.ok(MacroParser.getGrausDeSucesso(5, 12, false).includes("12"));
  assert.ok(MacroParser.getGrausDeSucesso(15, 12, false).includes(Utils.cor.critico));
  assert.ok(MacroParser.getGrausDeSucesso(20, 12, true).includes("12"));
  assert.ok(MacroParser.getGrausDeSucesso(20, 12, true).includes(Utils.cor.heroico));
  assert.ok(MacroParser.getGrausDeSucesso(-6, 12, false).includes(Utils.cor.falhaCritica));

  const graus = [
    [-6, false, -1],
    [-5, false, 0],
    [0, false, 1],
    [5, false, 2],
    [10, false, 3],
    [15, false, 4],
    [20, false, 4],
    [20, true, 5],
  ];
  for (const [boom, heroico, esperado] of graus) {
    const resultado = {
      args: { Dif: 0 },
      resultado: { boom, total: boom },
    };
    assert.equal(MacroParser.calcGrausDeSucesso(resultado, heroico), esperado);
  }

  const semDificuldade = {
    args: { B: 0, M: -2 },
    dadosRolados: [],
    resultado: { dados: [], total: 0, boom: 0, bonus: [], descarte: [] },
  };
  assert.equal(MacroParser.splitDados(semDificuldade).length, 0);
  assert.equal(MacroParser.splitBonus(semDificuldade).length, 0);
  assert.equal(MacroParser.calcTotal(semDificuldade), -2);
  assert.equal(MacroParser.calcBoomDiff(semDificuldade), 0);
  assert.equal(MacroParser.calcGrausDeSucesso(semDificuldade, false), 1);
});
