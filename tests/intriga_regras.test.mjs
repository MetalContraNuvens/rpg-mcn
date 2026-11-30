import { test } from "node:test";
import assert from "node:assert/strict";

import { Constantes } from "../src/core/Constantes.mjs";
import { FormatadorIntriga } from "../src/core/FormatadorIntriga.mjs";
import { RegrasIntriga } from "../src/core/RegrasIntriga.mjs";
import { Utils } from "../src/core/Utils.mjs";

test("calcula Compostura e registra os detalhes no node", () => {
  const node = { sangueDosShutsus: true, Teimoso: true };
  const [compostura, hint] = RegrasIntriga.calcularCompostura(node, 4, 2);

  assert.equal(compostura, 19);
  assert.ok(hint.includes(`${Constantes.Atributo.DEDICACAO}[2]`));
  assert.ok(node.calPasCompostura.startsWith(Constantes.RotuloHint.CALCULO));

  const [padrao, hintPadrao] = RegrasIntriga.calcularCompostura(null, 4, 2);
  assert.equal(padrao, 12);
  assert.ok(hintPadrao.includes(Utils.concatVal(4)));
});

test("calcula DI e monta seu hint com os bônus aplicáveis", () => {
  const di = RegrasIntriga.calcularDI(
    { sangueDosSelvagens: true },
    4,
    3,
    3,
    4,
    1,
    true,
  );
  assert.equal(di, 10);

  const hint = RegrasIntriga.getHintDI(
    { sangueDosSelvagens: true },
    4,
    3,
    3,
    true,
  );
  assert.ok(hint.includes(Constantes.Intriga.Rotulo.HINT_SINISTRO));
  assert.ok(hint.includes(Constantes.Intriga.Rotulo.HINT_SANGUE_SELVAGENS));
});

test("resolve nomes de teste, incluindo Apoiar e uso de Manipulação", () => {
  const rotulo = Constantes.Intriga.Rotulo;
  assert.equal(
    RegrasIntriga.getNomeTeste(Constantes.Intriga.BuscaIniciativa.COACAO, false),
    rotulo.ROTULO_TESTE + RegrasIntriga.dicNomeTeste[Constantes.Intriga.BuscaIniciativa.COACAO],
  );
  assert.equal(
    RegrasIntriga.getNomeTeste(Constantes.IniciativaIntriga.APOIAR, false),
    rotulo.ROTULO_TESTE
      + Constantes.Atributo.PERSUASAO
      + rotulo.ATRIBUTO_COM_EMPATIA,
  );
  assert.equal(
    RegrasIntriga.getNomeTeste(Constantes.IniciativaIntriga.APOIAR, true),
    rotulo.ROTULO_TESTE
      + Constantes.Atributo.MANIPULACAO
      + rotulo.ATRIBUTO_COM_EMPATIA,
  );
});

test("resolve emoções com índice Lua e usa o padrão para valores inválidos", () => {
  assert.equal(RegrasIntriga.getNomeEmocao(1), Constantes.Intriga.Emocoes[0]);
  assert.equal(RegrasIntriga.getNomeEmocao(4), Constantes.Msg.EMOCAO_PADRAO);
  assert.equal(RegrasIntriga.getNomeEmocao(99), Constantes.Msg.EMOCAO_PADRAO);
  assert.equal(RegrasIntriga.getNomeEmocao("não numérico"), Constantes.Msg.EMOCAO_PADRAO);
});

test("resolve labels de ativos e formata os valores de Coagir", () => {
  for (const [chave, label] of Object.entries(Constantes.Intriga.DicionarioAtivos)) {
    assert.equal(RegrasIntriga.getLabelAtivos(chave), label);
  }
  assert.equal(RegrasIntriga.getLabelAtivos(null), "");
  assert.equal(RegrasIntriga.getLabelAtivos("sem-mapeamento"), "sem-mapeamento");

  const rotulo = Constantes.Intriga.Rotulo;
  assert.equal(
    RegrasIntriga.getTxtValCoagir(3, 2),
    rotulo.ROTULO_COAGIR
      + Utils.concatVal(3)
      + rotulo.ROTULO_INTIMIDAR
      + Utils.concatVal(2),
  );
  assert.equal(RegrasIntriga.corPostura(5), Utils.cor.vermelha);
  assert.equal(RegrasIntriga.corPostura(2), Utils.cor.verde);
  assert.equal(RegrasIntriga.corPostura(4), Utils.cor.laranja);
});

test("formata cabeçalho de Intriga com efeitos limpos e links padrão", () => {
  const macro = Constantes.Rolagem.Macro;
  const nomeTeste = `${Constantes.ManobraIntriga.CONVENCER} Alvo`;
  const efeitos = `4${macro.INFLUENCIA}+1${macro.VP}`;
  const cabecalho = FormatadorIntriga.formatarCabecalho(
    nomeTeste,
    `4${macro.INFLUENCIA} + 1${macro.VP}`,
    Constantes.ManobraIntriga.CONVENCER.toLowerCase(),
  );

  assert.ok(cabecalho.includes(Constantes.Rolagem.ICONE_INTRIGA));
  assert.ok(cabecalho.includes(nomeTeste));
  assert.ok(cabecalho.includes(efeitos));
  assert.ok(cabecalho.includes(Constantes.ManobraIntriga.CONVENCER.toLowerCase()));

  const cabecalhoPadrao = FormatadorIntriga.formatarCabecalho(null, null, null);
  const esperado = Utils.cor.Intriga
    + Constantes.Rolagem.ICONE_INTRIGA
    + Constantes.Combate.NOME_TESTE_INTRIGA_PADRAO
    + Utils.cor.branca
    + Constantes.Rolagem.SEPARADOR_CHAT
    + Utils.link.sisIntriga;
  assert.equal(cabecalhoPadrao, esperado);
});
