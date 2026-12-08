/** Prefixa caminhos de arquivos em /public com o basePath (ex.: /ccg no GitHub Pages). */
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const arquivo = (p: string) => `${BASE}${p}`;
