import type { AntibioticoPadrao, Encaminhamento, FolhaParte, FormAlta, ItemReceita, Procedimento, ReceituarioLivre } from "./tipos";

/* ============================================================
 * Modelos de texto e regras de geração dos documentos de alta do CCG
 * (modelos do EnfGin). Todo texto clínico fica neste arquivo, para
 * ajustar sem mexer no visual.
 * ============================================================ */

let contador = 0;
export const novoUid = () => `i${Date.now().toString(36)}${(contador++).toString(36)}`;

const item = (tag: string | undefined, nome: string, quantidade: string, posologia: string, ativo = true): ItemReceita => ({
  uid: novoUid(),
  tag,
  nome,
  quantidade,
  posologia,
  ativo,
});

/* ------------------------- Receita de sintomáticos ------------------------- */

export function analgesico(alergiaDipirona: boolean): ItemReceita {
  return alergiaDipirona
    ? item("analgesico", "Paracetamol 750 mg", "1 Caixa", "Tomar 1 comprimido via oral de 6/6h, se dor.")
    : item("analgesico", "Dipirona 1 g", "1 Caixa", "Tomar 1 comprimido via oral de 6/6h, se dor.");
}

export function receitaPadrao(alergiaDipirona: boolean): ItemReceita[] {
  return [
    analgesico(alergiaDipirona),
    item("lactulose", "Lactulose", "1 Frasco", "Tomar 15 ml via oral de 8/8h, se constipação."),
    item("simeticona", "Simeticona 75 mg/ml", "1 Frasco", "Tomar 50 gotas via oral de 8/8h, se gases."),
    item("ondansetrona", "Ondansetrona 4 mg", "1 Caixa", "Tomar 1 comprimido via oral de 8/8h em caso de náuseas e vômitos."),
    item("silicare", "Silicare tape", "1 un", "Aplicar sob ferida operatória após retirada dos pontos."),
  ];
}

/** Troca o item marcado com `tag` mantendo a posição e a caixa de seleção (ou acrescenta, se não houver). */
export function trocarItem(lista: ItemReceita[], novo: ItemReceita): ItemReceita[] {
  const i = lista.findIndex((x) => x.tag === novo.tag);
  if (i === -1) return [...lista, novo];
  const copia = [...lista];
  copia[i] = { ...novo, ativo: lista[i].ativo };
  return copia;
}

export const marcado = (i: ItemReceita) => i.ativo !== false && i.nome.trim() !== "";

/* ------------------------- Antibióticos do modelo ------------------------- */

export const ANTIBIOTICOS: Record<AntibioticoPadrao, { nome: string; quantidade: string; posologia: string; resumo: string }> = {
  cefadroxila: { nome: "Cefadroxila 500 mg", quantidade: "10 comp", posologia: "Tomar 1 comprimido via oral de 12/12h por 5 dias.", resumo: "10 cp · 12/12h por 5 dias" },
  cefalexina: { nome: "Cefalexina 500 mg", quantidade: "28 comp", posologia: "Tomar 1 comprimido via oral de 6/6h por 7 dias.", resumo: "28 cp · 6/6h por 7 dias" },
  ciprofloxacino: { nome: "Ciprofloxacino 500 mg", quantidade: "14 comp", posologia: "Tomar 1 comprimido via oral de 12/12h por 7 dias.", resumo: "14 cp · 12/12h por 7 dias" },
  metronidazol: { nome: "Metronidazol 250 mg", quantidade: "28 comp", posologia: "Tomar 2 comprimidos via oral de 12/12h por 7 dias.", resumo: "28 cp · 2 cp 12/12h por 7 dias" },
};

/* ------------------------- Uso contínuo (opcional) ------------------------- */

