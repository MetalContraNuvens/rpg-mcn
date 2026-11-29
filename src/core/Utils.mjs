import { Utilitarios } from "./Constantes.mjs";

const BASE62 = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

export const cor = Utilitarios.cor;
export const link = Utilitarios.link;

function isLuaTruthy(value) {
  return value !== false && value !== null && value !== undefined;
}

function resolveDigits(customDigits) {
  const digits = customDigits ?? BASE62;
  if (typeof digits !== "string" || digits.length === 0) {
    throw new TypeError("customDigits deve ser uma string não vazia.");
  }
  return digits;
}

export function negrito(str) {
  return cor.negrito + (isLuaTruthy(str) ? String(str) : "") + cor.negrito;
}

export function menorEntre(num1, num2) {
  const a = isLuaTruthy(num1) ? num1 : 0;
  const b = isLuaTruthy(num2) ? num2 : 0;
  return a < b ? a : b;
}

export function maiorEntre(num1, num2) {
  const a = isLuaTruthy(num1) ? num1 : 0;
  const b = isLuaTruthy(num2) ? num2 : 0;
  return a > b ? a : b;
}

export function concatVal(val) {
  return isLuaTruthy(val) ? `[${String(val)}]` : "";
}

export function RemoveSpaces(str) {
  if (typeof str !== "string") {
    return str;
  }
  return str.replace(/\s+/g, "");
}

export function isEmpty(val) {
  if (val === null || val === undefined) {
    return true;
  }
  if (typeof val === "string") {
    return RemoveSpaces(val) === "";
  }
  if (Array.isArray(val)) {
    return val.length === 0;
  }
  return typeof val === "object" && Object.keys(val).length === 0;
}

export function strOrNum(value) {
  if (!isLuaTruthy(value)) {
    return value;
  }
  if (typeof value !== "string") {
    return value;
  }

  const trimmed = value.trim();
  if (trimmed === "") {
    return value;
  }
  const number = Number(trimmed);
  return Number.isFinite(number) ? number : value;
}

export function switchCase(choice, cases, node) {
  const selectedCase = cases[strOrNum(choice)];
  const fallbackCase = cases.default;

  if (isLuaTruthy(node)) {
    const result = (isLuaTruthy(selectedCase) ? selectedCase : fallbackCase)(node);
    return isLuaTruthy(result) ? result : fallbackCase(node);
  }
  return isLuaTruthy(selectedCase) ? selectedCase : fallbackCase;
}

export function removeSub(str, subStr) {
  if (!isLuaTruthy(str)) {
    return "";
  }
  const text = String(str);
  const delimiterIndex = text.indexOf(String(subStr));
  return delimiterIndex < 0 ? text : text.slice(0, delimiterIndex);
}

export function split(str, pat, limit) {
  if (typeof str !== "string" || typeof pat !== "string") {
    throw new TypeError("split espera uma string e um delimitador string.");
  }
  if (pat === "") {
    throw new RangeError("O delimitador de split não pode ser vazio.");
  }

  const result = [];
  let cursor = 0;
  let delimiterIndex = str.indexOf(pat, cursor);

  while (delimiterIndex !== -1) {
    const segment = str.slice(cursor, delimiterIndex);
    if (delimiterIndex !== 0 || segment !== "") {
      result.push(segment);
    }

    cursor = delimiterIndex + pat.length;
    delimiterIndex = str.indexOf(pat, cursor);
    if (limit !== undefined && result.length > limit) {
      break;
    }
  }

  if (str.length > cursor) {
    result.push(RemoveSpaces(str.slice(cursor)));
  }
  return result;
}

export function isLink(str) {
  return typeof str === "string"
    && str.includes(".")
    && str.length > 4
    && str.slice(0, 4) === "http";
}

export function encode(n, customDigits) {
  const digits = resolveDigits(customDigits);
  const base = digits.length;
  const number = Number(n);
  if (!Number.isFinite(number) || number < 0) {
    throw new RangeError("encode espera um número finito não negativo.");
  }

  let remaining = Math.floor(number);
  let code = "";
  do {
    const digitIndex = remaining % base;
    code = digits.slice(digitIndex, digitIndex + 1) + code;
    remaining = Math.floor(remaining / base);
  } while (remaining !== 0);

  return code;
}

export function decode(num, customDigits) {
  if (typeof num !== "string" || num.length !== 7) {
    return undefined;
  }
  const digits = resolveDigits(customDigits);
  const base = digits.length;
  let code = 0;

  for (let index = 0; index < num.length; index += 1) {
    const digit = digits.indexOf(num.slice(index, index + 1));
    if (digit === -1) {
      throw new RangeError(`Caractere inválido no código: ${num.slice(index, index + 1)}`);
    }
    code += digit * base ** (num.length - index - 1);
  }

  return `${Math.floor(code / 1000)}${Math.floor(code % 1000)}`;
}

export function logNumber(str, customDigits) {
  if (typeof str !== "string" || str.length <= 3) {
    return undefined;
  }
  const digits = resolveDigits(customDigits);
  const first = digits.indexOf(str.slice(0, 1));
  const second = digits.indexOf(str.slice(1, 2));
  const third = digits.indexOf(str.slice(2, 3));
  let log = Math.floor((first < 0 ? 1 : first + 1)
    + (second < 0 ? 2 : second + 1)
    + (third < 0 ? 3 : third + 1)
    + str.length);

  while (log > 50) {
    log = Math.floor(log - 30);
  }
  return String(log);
}

export const Utils = Object.freeze({
  cor,
  link,
  negrito,
  menorEntre,
  maiorEntre,
  concatVal,
  RemoveSpaces,
  isEmpty,
  strOrNum,
  switchCase,
  removeSub,
  split,
  isLink,
  encode,
  decode,
  logNumber,
});
