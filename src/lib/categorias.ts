/* Categorias (situação da paciente) com cor escolhida pelo usuário.
   A cor entra em TRÊS lugares, em três intensidades — nunca preenchendo a linha:
     barra lateral de 5 px (≥ 3:1) · chip com o nome curto (texto ≥ 4,5:1) · fundo da linha tingido a 9 %.
   Pintar a linha com a cor saturada derruba o contraste e esconde os alertas (ver CLAUDE.md). */

export type Categoria = {
  id: string;
  /** nome por extenso: título ao passar o mouse, confirmações, configuração */
  nome: string;
  /** sigla curta que cabe no chip da linha */
  curto: string;
  cor: string;
  ordem: number;
  /** categoria de alta: põe a situação do controle em ALTA */
  alta: boolean;
};

/** Padrão do CCG. Sem azul (marca) e sem âmbar/laranja (alertas). */
export const CATEGORIAS_PADRAO: Omit<Categoria, "id">[] = [
  { ordem: 1, curto: "Pré-op", nome: "Pré-operatório", cor: "#7C3AED", alta: false },
  { ordem: 2, curto: "Pós-op", nome: "Pós-operatório", cor: "#0F766E", alta: false },
  { ordem: 3, curto: "Complicação", nome: "Complicação / internação prolongada", cor: "#B91C1C", alta: false },
  { ordem: 4, curto: "Outras clínicas", nome: "Hosp. da Mulher / Cirurgia geral / Dutra / Clínica médica", cor: "#8D6E63", alta: false },
  { ordem: 5, curto: "Puerp./EGAR", nome: "Puerpério / EGAR", cor: "#C2185B", alta: false },
  { ordem: 6, curto: "Alta", nome: "Alta", cor: "#475569", alta: true },
];

/** Cor neutra para quem ainda não tem categoria. */
export const SEM_CATEGORIA = "#9CA3AF";
