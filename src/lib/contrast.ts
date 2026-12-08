/* Correção automática de contraste (WCAG) para cores escolhidas pelo usuário.
   Veio do CPN Controle. O hex escolhido continua sendo a fonte da verdade (é o que vai
   para o banco); aqui só se derivam as cores de desenho, corrigidas até passar no
   contraste mínimo: 4,5:1 para texto, 3:1 para elementos gráficos (barra, moldura).
   Sem dependências: não conhece React nem o domínio. Teste: scripts/teste-contraste.ts */

export type RGB = [number, number, number];

export function hexToRgb(hex: string): RGB {
  let s = (hex || "#000000").replace("#", "").trim();
  if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
  const n = (i: number) => parseInt(s.slice(i, i + 2), 16) || 0;
  return [n(0), n(2), n(4)];
}

export function rgbToHex(rgb: RGB): string {
  return (
    "#" +
    rgb
      .map((v) => {
        const n = Math.max(0, Math.min(255, Math.round(v)));
        return (n < 16 ? "0" : "") + n.toString(16);
      })
      .join("")
  );
}

/** Luminância relativa (WCAG). O verde pesa mais porque o olho é mais sensível a ele. */
export function luminance(rgb: RGB): number {
  const [r, g, b] = rgb.map((v) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  }) as RGB;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: RGB, b: RGB): number {
  const l1 = luminance(a);
  const l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

/** Aproxima `cor` até atingir `alvo` de contraste contra `fundo` (clareia em fundo escuro, escurece em fundo claro). */
export function adaptar(cor: string, fundo: string, alvo: number): string {
  const bg = hexToRgb(fundo);
  let rgb = hexToRgb(cor);
  const paraBranco = luminance(bg) < 0.4;
  for (let i = 0; i < 24 && contrastRatio(rgb, bg) < alvo; i++) {
    rgb = rgb.map((v) => (paraBranco ? v + (255 - v) * 0.12 : v * 0.88)) as RGB;
  }
  return rgbToHex(rgb);
}

export function rgba(cor: string, pct: number): string {
  const [r, g, b] = hexToRgb(cor);
  return `rgba(${r},${g},${b},${pct / 100})`;
}

/** Mistura `fg` sobre `bg` com a opacidade dada — para medir o contraste real. */
export function mistura(fg: string, bg: string, pct: number): RGB {
  const f = hexToRgb(fg);
  const b = hexToRgb(bg);
  const a = pct / 100;
  return [0, 1, 2].map((i) => f[i] * a + b[i] * (1 - a)) as RGB;
}

export function misturaHex(fg: string, bg: string, pct: number): string {
  return rgbToHex(mistura(fg, bg, pct));
}

export interface EstiloCategoria {
  barra: string;
  texto: string;
  chipBg: string;
  /** fundo do chip já misturado (opaco), para quem precisa de hex */
  chipBgHex: string;
  linhaBg: string;
  contrasteTexto: number;
}

/** Tokens visuais de uma cor escolhida pelo usuário, já corrigidos para a superfície. */
export function estiloCategoria(cor: string, superficie = "#FFFFFF", tingimentoPct = 9, temaEscuro = false): EstiloCategoria {
  const chipPct = tingimentoPct + (temaEscuro ? 8 : 3);
  const fundoDoChip = misturaHex(cor, superficie, chipPct);
  // O texto do chip fica sobre o FUNDO TINGIDO do chip, não sobre a superfície: é contra ele que se mede.
  const texto = adaptar(cor, fundoDoChip, 4.5);
  return {
    barra: adaptar(cor, superficie, 3),
    texto,
    chipBg: rgba(cor, chipPct),
    chipBgHex: fundoDoChip,
    linhaBg: rgba(cor, tingimentoPct),
    contrasteTexto: contrastRatio(hexToRgb(texto), hexToRgb(fundoDoChip)),
  };
}

/** Cache: o cálculo itera até 24 vezes; numa lista longa isso pesa a cada render. */
const cache = new Map<string, EstiloCategoria>();
export function estiloDe(cor: string): EstiloCategoria {
  const k = (cor || "#9CA3AF").toUpperCase();
  let e = cache.get(k);
  if (!e) cache.set(k, (e = estiloCategoria(k)));
  return e;
}
