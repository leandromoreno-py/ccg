-- CCG · banco consolidado (herdado do ALCON 0001–0006, já no estado final).
-- Uso livre, sem login: quem protege os dados é o RLS + a ausência de DELETE em pacientes.

-- Pacientes -------------------------------------------------------------------
create table if not exists public.pacientes (
  id              uuid primary key default gen_random_uuid(),
  leito           text not null,
  prontuario      text not null unique,          -- identidade da paciente
  nome            text not null,
  ativo           boolean not null default true,  -- false = saiu do quadro
  admitido_em     timestamptz not null default now(),
  alta_em         timestamptz,
  atualizado_em   timestamptz not null default now(),
  atualizado_por  uuid references auth.users (id) default auth.uid(),
  data_internacao date,
  alta_dados      jsonb,        -- rascunho completo da alta (formulário + edições)
  alta_emitida_em timestamptz,  -- quando os documentos foram impressos
  controle        jsonb,        -- situação + papéis do dia
  dados_extras    jsonb         -- dados do E-Quali (CNS, nascimento, mãe…)
);
create index if not exists pacientes_ativo_idx on public.pacientes (ativo);

create or replace function public.pacientes_touch()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.atualizado_em := now();
  new.atualizado_por := auth.uid();
  return new;
end; $$;
drop trigger if exists pacientes_touch on public.pacientes;
create trigger pacientes_touch before update on public.pacientes
  for each row execute function public.pacientes_touch();

alter table public.pacientes enable row level security;
create policy "uso livre: ler" on public.pacientes
  for select to anon, authenticated using (true);
create policy "uso livre: admitir" on public.pacientes
  for insert to anon, authenticated with check (true);
create policy "uso livre: atualizar" on public.pacientes
  for update to anon, authenticated using (true) with check (true);
grant select, insert, update on public.pacientes to anon, authenticated;
-- Sem policy/grant de DELETE: ninguém apaga pacientes pelo site.

-- Controle de papéis (atômico; reinicia à meia-noite de Fortaleza) -------------
create or replace function public.ccg_controle(
  p_id uuid, p_situacao text default null, p_papel text default null,
  p_estado text default null, p_texto text default null
) returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  hoje text := to_char((now() at time zone 'America/Fortaleza')::date, 'YYYY-MM-DD');
  c jsonb;
begin
  if p_situacao is not null and p_situacao not in ('internado','alta') then
    raise exception 'situação inválida: %', p_situacao; end if;
  if p_papel is not null and p_papel not in ('evolucao','prescricao','papeis_alta','sumario_cardex') then
    raise exception 'papel inválido: %', p_papel; end if;
  if p_estado is not null and p_estado not in ('pendente','impresso','finalizado','outro') then
    raise exception 'estado inválido: %', p_estado; end if;

  select coalesce(controle,'{}'::jsonb) into c from public.pacientes where id = p_id for update;
  if not found then return null; end if;

  if coalesce(c->>'dia','') <> hoje then
    c := jsonb_build_object('situacao', coalesce(c->>'situacao','internado'), 'dia', hoje, 'papeis','{}'::jsonb);
  end if;
  c := c || jsonb_build_object('papeis', coalesce(c->'papeis','{}'::jsonb));
  if p_situacao is not null then c := jsonb_set(c,'{situacao}',to_jsonb(p_situacao)); end if;
  if p_papel is not null then
    if p_estado is null or p_estado = 'pendente' then
      c := c #- array['papeis', p_papel];
    else
      c := jsonb_set(c, array['papeis', p_papel],
           jsonb_build_object('estado', p_estado, 'texto', left(coalesce(p_texto,''),60)));
    end if;
  end if;
  update public.pacientes set controle = c where id = p_id;
  return c;
end; $$;
grant execute on function public.ccg_controle(uuid,text,text,text,text) to anon, authenticated;

-- Divisão dos leitos (fica no LEITO, não na paciente) --------------------------
create table if not exists public.responsaveis (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (char_length(nome) between 1 and 40),
  cor  text not null check (cor ~ '^#[0-9A-Fa-f]{6}$'),
  criado_em timestamptz not null default now()
);
create table if not exists public.divisao_leitos (
  leito text primary key,
  responsavel_id uuid not null references public.responsaveis(id) on delete cascade,
  atualizado_em timestamptz not null default now()
);
create index if not exists divisao_leitos_resp_idx on public.divisao_leitos(responsavel_id);
alter table public.responsaveis   enable row level security;
alter table public.divisao_leitos enable row level security;
create policy "uso livre" on public.responsaveis   for all to anon, authenticated using (true) with check (true);
create policy "uso livre" on public.divisao_leitos for all to anon, authenticated using (true) with check (true);
grant select, insert, update, delete on public.responsaveis   to anon, authenticated;
grant select, insert, update, delete on public.divisao_leitos to anon, authenticated;

alter publication supabase_realtime add table public.pacientes;
alter publication supabase_realtime add table public.responsaveis;
alter publication supabase_realtime add table public.divisao_leitos;
