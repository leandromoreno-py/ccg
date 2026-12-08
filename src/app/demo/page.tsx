import Painel from "@/components/Painel";
import { CATEGORIAS_PADRAO, type Categoria } from "@/lib/categorias";
import type { Responsavel } from "@/lib/divisao";
import type { Paciente } from "@/lib/types";

// Página de demonstração: dados fictícios, nada é salvo. Útil para testar, treinar e gravar vídeos.
const CATEGORIAS: Categoria[] = CATEGORIAS_PADRAO.map((c, i) => ({ ...c, id: `cat-${i + 1}` }));
const cat = (curto: string) => CATEGORIAS.find((c) => c.curto === curto)!.id;

const RESPONSAVEIS: Responsavel[] = [
  { id: "r1", nome: "Leandro Moreno", cor: "#0E7490" },
  { id: "r2", nome: "Ana Carvalho", cor: "#65A30D" },
  { id: "r3", nome: "Bia Souza", cor: "#A21CAF" },
];

const FICTICIAS: [string, string, string, string | null, string | null][] = [
  ["2301A", "1234567/8", "Fulana de Tal", "2026-12-06", cat("Pós-op")],
  ["2301B", "2345678/9", "Beltrana da Silva Souza", "2026-12-07", cat("Pré-op")],
  ["2302A", "3456789/0", "Ciclana Pereira Lima", "2026-11-24", cat("Complicação")],
  ["2302B", "4567890/1", "Maria Exemplo dos Santos", "2026-12-03", cat("Outras clínicas")],
  ["2303A", "5678901/2", "Joana Exemplo Rocha", "2026-12-05", cat("Puerp./EGAR")],
  ["2303B", "6789012/3", "Rita Fictícia Moura", "2026-12-04", cat("Alta")],
  ["2304A", "7890123/4", "Antônia Modelo Farias", "2026-12-07", null],
];

export default function Demo() {
  const pacientes: Paciente[] = FICTICIAS.map(([leito, prontuario, nome, di, categoria]) => ({
    id: prontuario,
    leito,
    prontuario,
    nome,
    ativo: true,
    admitido_em: "2026-12-01T08:00:00-03:00",
    atualizado_em: "2026-12-01T08:00:00-03:00",
    data_internacao: di,
    alta_dados: null,
    alta_emitida_em: null,
    categoria_id: categoria,
    // A categoria de alta e a situação ALTA andam juntas
    controle: categoria === cat("Alta") ? { situacao: "alta" } : null,
  }));
  return (
    <Painel
      pacientesIniciais={pacientes}
      erroInicial={null}
      usuario="demonstração"
      demo
      categoriasIniciais={CATEGORIAS}
      responsaveisIniciais={RESPONSAVEIS}
      divisaoInicial={{ "2301A": "r1", "2301B": "r1", "2302A": "r2", "2302B": "r2", "2303A": "r3", "2303B": "r3" }}
    />
  );
}
