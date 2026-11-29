/**
 * Utilitários genéricos para objetos e estruturas de dados.
 */

/**
 * Congela recursivamente objetos e arrays, tolerando referências cíclicas.
 * Valores primitivos são ignorados e devolvidos como estão.
 *
 * @param {*} valor Valor a congelar.
 * @returns {*} O mesmo valor recebido, congelado em profundidade quando aplicável.
 */
export function congelarProfundo(valor) {
  return congelarRecursivo(valor, new WeakSet());
}

function congelarRecursivo(valor, visitados) {
  if (valor === null || typeof valor !== "object") {
    return valor;
  }

  if (visitados.has(valor)) {
    return valor;
  }
  visitados.add(valor);

  for (const chave of Object.keys(valor)) {
    congelarRecursivo(valor[chave], visitados);
  }

  return Object.freeze(valor);
}