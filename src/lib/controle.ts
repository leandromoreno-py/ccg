/* Controle de situação (INTERNADO / ALTA) e dos papéis de cada paciente. */

export type Situacao = "internado" | "alta";
export type PapelId = "evolucao" | "prescricao" | "papeis_alta" | "sumario_cardex";
export type Estado = "pendente" | "impresso" | "finalizado" | "outro";

export type Controle = {
  situacao?: Situacao;
  /** aaaa-mm-dd: os papéis valem só para este dia (reinício à meia-noite, horário de Fortaleza) */
  dia?: string;
  papeis?: Partial<Record<PapelId, { estado: Estado; texto?: string }>>;
};

export const PAPEIS: Record<Situacao, PapelId[]> = {
  internado: ["evolucao", "prescricao"],
  alta: ["evolucao", "papeis_alta", "sumario_cardex"],
};

export const ROTULO_PAPEL: Record<PapelId, string> = {
  evolucao: "Evolução",
  prescricao: "Prescrição",
  papeis_alta: "Papéis de alta",
  sumario_cardex: "Sumário cardex",
};

export const ESTADOS: { id: Estado; rotulo: string }[] = [
  { id: "pendente", rotulo: "Pendente" },
  { id: "impresso", rotulo: "Impresso" },
  { id: "finalizado", rotulo: "Finalizado" },
  { id: "outro", rotulo: "Outro" },
];

/** Cor E símbolo de cada estado: a cor nunca carrega a informação sozinha.
 *  Âmbar/laranja ficam fora (são da escala de alertas); violeta é de categoria. */
export const COR: Record<Estado, { chip: string; simbolo: string; marca: string }> = {
  pendente: { chip: "border-slate-300 bg-white text-slate-600", simbolo: "○", marca: "text-slate-500" },
  impresso: { chip: "border-humi-300 bg-humi-150 text-humi-650", simbolo: "◐", marca: "text-humi-600" },
  finalizado: { chip: "border-emerald-300 bg-emerald-50 text-ok-text", simbolo: "✓", marca: "text-ok-text" },
  outro: { chip: "border-dashed border-slate-400 bg-slate-100 text-slate-700", simbolo: "✎", marca: "text-slate-600" },
};

/** Data de hoje (aaaa-mm-dd) no horário de Fortaleza. */
export function hojeFortaleza() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "America/Fortaleza" });
}

export const situacaoDe = (c: Controle | null | undefined): Situacao => c?.situacao ?? "internado";

/** Estado de um papel hoje (papéis de outro dia contam como pendentes). */
export function estadoDe(c: Controle | null | undefined, papel: PapelId, hoje: string) {
  if (!c || c.dia !== hoje) return { estado: "pendente" as Estado, texto: "" };
  const p = c.papeis?.[papel];
  return { estado: p?.estado ?? "pendente", texto: p?.texto ?? "" };
}

export function todosFinalizados(c: Controle | null | undefined, hoje: string) {
  return PAPEIS[situacaoDe(c)].every((p) => estadoDe(c, p, hoje).estado === "finalizado");
}

/** Aplica uma mudança localmente (mesma regra da função ccg_controle do banco). */
export function aplicarControle(
  c: Controle | null | undefined,
  hoje: string,
  mud: { situacao?: Situacao; papel?: PapelId; estado?: Estado; texto?: string }
): Controle {
  let n: Controle = c && c.dia === hoje ? { ...c, papeis: { ...(c.papeis ?? {}) } } : { situacao: situacaoDe(c), dia: hoje, papeis: {} };
  if (mud.situacao) n = { ...n, situacao: mud.situacao };
  if (mud.papel) {
    const papeis = { ...(n.papeis ?? {}) };
    if (!mud.estado || mud.estado === "pendente") delete papeis[mud.papel];
    else papeis[mud.papel] = { estado: mud.estado, texto: (mud.texto ?? "").slice(0, 60) };
    n = { ...n, papeis };
  }
  return n;
}
