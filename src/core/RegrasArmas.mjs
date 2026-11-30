import { Constantes } from "./Constantes.mjs";
import { Utils } from "./Utils.mjs";

const siglasDeAtributo = [
  Constantes.Atributo.SIGLA_AGILIDADE,
  Constantes.Atributo.SIGLA_ASTUCIA,
  Constantes.Atributo.SIGLA_ATLETISMO,
  Constantes.Atributo.SIGLA_LIDAR_COM_ANIMAIS,
  Constantes.Atributo.SIGLA_PERCEPCAO,
  Constantes.Atributo.SIGLA_SOBREVIVENCIA,
  Constantes.Atributo.SIGLA_STATUS,
  Constantes.Atributo.SIGLA_VIGOR,
  Constantes.Atributo.SIGLA_VONTADE,
];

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

function numberOrZero(value) {
  return toLuaNumber(value) ?? 0;
}

function getModDanoAtributo(arma, atributos) {
  if (!isLuaTruthy(arma) || !isLuaTruthy(atributos)) {
    return 0;
  }
  for (const sigla of siglasDeAtributo) {
    if (arma.includes(sigla)) {
      return luaOr(atributos[sigla], 0);
    }
  }
  return 0;
}

function getFixoAtaque(arma) {
  const ataque = Math.floor(numberOrZero(arma.Ataque));
  if (arma.Qualidade === Constantes.Qualidade.BAIXA) {
    return Math.floor(ataque - 1);
  }
  if (arma.Qualidade === Constantes.Qualidade.SUPERIOR) {
    return Math.floor(ataque + 1);
  }
  if (arma.Qualidade === Constantes.Qualidade.EXTRAORDINARIA) {
    return Math.floor(ataque + 2);
  }
  return ataque;
}

function getDanoArma(arma) {
  const ataque = numberOrZero(arma.Ataque);
  let dano = Math.floor(numberOrZero(arma.Dano) + getFixoAtaque(arma));
  dano = Math.floor(dano - ataque);
  if (isLuaTruthy(arma.Adaptada)) {
    dano = Math.floor(dano - 2);
  }
  return dano;
}

function getTiro(dir, esq, getHabilidadePadraoFn) {
  if (!isLuaTruthy(dir) || !isLuaTruthy(esq)) {
    return undefined;
  }

  const getEspecialidadeDeTiro = (arma) => {
    const especialidade = isLuaTruthy(arma) ? arma.Especialidade : undefined;
    if (
      especialidade !== Constantes.Especialidade.ARREMESSO
      && getHabilidadePadraoFn(especialidade) === Constantes.Especialidade.PONTARIA
    ) {
      return especialidade;
    }
    return undefined;
  };

  const especialidade = luaOr(
    getEspecialidadeDeTiro(dir),
    getEspecialidadeDeTiro(esq),
  );
  const municao = Constantes.Especialidade.ARREMESSO;
  if (
    isLuaTruthy(especialidade)
    && (dir.Especialidade === municao || esq.Especialidade === municao)
  ) {
    const chassi = dir.Especialidade === municao ? esq : dir;
    return {
      Especialidade: especialidade,
      AtributoModDano: luaOr(
        chassi.AtributoModDano,
        Constantes.Atributo.SIGLA_AGILIDADE,
      ),
      nomeItem: String(luaOr(dir.nomeItem, ""))
        + Constantes.Combate.SEPARADOR_NOMES_ARMA
        + String(luaOr(esq.nomeItem, "")),
      Penalidade: Math.floor(numberOrZero(dir.Penalidade) + numberOrZero(esq.Penalidade)),
      Cruel: Math.floor(numberOrZero(dir.Cruel) + numberOrZero(esq.Cruel)),
      Critico: Math.floor(numberOrZero(dir.Critico) + numberOrZero(esq.Critico)),
      Dano: Math.floor(getDanoArma(esq) + getDanoArma(dir)),
      Ataque: Math.floor(getFixoAtaque(dir) + getFixoAtaque(esq)),
      Estilhacar: Math.floor(numberOrZero(dir.Estilhacar) + numberOrZero(esq.Estilhacar)),
      Penetrante: Math.floor(numberOrZero(dir.Penetrante) + numberOrZero(esq.Penetrante)),
      Alcance: Utils.maiorEntre(
        luaOr(dir.Alcance, 0),
        luaOr(esq.Alcance, 0),
      ),
    };
  }
  return undefined;
}

