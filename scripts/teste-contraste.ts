/* Teste do contraste: roda as cores reais do app E cores deliberadamente péssimas.
   Rodar: node scripts/teste-contraste.ts   (Node 22+, sem dependências)
   Se amarelo, branco e preto puros passarem, qualquer escolha do usuário passa. */
import { readFileSync } from "node:fs";
import { contrastRatio, estiloCategoria, hexToRgb, mistura } from "../src/lib/contrast.ts";
import { CATEGORIAS_PADRAO, SEM_CATEGORIA } from "../src/lib/categorias.ts";

const divisao = readFileSync(new URL("../src/lib/divisao.ts", import.meta.url), "utf8");
const coresDivisao = [...divisao.slice(divisao.indexOf("export const CORES")).split("];")[0].matchAll(/"(#[0-9A-Fa-f]{6})"/g)].map((m) => m[1]);

const cores = [
  ...CATEGORIAS_PADRAO.map((c) => c.cor),
  SEM_CATEGORIA,
  ...coresDivisao,
  "#FFFF00", "#000000", "#FFFFFF", "#9CA3AF", "#FF00FF", "#00FF00", "#2181E8",
];

let falhas = 0;
const ok = (nome: string, v: number, alvo: number) => {
  if (v < alvo) {
    falhas++;
    console.log(`FALHOU  ${nome}: ${v.toFixed(2)} < ${alvo}`);
  }
};

const SUPERFICIE = "#FFFFFF";
// Textos que aparecem por cima da linha tingida (nome, prontuário, data…)
const TEXTOS_DA_LINHA: [string, string][] = [
  ["texto principal humi-950", "#0C1827"],
  ["texto secundário slate-600", "#475569"],
  ["prontuário slate-700", "#334155"],
];

for (const cor of cores) {
  const e = estiloCategoria(cor, SUPERFICIE, 9, false);
  ok(`chip ${cor}`, e.contrasteTexto, 4.5);
  ok(`barra ${cor}`, contrastRatio(hexToRgb(e.barra), hexToRgb(SUPERFICIE)), 3);
  // A moldura do leito e o nome do responsável ficam sobre o branco
  ok(`nome sobre branco ${cor}`, contrastRatio(hexToRgb(e.texto), hexToRgb(SUPERFICIE)), 4.5);
  for (const pct of [9, 13]) {
    const fundo = mistura(cor, SUPERFICIE, pct);
    for (const [rot, t] of TEXTOS_DA_LINHA) ok(`${rot} sobre ${cor} a ${pct}%`, contrastRatio(hexToRgb(t), fundo), 4.5);
  }
}

console.log(falhas ? `\n${falhas} falha(s).` : `OK — ${cores.length} cores, nenhuma falha.`);
process.exit(falhas ? 1 : 0);
