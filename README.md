# CCG · Altas

Quadro de pacientes e gerador de documentos de alta do **CCG (HU-UFMA / HUMI)**.
Feito a partir do [ALCON](https://github.com/leandromoreno-py/ALCON) (funções, banco, documentos, E-Quali) com o sistema de cores do **CPN Controle** (categorias com contraste garantido).

- Site: **https://leandromoreno-py.github.io/ccg/** · demonstração sem banco: **/ccg/demo/**
- Stack: Next.js 16 (export estático) + Supabase (Postgres, Realtime, RLS) + GitHub Pages.

## O que faz

Tudo do ALCON (ver o README de lá): quadro compartilhado ao vivo e sem login, admissão e renovação da lista com desfazer, controle diário de papéis, divisão dos leitos, evolução e destaques, gerador de documentos de alta e E-Quali 2.0.

Novo no CCG:

- **Categorias com cor**: Pré-operatório, Pós-operatório, Complicação / internação prolongada, Outras clínicas (Hosp. da Mulher / Cirurgia geral / Dutra / Clínica médica), Puerpério / EGAR e Alta. A cor aparece na **barra de 5 px**, no **chip** debaixo do nome e no **fundo tingido a 9 %**. Clicar no chip troca a categoria; a legenda filtra.
- **Configurações › Categorias e cores**: nome por extenso, nome curto do chip, cor (qualquer hex), prévia da linha e contraste medido. Criar, remover e restaurar as cores padrão.
- **A categoria Alta e a situação ALTA andam juntas**: escolher "Alta" põe o controle em ALTA (papéis de alta), e voltar para INTERNADO tira a categoria de alta.
- **Divisão**: a cor do responsável fica só na moldura do leito, com o **nome completo** abaixo do número.
- **Papéis com símbolo**, não só cor: ○ pendente · ◐ impresso · ✓ finalizado · ✎ outro.
- Paleta azul CCG HUMI.
- **Alta do CCG (modelos do EnfGin)**: procedimento (Modelo geral, Pós-CAF, Histerectomia abdominal / Miomectomia / Salpingectomia, Histerectomia vaginal / Colpoperineoplastia, Histeroscopia) marca os encaminhamentos do modelo; receita de sintomáticos com caixa de seleção por item (dipirona ↔ paracetamol); atestado de 7/14/15/30/45/60 dias com CPF e CID-10; antibióticos padrão (combináveis) ou personalizado, em 2 vias; histopatológico, retirada de pontos, PTGI, planejamento familiar, marcação HUMI e orientações dietéticas; uso contínuo opcional; texto da alta pronto para copiar no prontuário. Documentos obstétricos do ALCON (licença-maternidade, MRPA, glicemia, TOTG, penicilina, puerpério, ferro, DIU etc.) saíram do fluxo da alta.

## Colocar no ar

1. **Supabase** (projeto `dxtwxwvxalifmpjrnpcp`): no SQL Editor, rode `supabase/migrations/0001_ccg.sql` e depois `0002_categorias.sql`.
2. Copie a chave **publishable** (Project Settings → API Keys) para `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` em `.github/workflows/pages.yml`.
3. GitHub: **Settings → Pages → Source: GitHub Actions**. Cada push na `main` publica.

## Rodar no computador

```bash
cp .env.example .env.local   # URL e chave publishable do Supabase
npm install
npm run dev                  # http://localhost:3000  (demo: /demo)
node scripts/teste-contraste.ts   # teste das cores (rode ao mudar qualquer cor padrão)
```

## Onde mexer

| O quê | Arquivo |
|---|---|
| Paleta e tokens | `src/app/globals.css` (`@theme`) |
| Correção de contraste | `src/lib/contrast.ts` (+ `scripts/teste-contraste.ts`) |
| Categorias padrão | `src/lib/categorias.ts` e `supabase/migrations/0002_categorias.sql` |
| Cores sugeridas da divisão/destaques | `src/lib/divisao.ts` (`CORES`) |
| Estados dos papéis (cor + símbolo) | `src/lib/controle.ts` |
| Textos clínicos e regras dos documentos | `src/lib/alta/regras.ts` |
| Cabeçalho/logos dos documentos | `src/lib/alta/instituicao.ts` |
| Formulários oficiais (E-Quali) | `src/lib/equali/formularios.ts` + `public/equali/fundos/` |

Decisões de produto e o motivo de cada uma: **CLAUDE.md**.
