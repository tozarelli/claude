# CLAUDE.md

Regras e funcionamento deste projeto. Manter com no máximo 200 linhas; se crescer, referenciar outros arquivos em vez de copiar o conteúdo.

## O que é o projeto
Negócio de freelancer do Tozarelli (GitHub: `tozarelli`): sites, apps e automações para estúdios de yoga, academias com yoga na grade e escolas de dança.
Detalhes do negócio (serviços, preços, prazos, tom do pitch, regras de cliente): ver [memoria.md](memoria.md).

## Idioma
Conversar e escrever textos para clientes em português do Brasil.

## Regras de trabalho
1. **Commit a cada funcionalidade:** sempre que criarmos uma nova funcionalidade, salvar como commit no GitHub (`tozarelli/claude`). Commits pequenos, mensagem clara. Se a branch principal for protegida, abrir PR.
2. **Manter memoria.md atualizado:** quando surgirem novas alterações, regras, definições ou princípios que afetem como o Tozarelli trabalha, atualizar o `memoria.md` na mesma hora.
3. **Manter este CLAUDE.md enxuto:** máximo 200 linhas; detalhes ficam em outros arquivos, aqui só a referência.
4. **Revisão antes de enviar:** nada é enviado a um cliente sem revisão do Tozarelli.
5. **Nunca inventar dados** sobre o estúdio/academia. Se não souber, pesquisar; se não achar, não inserir.
6. **Nunca commitar segredos** (chaves, senhas, tokens, `.env`).

## Estrutura do repositório
- `CLAUDE.md`: este arquivo (regras e como o projeto funciona).
- `memoria.md`: memória do negócio, pesquisa de leads e preferências de trabalho.
- `pesquisa/estudios-yoga-sem-site.xlsx`: leads de estúdios de yoga sem site (zona oeste de SP e Osasco), com fonte por linha.

Novas pastas (ex.: landing pages, CRM, automações) devem ser listadas aqui em uma linha cada.

## Pitch (resumo; ver memoria.md)
Curto (até 120 palavras), próximo, focado no problema do cliente, termina com uma pergunta simples.

## Pesquisa de leads
Resumo; detalhes e pendências em [memoria.md](memoria.md).
- Checar Google, Maps e Instagram (Claude em Chrome) antes de listar um estúdio.
- Não alucinar: o que não for encontrado entra como "não encontrado"; toda linha da planilha tem fonte/evidência.
- Contato só com revisão do Tozarelli, seguindo as regras de pitch acima.
