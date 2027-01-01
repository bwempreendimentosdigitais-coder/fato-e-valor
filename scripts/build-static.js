const fs = require('fs');
const path = require('path');

const DOMAIN = 'https://fatoevalor.com.br';
const articlesPath = path.join(__dirname, '..', 'data', 'articles.json');
const outDir = path.join(__dirname, '..', 'artigos');

if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

const articles = JSON.parse(fs.readFileSync(articlesPath, 'utf8'));

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Sao_Paulo'
  });
}

const sitemapUrls = [
  `${DOMAIN}/`,
  `${DOMAIN}/sobre.html`,
  `${DOMAIN}/politica-editorial.html`,
  `${DOMAIN}/privacidade.html`,
  `${DOMAIN}/termos.html`,
  `${DOMAIN}/contato.html`
];

for (const art of articles) {
  const slug = art.slug;
  const pageUrl = `${DOMAIN}/artigos/${slug}.html`;
  const imgUrl = `${DOMAIN}/${art.imagem.replace(/^\//, '')}`;
  sitemapUrls.push(pageUrl);

  const schema = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "mainEntityOfPage": { "@type": "WebPage", "@id": pageUrl },
    "headline": art.titulo,
    "description": art.subtitulo,
    "image": [imgUrl],
    "datePublished": art.data_publicacao,
    "dateModified": art.data_publicacao,
    "author": { "@type": "Person", "name": art.autor || "D. P. Costa" },
    "publisher": { "@type": "Organization", "name": "Fato & Valor", "url": DOMAIN }
  };

  const paragrafos = art.conteudo.filter(p => !p.startsWith('COMO ISSO AFETA O BRASIL:'));
  const brasilParagrafo = art.conteudo.find(p => p.startsWith('COMO ISSO AFETA O BRASIL:'));
  const cardMeio = brasilParagrafo
    ? `<div class="brasil-card"><h2>Como isso afeta o Brasil</h2><p>${escapeHtml(brasilParagrafo.replace('COMO ISSO AFETA O BRASIL:','').trim())}</p></div>`
    : (art.card_bolso ? `<div class="bolso-card"><h2>Como isso afeta o seu bolso</h2><p>${escapeHtml(art.card_bolso)}</p></div>` : '');
  const meio = Math.ceil(paragrafos.length / 2);
  const conteudoHtml = paragrafos.map((p, i) => `<p>${escapeHtml(p)}</p>` + (i === meio - 1 ? '\n        ' + cardMeio : '')).join('\n        ');

  const tickerItems = `<span>Ibovespa 168.104 pts (-0,07% 30/12) • Dólar R$ 5,73 • Brent US$ 87,03 • Ouro US$ 3.570 • PETR4 R$ 41,80 • VALE3 R$ 54,06 • Selic 13,75% • Fechamento 30/12/2026</span><span>•</span>`;
  const ticker = `<span class="ticker"><span class="ticker-label">AGORA</span><span class="ticker-track">${tickerItems}${tickerItems}</span></span>`;
  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(art.titulo)} | Fato &amp; Valor</title>
  <meta name="description" content="${escapeHtml(art.resumo || art.subtitulo)}">
  <meta name="robots" content="max-image-preview:large">
  <link rel="canonical" href="${pageUrl}">
  <meta property="og:type" content="article">
  <meta property="og:title" content="${escapeHtml(art.titulo)}">
  <meta property="og:description" content="${escapeHtml(art.subtitulo)}">
  <meta property="og:image" content="${imgUrl}">
  <meta property="og:url" content="${pageUrl}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Newsreader:ital,opsz,wght@0,6..72,600;0,6..72,700;1,6..72,500&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../css/style.css?v=9">
  <script type="application/ld+json">${JSON.stringify(schema)}</script>
