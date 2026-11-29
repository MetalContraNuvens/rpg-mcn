import { Constantes, ParserMacroConstantes } from "./Constantes.mjs";
import { Utils } from "./Utils.mjs";

const macroTokens = Object.freeze({
  Dado: Constantes.Rolagem.Macro.DADO,
  Bonus: Constantes.Rolagem.Macro.BONUS,
  R1: Constantes.Rolagem.Macro.R1,
  R6: Constantes.Rolagem.Macro.R6,
  DanoA: Constantes.Rolagem.Macro.DANO_A,
  DanoB: Constantes.Rolagem.Macro.DANO_B,
  Critico: Constantes.Rolagem.Macro.CRITICO,
  Penetrante: Constantes.Rolagem.Macro.PENETRANTE,
  Estilhacar: Constantes.Rolagem.Macro.ESTILHACAR,
  VAAlvo: Constantes.Rolagem.Macro.VA_ALVO,
  VP: Constantes.Rolagem.Macro.VP,
  Influencia: Constantes.Rolagem.Macro.INFLUENCIA,
});

const habilidadePadrao = ParserMacroConstantes.HabilidadePadrao;
const formato = ParserMacroConstantes.FORMATO_RESULTADO;
const rotulosGraus = ParserMacroConstantes.ROTULOS_GRAUS;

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

function luaPatternToRegExp(pattern, global = false) {
  const classEscapes = {
    d: "\\d",
    D: "\\D",
    s: "\\s",
    S: "\\S",
    w: "\\w",
    W: "\\W",
    a: "[A-Za-z]",
    A: "[^A-Za-z]",
    l: "[a-z]",
    u: "[A-Z]",
    x: "[A-Fa-f0-9]",
    X: "[^A-Fa-f0-9]",
    p: "[\\p{P}\\p{S}]",
    P: "[^\\p{P}\\p{S}]",
    c: "[\\p{Cc}]",
    z: "\\0",
  };
  let converted = "";
  let inClass = false;

  for (let index = 0; index < pattern.length; index += 1) {
    const character = pattern[index];
    if (character === "%" && index + 1 < pattern.length) {
      const escaped = pattern[index + 1];
      index += 1;
      if (classEscapes[escaped] !== undefined) {
        converted += classEscapes[escaped];
      } else if (inClass) {
        converted += escaped === "-" || escaped === "]" || escaped === "^"
          ? `\\${escaped}`
          : escaped;
      } else {
        converted += /[\\^$.*+?()[\]{}|]/u.test(escaped) ? `\\${escaped}` : escaped;
      }
      continue;
    }
    if (character === "[") {
      inClass = true;
      converted += character;
      continue;
    }
    if (character === "]") {
      inClass = false;
      converted += character;
      continue;
    }
    if (character === "-" && !inClass) {
      converted += "*?";
      continue;
    }
    if (character === "-" && inClass) {
      converted += "\\-";
      continue;
    }
    if (!inClass && "{}|".includes(character)) {
      converted += `\\${character}`;
      continue;
    }
    converted += character;
  }

  return new RegExp(converted, global ? "gu" : "u");
}

function getInstrucoesTexto(codigoRolagem) {
  if (codigoRolagem === null || codigoRolagem === undefined) {
    return codigoRolagem;
  }
  const posicao = codigoRolagem.indexOf(Constantes.Rolagem.DELIMITADOR_EFEITOS);
  return posicao < 0 ? codigoRolagem : codigoRolagem.slice(0, posicao);
}

function getEfeitosDaRolagem(codigoRolagem) {
  if (codigoRolagem === null || codigoRolagem === undefined) {
    return codigoRolagem;
  }
  const posicao = codigoRolagem.indexOf(Constantes.Rolagem.DELIMITADOR_EFEITOS);
  return posicao < 0 ? undefined : codigoRolagem.slice(posicao + 1);
}