/** Modelo de medicações de uso contínuo: começam desmarcadas; dose e horário editáveis. */
export function usoContinuoPadrao(): ItemReceita[] {
  const u = (tag: string, nome: string, posologia: string) => item(tag, nome, "Uso contínuo", posologia, false);
  return [
    u("levotiroxina", "Levotiroxina 100 mcg", "Tomar 1 comprimido via oral, 1 vez ao dia, pela manhã, em jejum (30 minutos antes do café da manhã)."),
    u("anlodipino", "Anlodipino 10 mg", "Tomar 1 comprimido via oral, 1 vez ao dia, pela manhã (08:00)."),
    u("losartana", "Losartana 50 mg", "Tomar 1 comprimido via oral de 12 em 12 horas (08:00 e 20:00)."),
    u("metformina", "Metformina 850 mg", "Tomar 1 comprimido via oral após o café da manhã (08:00) e após o jantar (19:00)."),
    u("dapagliflozina", "Dapagliflozina 10 mg", "Tomar 1 comprimido via oral pela manhã (07:30)."),
    u("aas", "AAS 100 mg", "Tomar 1 comprimido via oral, 1 vez ao dia, após o almoço (12:00)."),
  ];
}

/* ------------------------- Procedimentos (modelos do EnfGin) ------------------------- */

/** O que cada procedimento já deixa marcado (tudo pode ser desmarcado). */
export const PADRAO_PROCEDIMENTO: Record<Procedimento, { encaminhamentos: Encaminhamento[]; atestadoDias: number | null }> = {
  geral: { encaminhamentos: ["pontos", "histopatologico", "dieta"], atestadoDias: null },
  pos_caf: { encaminhamentos: ["ptgi", "histopatologico", "dieta"], atestadoDias: null },
  histerectomia_abd: { encaminhamentos: ["pontos", "histopatologico", "humi", "dieta"], atestadoDias: 30 },
  histerectomia_vag: { encaminhamentos: ["histopatologico", "dieta"], atestadoDias: null },
  histeroscopia: { encaminhamentos: ["histopatologico", "dieta"], atestadoDias: null },
};

/** Ao escolher o procedimento: marca os encaminhamentos do modelo (mantém o planejamento familiar), o atestado
 *  sugerido (se ainda não escolhido) e o Silicare só quando há pontos a retirar. */
export function aplicarProcedimento(f: FormAlta, p: Procedimento | null): FormAlta {
  if (!p) return { ...f, procedimento: null, posMenopausa: false };
  const padrao = PADRAO_PROCEDIMENTO[p];
  const encaminhamentos = [...padrao.encaminhamentos, ...(f.encaminhamentos.includes("planejamento") ? (["planejamento"] as const) : [])];
  const comPontos = padrao.encaminhamentos.includes("pontos");
  return {
    ...f,
    procedimento: p,
    posMenopausa: p === "pos_caf" ? f.posMenopausa : false,
    encaminhamentos,
    atestadoDias: f.atestadoDias ?? padrao.atestadoDias,
    receita: f.receita.map((i) => (i.tag === "silicare" ? { ...i, ativo: comPontos } : i)),
  };
}

export function formInicial(p: { nome: string; prontuario: string; dataInternacao?: string | null }): FormAlta {
  return {
    nome: p.nome,
    prontuario: p.prontuario,
    dataInternacao: p.dataInternacao ?? "",
    procedimento: null,
    posMenopausa: false,
    alergiaDipirona: false,
    receita: receitaPadrao(false),
    atestadoDias: null,
    cpf: "",
    cid: "",
    antibioticos: [],
    antibioticoLivre: null,
    encaminhamentos: [],
    usoContinuo: usoContinuoPadrao(),
    folhasParte: [],
    livres: [],
    controleEspecial: [],
    destaques: [],
    evolucao: "",
  };
}

export const novaFolhaParte = (via = "USO ORAL"): FolhaParte => ({
  uid: novoUid(),
  via,
  itens: [{ uid: novoUid(), nome: "", quantidade: "", posologia: "" }],
});

export const novoLivre = (): ReceituarioLivre => ({ uid: novoUid(), titulo: "", texto: "" });

