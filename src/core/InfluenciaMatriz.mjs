import { Constantes } from "./Constantes.mjs";
import { Utils } from "./Utils.mjs";

const macroIntriga = Object.freeze({
  Influencia: Constantes.Rolagem.Macro.INFLUENCIA,
  Critico: Constantes.Rolagem.Macro.CRITICO,
  VP: Constantes.Rolagem.Macro.VP,
});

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

function gerarCodigoEfeitos(influencia, critico, vp) {
  let efeitos = `${luaOr(influencia, 0)}${macroIntriga.Influencia}`;
  if (isLuaTruthy(critico) && critico > 0) {
    efeitos += `+${critico}${macroIntriga.Critico}`;
  }
  if (isLuaTruthy(vp)) {
    efeitos += `+${vp}${macroIntriga.VP}`;
  }
  return efeitos;
}

function identificarManobra(nomeRolagem) {
  if (!isLuaTruthy(nomeRolagem)) {
    return null;
  }
  const nome = String(nomeRolagem);
  const buscas = Constantes.Intriga.BuscaManobra;
  const manobras = Constantes.ManobraIntriga;
  if (nome.includes(buscas.BARGANHA)) return manobras.BARGANHA;
  if (nome.includes(buscas.CHARME)) return manobras.CHARME;
  if (nome.includes(buscas.CONVENCER)) return manobras.CONVENCER;
  if (nome.includes(buscas.INCITAR)) return manobras.INCITAR;
  if (nome.includes(buscas.INTIMIDAR)) return manobras.INTIMIDAR;
  if (nome.includes(buscas.PROVOCAR)) return manobras.PROVOCAR;
  if (nome.includes(buscas.SEDUZIR)) return manobras.SEDUZIR;
  return null;
}

function calcular(node, graus) {
  const rotulo = Constantes.Intriga.Rotulo;
  const influencia = toLuaNumber(graus) ?? 0;
  const infBruta = Math.floor(influencia * (toLuaNumber(node.Influencia) ?? 0));
  const vp = toLuaNumber(node.VP) ?? 0;

  let msg = rotulo.SEPARADOR_INFLUENCIA
    + Utils.cor.branca
    + rotulo.ROTULO_INFLUENCIA
    + Utils.cor.Ataque
    + infBruta;

  if (node.VP !== null && node.VP !== undefined) {
    msg += Utils.cor.amarela
      + rotulo.SEPARADOR_DANO
      + vp
      + rotulo.ROTULO_VP;
    const infLiq = Utils.maiorEntre(0, infBruta - vp);
    msg += Utils.cor.Ataque + rotulo.ROTULO_IGUAL + Utils.negrito(infLiq);

    if (infLiq > 0) {
      const listaNEI = [];
      const saldo1 = infLiq - (2 + vp);
      if (saldo1 > 0) {
        listaNEI.push(String(saldo1));
        const saldo2 = saldo1 - (3 + vp);
        if (saldo2 > 0) {
          listaNEI.push(String(saldo2));
          const saldo3 = saldo2 - (5 + vp);
          if (saldo3 > 0) {
            listaNEI.push(String(saldo3));
          }
        }
      }

      if (listaNEI.length > 0) {
        msg += rotulo.SEPARADOR_LISTA
          + listaNEI.join(rotulo.SEPARADOR_SALDO)
          + rotulo.FECHAMENTO_LISTA;
      }
    }

    msg += rotulo.SEPARADOR_LINK
      + Utils.cor.cinza
      + Utils.link.sisIntriga
      + rotulo.LINK_INFLUENCIA;
  }
  return msg;
}

function obterLinhasNEI(nomeRolagem, graus, node) {
  if (!isLuaTruthy(node) || !isLuaTruthy(node.MostrarSucesso)) {
    return [];
  }

  const influencia = toLuaNumber(graus) ?? 0;
  const infBruta = Math.floor(influencia * (toLuaNumber(node.Influencia) ?? 0));
  const vp = toLuaNumber(node.VP) ?? 0;
  const infLiq = infBruta - vp;
  if (infLiq <= 0) {
    return [];
  }

  const manobra = identificarManobra(nomeRolagem);
  const dadosNEI = manobra && Constantes.Intriga.NEI[manobra];
  if (!dadosNEI) {
    return [];
  }

  let maxNEI = 1;
  let saldo = infLiq - (2 + vp);
  if (saldo > 0) {
    maxNEI = 2;
    saldo -= 3 + vp;
    if (saldo > 0) {
      maxNEI = 3;
      saldo -= 5 + vp;
      if (saldo > 0) {
        maxNEI = 4;
      }
    }
  }

  const rotulo = Constantes.Intriga.Rotulo;
  const linhas = [];
  for (let grau = 1; grau <= maxNEI; grau += 1) {
    const textoNEI = dadosNEI[grau - 1];
    if (textoNEI) {
      linhas.push(
        Utils.cor.Intriga
        + rotulo.ICONE
        + rotulo.BULLET
        + Utils.cor.sucesso
        + grau
        + rotulo.ROTULO_NEI
        + Utils.cor.branca
        + textoNEI,
      );
    }
  }
  return linhas;
}

export const InfluenciaMatriz = Object.freeze({
  gerarCodigoEfeitos,
  tabelaNEI: Constantes.Intriga.NEI,
  identificarManobra,
  calcular,
  obterLinhasNEI,
});
