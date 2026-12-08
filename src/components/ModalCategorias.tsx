"use client";

import { useEffect, useRef, useState } from "react";
import Modal from "./Modal";
import { estiloDe } from "@/lib/contrast";
import { CATEGORIAS_PADRAO, type Categoria } from "@/lib/categorias";

type Patch = Partial<Pick<Categoria, "nome" | "curto" | "cor" | "alta">>;

type Props = {
  categorias: Categoria[];
  /** quantas pacientes ativas há em cada categoria */
  contagem: (id: string) => number;
  aoFechar: () => void;
  aoSalvar: (id: string, patch: Patch) => Promise<void>;
  aoCriar: (c: { nome: string; curto: string; cor: string }) => Promise<void>;
  aoRemover: (id: string) => Promise<void>;
};

const HEX = /^#[0-9A-Fa-f]{6}$/;

/** Configurações › Categorias e cores. Aceita qualquer cor; o contraste é corrigido na hora de desenhar. */
export default function ModalCategorias({ categorias, contagem, aoFechar, aoSalvar, aoCriar, aoRemover }: Props) {
  const [novo, setNovo] = useState("");
  const [restaurando, setRestaurando] = useState(false);
  const padraoPorNome = new Map(CATEGORIAS_PADRAO.map((c) => [c.nome, c.cor]));
  const alteradas = categorias.filter((c) => padraoPorNome.has(c.nome) && padraoPorNome.get(c.nome)!.toUpperCase() !== c.cor.toUpperCase());

  async function criar(e: React.FormEvent) {
    e.preventDefault();
    const n = novo.trim();
    if (!n) return;
    const usadas = new Set(categorias.map((c) => c.cor.toUpperCase()));
    const sugestao = ["#0D9488", "#65A30D", "#A21CAF", "#57534E", "#9F1239", "#1E293B"].find((c) => !usadas.has(c)) ?? "#57534E";
    await aoCriar({ nome: n, curto: n.slice(0, 20), cor: sugestao });
    setNovo("");
  }

  async function restaurar() {
    setRestaurando(false);
    for (const c of alteradas) await aoSalvar(c.id, { cor: padraoPorNome.get(c.nome)! });
  }

  return (
    <Modal
      aberto
      aoFechar={aoFechar}
      largura="max-w-5xl"
      titulo={
        <div>
          <p className="text-xs text-slate-600">Configurações › Categorias</p>
          <h2 className="text-lg font-bold text-humi-950">Categorias e cores</h2>
        </div>
      }
    >
      <p className="mb-4 max-w-3xl text-sm text-slate-600">
        A cor identifica a categoria na <b>borda esquerda</b> da linha, no <b>chip</b> e no <b>fundo tingido a 9 %</b>. A linha nunca é preenchida com a cor
        saturada: isso derrubaria o contraste do texto e esconderia os alertas. Qualquer cor é aceita — se for clara ou escura demais, o desenho é ajustado
        só o necessário para continuar legível.
      </p>
      <div className="space-y-3">
        {categorias.map((c) => (
          <LinhaCategoria key={c.id} c={c} n={contagem(c.id)} aoSalvar={aoSalvar} aoRemover={aoRemover} />
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-end gap-3 border-t border-slate-200 pt-4">
        <form onSubmit={criar} className="flex min-w-0 flex-1 flex-wrap items-end gap-2">
          <label className="min-w-56 flex-1">
            <span className="mb-1 block text-xs font-semibold text-slate-600">Nova categoria</span>
            <input value={novo} onChange={(e) => setNovo(e.target.value)} maxLength={80} placeholder="Ex.: Observação clínica" className="inp" />
          </label>
          <button disabled={!novo.trim()} className="rounded-lg bg-humi-600 px-4 py-2 text-sm font-semibold text-white hover:bg-humi-650 disabled:opacity-40">
            Criar categoria
          </button>
        </form>
        {restaurando ? (
          <span className="flex items-center gap-2 text-sm">
            Voltar {alteradas.length} cor(es) ao padrão?
            <button onClick={() => setRestaurando(false)} className="rounded-md px-3 py-1.5 text-slate-700 hover:bg-slate-100">
              Cancelar
            </button>
            <button onClick={restaurar} className="rounded-md bg-humi-600 px-3 py-1.5 font-semibold text-white">
              Restaurar
            </button>
          </span>
        ) : (
          <button
            disabled={alteradas.length === 0}
            title={alteradas.length ? "" : "As cores já são as padrão"}
            onClick={() => setRestaurando(true)}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Restaurar cores padrão
          </button>
        )}
      </div>
    </Modal>
  );
}

function LinhaCategoria({ c, n, aoSalvar, aoRemover }: { c: Categoria; n: number; aoSalvar: Props["aoSalvar"]; aoRemover: Props["aoRemover"] }) {
  const [nome, setNome] = useState(c.nome);
  const [curto, setCurto] = useState(c.curto);
  const [cor, setCor] = useState(c.cor);
  const [hex, setHex] = useState(c.cor);
  const [removendo, setRemovendo] = useState(false);
  const salvo = useRef(c);

  // Quando outra pessoa muda a categoria (tempo real), o formulário acompanha.
  useEffect(() => {
    const t = setTimeout(() => {
      if (salvo.current.nome !== c.nome) setNome(c.nome);
      if (salvo.current.curto !== c.curto) setCurto(c.curto);
      if (salvo.current.cor !== c.cor) {
        setCor(c.cor);
        setHex(c.cor);
      }
      salvo.current = c;
    }, 0);
    return () => clearTimeout(t);
  }, [c]);

  // A cor grava sozinha (com pausa, para não gravar a cada movimento do seletor).
  useEffect(() => {
    if (cor.toUpperCase() === salvo.current.cor.toUpperCase() || !HEX.test(cor)) return;
    const t = setTimeout(() => {
      salvo.current = { ...salvo.current, cor };
      void aoSalvar(c.id, { cor });
    }, 400);
    return () => clearTimeout(t);
  }, [cor, c.id, aoSalvar]);

  function gravarTexto(campo: "nome" | "curto", v: string) {
    const t = v.trim();
    if (!t || t === salvo.current[campo]) {
      if (campo === "nome") setNome(salvo.current.nome);
      else setCurto(salvo.current.curto);
      return;
    }
    salvo.current = { ...salvo.current, [campo]: t };
    void aoSalvar(c.id, { [campo]: t });
  }

  const e = estiloDe(HEX.test(cor) ? cor : c.cor);
  const passa = e.contrasteTexto >= 4.5;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-4 rounded-xl border border-slate-200 p-4 lg:grid-cols-[minmax(0,1.1fr)_150px_minmax(0,1.5fr)_88px]">
      <div className="grid grid-cols-[minmax(0,1fr)_120px] gap-2">
        <label>
          <span className="mb-1 block text-xs font-semibold text-slate-600">Nome por extenso</span>
          <input value={nome} maxLength={80} onChange={(ev) => setNome(ev.target.value)} onBlur={() => gravarTexto("nome", nome)} className="inp" />
        </label>
        <label>
          <span className="mb-1 block text-xs font-semibold text-slate-600">No chip</span>
          <input value={curto} maxLength={20} onChange={(ev) => setCurto(ev.target.value)} onBlur={() => gravarTexto("curto", curto)} className="inp" />
        </label>
        <label className="col-span-2 flex items-center gap-2 text-xs text-slate-600">
          <input
            type="checkbox"
            className="h-4 w-4 accent-humi-600"
            checked={c.alta}
            onChange={(ev) => void aoSalvar(c.id, { alta: ev.target.checked })}
          />
          <span>
            Categoria de alta (põe o controle do dia em <b>ALTA</b>)
          </span>
        </label>
      </div>
      <label>
        <span className="mb-1 block text-xs font-semibold text-slate-600">Cor</span>
        <span className="flex items-center gap-2 rounded-lg border border-humi-200 bg-white px-2 py-1">
          <input
            type="color"
            value={HEX.test(cor) ? cor : "#000000"}
            onChange={(ev) => {
              setCor(ev.target.value.toUpperCase());
              setHex(ev.target.value.toUpperCase());
            }}
            className="h-7 w-8 shrink-0 cursor-pointer border-0 bg-transparent p-0"
            aria-label={`Cor de ${c.nome}`}
          />
          <input
            value={hex}
            maxLength={7}
            onChange={(ev) => {
              const v = ev.target.value.startsWith("#") ? ev.target.value : `#${ev.target.value}`;
              setHex(v);
              if (HEX.test(v)) setCor(v.toUpperCase());
            }}
            onBlur={() => setHex(cor)}
            className="num w-full min-w-0 border-0 font-mono text-sm outline-none"
            aria-label="Código da cor"
          />
        </span>
      </label>
      <div>
        <span className="mb-1 block text-xs font-semibold text-slate-600">Prévia da linha no quadro</span>
        <div className="flex items-center gap-3 rounded-lg px-3 py-2" style={{ borderLeft: `5px solid ${e.barra}`, background: e.linhaBg }}>
          <span className="flex h-10 min-w-14 flex-col items-center justify-center rounded-lg border-[1.5px] border-dashed border-slate-400 bg-white px-1.5 text-sm font-bold text-slate-700">
            2301A
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-humi-950 uppercase">Maria Clara S. Nunes</span>
            <span className="mt-0.5 flex items-center gap-1.5">
              <span className="rounded-full px-2 text-[11.5px] leading-5 font-semibold" style={{ backgroundColor: e.chipBg, color: e.texto }} title={nome}>
                {curto || "—"}
              </span>
              <span className="text-xs text-slate-600">int. 06/12</span>
            </span>
          </span>
        </div>
      </div>
      <div className="flex flex-col items-end gap-1 text-right">
        <span className="text-xs font-semibold text-slate-600">Contraste</span>
        <span className={`num text-base font-bold ${passa ? "text-ok-text" : "text-late-text"}`}>
          {passa ? "✓" : "⚠"} {e.contrasteTexto.toFixed(1).replace(".", ",")}:1
        </span>
        {removendo ? (
          <span className="flex gap-1">
            <button onClick={() => setRemovendo(false)} className="rounded px-1.5 text-xs text-slate-600 hover:bg-slate-100">
              não
            </button>
            <button onClick={() => void aoRemover(c.id)} className="rounded bg-red-600 px-1.5 text-xs font-semibold text-white">
              remover
            </button>
          </span>
        ) : (
          <button
            onClick={() => setRemovendo(true)}
            title={n ? `${n} paciente(s) nesta categoria ficarão sem categoria` : "Remover categoria"}
            className="text-xs text-slate-600 underline-offset-2 hover:text-red-700 hover:underline"
          >
            remover{n ? ` (${n})` : ""}
          </button>
        )}
      </div>
    </div>
  );
}
