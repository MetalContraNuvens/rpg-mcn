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

function identificarIniciativa(nomeRolagem) {
  if (!isLuaTruthy(nomeRolagem)) {
    return null;
  }
  const nome = String(nomeRolagem);
  const busca = Constantes.Intriga.BuscaIniciativa;
  if (!nome.includes(busca.PREFIXO)) {
    return null;
  }
  if (nome.includes(busca.APOIAR)) return Constantes.IniciativaIntriga.APOIAR;
  if (nome.includes(busca.COACAO)) return Constantes.IniciativaIntriga.COACAO;
  if (nome.includes(busca.ETIQUETA)) return Constantes.IniciativaIntriga.ETIQUETA;
  if (nome.includes(busca.IMPOSICAO)) return Constantes.IniciativaIntriga.IMPOSICAO;
  if (nome.includes(busca.PONDERAR)) return Constantes.IniciativaIntriga.PONDERAR;
  if (nome.includes(busca.REPUTACAO)) return Constantes.IniciativaIntriga.REPUTACAO;
  if (nome.includes(busca.MOTIVACAO) || nome.includes(busca.EMPATIA)) {
    return Constantes.IniciativaIntriga.SENTIR_MOTIVACAO;
  }
  if (nome.includes(busca.TAGARELAR)) return Constantes.IniciativaIntriga.TAGARELAR;
  if (nome.includes(busca.TEIMAR)) return Constantes.IniciativaIntriga.TEIMAR;
  if (nome.includes(busca.FUGIR)) return Constantes.IniciativaIntriga.FUGIR;
  return null;
}

function obterLinhas(nomeRolagem, graus, node) {
  if (!isLuaTruthy(node) || !isLuaTruthy(node.MostrarSucesso)) {
    return [];
  }

  const chave = identificarIniciativa(nomeRolagem);
  if (!chave) {
    return [];
  }

  const dados = Constantes.Intriga.EfeitosIniciativa[chave];
  if (!dados) {
    return [];
  }

  const gs = toLuaNumber(graus) ?? 0;
  const rotulo = Constantes.Intriga.Rotulo;
  const linhas = [];

  if (gs <= -1) {
    if (dados.falhaCritica) {
      linhas.push(
        Utils.cor.falhaCritica
        + rotulo.ROTULO_FALHA_CRITICA
        + Utils.cor.branca
        + dados.falhaCritica,
      );
    }
    return linhas;
  }

  if (gs === 0) {
    if (dados.falha) {
      linhas.push(
        Utils.cor.falha
        + rotulo.ROTULO_FALHA
        + Utils.cor.branca
        + dados.falha,
      );
    }
    return linhas;
  }

  const teto = Math.min(gs, 4);
  for (let grau = 1; grau <= teto; grau += 1) {
    const efeito = dados.graus && dados.graus[grau - 1];
    if (efeito) {
      linhas.push(
        Utils.cor.Intriga
        + rotulo.ICONE
        + Utils.cor.sucesso
        + rotulo.BULLET
        + grau
        + rotulo.ROTULO_GRAU
        + Utils.cor.branca
        + efeito,
      );
    }
  }
  return linhas;
}

export const EfeitosIniciativaIntriga = Object.freeze({
  tabela: Constantes.Intriga.EfeitosIniciativa,
  identificarIniciativa,
  obterLinhas,
});