/** Converte rascunhos salvos em versões anteriores (inclusive o formulário obstétrico herdado do ALCON). */
export function migrarForm(base: FormAlta, salvo: Record<string, unknown> | null): FormAlta {
  if (!salvo) return base;
  const s = salvo as Partial<FormAlta> & Record<string, unknown>;
  const lista = <T,>(v: unknown, padrao: T[]): T[] => (Array.isArray(v) ? (v as T[]) : padrao);
  const f: FormAlta = {
    ...base,
    procedimento: typeof s.procedimento === "string" ? (s.procedimento as Procedimento) : null,
    posMenopausa: s.posMenopausa === true,
    alergiaDipirona: s.alergiaDipirona === true,
    // Receita do formato antigo (ferro, dimeticona, ibuprofeno) não serve: volta para a nova padrão
    receita: typeof s.procedimento === "string" || Array.isArray(s.encaminhamentos) ? lista(s.receita, base.receita) : receitaPadrao(s.alergiaDipirona === true),
    atestadoDias: typeof s.atestadoDias === "number" ? s.atestadoDias : null,
    cpf: typeof s.cpf === "string" ? s.cpf : "",
    cid: typeof s.cid === "string" ? s.cid : "",
    antibioticos: lista<AntibioticoPadrao>(s.antibioticos, []).filter((a) => typeof a === "string" && a in ANTIBIOTICOS),
    antibioticoLivre: s.antibioticoLivre && typeof s.antibioticoLivre === "object" ? (s.antibioticoLivre as FolhaParte) : null,
    encaminhamentos: lista<Encaminhamento>(s.encaminhamentos, []),
    usoContinuo: lista(s.usoContinuo, base.usoContinuo),
    folhasParte: lista(s.folhasParte, []),
    livres: lista(s.livres, []),
    controleEspecial: lista(s.controleEspecial, []),
    destaques: lista(s.destaques, []),
    evolucao: typeof s.evolucao === "string" ? s.evolucao : "",
  };
  // Antibióticos do formato antigo (lista de receituários) viram o personalizado
  const antigos = Array.isArray(s.antibioticos) ? (s.antibioticos as unknown[]).filter((a): a is FolhaParte => !!a && typeof a === "object") : [];
  if (antigos.length && !f.antibioticoLivre) f.antibioticoLivre = { ...antigos[0], itens: antigos.flatMap((a) => a.itens ?? []) };
  return f;
}

/* ------------------------- Datas ------------------------- */

/** dd/mm/aaaa + n dias (fuso do navegador). Devolve "" se a data não for válida. */
export function somarDias(br: string, n: number): string {
  const m = br.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return "";
  const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]) + n);
  return d.toLocaleDateString("pt-BR");
}

/* ------------------------- Documentos ------------------------- */

export type ItemImpresso = { nome: string; quantidade: string; posologia: string };

export type Bloco =
  | { t: "p"; texto: string; negrito?: boolean; italico?: boolean; centro?: boolean; grande?: boolean; sublinhado?: boolean; justificado?: boolean; /** 11 pt, para folhas de orientação longas */ pequeno?: boolean }
  | { t: "via"; texto: string }
  | { t: "itens"; itens: ItemImpresso[] }
  | { t: "lista"; itens: string[] }
  | { t: "espaco" };

export type Documento =
  | {
      kind: "folha";
      id: string;
      rotulo: string;
      titulo: string | null;
      mostrarNome: boolean;
      blocos: Bloco[];
      fecho?: string;
    }
  | { kind: "canhoto"; id: string; rotulo: string; /** texto do canto esquerdo (o modelo original diz PUERPÉRIO) */ setor?: string }
  | { kind: "controle"; id: string; rotulo: string; via: string; itens: ItemImpresso[] }
  | { kind: "mrpa"; id: string; rotulo: string }
  | { kind: "glicemia"; id: string; rotulo: string };


const RECEITUARIO = "RECEITUÁRIO MÉDICO";
const HOJE = "[HOJE]"; // vira a data do dia na folha (sempre atual, mesmo em folhas editadas)

