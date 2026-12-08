/* Divisão dos leitos entre os usuários (responsáveis). A divisão fica no LEITO. */
import type { CSSProperties } from "react";
import { estiloDe } from "./contrast";

export type Responsavel = { id: string; nome: string; cor: string };
/** leito → id do responsável */
export type Divisao = Record<string, string>;

/** Cores sugeridas para responsáveis e destaques. Sem azul (é a cor da marca) e sem âmbar/laranja
 *  (reservados para os alertas). Qualquer cor passa por estiloDe(), que garante o contraste. */
export const CORES = [
  "#0D9488",
  "#65A30D",
  "#A21CAF",
  "#DB2777",
  "#7C3AED",
  "#57534E",
  "#0E7490",
  "#9F1239",
  "#1E293B",
];

/** Estilo de chip/moldura: fundo tingido, contorno na cor (≥ 3:1) e texto corrigido (≥ 4,5:1). */
export function estiloCor(cor: string): CSSProperties {
  const e = estiloDe(cor);
  return { backgroundColor: e.chipBgHex, borderColor: e.barra, color: e.texto };
}

export function iniciais(nome: string) {
  const p = nome.trim().split(/\s+/);
  return ((p[0]?.[0] ?? "") + (p.length > 1 ? p[p.length - 1][0] : (p[0]?.[1] ?? ""))).toUpperCase();
}

/** "2301A" → ["2301", "A"]; leitos sem letra ficam como quarto próprio. */
export function quartoDe(leito: string): [string, string] {
  const m = leito.match(/^(.*\d)\s*-?\s*([A-Za-z]{1,2})$/);
  return m ? [m[1], m[2].toUpperCase()] : [leito, ""];
}

export const primeiroNome = (nome: string) => nome.trim().split(/\s+/)[0] ?? nome;
