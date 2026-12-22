# Phantom Blade Ø — Guia de Platina PS5

Portal de acompanhamento da platina de **Phantom Blade Zero** no PS5: os 36 troféus
em uma única campanha, com foco total nos perdíveis — qual chefe não derrotar e qual
porta não atravessar antes de fechar cada missão.

## O que tem no site

- **Dashboard** com porcentagem geral, troféus, requisitos, perdíveis pendentes e regiões.
- **Alertas de perdíveis**: os 7 cortes confirmados + os preventivos onde os guias divergem,
  cada um com o que pode ser perdido, o que fazer antes, o momento limite e o troféu em risco.
- **Guia de regiões** cronológico, com checklist por região (11 regiões, da Estrada Principal
  a Mount Soulrend).
- **Guia de troféus**: os 36 do PS5 por grau, nome em inglês e português, requisito, onde e dicas.
  As 30 conquistas exclusivas da Steam ficam fora.
- **Chefes** com o campo decisivo: o que terminar antes de derrotar cada um.
- **Tales** com etapas, prazos e as 11 quests roxas do final verdadeiro.
- **Colecionáveis** só dos que contam para a platina, marcando o que pode ficar para o pós-jogo.
- **Finais** com spoilers ocultos por padrão.
- Busca, filtros (pendentes/concluídos/perdíveis), progresso salvo no navegador,
  backup/restauração em JSON, imprimir/PDF e zerar progresso com confirmação.

## Como usar

Abra o `index.html` no navegador ou publique no GitHub Pages
(*Settings → Pages → Deploy from a branch → main / root*).

O progresso fica salvo no navegador e no endereço em que o site foi aberto.
Use **Exportar backup JSON** antes de trocar de aparelho ou limpar os dados do navegador.

## Estrutura

HTML, CSS e JavaScript puros, sem frameworks e sem build:

- `index.html` — estrutura e seções
- `assets/style.css` — identidade visual wuxia escura, a partir da capa do PS5
- `assets/data.js` — alertas e rota por região
- `assets/data-trofeus.js` — os 36 troféus
- `assets/data-extra.js` — chefes, Tales, colecionáveis e finais
- `assets/app.js` — renderização, filtros e progresso (LocalStorage)
- `assets/capa-data.js` — capa oficial do PS5 embutida

## Pesquisa e precisão

Conteúdo cruzado de PowerPyx, KeenGamer, Game8, Insider Gaming, Rackoon (PT-BR),
guias 100% da Steam Community e guias da comunidade, em 22/12/2026.
Divergências entre fontes estão marcadas como **preventivo** ou **pendente de verificação**
no próprio site — nada de requisito inventado. Os arquivos `pesquisa-*.md`,
`FONTES-PRELIMINARES.md` e `ESPECIFICACAO.md` guardam a trilha completa da pesquisa.

## Aviso

Projeto de fã, sem vínculo com a S-GAME ou a PlayStation. Phantom Blade Zero e a arte
da capa pertencem aos seus respectivos donos.