function recomporCodigoRolagem(instrucoes, efeitos) {
  const instrucoesLimpas = (instrucoes ?? "").replace(/\s+$/u, "");
  const efeitosLimpos = isLuaTruthy(efeitos) ? String(efeitos).trim() : "";
  if (efeitosLimpos !== "") {
    return instrucoesLimpas + Constantes.Rolagem.SEPARADOR_EFEITOS + efeitosLimpos;
  }
  return instrucoesLimpas;
}

function separarDificuldade(instrucoes) {
  const posicao = instrucoes.indexOf(Constantes.Rolagem.DELIMITADOR_DIFICULDADE);
  if (posicao < 0) {
    return [instrucoes, undefined];
  }
  return [instrucoes.slice(0, posicao), instrucoes.slice(posicao)];
}

function removerDificuldade(codigoRolagem) {
  if (codigoRolagem === null || codigoRolagem === undefined) {
    return [codigoRolagem, codigoRolagem];
  }
  const instrucoes = getInstrucoesTexto(codigoRolagem);
  const efeitos = getEfeitosDaRolagem(codigoRolagem);
  const [instrucoesSemDificuldade, dificuldade] = separarDificuldade(instrucoes);
  return [
    recomporCodigoRolagem(instrucoesSemDificuldade, efeitos),
    dificuldade === undefined ? undefined : dificuldade.trim(),
  ];
}

function atualizarDificuldade(codigoRolagem, novaDif) {
  if (codigoRolagem === null || codigoRolagem === undefined) {
    return codigoRolagem;
  }
  const [codigoSemDificuldade] = removerDificuldade(codigoRolagem);
  const instrucoes = getInstrucoesTexto(codigoSemDificuldade).replace(/\s+$/u, "");
  const efeitos = getEfeitosDaRolagem(codigoSemDificuldade);
  const dificuldade = isLuaTruthy(novaDif) ? novaDif : 0;
  return recomporCodigoRolagem(
    instrucoes + Constantes.Rolagem.DELIMITADOR_DIFICULDADE + String(dificuldade),
    efeitos,
  );
}

function anexarModificador(codigoRolagem, mod) {
  if (codigoRolagem === null || codigoRolagem === undefined) {
    return codigoRolagem;
  }
  const [codigoSemDificuldade] = removerDificuldade(codigoRolagem);
  const instrucoes = getInstrucoesTexto(codigoSemDificuldade).replace(/\s+$/u, "");
  const efeitos = getEfeitosDaRolagem(codigoSemDificuldade);
  const valor = toLuaNumber(mod);
  let modificador = "";
  if (valor !== undefined && valor > 0) {
    modificador = `+${valor}`;
  } else if (valor !== undefined && valor < 0) {
    modificador = String(mod);
  } else if (valor === undefined && isLuaTruthy(mod)) {
    modificador = String(mod);
  }
  return recomporCodigoRolagem(instrucoes + modificador, efeitos);
}

function encontraSomaPadrao(txt, pattern) {
  let total = 0;
  for (const match of txt.matchAll(luaPatternToRegExp(pattern, true))) {
    const sinal = match[1] ?? "";
    const numero = Number(match[2]);
    total += sinal === "-" ? -numero : numero;
  }
  return total;
}