</head>
<body>
  <div class="topbar">
    <div class="container topbar-inner">
      <span>Edição Diária • Brasil &amp; Mercados</span>
      ${ticker}
    </div>
  </div>
  <header class="site-header">
    <div class="container header-inner">
      <a href="../index.html" class="brand">Fato <span>&amp;</span> Valor</a>
      <p class="tagline">O que move o Brasil, o que mexe no seu bolso.</p>
    </div>
    <nav class="main-nav">
      <div class="container nav-inner">
        <a class="nav-btn" href="../index.html">Todas</a>
        <a class="nav-btn" href="../index.html?editoria=Brasil%20%26%20Mundo">Brasil &amp; Mundo</a>
        <a class="nav-btn" href="../index.html?editoria=Economia%20%26%20Bolso">Economia &amp; Bolso</a>
        <a class="nav-btn" href="../index.html?editoria=Mercados">Mercados</a>
        <a class="nav-btn" href="../index.html?editoria=Em%20Alta">Em Alta</a>
        <a class="nav-btn" href="../index.html?editoria=Resumo%20do%20Dia">Resumo do Dia</a>
      </div>
    </nav>
  </header>

  <main class="container">
    <article class="article-shell">
      <a class="back-link" href="../index.html">&larr; Voltar para a capa</a>
      <span class="badge">${escapeHtml(art.editoria)}</span>
      <h1>${escapeHtml(art.titulo)}</h1>
      <p class="article-subtitle">${escapeHtml(art.subtitulo)}</p>
      <div class="meta" style="margin-bottom:20px;">Por ${escapeHtml(art.autor)} • ${formatDate(art.data_publicacao)}</div>
      <figure style="margin:0 0 24px 0;">
        <img src="../${escapeHtml(art.imagem)}" alt="${escapeHtml(art.imagem_alt)}" style="width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:10px;display:block;">
        <figcaption class="meta" style="margin-top:8px;">${escapeHtml(art.imagem_legenda || art.imagem_alt)}</figcaption>
      </figure>
      <div class="article-content">
        ${conteudoHtml}
      </div>
      <div class="impact-box">
        <h2>O que muda na prática</h2>
        <p>${escapeHtml(art.impacto_pratico)}</p>
      </div>
      <div class="meta">Fontes consultadas: ${(art.fontes || []).join(', ')}</div>
    </article>
  </main>

  <footer class="site-footer">
    <div class="container footer-grid">
      <div>
        <div class="brand footer-brand">Fato <span>&amp;</span> Valor</div>
        <p class="footer-desc">Portal diário independente de jornalismo econômico, atualidades e análise prática sobre o impacto das decisões no Brasil e no mundo.</p>
        <p class="footer-meta">Guarujá, SP • <a href="../sobre.html">Expediente</a></p>
      </div>
      <div>
        <h3>Institucional</h3>
        <ul class="footer-links">
          <li><a href="../sobre.html">Sobre Nós &amp; Expediente</a></li>
          <li><a href="../politica-editorial.html">Política Editorial</a></li>
          <li><a href="../contato.html">Contato &amp; Redação</a></li>
        </ul>
      </div>
      <div>
        <h3>Transparência &amp; Legal</h3>
        <ul class="footer-links">
          <li><a href="../privacidade.html">Política de Privacidade (LGPD)</a></li>
          <li><a href="../termos.html">Termos de Uso</a></li>
          <li><a href="../sitemap.xml">Mapa do Site</a></li>
        </ul>
      </div>
    </div>
    <div class="container footer-bottom">
      <p>&copy; 2026–2027 Fato &amp; Valor (fatoevalor.com.br). Todos os direitos reservados. Conteúdo de caráter informativo; não constitui recomendação de investimento.</p>
    </div>
  </footer>
<script src="../js/cookies.js?v=9"></script></body>
</html>`;

  fs.writeFileSync(path.join(outDir, `${slug}.html`), html, 'utf8');
}

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map(u => `  <url><loc>${u}</loc></url>`).join('\n')}
</urlset>
`;

fs.writeFileSync(path.join(__dirname, '..', 'sitemap.xml'), sitemapXml, 'utf8');
console.log(`Geradas ${articles.length} páginas estáticas v2 em /artigos e sitemap.xml atualizado.`);
