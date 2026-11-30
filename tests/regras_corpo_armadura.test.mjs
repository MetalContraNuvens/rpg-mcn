import { test } from "node:test";
import assert from "node:assert/strict";

import { RegrasCorpoArmadura } from "../src/core/RegrasCorpoArmadura.mjs";
import { Constantes } from "../src/core/Constantes.mjs";
import { Utils } from "../src/core/Utils.mjs";

test("calcula saúde máxima e os detalhes correspondentes", () => {
  const [saudeNula, hintNulo] = RegrasCorpoArmadura.getSaudeMax(null, 4, 2);
  assert.equal(saudeNula, 0);
  assert.equal(hintNulo, "");

  const [saudePadrao] = RegrasCorpoArmadura.getSaudeMax({}, 4, 2);
  assert.equal(saudePadrao, 12);

  const [saudeFraca] = RegrasCorpoArmadura.getSaudeMax({ saudeFraca: true }, 4, 2);
  assert.equal(saudeFraca, 8);

  const [saudeEspecial, hintEspecial] = RegrasCorpoArmadura.getSaudeMax(
    { sangueDosSelvagens: true, durao: true },
    4,
    2,
  );
  assert.equal(saudeEspecial, 19);
  assert.ok(hintEspecial.includes(Constantes.Msg.HINT_RESISTENCIA));
});

test("calcula valor e volume da armadura por nível e qualidade", () => {
  assert.equal(
    RegrasCorpoArmadura.getValorDeArmadura({
      nivelDeArmadura: 4,
      QualidadeDaArmadura: Constantes.Qualidade.COMUM,
    }),
    12,
  );
  assert.equal(
    RegrasCorpoArmadura.getValorDeArmadura({
      nivelDeArmadura: 4,
      QualidadeDaArmadura: Constantes.Qualidade.BAIXA,
    }),
    8,
  );
  assert.equal(
    RegrasCorpoArmadura.getValorDeArmadura({
      nivelDeArmadura: 4,
      QualidadeDaArmadura: Constantes.Qualidade.SUPERIOR,
    }),
    16,
  );
  assert.equal(
    RegrasCorpoArmadura.getValorDeArmadura({
      nivelDeArmadura: 4,
      QualidadeDaArmadura: Constantes.Qualidade.EXTRAORDINARIA,
    }),
    20,
  );

  assert.equal(
    RegrasCorpoArmadura.getVolumeArmadura({
      nivelDeArmadura: 4,
      QualidadeDaArmadura: Constantes.Qualidade.COMUM,
    }),
    2,
  );
  assert.equal(
    RegrasCorpoArmadura.getVolumeArmadura({
      nivelDeArmadura: 4,
      QualidadeDaArmadura: Constantes.Qualidade.BAIXA,
    }),
    3,
  );
  assert.equal(
    RegrasCorpoArmadura.getVolumeArmadura({
      nivelDeArmadura: 4,
      QualidadeDaArmadura: Constantes.Qualidade.SUPERIOR,
    }),
    1,
  );
  assert.equal(
    RegrasCorpoArmadura.getVolumeArmadura({
      nivelDeArmadura: 4,
      QualidadeDaArmadura: Constantes.Qualidade.EXTRAORDINARIA,
    }),
    0,
  );
});

test("aplica multiplicadores de corrida, deslocamento e penalidade de volume", () => {
  assert.equal(RegrasCorpoArmadura.getMultCorrida({}), 3);
  assert.equal(RegrasCorpoArmadura.getMultCorrida({ velocista: true }), 4);
  assert.equal(RegrasCorpoArmadura.getMultDeslocamento(null), 3);
  assert.equal(RegrasCorpoArmadura.getMultDeslocamento({ velocista: true }), 4);

  const nodeRapido = { velocista: true, quadrupede: true, volumeTotal: 4 };
  assert.equal(RegrasCorpoArmadura.getDeslocamentoAgi(nodeRapido, 6, 2, 1, 4), 4);
  assert.equal(RegrasCorpoArmadura.getPenalidadeVolume(null), 0);
  assert.equal(
    RegrasCorpoArmadura.getHtVolume({ quadrupede: true, volumeTotal: 5 }),
    Constantes.RotuloHint.HINT_VOLUME_QUADRUPED + Utils.concatVal(5),
  );
  assert.equal(
    RegrasCorpoArmadura.getHtVolume({ quadrupede: false, volumeTotal: 2 }),
    Constantes.RotuloHint.HINT_VOLUME_BIPED + Utils.concatVal(2),
  );
  assert.equal(RegrasCorpoArmadura.getBnsDefensiva({}, null), 0);
  assert.equal(RegrasCorpoArmadura.getBnsDefensiva({}, { Defensiva: "3" }), 3);
});

test("calcula penalidade de volume por tipo de corpo e deslocamentos", () => {
  assert.equal(
    RegrasCorpoArmadura.getPenalidadeVolume({ volumeTotal: 5, quadrupede: false }),
    2,
  );
  assert.equal(
    RegrasCorpoArmadura.getPenalidadeVolume({ volumeTotal: 5, quadrupede: true }),
    1,
  );

  const node = { volumeTotal: 2 };
  const hint = RegrasCorpoArmadura.calcularDeslocamentos(node, {
    atl: 4,
    correr: 2,
    lesao: 0,
    fff: 0,
    agi: 3,
    rapidez: 1,
    nadar: 1,
    voo: 0,
  });
  assert.equal(node.Mov, 5);
  assert.equal(node.nado, 4);
  assert.ok(hint.includes("[5]"));

  const nodeRapidoVoador = { rapido: true, quadrupede: true, volumeTotal: 4 };
  const hintRapidoVoador = RegrasCorpoArmadura.calcularDeslocamentos(nodeRapidoVoador, {
    atl: 4,
    correr: 1,
    lesao: 1,
    fff: 4,
    agi: 6,
    rapidez: 2,
    nadar: 2,
    voo: 1,
  });
  assert.equal(nodeRapidoVoador.Mov, 3);
  assert.equal(nodeRapidoVoador.Corrida, 6);
  assert.equal(nodeRapidoVoador.DeslocamentoVoo, -8);
  assert.ok(hintRapidoVoador.includes(Constantes.RotuloHint.HINT_VOLUME_QUADRUPED));
  assert.ok(hintRapidoVoador.includes(Constantes.RotuloHint.HINT_VOO));
});

test("calcula defesa de combate e limita o valor mínimo a zero", () => {
  const nodeComDefesaZero = { volumeTotal: 0 };
  RegrasCorpoArmadura.calcularDefesaCombate(nodeComDefesaZero, {
    agi: 0,
    atl: 0,
    per: 0,
    isSinistro: false,
    defensivaTotal: 0,
    fff: 0,
    lesao: 0,
  });
  assert.equal(nodeComDefesaZero.DC, 0);

  const node = { volumeTotal: 2 };
  const hint = RegrasCorpoArmadura.calcularDefesaCombate(node, {
    agi: 3,
    atl: 4,
    per: 5,
    isSinistro: true,
    defensivaTotal: 2,
    fff: 2,
    lesao: 1,
  });
  assert.equal(node.DC, 11);
  assert.equal(node.defensivaTotal, 2);
  assert.ok(hint.includes(Constantes.Atributo.AGILIDADE));

  const nodeZero = { volumeTotal: 10 };
  RegrasCorpoArmadura.calcularDefesaCombate(nodeZero, {
    agi: 1,
    atl: 1,
    per: 1,
    isSinistro: false,
    defensivaTotal: 0,
    fff: 4,
    lesao: 3,
  });
  assert.equal(nodeZero.DC, 0);
});
