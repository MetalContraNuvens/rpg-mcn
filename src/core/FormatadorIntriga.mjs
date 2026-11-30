import { Constantes } from "./Constantes.mjs";
import { Utils } from "./Utils.mjs";

function isLuaTruthy(value) {
  return value !== false && value !== null && value !== undefined;
}

function formatarCabecalho(nomeTeste, codigoDeEfeitos, linkIntriga) {
  const corIntriga = Utils.cor.Intriga;
  const corBranca = Utils.cor.branca;
  const linkBase = Utils.link.sisIntriga;
  const nome = isLuaTruthy(nomeTeste) && nomeTeste !== ""
    ? String(nomeTeste)
    : Constantes.Combate.NOME_TESTE_INTRIGA_PADRAO;
  const efeitos = isLuaTruthy(codigoDeEfeitos)
    ? codigoDeEfeitos.replace(/\s+/g, "")
    : "";
  const sufixoLink = isLuaTruthy(linkIntriga) ? String(linkIntriga) : "";

  let texto = corIntriga + Constantes.Rolagem.ICONE_INTRIGA + nome;
  if (efeitos !== "") {
    texto += corIntriga + Constantes.Rolagem.SEPARADOR_CHAT + efeitos;
  }
  if ((linkIntriga !== null && linkIntriga !== undefined) || linkBase !== "") {
    texto += corBranca
      + Constantes.Rolagem.SEPARADOR_CHAT
      + linkBase
      + sufixoLink;
  }
  return texto;
}

export const FormatadorIntriga = Object.freeze({ formatarCabecalho });