function getArgsRolagem(codigoRolagem) {
  const input = codigoRolagem.toLowerCase();
  const DPattern = `([%+%-]*)(%d+)[dl]`;
  const BPattern = `([%+%-]*)(%d+)[btp]`;
  const PPattern = `([%+%-]*)(%d+)${Constantes.Rolagem.Macro.PENALIDADE.toLowerCase()}`;
  const difPattern = ">(%d+)";
  const RPattern = "(%d+)r(%d+)";
  const noMPattern = "(([%+%-%>]*)(%d+)([dlbtpr](%d*)))";
  const MPattern = "([%+%-]+)(%d+)";
  const inputClear = input.replace(luaPatternToRegExp(noMPattern, true), "");

  let D = encontraSomaPadrao(input, DPattern);
  let B = encontraSomaPadrao(input, BPattern);
  const P = encontraSomaPadrao(input, PPattern);
  const M = encontraSomaPadrao(inputClear, MPattern);
  const dificuldade = input.match(luaPatternToRegExp(difPattern));
  const Dif = dificuldade === null ? undefined : toLuaNumber(dificuldade[1]);
  let R1 = 0;
  let R6 = 0;

  for (const match of input.matchAll(luaPatternToRegExp(RPattern, true))) {
    const quantidade = Number(match[1]);
    const reroll = Number(match[2]);
    if (reroll === 1) {
      R1 = Math.floor(R1 + quantidade);
    } else if (reroll === 6) {
      R6 = Math.floor(R6 + quantidade);
    }
  }

  if (B <= 0) {
    D += B;
    B = 0;
  }

  return {
    D: Math.floor(D),
    B: Math.floor(B),
    P: Math.floor(P),
    M: Math.floor(M),
    Dif,
    R1: Math.floor(R1),
    R6: Math.floor(R6),
  };
}

function interpretaCodigoDeEfeitos(codigoDeEfeitos) {
  if (!isLuaTruthy(codigoDeEfeitos)) {
    return {};
  }
  const efeitosTexto = codigoDeEfeitos.toLowerCase();
  const temDano = luaPatternToRegExp(
    `[%+%-]*%d+${macroTokens.DanoA.toLowerCase()}`,
  ).test(efeitosTexto);
  const efeitos = {
    temDano,
    Influencia: encontraSomaPadrao(
      efeitosTexto,
      `([%+%-]*)(%d+)${macroTokens.Influencia.toLowerCase()}`,
    ),
    VP: encontraSomaPadrao(
      efeitosTexto,
      `([%+%-]*)(%d+)${macroTokens.VP.toLowerCase()}`,
    ),
  };
  if (efeitos.Influencia > 0) {
    return efeitos;
  }

  delete efeitos.Influencia;
  efeitos.DanoA = encontraSomaPadrao(
    efeitosTexto,
    `([%+%-]*)(%d+)${macroTokens.DanoA.toLowerCase()}`,
  );
  efeitos.DanoB = encontraSomaPadrao(
    efeitosTexto,
    `([%+%-]*)(%d+)${macroTokens.DanoB.toLowerCase()}`,
  );
  efeitos.Critico = encontraSomaPadrao(
    efeitosTexto,
    `([%+%-]*)(%d+)${macroTokens.Critico.toLowerCase()}`,
  );
  efeitos.Penetrante = encontraSomaPadrao(
    efeitosTexto,
    `([%+%-]*)(%d+)${macroTokens.Penetrante.toLowerCase()}`,
  );
  efeitos.Estilhacar = encontraSomaPadrao(
    efeitosTexto,
    `([%+%-]*)(%d+)${macroTokens.Estilhacar.toLowerCase()}`,
  );
  efeitos.VAAlvo = encontraSomaPadrao(
    efeitosTexto,
    `([%+%-]*)(%d+)${macroTokens.VAAlvo.toLowerCase()}`,
  );
  return efeitos;
}

function getExpressaoRolagem(args) {
  let teste = "";
  if (args.D > 0) {
    teste += `${args.D}${Constantes.Rolagem.DADO_D6}`;
  }
  if (args.B > 0) {
    teste += `+${args.B}${Constantes.Rolagem.DADO_D6}`;
  }
  if (args.M !== 0) {
    teste += args.M > 0 ? `+${args.M}` : String(args.M);
  }
  return teste;
}

