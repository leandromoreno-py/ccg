-- CCG · categorias (situação da paciente) com cor escolhida pelo usuário.
-- O hex é guardado como digitado; o contraste é corrigido na hora de desenhar (src/lib/contrast.ts).

create table if not exists public.categorias (
  id        uuid primary key default gen_random_uuid(),
  nome      text not null check (char_length(nome) between 1 and 80),   -- por extenso
  curto     text not null check (char_length(curto) between 1 and 20),  -- cabe no chip
  cor       text not null check (cor ~ '^#[0-9A-Fa-f]{6}$'),
  ordem     int  not null default 0,
  alta      boolean not null default false,  -- categoria de alta: situação do controle = ALTA
  criado_em timestamptz not null default now()
);
alter table public.categorias enable row level security;
create policy "uso livre" on public.categorias for all to anon, authenticated using (true) with check (true);
grant select, insert, update, delete on public.categorias to anon, authenticated;

-- A categoria fica na PACIENTE (a divisão é que fica no leito).
alter table public.pacientes
  add column if not exists categoria_id uuid references public.categorias(id) on delete set null;
create index if not exists pacientes_categoria_idx on public.pacientes(categoria_id);

insert into public.categorias (ordem, curto, nome, cor, alta) values
  (1, 'Pré-op',          'Pré-operatório',                                            '#7C3AED', false),
  (2, 'Pós-op',          'Pós-operatório',                                            '#0F766E', false),
  (3, 'Complicação',     'Complicação / internação prolongada',                       '#B91C1C', false),
  (4, 'Outras clínicas', 'Hosp. da Mulher / Cirurgia geral / Dutra / Clínica médica', '#8D6E63', false),
  (5, 'Puerp./EGAR',     'Puerpério / EGAR',                                          '#C2185B', false),
  (6, 'Alta',            'Alta',                                                      '#475569', true);

alter publication supabase_realtime add table public.categorias;
