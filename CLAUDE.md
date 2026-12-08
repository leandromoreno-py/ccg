@AGENTS.md

# CCG · instruções do projeto

Textos e interface em português. Antes de implementar função complexa, mostrar um MOCKUP visual.
Testar no `/demo` (dados fictícios, nada vai ao banco). Nunca subir listas reais para o repositório.
Aplicar SQL no Supabase pede confirmação do usuário: avisar antes.

## Decisões de produto — não mude sem conversar

Cada decisão tem um problema concreto atrás de si. Discorde com argumento, não "simplifique" de volta ao problema.

**A cor da categoria não preenche a linha.** Ela entra em três lugares: barra lateral de 5 px (≥ 3:1), chip com o nome curto (texto ≥ 4,5:1) e fundo tingido a 9 % (13 % no hover). Cor saturada na linha inteira derruba o contraste do texto, esconde os alertas e cansa quem olha a tela o plantão todo.

**Qualquer cor é aceita; o contraste é corrigido na hora de desenhar** (`src/lib/contrast.ts`). O hex digitado é a fonte da verdade e vai para o banco como está. Restringir a uma paleta irrita quem tem convenção interna; aceitar sem corrigir gera linhas ilegíveis. O texto do chip é medido contra o FUNDO TINGIDO do chip, não contra o branco — erro que só um teste pega.

**`scripts/teste-contraste.ts` roda as cores reais E cores péssimas (amarelo, branco, preto puros).** Revisão visual não mede contraste. Ao mudar uma cor padrão ou uma porcentagem de tingimento, rode o teste.

**Azul é da marca; âmbar e laranja são dos alertas.** Nenhuma cor padrão de categoria, responsável ou destaque usa essas faixas. Escala de alertas: verde #059669 em dia · âmbar #E8A33C vencendo · laranja #EA580C atrasado (texto nas variantes escuras). Se uma categoria e um alerta tiverem a mesma cor na mesma linha, a pessoa lê uma coisa no lugar da outra.

**Cor nunca carrega informação sozinha.** Todo estado tem cor E símbolo (○ ◐ ✓ ✎) ou cor e texto. Ao criar um estado novo, escolha o símbolo antes da cor (daltonismo, monitor ruim, pressa).

**Duas cores na linha, cada uma no seu lugar.** Categoria = barra, chip e fundo. Responsável = só a moldura do leito, com o nome completo escrito abaixo. O nome escrito impede confundir as duas famílias de cor.

**A categoria Alta e a situação ALTA do controle são a mesma informação**, mantida em sincronia nos dois sentidos (`definirCategoria` / `controleDaLinha` no Painel). Duas fontes para o mesmo fato acabam se contradizendo.

**A categoria fica na paciente; a divisão fica no leito.** A próxima ocupante do leito herda o responsável, mas não a situação clínica.

**Herdadas do ALCON:** nada é apagado de `pacientes` (saída = `ativo=false`, limpando os dados clínicos); toda ação em massa tem confirmação e desfazer; ações perigosas vêm desmarcadas e ficam vermelhas ao marcar; documentos impressos iguais aos modelos de papel.

**Não reduza a fonte para ganhar espaço**: a tela é lida à distância. Números com `tabular-nums` (classe `.num`). Prefira mostrar desabilitado, com o motivo, a esconder um item.

## Armadilhas já conhecidas

- Supabase anon com "permission denied" mesmo com policy → falta GRANT.
- `next/font` falha em build sem internet → fontes do sistema.
- Export estático: nada de `new Date()` no render de página pré-gerada (erro de hidratação).
- basePath: arquivo de `/public` precisa de `arquivo()` (`src/lib/caminho.ts`).
- Tailwind v4: breakpoint arbitrário em rem, não px; `.inp` em `@layer components`.
- `estiloCategoria()` itera até 24 vezes: use `estiloDe()` (com cache) em listas.
