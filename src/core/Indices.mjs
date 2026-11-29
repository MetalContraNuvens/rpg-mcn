// Convenção do porte: o código Lua original trabalha com índices 1-based,
// enquanto o JavaScript usa 0-based. Converta nas bordas usando este módulo.

/**
 * Converte um índice 1-based (Lua) para o índice 0-based equivalente (JS).
 *
 * @param {number} numeroBase1 Índice inteiro maior ou igual a 1.
 * @returns {number} O índice correspondente em base 0.
 * @throws {RangeError} Quando o valor não é um inteiro maior ou igual a 1.
 */
export function paraIndice(numeroBase1) {
  if (!Number.isInteger(numeroBase1) || numeroBase1 < 1) {
    throw new RangeError(
      `Índice 1-based inválido: ${String(numeroBase1)} (esperado inteiro >= 1).`,
    );
  }

  return numeroBase1 - 1;
}

/**
 * Devolve o texto do grau informado, considerando que o grau 1 é o primeiro item.
 * Valores fora do intervalo devolvem null, sem lançar exceção.
 *
 * @param {Array<string>} graus Lista de graus (índice 0 = grau 1).
 * @param {number} numeroDoGrau Número do grau em base 1.
 * @returns {string|null} Texto do grau ou null quando fora do intervalo.
 */
export function grauDeSucesso(graus, numeroDoGrau) {
  if (!Array.isArray(graus)) {
    return null;
  }

  if (!Number.isInteger(numeroDoGrau) || numeroDoGrau < 1 || numeroDoGrau > graus.length) {
    return null;
  }

  const grau = graus[numeroDoGrau - 1];

  return grau === undefined ? null : grau;
}