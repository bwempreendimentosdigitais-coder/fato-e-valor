# Fato & Valor - Portal de Notícias (GitHub + Cloudflare Pages)

Estrutura inicial leve, rápida e pronta para Google Discover e Google AdSense.

## Estrutura de Pastas
- `index.html`: Capa principal com filtro por editorias.
- `artigo.html`: Leitura de matéria com JSON-LD (`NewsArticle`) e bloco "O que muda na prática".
- `sobre.html`, `politica-de-privacidade.html`, `contato.html`: Páginas institucionais exigidas pelo AdSense.
- `data/articles.json`: Base de matérias (adicione novos artigos no topo do array).
- `css/style.css` e `js/app.js`: Visual editorial e carregamento dinâmico.
- `ads.txt`, `robots.txt`, `sitemap.xml`, `_headers`: SEO, monetização e segurança Cloudflare Pages.

## Como colocar no ar em 5 minutos
1. Crie um repositório no GitHub chamado `fato-e-valor`.
2. Suba todos os arquivos desta pasta para o repositório.
3. No painel do **Cloudflare Pages**, clique em **Workers & Pages > Create > Pages > Connect to Git**.
4. Selecione `fato-e-valor`, deixe **Build command** em branco e **Build output directory** como `/`.
5. Clique em **Save and Deploy**. Cada atualização em `data/articles.json` publicará automaticamente em segundos.
