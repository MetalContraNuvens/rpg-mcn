import { Constantes } from "./Constantes.mjs";
import { Utils } from "./Utils.mjs";

function isLuaTruthy(value) {
  return value !== false && value !== null && value !== undefined;
}

function luaOr(value, fallback) {
  return isLuaTruthy(value) ? value : fallback;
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

function calcularCompostura(node, vontade, dedicacao) {
  const v = toLuaNumber(vontade) ?? 0;
  let compostura = Math.floor(3 * v);
  let hint = Constantes.Intriga.Rotulo.HINT_COMPOSTURA + Utils.concatVal(v);

  if (isLuaTruthy(node)) {
    if (isLuaTruthy(node.sangueDosShutsus)) {
      compostura = Math.floor(compostura + 3);
      hint += Constantes.Intriga.Rotulo.HINT_SANGUE_SHUTSUS + Utils.concatVal(3);
    }
    if (isLuaTruthy(node.Teimoso)) {
      const ded = toLuaNumber(dedicacao) ?? 0;
      compostura = Math.floor(2 * ded + compostura);
      hint += Constantes.Intriga.Rotulo.HINT_DEDICACAO + Utils.concatVal(ded);
    }
    node.calPasCompostura = Constantes.RotuloHint.CALCULO + hint;
  }
  return [compostura, hint];
}

function calcularDI(node, astucia, percepcao, status, fff, lesao, isSinistro) {
  const bonusPadrao = 2;
  let di = Math.floor(
    (toLuaNumber(astucia) ?? 0)
      + (toLuaNumber(percepcao) ?? 0)
      + (toLuaNumber(status) ?? 0),
  );
  if (isLuaTruthy(isSinistro)) {
    di = Math.floor(di + bonusPadrao);
  }
  if (isLuaTruthy(node) && isLuaTruthy(node.sangueDosSelvagens)) {
    di = Math.floor(di + bonusPadrao);
  }
  return Math.ceil(
    di - ((toLuaNumber(fff) ?? 0) / 4) - (3 * (toLuaNumber(lesao) ?? 0)),
  );
}

function getHintDI(node, astucia, percepcao, status, isSinistro) {
  const rotulo = Constantes.Intriga.Rotulo;
  const bonusPadrao = 2;
  let hint = rotulo.HINT_ASTUCIA + Utils.concatVal(luaOr(astucia, 0))
    + rotulo.HINT_PERCEPCAO + Utils.concatVal(luaOr(percepcao, 0))
    + rotulo.HINT_STATUS + Utils.concatVal(luaOr(status, 0));
  if (isLuaTruthy(isSinistro)) {
    hint += rotulo.HINT_SINISTRO + Utils.concatVal(bonusPadrao);
  }
  if (isLuaTruthy(node) && isLuaTruthy(node.sangueDosSelvagens)) {
    hint += rotulo.HINT_SANGUE_SELVAGENS + Utils.concatVal(bonusPadrao);
  }
  return hint;
}

function getNomeTeste(teste, usaManipulacao) {
  const rotulo = Constantes.Intriga.Rotulo;
  const atributo = isLuaTruthy(usaManipulacao)
    ? Constantes.Atributo.MANIPULACAO
    : Constantes.Atributo.PERSUASAO;
  if (teste === Constantes.IniciativaIntriga.APOIAR) {
    return rotulo.ROTULO_TESTE + atributo + rotulo.ATRIBUTO_COM_EMPATIA;
  }
  return rotulo.ROTULO_TESTE + luaOr(dicNomeTeste[teste], luaOr(teste, ""));
}

function getNomeEmocao(emocao) {
  const indiceLua = toLuaNumber(emocao);
  if (indiceLua !== undefined && Number.isInteger(indiceLua)) {
    const nome = tabelaEmocoes[indiceLua - 1];
    if (isLuaTruthy(nome)) {
      return nome;
    }
  }
  return Constantes.Msg.EMOCAO_PADRAO;
}

function getLabelAtivos(nome) {
  const label = isLuaTruthy(nome) ? dicionarioAtivos[nome] : undefined;
  return luaOr(label, luaOr(nome, ""));
}

function getTxtValCoagir(atl, intimidar) {
  const rotulo = Constantes.Intriga.Rotulo;
  return rotulo.ROTULO_COAGIR
    + Utils.concatVal(luaOr(atl, 0))
    + rotulo.ROTULO_INTIMIDAR
    + Utils.concatVal(luaOr(intimidar, 0));
}

function corPostura(vp) {
  const corLaranja = luaOr(Utils.cor.laranja, "");
  const corVermelha = luaOr(Utils.cor.vermelha, "");
  const corVerde = luaOr(Utils.cor.verde, "");
  const valor = toLuaNumber(vp);
  if (valor !== undefined) {
    if (valor > 4) {
      return corVermelha;
    }
    if (4 > valor) {
      return corVerde;
    }
  }
  return corLaranja;
}

const dicNomeTeste = Constantes.Intriga.DicionarioNomeTeste;
const dicionarioAtivos = Constantes.Intriga.DicionarioAtivos;
const tabelaEmocoes = Constantes.Intriga.Emocoes;

export const RegrasIntriga = Object.freeze({
  dicNomeTeste,
  dicionarioAtivos,
  tabelaEmocoes,
  calcularCompostura,
  calcularDI,
  getHintDI,
  getNomeTeste,
  getNomeEmocao,
  getLabelAtivos,
  getTxtValCoagir,
  corPostura,
});