const receita = (id: string, rotulo: string, blocos: Bloco[]): Documento => ({
  kind: "folha",
  id,
  rotulo,
  titulo: RECEITUARIO,
  mostrarNome: true,
  blocos,
});

const destaque = (texto: string): Bloco => ({ t: "p", texto, negrito: true, italico: true, centro: true });
const limpa = (i: ItemReceita): ItemImpresso => ({ nome: i.nome, quantidade: i.quantidade, posologia: i.posologia });

const ORIENTACOES_DIETA = [
  "Aumentar gradualmente o consumo de fibras na alimentação. Priorizar frutas com maior teor de fibras, como mamão, ameixa, laranja com bagaço, kiwi, pera e maçã com casca.",
  "Consumir verduras e legumes diariamente, preferencialmente em mais de uma refeição.",
  "Incluir fontes de fibras como aveia, chia e linhaça. Preferir cereais e alimentos integrais, como arroz integral, aveia e pães integrais, conforme tolerância.",
  "Aumentar a ingestão de água, distribuindo o consumo ao longo do dia. O aumento de fibras deve ser acompanhado de boa hidratação.",
  "Evitar ou reduzir carne vermelha, priorizando peixe, frango, ovos e outras fontes de proteína.",
  "Evitar leite e derivados, conforme orientação. Evitar temporariamente o feijão.",
  "Reduzir o consumo de frituras, alimentos muito gordurosos, ultraprocessados e excesso de carboidratos refinados.",
  "Evitar excesso de alimentos que podem favorecer a constipação, como arroz branco, massas e pães refinados, dando preferência às versões integrais.",
  "Realizar deambulação/caminhadas diariamente.",
];

