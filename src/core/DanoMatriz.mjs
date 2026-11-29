import { Constantes } from "./Constantes.mjs";
import { Utils } from "./Utils.mjs";

function numeroOuZero(valor) {
  const numero = Number(valor);
  return Number.isFinite(numero) ? numero : 0;
}

function valorVerdadeiroEmLua(valor) {
  return valor !== false && valor !== null && valor !== undefined;
}

function calcular(node, graus) {
  const dados = node !== null && typeof node === "object" ? node : {};
  const gs = numeroOuZero(graus);
  const dna = numeroOuZero(dados.DanoA);
  const dnb = numeroOuZero(dados.DanoB);
  const critico = numeroOuZero(dados.Critico);
  const penetrante = numeroOuZero(dados.Penetrante);
  const va = numeroOuZero(dados.VAAlvo);
  const alcance = valorVerdadeiroEmLua(dados.Alcance)
    ? String(dados.Alcance)
    : Constantes.Combate.FALLBACK_ALCANCE;

  const criticoPleno = gs >= 4 ? critico : 0;
  const multiplicadorGs = gs < 0 ? Math.abs(gs) : gs;
  const danoBruto = Math.floor((dna * multiplicadorGs) + dnb + criticoPleno);
  const danoLiquido = Math.max(0, danoBruto - va);

  const textoDanoLiquido = Utils.negrito(
    `${danoLiquido}${Constantes.Combate.ICONE_DANO}`,
  );
  let mensagem = Utils.cor.laranja
    + Constantes.Combate.ROTULO_DANO_CABECALHO
    + danoBruto
    + Utils.cor.amarela
    + Constantes.Combate.ROTULO_DANO_SUBTRACAO
    + va
    + Constantes.Combate.ICONE_ARMADURA
    + Constantes.Combate.ROTULO_DANO_IGUAL
    + Utils.cor.Ataque
    + textoDanoLiquido;

  if (gs > 1) {
    const projecoes = [];
    const vaEfetiva = Math.max(0, va - penetrante);

    for (let g = gs - 1; g >= 1; g -= 1) {
      const criticoProjecao = g >= 4 ? critico : 0;
      const danoProjetado = Math.max(
        0,
        Math.floor((dna * g) + dnb + criticoProjecao - vaEfetiva),
      );
      projecoes.push(String(danoProjetado));
    }

    if (projecoes.length > 0) {
      const iconePenetrante = penetrante > 0
        ? Constantes.Combate.ICONE_PENETRANTE
        : "";
      mensagem += Utils.cor.Ataque
        + Constantes.Combate.ROTULO_DANO_PROJECAO
        + iconePenetrante
        + projecoes.join(Constantes.Combate.ROTULO_DANO_SEPARADOR)
        + Constantes.Combate.ROTULO_DANO_PROJECAO_FIM;
    }
  }

  mensagem += Utils.cor.verde
    + Constantes.Combate.ROTULO_ALCANCE_CABECALHO
    + alcance
    + Constantes.Combate.ROTULO_METROS;
  mensagem += Constantes.Rolagem.SEPARADOR_CHAT
    + (Utils.cor.cinza || "")
    + Utils.link.sisCombate
    + Constantes.Combate.LINK_DANO;

  return mensagem;
}

export const DanoMatriz = Object.freeze({ calcular });
