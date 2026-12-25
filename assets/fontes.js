(() => {
  'use strict';
  const LANG = /^en/i.test(document.documentElement.lang) ? 'en' : 'pt';
  const STR = {
    pt: {
      locale: 'pt-BR', home: './',
      fam: { coletivos: 'Coletivos', raquete: 'Raquete', atletismo: 'Atletismo', aquaticos: 'Aquáticos', combate: 'Combate', forca: 'Força', resistencia: 'Resistência', precisao: 'Precisão', acrobacia: 'Acrobacia & arte', motor: 'Motor', radicais: 'Radicais & ciclismo', inverno: 'Inverno', paralimpicos: 'Paralímpicos', mente: 'Mente', esports: 'eSports' },
      gender: { M: 'Masculino', F: 'Feminino', X: 'Aberto' },
      check: { 0: 'Sem pesquisa prévia', 1: 'Checagem baixa', 2: 'Checagem média', 3: 'Checagem alta' },
      general: 'Pesquisa em mecanismos de busca, sites e listas diversas',
      empty: ['Nada encontrado', 'Tente outro termo.'], sports: 'modalidades',
      themeOn: 'Ativar modo claro', themeOff: 'Ativar modo escuro',
    },
    en: {
      locale: 'en', home: './',
      fam: { coletivos: 'Team sports', raquete: 'Racket', atletismo: 'Athletics', aquaticos: 'Water sports', combate: 'Combat', forca: 'Strength', resistencia: 'Endurance', precisao: 'Precision', acrobacia: 'Acrobatics & art', motor: 'Motorsport', radicais: 'Action & cycling', inverno: 'Winter', paralimpicos: 'Paralympic', mente: 'Mind', esports: 'Esports' },
      gender: { M: 'Men', F: 'Women', X: 'Open' },
      check: { 0: 'No prior research', 1: 'Fact-check: low', 2: 'Fact-check: medium', 3: 'Fact-check: high' },
      general: 'Research across search engines, websites and assorted lists',
      empty: ['Nothing found', 'Try another term.'], sports: 'sports',
      themeOn: 'Switch to light mode', themeOff: 'Switch to dark mode',
    },
  };
  const T = STR[LANG];
  const EN = LANG === 'en' ? (window.GOAT_EN || {}) : null;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const norm = (s) => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
  const nf = new Intl.NumberFormat(T.locale);
  const localize = (s) => {
    if (!EN) return s;
    const t = EN.sports && EN.sports[s.id] || {};
    return { ...s, sport: t.s || (EN.names && EN.names[s.sport]) || s.sport, label: t.l !== undefined ? t.l : (EN.labels && EN.labels[s.label]) || s.label };
  };
  const list = document.getElementById('src-list');
  // páginas simples (privacidade, 404) usam só o menu e o tema daqui
  if (list && window.GOAT_DATA) {
  const sports = window.GOAT_DATA.sports.map(localize);
  const total = document.getElementById('src-total');
  const q = document.getElementById('sq');
  // endereço de cada modalidade (página própria ou painel), lido da lista pronta no HTML
  const HREF = Object.fromEntries([...list.querySelectorAll('.src-card')].map((c) => [c.id, c.querySelector('h3 a').getAttribute('href')]));

  // títulos das fontes e etiquetas: lidos da lista pronta no HTML (goats-tools/build_site.py)
  const TITLE = {}, TAG = {};
  list.querySelectorAll('.src-card').forEach((c) => {
    TAG[c.id] = c.querySelector('.gtag').textContent;
    c.querySelectorAll('.links a').forEach((a) => { TITLE[c.id + '|' + a.getAttribute('href')] = a.firstElementChild.textContent; });
  });
  const ltitle = (s, l) => TITLE[s.id + '|' + l.u] || l.t;
  const card = (s) => {
    const tag = TAG[s.id] || s.label || T.gender[s.gender];
    const links = (s.links || []).length
      ? `<ol class="links">${s.links.map((l) => `<li><a href="${esc(l.u)}" target="_blank" rel="noopener"><span>${esc(ltitle(s, l))}</span><small>${esc(host(l.u))}</small></a></li>`).join('')}</ol>`
      : `<p class="muted src-note">${esc(EN ? T.general : (s.sourcesNote || T.general))}</p>`;
    return `<article class="src-card" id="${s.id}" style="--fc:var(--f-${s.family})">
      <header><span class="dot"></span><h3><a href="${HREF[s.id] || `${T.home}#m/${s.id}`}">${esc(s.sport)}</a></h3><span class="gtag">${esc(tag)}</span>
        <span class="meter" role="img" data-v="${s.status}" title="${T.check[s.status]}" aria-label="${T.check[s.status]}"><i></i><i></i><i></i></span></header>
      ${links}</article>`;
  };

  function render() {
    const toks = norm(q.value).split(/\s+/).filter(Boolean);
    const match = (s) => {
      const t = norm([s.sport, s.label, T.gender[s.gender], ...(s.links || []).map((l) => ltitle(s, l) + ' ' + host(l.u))].join(' '));
      return toks.every((k) => t.includes(k));
    };
    let shown = 0, nLinks = 0;
    list.innerHTML = Object.entries(T.fam).map(([k, label]) => {
      const items = sports.filter((s) => s.family === k && match(s))
        .sort((a, b) => a.sport.localeCompare(b.sport, T.locale) || a.gender.localeCompare(b.gender));
      if (!items.length) return '';
      shown += items.length; nLinks += items.reduce((n, s) => n + (s.links || []).length, 0);
      return `<section class="src-group"><h2 style="--fc:var(--f-${k})"><span class="dot"></span>${label}</h2><div class="src-grid">${items.map(card).join('')}</div></section>`;
    }).join('') || `<div class="empty"><h3>${T.empty[0]}</h3><p>${T.empty[1]}</p></div>`;
    total.innerHTML = `<strong>${nf.format(shown)}</strong> ${T.sports} · <strong>${nf.format(nLinks)}</strong> links`;
  }
  q.addEventListener('input', render);
  // a lista já vem pronta no HTML (goats-tools/build_site.py); só redesenha quando há filtro
  if (q.value || !list.firstElementChild) render();

  const focusHash = () => {
    const el = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)).replace(/^netbol-feminino$/, 'netball-feminino'));
    if (!el) return;
    el.scrollIntoView({ block: 'center', behavior: 'instant' });
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  };
  window.addEventListener('hashchange', focusHash);
  requestAnimationFrame(focusHash);
  window.addEventListener('load', () => setTimeout(focusHash, 50));
  }

  // menu compacto (celular)
  const mnav = document.querySelector('.mnav');
  if (mnav) {
    mnav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { mnav.open = false; }));
    document.addEventListener('click', e => { if (mnav.open && !mnav.contains(e.target)) mnav.open = false; });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') mnav.open = false; });
  }

  // tema (claro por padrão)
  const btn = document.getElementById('theme');
  const sync = () => {
    const dark = document.documentElement.dataset.theme === 'dark';
    btn.setAttribute('aria-pressed', String(dark));
    btn.setAttribute('aria-label', dark ? T.themeOn : T.themeOff);
  };
  btn.addEventListener('click', () => {
    const dark = document.documentElement.dataset.theme !== 'dark';
    if (dark) document.documentElement.dataset.theme = 'dark'; else delete document.documentElement.dataset.theme;
    try { localStorage.setItem('goats-theme', dark ? 'dark' : 'light'); } catch (e) { /* sem armazenamento */ }
    sync();
  });
  sync();
})();