export function gerarDocumentos(f: FormAlta): Documento[] {
  const docs: Documento[] = [];
  const nome = f.nome.toUpperCase();
  const pront = f.prontuario;
  const caf = f.procedimento === "pos_caf";
  const enc = new Set(f.encaminhamentos);

  // 1. Receita de sintomáticos (só os itens marcados)
  const itens = f.receita.filter(marcado);
  if (itens.length) docs.push(receita("receita", "Receita de sintomáticos", [{ t: "itens", itens: itens.map(limpa) }]));

  // 1b. Pós-CAF em pós-menopausada: uso vaginal
  if (caf && f.posMenopausa) {
    docs.push(
      receita("caf-vaginal", "Pós-CAF · uso vaginal", [
        { t: "via", texto: "USO VAGINAL" },
        {
          t: "itens",
          itens: [
            { nome: "Ktriz Gino", quantidade: "1 tubo", posologia: "Usar 1 aplicador vaginal à noite, antes de dormir, por 6 dias." },
            {
              nome: "Promestrieno",
              quantidade: "1 tubo",
              posologia:
                "Usar 1 aplicador vaginal à noite, antes de dormir, até o dia do retorno (não colocar o aplicador inteiro na vagina). Após este período, continuar usando 3 vezes por semana (às segundas, quartas e quintas) até completar 2 meses da cirurgia.",
            },
          ],
        },
      ])
    );
  }

  // 2. Atestado médico (dias + CID)
  if (f.atestadoDias) {
    const cpf = f.cpf.trim() || "___.___.___-__";
    const internacao = f.dataInternacao || "___/___/_____";
    const cid = f.cid.trim().split(" ")[0] || "________";
    docs.push({
      kind: "folha",
      id: "atestado",
      rotulo: `Atestado médico · ${f.atestadoDias} dias`,
      titulo: "ATESTADO MÉDICO",
      mostrarNome: false,
      blocos: [
        { t: "espaco" },
        {
          t: "p",
          justificado: true,
          texto: `ATESTO PARA FINS TRABALHISTAS QUE **${nome}**, CPF: ${cpf}, DE REGISTRO HOSPITALAR Nº ${pront}, ESTEVE INTERNADA NESTA UNIDADE DE SAÚDE DO DIA ${internacao} AO DIA ${HOJE}, TENDO ALTA MÉDICA HOSPITALAR NA DATA ${HOJE}. NECESSITANDO DE **${f.atestadoDias} DIAS** DE AFASTAMENTO DE SUAS ATIVIDADES LABORAIS DEVIDO A AGRAVO DE SAÚDE E NECESSIDADE DE RECUPERAÇÃO.`,
        },
        { t: "espaco" },
        { t: "p", texto: `CID-10: **${cid}**` },
      ],
    });
  }

  // 3. Antibióticos do modelo + personalizado: cada receituário sai em 2 folhas idênticas
  const abPadrao = f.antibioticos.map((a) => ANTIBIOTICOS[a]).filter(Boolean);
  const livre = f.antibioticoLivre;
  const livreItens = livre ? livre.itens.filter(marcado) : [];
  const viaLivre = (livre?.via || "USO ORAL").toUpperCase();
  const grupos: { via: string; itens: ItemImpresso[] }[] = [];
  if (abPadrao.length) grupos.push({ via: "USO ORAL", itens: abPadrao.map(({ nome, quantidade, posologia }) => ({ nome, quantidade, posologia })) });
  if (livreItens.length) {
    const g = grupos.find((x) => x.via === viaLivre);
    if (g) g.itens.push(...livreItens.map(limpa));
    else grupos.push({ via: viaLivre, itens: livreItens.map(limpa) });
  }
  grupos.forEach((g, i) =>
    [1, 2].forEach((n) => docs.push(receita(`antibiotico-${i}-${n}`, `Antibiótico · ${g.via} (${n}/2)`, [{ t: "via", texto: g.via }, { t: "itens", itens: g.itens }])))
  );

  // 4. Uso contínuo (opcional)
  const continuo = f.usoContinuo.filter(marcado);
  if (continuo.length) {
    docs.push(receita("uso-continuo", "Medicações de uso contínuo", [{ t: "via", texto: "USO ORAL (USO CONTÍNUO)" }, { t: "itens", itens: continuo.map(limpa) }]));
  }

  // 5. Encaminhamentos e orientações
  if (enc.has("histopatologico")) {
    docs.push(
      receita("histopatologico", "Histopatológico", [
        { t: "espaco" },
        {
          t: "p",
          texto: caf
            ? "BUSCAR RESULTADO DE HISTOPATOLÓGICO (BIÓPSIA) NO SETOR DE PATOLOGIA DO HOSPITAL PRESIDENTE DUTRA EM 30 A 40 DIAS E LEVAR EM CONSULTA MÉDICA NO AMBULATÓRIO DE PTGI (AGENDAR NO AMBULATÓRIO)."
            : "BUSCAR RESULTADO DE HISTOPATOLÓGICO NO SETOR DE PATOLOGIA DO HOSPITAL PRESIDENTE DUTRA EM 40 DIAS E LEVAR EM CONSULTA MÉDICA NO AMBULATÓRIO DE PÓS-OPERATÓRIO (NECESSITA DE AGENDAMENTO).",
          negrito: true,
          centro: true,
          grande: true,
        },
        { t: "p", texto: "(LEVAR RG)", negrito: true, centro: true, grande: true },
        { t: "p", texto: "TELEFONE PARA CONTATO: 2109-1054", negrito: true, centro: true },
      ])
    );
  }
  if (enc.has("pontos")) {
    docs.push(
      // Duas folhas: o encaminhamento ao ambulatório de pós-op e o da retirada de pontos com a enfermagem
      receita("pos-op", "Ambulatório de pós-operatório", [{ t: "espaco" }, destaque("ENCAMINHO AO AMBULATÓRIO DE PÓS-OPERATÓRIO. NECESSITA AGENDAR.")]),
      receita("pontos", "Retirada de pontos (10 dias)", [
        { t: "espaco" },
        destaque("ENCAMINHO AO AMBULATÓRIO PARA RETIRADA DE PONTOS EM 10 DIAS. RETORNO COM ENFERMAGEM — NECESSITA AGENDAR."),
      ])
    );
  }
  if (enc.has("ptgi") && caf) {
    docs.push(
      receita("ptgi", "Retorno no ambulatório de PTGI", [
        { t: "espaco" },
        destaque("ENCAMINHO AO AMBULATÓRIO DE PTGI PARA RETORNO EM 20 DIAS."),
        { t: "p", texto: "AGENDAR NO AMBULATÓRIO.", negrito: true, centro: true },
      ])
    );
  }
  if (enc.has("planejamento")) {
    docs.push(receita("planejamento", "Planejamento familiar", [{ t: "espaco" }, destaque("ENCAMINHO AO AMBULATÓRIO DE PLANEJAMENTO FAMILIAR.")]));
  }
  if (enc.has("humi")) docs.push({ kind: "canhoto", id: "canhoto", rotulo: "Canhoto de marcação HUMI", setor: "PÓS-OP" });
  if (enc.has("dieta")) {
    docs.push({
      kind: "folha",
      id: "dieta",
      rotulo: "Orientações dietéticas e comportamentais",
      titulo: "ORIENTAÇÕES DIETÉTICAS E COMPORTAMENTAIS",
      mostrarNome: true,
      blocos: ORIENTACOES_DIETA.map((t) => ({ t: "p", texto: `* ${t}`, justificado: true, pequeno: true }) as Bloco),
    });
  }

  // 6. Folhas à parte (uma por via)
  f.folhasParte.forEach((fp, i) => {
    const its = fp.itens.filter(marcado);
    if (!its.length) return;
    const via = (fp.via || "USO ORAL").toUpperCase();
    docs.push(receita(`folha-parte-${i}`, `Folha à parte · ${via}`, [{ t: "via", texto: via }, { t: "itens", itens: its.map(limpa) }]));
  });

  // 7. Controle especial: formulário oficial, 2 folhas idênticas por receituário
  f.controleEspecial.forEach((fp, i) => {
    const its = fp.itens.filter(marcado);
    if (!its.length) return;
    const via = (fp.via || "USO ORAL").toUpperCase();
    [1, 2].forEach((n) => docs.push({ kind: "controle", id: `controle-${i}-${n}`, rotulo: `Controle especial · ${via} (${n}/2)`, via, itens: its.map(limpa) }));
  });

  // 8. Receituários livres (título opcional + texto)
  f.livres.forEach((l, i) => {
    if (!l.texto.trim() && !l.titulo.trim()) return;
    const blocos: Bloco[] = [];
    if (l.titulo.trim()) blocos.push({ t: "via", texto: l.titulo.trim().toUpperCase() });
    l.texto.split(/\n/).forEach((linha) => blocos.push(linha.trim() ? { t: "p", texto: linha } : { t: "espaco" }));
    docs.push(receita(`livre-${i}`, l.titulo.trim() ? `Receituário livre · ${l.titulo.trim()}` : "Receituário livre", blocos));
  });

  return docs;
}

