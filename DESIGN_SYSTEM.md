# Padrão visual do Cinelândia Web

## Princípios

- Usar HTML semântico: `header`, `main`, `nav`, `section`, títulos em ordem e botões reais para ações.
- Uma ação principal por área visual. A ação principal usa `--color-primary`; ações secundárias usam superfície e borda.
- A interface trabalha em uma grade de 4 px. Usar os tokens `--space-*` em vez de números soltos.
- Agrupar conteúdo com `padding` e `gap` no contêiner. Margens ficam reservadas para separar seções maiores.
- Estados obrigatórios: padrão, hover, foco visível, desabilitado, carregando, vazio e erro.

## Layout

- Conteúdo centralizado até `--content-max` (1400 px).
- Sidebar fixa com 264 px a partir de 769 px.
- Mobile usa duas colunas para catálogos, barra inferior e conteúdo com espaço para a área segura.
- Breakpoints: 1024 px para reduzir densidade e 768 px para trocar a navegação.

## Tokens

As cores, raios, sombras e espaçamentos ficam em `src/index.css`. Componentes novos devem consumir os tokens existentes e não criar novas cores sem necessidade.

## Acessibilidade

- Todo controle interativo precisa de nome acessível e foco visível.
- Alvos de toque devem ter pelo menos 44 px de altura.
- Não usar somente cor para comunicar estado.
- Respeitar `prefers-reduced-motion`.
