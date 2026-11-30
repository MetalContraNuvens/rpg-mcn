import { Constantes } from "./Constantes.mjs";
import { Utils } from "./Utils.mjs";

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

function getNivel(node, atributo, valorBase) {
  if (!isLuaTruthy(node)) {
    return 0;
  }
  const valor = numberOrZero(valorBase);
  const condicao = toLuaNumber(atributo(node)) ?? valor;
  const nivel = Math.floor(valor - condicao) || 0;
  return nivel > 0 ? nivel : 0;
}

function getNivelDeLesao(node, vigor) {
  return getNivel(node, (dados) => dados.Lesao, vigor);
}

function getNivelDeFerimento(node, vigor) {
  return getNivel(node, (dados) => dados.Ferimento, vigor);
}

function getNivelDeFadiga(node, vigor) {
  return getNivel(node, (dados) => dados.Fadiga, vigor);
}

function getNivelDeFrustracao(node, vontade) {
  return getNivel(node, (dados) => dados.Frustracao, vontade);
}

function getFFF(node, vigor, vontade) {
  return Math.floor(
    getNivelDeFerimento(node, vigor)
      + getNivelDeFadiga(node, vigor)
      + getNivelDeFrustracao(node, vontade),
  ) || 0;
}

function isDebilitado(node, vigor, vontade, resistencia) {
  let limite = 3;
  if (node !== null && node !== undefined && isLuaTruthy(node.cascaGrossa)) {
    limite = Math.floor(3 + numberOrZero(resistencia));
  }
  return getNivelDeLesao(node, vigor) > 0
    || getFFF(node, vigor, vontade) > limite;
}

function msgRecuperaFerimento(node, graus, vigor) {
  let mensagem = Constantes.Rolagem.SEPARADOR_EFEITOS + Utils.cor.branca;
  let valorRecuperado = getNivelDeFerimento(node, vigor);
  if (valorRecuperado > graus) {
    valorRecuperado = graus;
  }

  mensagem += Utils.cor.verde + Utils.negrito(valorRecuperado);
  mensagem += Constantes.Msg.FERIMENTO_RECUPERADO;
  node.Ferimento = Math.floor((toLuaNumber(node.Ferimento) ?? 0) + valorRecuperado);
  return mensagem
    + Constantes.Rolagem.SEPARADOR_CHAT
    + Utils.link.sisViagem
    + Constantes.Combate.ROTULO_LINK_FERIMENTO;
}

function msgRecuperaLesao(node, graus) {
  let mensagem = Constantes.Rolagem.SEPARADOR_EFEITOS + Utils.cor.branca;
  if (graus > 0) {
    mensagem += Utils.cor.verde
      + Constantes.Msg.LESAO_PC_PREFIXO
      + Utils.negrito(graus);
    mensagem += Constantes.Msg.LESAO_PC_SUFIXO;
  } else if (graus === -1) {
    mensagem += Utils.cor.vermelha + Constantes.Msg.LESAO_NOVA;
    node.Lesao = Math.floor((toLuaNumber(node.Lesao) ?? 0) - 1);
    if (1 > node.Lesao) {
      node.Lesao = 0;
      mensagem += Constantes.Msg.MORTO;
    }
  }
  return mensagem
    + Constantes.Rolagem.SEPARADOR_CHAT
    + Utils.link.sisViagem
    + Constantes.Combate.ROTULO_LINK_LESAO;
}

export const CondicoesSaude = Object.freeze({
  getNivelDeLesao,
  getNivelDeFerimento,
  getNivelDeFadiga,
  getNivelDeFrustracao,
  getFFF,
  isDebilitado,
  msgRecuperaFerimento,
  msgRecuperaLesao,
});