function getDescricaoRolagem(args, mostrarDificuldade) {
  let mensagem = "";
  if (args.D > 0) {
    mensagem = `${args.D}${macroTokens.Dado}`;
  }
  if (args.B > 0) {
    mensagem += `+${args.B}${macroTokens.Bonus}`;
  }
  if (args.R1 > 0) {
    mensagem += `+${args.R1}${macroTokens.R1}`;
  }
  if (args.R6 > 0) {
    mensagem += `+${args.R6}${macroTokens.R6}`;
  }
  if (args.M !== 0) {
    mensagem += args.M > 0 ? `+${args.M}` : String(args.M);
  }
  if (mostrarDificuldade && args.Dif !== null && args.Dif !== undefined) {
    const barra = Utils.cor.cinza + ParserMacroConstantes.SEPARADOR_DIFICULDADE;
    mensagem += Utils.cor.falha
      + ParserMacroConstantes.ROTULO_DIFICULDADE
      + Utils.cor.sucesso
      + args.Dif
      + barra
      + Utils.cor.sucesso
      + Math.floor(args.Dif + 5)
      + barra
      + Utils.cor.sucesso
      + Math.floor(args.Dif + 10)
      + barra
      + Utils.cor.critico
      + Math.floor(args.Dif + 15)
      + barra
      + Utils.cor.heroico
      + Math.floor(args.Dif + 20);
  }
  return mensagem;
}

function splitDados(rolagem) {
  const { dadosRolados, args } = rolagem;
  const quantidade = Math.max(0, dadosRolados.length - args.B);
  return dadosRolados.slice(0, quantidade);
}

function splitBonus(rolagem) {
  const { dadosRolados, args } = rolagem;
  const bonus = [];
  const inicio = dadosRolados.length - args.B + 1;
  for (let indice = inicio; indice <= dadosRolados.length; indice += 1) {
    if (indice >= 1) {
      bonus.push(dadosRolados[indice - 1]);
    }
  }
  return bonus;
}

function calcTotal(rolagem) {
  return rolagem.resultado.dados.reduce(
    (total, valor) => total + valor,
    0,
  ) + rolagem.args.M;
}

function calcBoomDiff(rolagem) {
  return Math.floor(rolagem.resultado.total - numberOrZero(rolagem.args.Dif));
}

function calcGrausDeSucesso(rolagem, heroico) {
  const boom = rolagem.resultado.boom;
  if (isLuaTruthy(heroico) && boom >= 20) {
    return 5;
  }
  if (boom >= 15) {
    return 4;
  }
  if (boom >= 10) {
    return 3;
  }
  if (boom >= 5) {
    return 2;
  }
  if (boom >= 0) {
    return 1;
  }
  if (boom >= -5) {
    return 0;
  }
  return -1;
}

function getGrausDeSucesso(ultrapassou, total, heroico) {
  const mostrarTotal = (cor, rotulo) => cor
    + rotulo
    + Utils.cor.branca
    + " = "
    + cor
    + Math.floor(total);

  if (isLuaTruthy(heroico) && ultrapassou >= 20) {
    return mostrarTotal(Utils.cor.heroico, rotulosGraus.CINCO);
  }
  if (ultrapassou >= 15) {
    return mostrarTotal(Utils.cor.critico, rotulosGraus.QUATRO);
  }
  if (ultrapassou >= 10) {
    return mostrarTotal(Utils.cor.sucesso, rotulosGraus.TRES);
  }
  if (ultrapassou >= 5) {
    return mostrarTotal(Utils.cor.sucesso, rotulosGraus.DOIS);
  }
  if (ultrapassou >= 0) {
    return mostrarTotal(Utils.cor.sucesso, rotulosGraus.UM);
  }
  if (ultrapassou >= -5) {
    return mostrarTotal(Utils.cor.falha, rotulosGraus.FALHA);
  }
  return mostrarTotal(Utils.cor.falhaCritica, rotulosGraus.FALHA_CRITICA);
}

