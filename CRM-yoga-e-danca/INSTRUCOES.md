# Instruções de criação do CRM Paz Yoga e Dance

Documento online: https://claude.ai/artifact/K36YeisXZfC6aadVeW3jqi

## Visão geral
App web de arquivo único (`index.html`, HTML/CSS/JS puros, dados em localStorage) para gerenciar alunos, agenda, professores (titulares e substitutos), prestadores de serviços, faltas e pagamentos da academia **Paz Yoga e Dance**, com dashboard de faturamento diário, semanal e mensal e painel de alunos em dia x com pendência.

## Design
Glassmorphism como na imagem de referência (Meridian CRM): fundo em degradê lavanda/rosa/azul claro, cartões de vidro, barra lateral, cor principal índigo/violeta #5b5fef (degradê #7a6cf2), acentos rosa #e45bd6, verde #16a34a, vermelho #e5484d. Responsivo (menu recolhível no celular).

## Módulos
- Dashboard: faturamento hoje / semana (seg-dom) / mês, gráfico diário-semanal-mensal, total em atraso, em dia x pendência, aulas de hoje, faltas recentes.
- Alunos: cadastro (plano, mensalidade, vencimento, turmas), ficha, filtros, busca.
- Agenda: grade seg-dom, turmas, matrícula com limite de vagas, chamada, substituição de professor por data.
- Faltas: falta e justificada por aluno; ausências de professores com substituto.
- Pagamentos: mensalidades por mês, baixa, estorno, avulso, gerar mensalidades.
- Professores, Prestadores, Configurações (backup JSON, limpar, dados de exemplo).

## Regras
- Pago = tem data de pagamento; em atraso = vencimento < hoje e não pago; a vencer = demais.
- Aluno com pendência = ao menos uma parcela em atraso; caso contrário em dia.
- Faturamento soma pagamentos pela data de recebimento.
- Mensalidade do mês gerada automaticamente para alunos ativos, sem duplicar.
- Titular de turma não pode ser excluído; matrícula respeita vagas; valores com 2 casas e > 0 ao dar baixa.

## Dados (localStorage, chave paz_yoga_dance_crm_v1)
students, teachers, providers, classes (com lista de alunos), attendance, subs, payments. Hook de teste: `window.__crm` (inclui `setToday('AAAA-MM-DD')`).

## Testes
5 subagentes Sonnet em paralelo (puppeteer-core + Chrome headless), scripts em `testes/qa1` a `qa5`: alunos/professores; agenda/substituições; faltas/chamada; pagamentos/inadimplência; dashboard/prestadores/config/celular. Correções aplicadas: domingo na grade, vagas no cadastro do aluno, valor zero, validação de backup, rolagem lateral no celular, e-mail inválido, arredondamento de centavos.
