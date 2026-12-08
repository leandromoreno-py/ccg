"use client";

import { useEffect, useRef, useState } from "react";
import { estiloDe } from "@/lib/contrast";
import { SEM_CATEGORIA, type Categoria } from "@/lib/categorias";

type Props = {
  categorias: Categoria[];
  atual: Categoria | null;
  aoEscolher: (id: string | null) => void;
  desativado?: boolean;
};

/** Chip da categoria na linha (nome curto; o extenso no título). Clicar abre o menu para trocar. */
export default function SeletorCategoria({ categorias, atual, aoEscolher, desativado }: Props) {
  const [aberto, setAberto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const e = estiloDe(atual?.cor ?? SEM_CATEGORIA);

  useEffect(() => {
    if (!aberto) return;
    const fora = (ev: MouseEvent) => ref.current && !ref.current.contains(ev.target as Node) && setAberto(false);
    const esc = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") {
        ev.stopPropagation();
        setAberto(false);
      }
    };
    document.addEventListener("mousedown", fora);
    document.addEventListener("keydown", esc, true);
    return () => {
      document.removeEventListener("mousedown", fora);
      document.removeEventListener("keydown", esc, true);
    };
  }, [aberto]);

  return (
    <div ref={ref} className="relative inline-block" onClick={(ev) => ev.stopPropagation()} onMouseDown={(ev) => ev.stopPropagation()}>
      <button
        type="button"
        disabled={desativado}
        onClick={() => setAberto((a) => !a)}
        title={atual ? `Categoria: ${atual.nome} — clique para trocar` : "Sem categoria — clique para escolher"}
        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] leading-5 font-semibold whitespace-nowrap ${
          atual ? "" : "border border-dashed border-slate-400"
        }`}
        style={atual ? { backgroundColor: e.chipBg, color: e.texto } : { color: "#475569" }}
      >
        {atual ? atual.curto : "Sem categoria"}
        <span className="text-[9px] opacity-60">▾</span>
      </button>
      {aberto && (
        <div className="absolute top-full left-0 z-30 mt-1.5 w-72 rounded-xl border border-slate-200 bg-white p-1.5 text-sm shadow-[0_12px_32px_rgba(12,24,39,0.18)]">
          <p className="px-2 pt-1.5 pb-1 text-[10.5px] font-bold tracking-wider text-slate-500 uppercase">Categoria</p>
          {categorias.map((c) => {
            const ec = estiloDe(c.cor);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setAberto(false);
                  if (c.id !== atual?.id) aoEscolher(c.id);
                }}
                className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-humi-50 ${atual?.id === c.id ? "bg-humi-50" : ""}`}
              >
                <span className="h-5 w-1.5 shrink-0 rounded-sm" style={{ backgroundColor: ec.barra }} />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-humi-950">{c.curto}</span>
                  {c.nome !== c.curto && <span className="block truncate text-xs text-slate-600">{c.nome}</span>}
                </span>
                {c.alta && <span className="shrink-0 text-[10px] font-bold text-slate-600">→ ALTA</span>}
                {atual?.id === c.id && <span className="shrink-0 text-humi-650">✓</span>}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setAberto(false);
              if (atual) aoEscolher(null);
            }}
            className="mt-1 flex w-full items-center gap-2 rounded-lg border-t border-slate-100 px-2 py-1.5 text-left text-slate-600 hover:bg-humi-50"
          >
            <span className="h-5 w-1.5 shrink-0 rounded-sm border border-dashed border-slate-400" />
            Sem categoria
            {!atual && <span className="ml-auto text-humi-650">✓</span>}
          </button>
        </div>
      )}
    </div>
  );
}
