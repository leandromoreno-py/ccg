"use client";

import { useEffect, useMemo, useState } from "react";
import { arquivo } from "@/lib/caminho";
import { semAcento } from "@/lib/equali/formularios";

/* ---------- Busca de CID-10 (lista enviada pelo usuário, carregada só quando usada) ---------- */
let CID_CACHE: [string, string][] | null = null;

export default function BuscaCid({ valor, aoMudar }: { valor: string; aoMudar: (v: string) => void }) {
  const [lista, setLista] = useState<[string, string][] | null>(CID_CACHE);
  const [q, setQ] = useState("");
  const [aberto, setAberto] = useState(false);

  useEffect(() => {
    if (CID_CACHE) return;
    fetch(arquivo("/equali/cid10.json"))
      .then((r) => r.json())
      .then((d: [string, string][]) => {
        CID_CACHE = d;
        setLista(d);
      })
      .catch(() => setLista([]));
  }, []);

  const sugestoes = useMemo(() => {
    if (!lista) return [];
    const termos = semAcento(q.trim()).split(/\s+/).filter(Boolean);
    if (!termos.length) return [];
    const codigo = q.trim().toUpperCase().replace(/\s/g, "");
    const cod = codigo.replace(".", "");
    const frase = termos.join(" ");
    const pontos = ([c, d]: [string, string]) => {
      const dd = semAcento(d);
      if (c.replace(".", "").startsWith(cod)) return 0;
      if (dd.startsWith(frase)) return 1;
      if (dd.includes(frase)) return 2;
      return 3;
    };
    return lista
      .filter(([c, d]) => c.replace(".", "").startsWith(cod) || termos.every((t) => semAcento(`${c} ${d}`).includes(t)))
      .map((x, i) => ({ x, i, p: pontos(x) }))
      .sort((a, b) => a.p - b.p || a.i - b.i)
      .slice(0, 40)
      .map((o) => o.x);
  }, [lista, q]);

  return (
    <span className="block">
      {valor && (
        <span className="mb-2 flex items-center gap-2 rounded-lg border-2 border-humi-650 bg-humi-50 px-3 py-2 text-sm">
          <b className="text-humi-750">{valor.split(" ")[0]}</b>
          <span className="truncate">{valor.split(" ").slice(1).join(" ")}</span>
          <button type="button" onClick={() => aoMudar("")} className="ml-auto text-slate-400 hover:text-red-600">
            ✕
          </button>
        </span>
      )}
      <input
        className="inp"
        value={q}
        placeholder={lista ? "🔎 Digite um sintoma, diagnóstico ou código (ex.: hemorragia pós, O72)" : "Carregando lista CID-10…"}
        onChange={(e) => {
          setQ(e.target.value);
          setAberto(true);
        }}
        onFocus={() => setAberto(true)}
      />
      {aberto && sugestoes.length > 0 && (
        <span className="mt-1 block max-h-64 overflow-y-auto rounded-lg border border-humi-600 bg-white shadow-lg">
          {sugestoes.map(([c, d]) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                aoMudar(`${c} ${d}`);
                setQ("");
                setAberto(false);
              }}
              className={`flex w-full gap-3 border-t border-slate-100 px-3 py-1.5 text-left text-[13px] hover:bg-humi-50 ${c.length === 3 ? "font-semibold" : ""}`}
            >
              <b className="w-14 shrink-0 text-humi-750">{c}</b>
              {d}
            </button>
          ))}
        </span>
      )}
    </span>
  );
}
