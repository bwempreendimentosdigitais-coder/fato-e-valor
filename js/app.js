async function carregarArtigos() {
  const res = await fetch('data/articles.json', { cache: 'no-store' });
  if (!res.ok) throw new Error('Falha ao carregar artigos');
  return await res.json();
}

function formatarData(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function atualizarDataTopo() {
  const el = document.getElementById('current-date');
  if (!el) return;
  const hoje = new Date().toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
  el.textContent = hoje.charAt(0).toUpperCase() + hoje.slice(1);
}

function urlArtigo(slug) {
  return `artigos/${encodeURIComponent(slug)}.html`;
}

function renderHome(artigos, filtro = 'Todas') {
  const heroEl = document.getElementById('hero-section');
  const gridEl = document.getElementById('news-grid');
  if (!heroEl || !gridEl) return;

  const filtrados = filtro === 'Todas'
    ? artigos
    : artigos.filter(a => a.editoria === filtro);

  if (filtrados.length === 0) {
    heroEl.innerHTML = '';
    gridEl.innerHTML = '<p>Nenhuma matéria publicada nesta editoria ainda.</p>';
    return;
  }

  const destaque = filtrados.find(a => a.destaque) || filtrados[0];
  const demais = filtrados.filter(a => a.slug !== destaque.slug);

  heroEl.innerHTML = `
    <a class="hero-card" href="${urlArtigo(destaque.slug)}">
      <div class="hero-media">
        <img src="${destaque.imagem}" alt="${destaque.imagem_alt}" onerror="this.style.display='none'">
      </div>
      <div class="hero-body">
        <span class="badge">${destaque.editoria}</span>
        <h1>${destaque.titulo}</h1>
        <p>${destaque.subtitulo}</p>
        <div class="meta">${destaque.autor} • ${formatarData(destaque.data_publicacao)}</div>
      </div>
    </a>
  `;

  gridEl.innerHTML = demais.map(item => `
    <a class="card" href="${urlArtigo(item.slug)}">
      <img src="${item.imagem}" alt="${item.imagem_alt}" loading="lazy" style="width:100%;aspect-ratio:16/9;object-fit:cover;display:block;" onerror="this.style.display='none'">
      <div class="card-body">
        <span class="badge">${item.editoria}</span>
        <h2>${item.titulo}</h2>
        <p>${item.resumo}</p>
        <div class="meta">${item.autor} • ${formatarData(item.data_publicacao)}</div>
      </div>
    </a>
  `).join('');
}

function renderArtigo(artigos) {
  const container = document.getElementById('article-container');
  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const slug = params.get('slug');
  const artigo = artigos.find(a => a.slug === slug) || artigos[0];

  if (!artigo) {
    container.innerHTML = '<p>Matéria não encontrada.</p>';
    return;
  }

  document.title = `${artigo.titulo} | Fato & Valor`;

  const imagemAbsoluta = artigo.imagem
    ? `https://fatoevalor.com.br/${artigo.imagem.replace(/^\//, '')}`
    : '';

  const schema = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "headline": artigo.titulo,
    "description": artigo.subtitulo,
    "image": imagemAbsoluta ? [imagemAbsoluta] : [],
    "datePublished": artigo.data_publicacao,
    "author": { "@type": "Person", "name": artigo.autor || "D. P. Costa" },
    "publisher": { "@type": "Organization", "name": "Fato & Valor", "url": "https://fatoevalor.com.br" }
  };
  const ld = document.createElement('script');
  ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify(schema);
  document.head.appendChild(ld);

  const paragrafos = artigo.conteudo.filter(p => !p.startsWith('COMO ISSO AFETA O BRASIL:'));
  const brasilParagrafo = artigo.conteudo.find(p => p.startsWith('COMO ISSO AFETA O BRASIL:'));
  const cardMeio = brasilParagrafo
    ? `<div class="brasil-card"><h2>Como isso afeta o Brasil</h2><p>${brasilParagrafo.replace('COMO ISSO AFETA O BRASIL:','').trim()}</p></div>`
    : (artigo.card_bolso ? `<div class="bolso-card"><h2>Como isso afeta o seu bolso</h2><p>${artigo.card_bolso}</p></div>` : '');
  const meio = Math.ceil(paragrafos.length / 2);
  const conteudoHtml = paragrafos.map((p, i) => `<p>${p}</p>` + (i === meio - 1 ? cardMeio : '')).join('');

  container.innerHTML = `
    <a class="back-link" href="index.html">← Voltar para a capa</a>
    <span class="badge">${artigo.editoria}</span>
    <h1>${artigo.titulo}</h1>
    <p class="article-subtitle">${artigo.subtitulo}</p>
    <div class="meta" style="margin-bottom:20px;">Por ${artigo.autor} • ${formatarData(artigo.data_publicacao)}</div>
    <figure style="margin:0 0 24px 0;">
      <img src="${artigo.imagem}" alt="${artigo.imagem_alt}" style="width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:10px;display:block;" onerror="this.parentElement.style.display='none'">
      <figcaption class="meta" style="margin-top:8px;">${artigo.imagem_legenda || artigo.imagem_alt}</figcaption>
    </figure>
    <div class="article-content">
      ${conteudoHtml}
    </div>
    <div class="impact-box">
      <h2>O que muda na prática</h2>
      <p>${artigo.impacto_pratico}</p>
    </div>
    <div class="meta">Fontes consultadas: ${(artigo.fontes || []).join(', ')}</div>
  `;
}

document.addEventListener('DOMContentLoaded', async () => {
  atualizarDataTopo();
  try {
    const artigos = await carregarArtigos();
    const params = new URLSearchParams(window.location.search);
    const editoriaInicial = params.get('editoria') || 'Todas';

    renderHome(artigos, editoriaInicial);
    renderArtigo(artigos);

    document.querySelectorAll('.nav-btn[data-editoria]').forEach(btn => {
      if (btn.dataset.editoria === editoriaInicial) {
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      }
      btn.addEventListener('click', () => {
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderHome(artigos, btn.dataset.editoria);
      });
    });
  } catch (err) {
    console.error(err);
  }
});