/* ------------------------- Texto da alta para o prontuário ------------------------- */

/** Monta o texto da alta (modelo do EnfGin do procedimento), conforme as opções marcadas. Para copiar no prontuário. */
export function textoProntuario(f: FormAlta, dataAlta: string): string {
  if (!f.procedimento) return "";
  const enc = new Set(f.encaminhamentos);
  const atestado = f.atestadoDias ? `- Forneço atestado médico de ${f.atestadoDias} dias` : "- Forneço atestado médico";
  const L: string[] = [];
  const histo40 =
    "- Oriento buscar resultado de histopatológico em setor de patologia do Dutra em 40 dias e levar em consulta médica no ambulatório de pós-operatório (NECESSITA DE AGENDAMENTO)";
  switch (f.procedimento) {
    case "geral":
      L.push("- Alta hospitalar com receita de sintomáticos", atestado, "- Oriento sobre cuidados pós-operatórios e retorno gradual às atividades diárias");
      if (enc.has("pontos")) L.push("- Oriento retorno ao ambulatório para retirada de pontos em 10 dias (RETORNO COM ENFERMAGEM - NECESSITA AGENDAR)");
      if (enc.has("histopatologico"))
        L.push("- Oriento buscar resultado de histopatológico em setor de patologia do Dutra em 40 dias e levar em consulta médica no ambulatório de pós-operatório");
      L.push("- Retorno ao HUMI em caso de intercorrências");
      break;
    case "pos_caf": {
      const retorno = somarDias(dataAlta, 20) || "xx/xx/xxxx";
      L.push(
        "- Alta hospitalar com receita de sintomáticos",
        atestado,
        "- Orientado sobre cuidados pós-operatórios e retorno gradual às atividades diárias: não realizar atividades diárias por 15 dias (sem cozinhar, lavar roupa e atividades diárias com esforço físico como abaixar-se, faxinar)",
        "- Orientado abstinência sexual por 45 dias (importante, não pode ter relação sexual)",
        "- Orientado sobre secreção e saída do gel férrico (pontos pretos), se sangramento retornar imediato"
      );
      if (enc.has("ptgi")) L.push(`- Oriento retorno em 20 dias (${retorno}) - ambulatório de PTGI (AGENDAR NO AMBULATÓRIO)`);
      if (enc.has("histopatologico"))
        L.push("- Oriento buscar resultado de histopatológico (biópsia) em setor de patologia do Dutra em 30 a 40 dias e levar em consulta médica no ambulatório de PTGI (AGENDAR NO AMBULATÓRIO)");
      L.push("- Retorno ao Hospital Universitário Unidade Materno Infantil (HUMI) em caso de intercorrências.");
      if (f.posMenopausa)
        L.push(
          "- Prescrevo Ktriz Gino - Usar 1 aplicador vaginal à noite, antes de dormir, por 6 dias",
          "- Prescrevo Promestrieno - Usar 1 aplicador vaginal à noite, antes de dormir, até o dia do retorno (não colocar o aplicador inteiro na vagina). Após este período, continuar usando 3 vezes por semana (às segundas, quartas e quintas) até completar 2 meses da cirurgia."
        );
      break;
    }
    case "histerectomia_abd":
      L.push("- ALTA hospitalar com receita de sintomáticos", atestado, "- Oriento sobre cuidados pós-operatórios e retorno gradual às atividades diárias");
      if (enc.has("pontos")) L.push("- Oriento retorno ao ambulatório de pós operatório para retirada de pontos em 10 dias (RETORNO COM ENFERMAGEM - NECESSITA AGENDAR)");
      if (enc.has("histopatologico")) L.push(histo40);
      L.push("- Retorno ao HUMI em caso de intercorrências");
      if (enc.has("humi")) L.push("- Encaminhamento ao ambulatório do hospital");
      break;
    case "histerectomia_vag":
    case "histeroscopia":
      L.push("- Alta hospitalar com receita de sintomáticos", atestado, "- Oriento sobre cuidados pós-operatórios e retorno gradual às atividades diárias");
      if (enc.has("histopatologico")) L.push(histo40);
      L.push("- Retorno ao HUMI em caso de intercorrências");
      break;
  }
  if (enc.has("planejamento")) L.push("- Encaminhamento ao ambulatório de planejamento familiar");
  return L.join("\n");
}

/** Data de hoje em dd/mm/aaaa (fuso do navegador). */
export function hoje() {
  return new Date().toLocaleDateString("pt-BR");
}

/** Aceita "12032025", "12/3/2025" etc. e devolve "12/03/2025" quando válido. */
export function normalizarData(v: string): string {
  const d = v.replace(/\D/g, "");
  if (d.length === 8) return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
  const m = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) return `${m[1].padStart(2, "0")}/${m[2].padStart(2, "0")}/${m[3]}`;
  return v;
}

export function isoParaBr(iso: string | null | undefined) {
  if (!iso) return "";
  const [a, m, d] = iso.slice(0, 10).split("-");
  return a && m && d ? `${d}/${m}/${a}` : "";
}

export function brParaIso(br: string): string | null {
  const m = br.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : null;
}