function getSucesso(ultrapassou, total, mostrarSucesso, heroico, teto, tetoPadrao) {
  if (isLuaTruthy(mostrarSucesso)) {
    const ehHeroico = isLuaTruthy(heroico)
      || numberOrZero(teto) > numberOrZero(tetoPadrao);
    return getGrausDeSucesso(ultrapassou, total, ehHeroico);
  }
  return Utils.cor.verde + Math.floor(total);
}

function interpretaResultados(rolagem, mostrarSucesso, mostrarRolagem, heroico, teto, tetoPadrao) {
  let mensagem = getSucesso(
    rolagem.resultado.boom,
    rolagem.resultado.total,
    mostrarSucesso,
    heroico,
    teto,
    tetoPadrao,
  );
  if (isLuaTruthy(mostrarRolagem)) {
    let dadosTexto = Constantes.Rolagem.ESPACO
      + Utils.cor.branca
      + formato.ABRE_CHAVE
      + Utils.cor.laranja
      + formato.ABRE_COLCHETE;
    dadosTexto += rolagem.resultado.dados
      .map((valor) => String(Math.floor(valor)))
      .join(formato.SEPARADOR_LISTA);
    dadosTexto += formato.FECHA_COLCHETE;

    if (rolagem.args.M > 0) {
      dadosTexto += Utils.cor.verde
        + ` +${Math.floor(rolagem.args.M)}`
        + Utils.cor.laranja;
    } else if (rolagem.args.M < 0) {
      dadosTexto += Utils.cor.vermelha
        + Constantes.Rolagem.ESPACO
        + Math.floor(rolagem.args.M)
        + Utils.cor.laranja;
    }
    dadosTexto += Utils.cor.branca + formato.FECHA_CHAVE;

    if (rolagem.resultado.bonus.length > 0) {
      const bonusTexto = rolagem.resultado.bonus
        .map((valor) => String(Math.floor(valor)))
        .join(formato.SEPARADOR_LISTA);
      dadosTexto += Utils.cor.darkCinza
        + Constantes.Rolagem.ESPACO
        + formato.ABRE_COLCHETE
        + Utils.cor.azul
        + bonusTexto
        + Utils.cor.darkCinza
        + formato.FECHA_COLCHETE;
    }

    if (rolagem.resultado.descarte.length > 0) {
      const descarteTexto = rolagem.resultado.descarte
        .map((valor) => String(Math.floor(valor)))
        .join(formato.SEPARADOR_LISTA);
      dadosTexto += Utils.cor.darkCinza
        + Constantes.Rolagem.ESPACO
        + formato.ABRE_COLCHETE
        + Utils.cor.cinza
        + descarteTexto
        + Utils.cor.darkCinza
        + formato.FECHA_COLCHETE;
    }
    mensagem += dadosTexto;
  }
  return mensagem;
}

function getModsDe(node, hab, esp) {
  const dados = node ?? {};
  const campo = (nome) => {
    if (!ParserMacroConstantes.NOMES_MODIFICADORES.includes(nome)) {
      return "";
    }
    const valor = dados[ParserMacroConstantes.PREFIXO_MODIFICADOR + nome];
    return isLuaTruthy(valor) ? String(valor) : "";
  };
  return campo(hab) + campo(esp);
}

export const MacroParser = Object.freeze({
  macro: macroTokens,
  habPadrao: habilidadePadrao,
  getHabilidadePadrao(esp) {
    return isLuaTruthy(habilidadePadrao[esp]) ? habilidadePadrao[esp] : "";
  },
  getModsDe,
  getInstrucoesTexto,
  getEfeitosDaRolagem,
  removerDificuldade,
  atualizarDificuldade,
  anexarModificador,
  encontraSomaPadrao,
  getArgsRolagem,
  interpretaCodigoDeEfeitos,
  getExpressaoRolagem,
  getDescricaoRolagem,
  splitDados,
  splitBonus,
  calcTotal,
  calcBoomDiff,
  calcGrausDeSucesso,
  getGrausDeSucesso,
  getSucesso,
  interpretaResultados,
});