function validaArma(arma) {
  if (!isLuaTruthy(arma)) {
    return Constantes.Msg.SEM_ARMA;
  }
  if (!isLuaTruthy(arma.AtributoModDano)) {
    return Constantes.Msg.SEM_ATRIBUTO_DANO;
  }
  if (!isLuaTruthy(arma.Especialidade)) {
    return Constantes.Msg.SEM_ESPECIALIDADE;
  }
  return undefined;
}

function getDanoBonus(node, ataque, arma, valorAtributo, forca) {
  let descricao = "";
  let dano = numberOrZero(arma.Cruel);
  if (dano !== 0) {
    descricao = Constantes.Combate.ROTULO_CRUEL + Utils.concatVal(dano) + " + ";
  }

  const atributoMod = luaOr(
    arma.AtributoModDano,
    Constantes.Atributo.SIGLA_ATLETISMO,
  );
  const valorDoAtributo = numberOrZero(valorAtributo);
  dano = Math.floor(dano + valorDoAtributo);
  descricao += String(atributoMod) + Utils.concatVal(valorDoAtributo);

  let poderoso = numberOrZero(node.Poderoso);
  poderoso = Math.floor(poderoso * numberOrZero(forca));
  if (ataque === Constantes.ManobraCombate.PODEROSO && poderoso > 0) {
    descricao += Constantes.Combate.ROTULO_PODEROSO + Utils.concatVal(poderoso);
    dano = Math.floor(dano + poderoso);
  }

  const carga = numberOrZero(node.Carga);
  if (carga > 0) {
    dano = Math.floor(dano + carga);
    descricao += Constantes.Combate.ROTULO_CARGA + Utils.concatVal(carga);
  }
  if (dano < 0) {
    dano = 1;
  }
  return [dano, descricao];
}

function montaAtaque(node, nomeAtaque, armaEquipada, valorAtributo, forca, link) {
  const [danoB, descBns] = getDanoBonus(
    node,
    nomeAtaque,
    armaEquipada,
    valorAtributo,
    forca,
  );
  const ataque = {
    Nome: nomeAtaque,
    Especialidade: armaEquipada.Especialidade,
    DanoA: Utils.maiorEntre(0, getDanoArma(armaEquipada)),
    DanoB: danoB,
    descBns,
    Critico: luaOr(armaEquipada.Critico, undefined),
    Penetrante: luaOr(armaEquipada.Penetrante, undefined),
    Estilhacar: luaOr(armaEquipada.Estilhacar, undefined),
    Alcance: numberOrZero(armaEquipada.Alcance),
    link,
  };

  if (ataque.Nome === Constantes.ManobraCombate.LEVE) {
    ataque.DanoA = Utils.maiorEntre(0, Math.floor(ataque.DanoA - 1));
    ataque.Critico = undefined;
  }
  if (ataque.Nome === Constantes.ManobraCombate.PRECISO) {
    ataque.Penetrante = luaOr(armaEquipada.Penetrante, 0);
  } else {
    ataque.Penetrante = undefined;
  }
  node.ataque = ataque;
  return ataque;
}

function getPenalidadePorTreinamento(arma, nomeAtaque) {
  let treinamento = numberOrZero(arma.Penalidade);
  if (
    nomeAtaque === Constantes.ManobraCombate.DESAJEITADO
    || nomeAtaque === Constantes.ManobraCombate.AMPLO
  ) {
    treinamento += treinamento;
    if (treinamento === 0) {
      treinamento = 1;
    }
  }
  return treinamento;
}

function getOrdemEquipamento(node) {
  let nome = String(luaOr(node.nomeItem, ""));
  if (isLuaTruthy(node.carregando)) {
    nome = Constantes.Combate.PREFIXO_ORDEM_CARREGAMENTO + nome;
  }
  return nome;
}

export const RegrasArmas = Object.freeze({
  getModDanoAtributo,
  getFixoAtaque,
  getDanoArma,
  getTiro,
  validaArma,
  getDanoBonus,
  montaAtaque,
  getPenalidadePorTreinamento,
  getOrdemEquipamento,
});
