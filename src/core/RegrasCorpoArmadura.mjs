import { Constantes } from "./Constantes.mjs";
import { Utils } from "./Utils.mjs";

const volumePorNivelDeArmadura = Object.freeze({
  0: 0,
  1: 0,
  2: 1,
  3: 2,
  4: 2,
  5: 3,
  6: 3,
  7: 4,
});

const valorPorNivelDeArmadura = Object.freeze({
  0: 0,
  1: 3,
  2: 6,
  3: 9,
  4: 12,
  5: 18,
  6: 24,
  7: 30,
});

function isLuaTruthy(value) {
  return value !== false && value !== null && value !== undefined;
}

function toLuaNumber(value) {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : undefined;
  }
  if (typeof value !== "string" || value.trim() === "") {
    return undefined;
  }
  const number = Number(value);
  return Number.isFinite(number) ? number : undefined;
}

function numberOrZero(value) {
  return toLuaNumber(value) ?? 0;
}

function getSaudeMax(node, vigor, resistencia) {
  if (!isLuaTruthy(node)) {
    return [0, ""];
  }

  const v = numberOrZero(vigor);
  const res = numberOrZero(resistencia);
  const modPadraoSaude = isLuaTruthy(node.saudeFraca) ? 2 : 3;
  let saude = Math.floor(modPadraoSaude * v) || 0;
  let hint = `${modPadraoSaude}${Constantes.Msg.HINT_VIGOR}${Utils.concatVal(v)}`;

  if (isLuaTruthy(node.sangueDosSelvagens)) {
    saude = Math.floor(saude + modPadraoSaude);
    hint += Constantes.Msg.HINT_SANGUE_SELVAGENS + Utils.concatVal(modPadraoSaude);
  }
  if (isLuaTruthy(node.durao)) {
    const modPadraoDurao = 2;
    saude = Math.floor(modPadraoDurao * res + saude);
    hint += Constantes.RotuloHint.HINT_DIFICULDADE
      + modPadraoDurao
      + Constantes.Msg.HINT_RESISTENCIA
      + Utils.concatVal(res);
  }
  return [saude, hint];
}

function getVolumeArmadura(node) {
  const valor = numberOrZero(node.nivelDeArmadura);
  let volume = volumePorNivelDeArmadura[valor] ?? 0;

  if (node.QualidadeDaArmadura === Constantes.Qualidade.BAIXA) {
    volume += 1;
  }
  if (node.QualidadeDaArmadura === Constantes.Qualidade.SUPERIOR) {
    volume = Math.max(0, volume - 1);
  }
  if (node.QualidadeDaArmadura === Constantes.Qualidade.EXTRAORDINARIA) {
    volume = Math.max(0, volume - 2);
  }
  return Math.floor(volume + numberOrZero(node.modVolumeArmadura));
}

function getValorDeArmadura(node) {
  const nivel = numberOrZero(node.nivelDeArmadura);
  let valor = valorPorNivelDeArmadura[nivel] ?? nivel;

  if (node.QualidadeDaArmadura === Constantes.Qualidade.BAIXA) {
    valor -= Math.floor(valor / 3);
  }
  if (node.QualidadeDaArmadura === Constantes.Qualidade.SUPERIOR) {
    valor += Math.floor(valor / 3);
  }
  if (node.QualidadeDaArmadura === Constantes.Qualidade.EXTRAORDINARIA) {
    valor += Math.floor((2 * valor) / 3);
  }
  return Math.floor(valor + numberOrZero(node.modVA));
}

function getMultCorrida(node) {
  return isLuaTruthy(node) && isLuaTruthy(node.velocista) ? 4 : 3;
}

function getMultDeslocamento(node) {
  return isLuaTruthy(node) && isLuaTruthy(node.velocista) ? 4 : 3;
}

function getPenalidadeVolume(node) {
  if (!isLuaTruthy(node)) {
    return 0;
  }
  const volume = numberOrZero(node.volumeTotal);
  return Math.floor(volume / (isLuaTruthy(node.quadrupede) ? 4 : 2));
}

function getDeslocamentoAtl(node, atl, correr, lesao, fff) {
  return Math.floor(
    getMultDeslocamento(node)
      + Math.floor((numberOrZero(atl) + numberOrZero(correr)) / 2)
      - Math.floor(getPenalidadeVolume(node))
      - numberOrZero(lesao)
      - Math.floor(numberOrZero(fff) / 4),
  ) || 0;
}

