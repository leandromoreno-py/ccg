/* Formulário de alta do CCG (cirurgia ginecológica — modelos do EnfGin).
   Tudo que é texto clínico fica em regras.ts; aqui só os tipos e os rótulos dos botões. */

export type Procedimento = "geral" | "pos_caf" | "histerectomia_abd" | "histerectomia_vag" | "histeroscopia";

export type AntibioticoPadrao = "cefadroxila" | "cefalexina" | "ciprofloxacino" | "metronidazol";

/** Documentos/encaminhamentos opcionais (caixas de seleção). */
export type Encaminhamento = "histopatologico" | "pontos" | "ptgi" | "planejamento" | "humi" | "dieta";

export const DIAS_ATESTADO = [7, 14, 15, 30, 45, 60] as const;

/** Vias sugeridas (o campo aceita qualquer texto). */
export const VIAS = [
  "USO ORAL",
  "USO SUBCUTÂNEO",
  "USO INTRAMUSCULAR",
  "USO INTRAVENOSO",
  "USO INJETÁVEL",
  "USO TÓPICO",
  "USO VAGINAL",
  "USO RETAL",
  "USO OFTÁLMICO",
  "USO INALATÓRIO",
];

export type ItemReceita = {
  uid: string;
  /** Marca itens do modelo (ex.: "analgesico", "silicare", "levotiroxina"), para as regras os encontrarem. */
  tag?: string;
  nome: string;
  quantidade: string;
  posologia: string;
  /** Caixa de seleção: desmarcado = fica na lista, mas não vai para o documento. Ausente = marcado. */
  ativo?: boolean;
};

export type FormAlta = {
  nome: string;
  prontuario: string;
  dataInternacao: string; // dd/mm/aaaa
  procedimento: Procedimento | null;
  /** Só no Pós-CAF: acrescenta Ktriz Gino e Promestrieno */
  posMenopausa: boolean;
  alergiaDipirona: boolean;
  /** Receita de sintomáticos (cada item com caixa de seleção) */
  receita: ItemReceita[];
  /** Atestado médico: dias de afastamento (null = sem atestado) */
  atestadoDias: number | null;
  cpf: string;
  /** "N84.0 Pólipo do corpo do útero" */
  cid: string;
  /** Antibióticos do modelo (podem ser combinados); saem em 2 vias */
  antibioticos: AntibioticoPadrao[];
  /** Antibiótico personalizado: via + itens (medicação, posologia, quantidade); null = desligado */
  antibioticoLivre: FolhaParte | null;
  encaminhamentos: Encaminhamento[];
  /** Medicações de uso contínuo (opcional): lista do modelo com caixa de seleção */
  usoContinuo: ItemReceita[];
  /** Receituários extras: cada um com sua via e sua lista de medicamentos. */
  folhasParte: FolhaParte[];
  /** Receituários livres: título (ex.: "USO ORAL") + texto. */
  livres: ReceituarioLivre[];
  /** Receituário de controle especial (formulário FOR.GAS.795): 2 vias */
  controleEspecial: FolhaParte[];
  /** Destaques curtos da paciente (ex.: HPP, DIU) */
  destaques: Destaque[];
  /** Evolução do dia (texto livre, só para editar e consultar) */
  evolucao: string;
};

export type Destaque = { uid: string; texto: string; cor: string };
export type FolhaParte = { uid: string; via: string; itens: ItemReceita[] };
export type ReceituarioLivre = { uid: string; titulo: string; texto: string };

export const ROTULOS = {
  procedimento: {
    geral: "Modelo geral",
    pos_caf: "Pós-CAF",
    histerectomia_abd: "Histerectomia abdominal / Miomectomia / Salpingectomia",
    histerectomia_vag: "Histerectomia vaginal / Colpoperineoplastia",
    histeroscopia: "Histeroscopia",
  } satisfies Record<Procedimento, string>,
  encaminhamento: {
    histopatologico: "Histopatológico",
    pontos: "Ambulatório de pós-op · retirada de pontos",
    ptgi: "Retorno no ambulatório de PTGI",
    planejamento: "Planejamento familiar",
    humi: "Marcação de consulta HUMI",
    dieta: "Orientações dietéticas e comportamentais",
  } satisfies Record<Encaminhamento, string>,
};
