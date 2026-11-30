import { Constantes } from "./Constantes.mjs";
import { Utils } from "./Utils.mjs";

function isLuaTruthy(value) {
  return value !== false && value !== null && value !== undefined;
}

function formatarCabecalho(nomeAtaque, codigoDeEfeitos, linkAtaque) {
  const nome = isLuaTruthy(nomeAtaque) && nomeAtaque !== ""
    ? String(nomeAtaque)
    : Constantes.Combate.NOME_ATAQUE_PADRAO;
  const efeitos = isLuaTruthy(codigoDeEfeitos)
    ? String(codigoDeEfeitos).replace(/\s+/g, "")
    : "";
  const sufixoLink = isLuaTruthy(linkAtaque) && linkAtaque !== ""
    ? String(linkAtaque)
    : "";

  let texto = Utils.cor.Ataque + Constantes.Rolagem.ICONE_ATAQUE + nome;
  if (efeitos !== "") {
    texto += Constantes.Rolagem.SEPARADOR_CHAT + efeitos;
  }
  texto += Utils.cor.branca
    + Constantes.Rolagem.SEPARADOR_CHAT
    + Utils.link.sisCombate
    + sufixoLink;
  return texto;
}

export const FormatadorCombate = Object.freeze({ formatarCabecalho });