function getDeslocamentoAgi(node, agi, rapidez, lesao, fff) {
  return Math.floor(
    getMultDeslocamento(node)
      + Math.floor((numberOrZero(agi) + numberOrZero(rapidez)) / 2)
      - Math.floor(2 * getPenalidadeVolume(node))
      - numberOrZero(lesao)
      - Math.floor(numberOrZero(fff) / 4),
  ) || 0;
}

function getHtVolume(node) {
  const volume = numberOrZero(node.volumeTotal);
  if (isLuaTruthy(node.quadrupede) && volume > 3) {
    return Constantes.RotuloHint.HINT_VOLUME_QUADRUPED + Utils.concatVal(volume);
  }
  if (!isLuaTruthy(node.quadrupede) && volume > 1) {
    return Constantes.RotuloHint.HINT_VOLUME_BIPED + Utils.concatVal(volume);
  }
  return "";
}

function calcularDeslocamentos(node, attrs) {
  const lesao = numberOrZero(attrs.lesao);
  const fff = numberOrZero(attrs.fff);
  const atl = numberOrZero(attrs.atl);
  const correr = numberOrZero(attrs.correr);
  const agi = numberOrZero(attrs.agi);
  const rapidez = numberOrZero(attrs.rapidez);
  const nadar = numberOrZero(attrs.nadar);
  const voo = numberOrZero(attrs.voo);
  const volume = numberOrZero(node.volumeTotal);

  const deslocamentoAtl = getDeslocamentoAtl(node, atl, correr, lesao, fff);
  let hint = Constantes.RotuloHint.MOVIMENTO;
  if (isLuaTruthy(node.rapido)) {
    node.Mov = getDeslocamentoAgi(node, agi, rapidez, lesao, fff);
    hint += Utils.concatVal(node.Mov)
      + Constantes.RotuloHint.HINT_AGILIDADE_ATLETISMO
      + Utils.concatVal(agi)
      + Constantes.RotuloHint.HINT_RAPIDEZ
      + Utils.concatVal(rapidez)
      + Constantes.RotuloHint.HINT_DIVIDIR_POR_DOIS
      + Constantes.RotuloHint.HINT_VOLUME_POR_UM
      + Utils.concatVal(volume);
  } else {
    node.Mov = deslocamentoAtl;
    hint += Utils.concatVal(node.Mov)
      + Constantes.RotuloHint.HINT_ATLETISMO
      + Utils.concatVal(atl)
      + Constantes.RotuloHint.HINT_CORRER
      + Utils.concatVal(correr)
      + Constantes.RotuloHint.HINT_DIVIDIR_POR_DOIS
      + getHtVolume(node);
  }

  node.Corrida = Math.floor(getMultCorrida(node) * deslocamentoAtl) || 0;
  hint += Constantes.RotuloHint.HINT_CORRIDA_SEPARADOR
    + Constantes.RotuloHint.CORRIDA
    + Utils.concatVal(node.Corrida)
    + Constantes.RotuloHint.HINT_CORRIDA_INICIAL
    + getMultCorrida(node)
    + Constantes.RotuloHint.HINT_CORRIDA_PARENTESES
    + Utils.concatVal(atl)
    + Constantes.RotuloHint.HINT_CORRER
    + Utils.concatVal(correr)
    + Constantes.RotuloHint.HINT_DIVIDIR_POR_DOIS;
  if (lesao > 0) {
    hint += Constantes.RotuloHint.HINT_LESAO_POR_UM + Utils.concatVal(lesao);
  }
  if (fff > 3) {
    hint += Constantes.RotuloHint.HINT_FFF_POR_QUATRO + Utils.concatVal(fff);
  }
  hint += getHtVolume(node) + Constantes.RotuloHint.HINT_CORRIDA_FECHAMENTO;

  node.nado = Math.floor((atl / 2) + (2 * nadar) - lesao - (fff / 4));
  const afunda = Math.floor(1 + volume);
  hint += Constantes.RotuloHint.HINT_CORRIDA_SEPARADOR
    + Constantes.RotuloHint.NADAR
    + Utils.concatVal(`${node.nado}-${afunda}`)
    + Constantes.RotuloHint.HINT_NADAR_ATLETISMO
    + Utils.concatVal(atl)
    + Constantes.RotuloHint.HINT_NADAR
    + Utils.concatVal(nadar);
  if (volume > 0) {
    hint += Constantes.RotuloHint.HINT_VOLUME_POR_UM_CURTO + Utils.concatVal(volume);
  }
  if (lesao > 0) {
    hint += Constantes.RotuloHint.HINT_LESAO_POR_UM + Utils.concatVal(lesao);
  }
  if (fff > 3) {
    hint += Constantes.RotuloHint.HINT_FFF_POR_QUATRO + Utils.concatVal(fff);
  }

  if (voo > 0) {
    node.DeslocamentoVoo = Math.floor(
      (8 * voo) + (2 * atl) - (4 * (lesao + volume)) - fff,
    );
    hint += Constantes.RotuloHint.HINT_CORRIDA_SEPARADOR
      + Constantes.RotuloHint.VOO
      + Utils.concatVal(node.DeslocamentoVoo)
      + Constantes.RotuloHint.HINT_VOO
      + Utils.concatVal(voo)
      + Constantes.RotuloHint.HINT_VOO_ATLETISMO
      + Utils.concatVal(atl);
    if (volume > 0) {
      hint += Constantes.RotuloHint.HINT_VOLUME_POR_QUATRO + Utils.concatVal(volume);
    }
    if (lesao > 0) {
      hint += Constantes.RotuloHint.HINT_LESAO_POR_QUATRO + Utils.concatVal(lesao);
    }
    if (fff > 0) {
      hint += Constantes.RotuloHint.HINT_FFF_POR_UM + Utils.concatVal(fff);
    }
  }
  return hint;
}

function getBnsDefensiva(node, nodeArma) {
  if (node === null || node === undefined || nodeArma === null || nodeArma === undefined) {
    return 0;
  }
  const defensiva = isLuaTruthy(nodeArma.Defensiva) ? nodeArma.Defensiva : 0;
  return toLuaNumber(defensiva);
}

function calcularDefesaCombate(node, params) {
  const agi = numberOrZero(params.agi);
  const atl = numberOrZero(params.atl);
  const per = numberOrZero(params.per);
  const defensivaTotal = numberOrZero(params.defensivaTotal);
  const fff = numberOrZero(params.fff);
  const lesao = numberOrZero(params.lesao);

  let hint = Constantes.Atributo.AGILIDADE
    + Utils.concatVal(agi)
    + Constantes.RotuloHint.HINT_DEFESA_ATLETISMO
    + Utils.concatVal(atl)
    + Constantes.RotuloHint.HINT_DEFESA_PERCEPCAO
    + Utils.concatVal(per);
  let dc = Math.floor(agi + atl + per);
  const bonusPadraoDeQualidade = 2;

  if (isLuaTruthy(params.isSinistro)) {
    hint += Constantes.RotuloHint.HINT_DEFESA_SINISTRO
      + Utils.concatVal(bonusPadraoDeQualidade);
    dc = Math.floor(dc + bonusPadraoDeQualidade);
  }
  if (isLuaTruthy(node.sangueDosHeres)) {
    hint += Constantes.RotuloHint.HINT_DEFESA_HERES
      + Utils.concatVal(bonusPadraoDeQualidade);
    dc = Math.floor(dc + bonusPadraoDeQualidade);
  }

  node.defensivaTotal = defensivaTotal;
  if (defensivaTotal > 0) {
    hint += Constantes.RotuloHint.HINT_DEFESA_ARMAS + Utils.concatVal(defensivaTotal);
    dc = Math.floor(dc + defensivaTotal);
  }

  const penalidadeVolume = getPenalidadeVolume(node);
  if (penalidadeVolume > 0) {
    hint += Constantes.RotuloHint.HINT_DEFESA_VOLUME + Utils.concatVal(penalidadeVolume);
    dc = Math.floor(dc - penalidadeVolume);
  }

  const penalidadeFFF = Math.floor(fff / 2);
  if (penalidadeFFF > 0) {
    hint += Constantes.RotuloHint.HINT_FFF_POR_DOIS + Utils.concatVal(penalidadeFFF);
    dc = Math.floor(dc - penalidadeFFF);
  }

  const penalidadeLesao = 3 * lesao;
  if (penalidadeLesao > 0) {
    hint += Constantes.RotuloHint.HINT_DEFESA_LESAO + Utils.concatVal(penalidadeLesao);
    dc = Math.floor(dc - penalidadeLesao);
  }

  node.DC = Math.max(0, dc);
  return hint;
}

export const RegrasCorpoArmadura = Object.freeze({
  getSaudeMax,
  getVolumeArmadura,
  getValorDeArmadura,
  getMultCorrida,
  getMultDeslocamento,
  getPenalidadeVolume,
  getDeslocamentoAtl,
  getDeslocamentoAgi,
  getHtVolume,
  calcularDeslocamentos,
  getBnsDefensiva,
  calcularDefesaCombate,
});
