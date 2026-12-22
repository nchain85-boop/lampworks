const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const load = (k, d) => { try { return JSON.parse(localStorage.getItem('wideshade.' + k)) ?? d; } catch { return d; } };
const keep = (k, v) => { try { localStorage.setItem('wideshade.' + k, JSON.stringify(v)); } catch {} };
const START = { shape: 'dome', fin: 'mustard', size: 400, cable: 1.5, temp: 2700, qty: 200 };
const fresh = () => ({ c: { ...START }, dim: 80, wall: 'green', market: 'uk', list: [], enq: SAMPLE.map(e => ({ ...e, sample: true })), no: 418 });
let lang = load('lang', /^zh/i.test(navigator.language || 'zh') ? 'zh' : 'en'), S = { ...fresh(), ...load('state', {}) };
const L = () => lang === 'zh' ? 0 : 1;
const t = (k, v = {}) => T[k][L()].replace(/\{(\w)\}/g, (_, x) => v[x]);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sum = a => a.reduce((x, y) => x + y, 0), num = n => n.toLocaleString('en-US');
const usd = cents => 'US$' + (cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// ---- sums. Money is in whole US cents.
const cutAt = q => TIERS.filter(x => q >= x[0]).pop()?.[1] ?? 0;
const unit = (c, q = c.qty) => Math.round((SIZES[c.size].price * SHAPES[c.shape].mult * (1 + FINISH[c.fin].add) + (c.cable - 1.5) * .9) * (1 - cutAt(q)) * 100);
const high = c => Math.round((SHAPES[c.shape].p[0][1] + .17) * c.size / 2);
const volume = c => (c.size + 60) ** 2 * (high(c) + 70) / 1e9 * c.qty;
const weight = c => (SIZES[c.size].kg + (c.cable - 1.5) * .08) * (c.fin === 'brass' ? 1.9 : 1);
const days = ls => 20 + Math.ceil(sum(ls.map(l => l.qty)) / 100) * 1 + (ls.some(l => l.fin === 'brass') ? 7 : 0);
const cost = (ls, cut = 0) => sum(ls.map(l => Math.round(unit(l) * (100 - cut) / 100) * l.qty));
const code = c => `WS-${c.shape[0].toUpperCase()}${c.size}-${c.fin.slice(0, 2).toUpperCase()}-${c.temp / 100}`;
const what = c => `${SHAPES[c.shape][lang]}${lang === 'zh' ? '，' : ', '}${c.size} mm${lang === 'zh' ? '，' : ', '}${FINISH[c.fin][lang]}`;
const boxes = v => v <= 28 ? t('box20', { p: Math.max(1, Math.round(v / 28 * 100)) }) : t('boxN', { n: Math.ceil(v / 68) });

const save = () => { keep('state', S); paint(); };
const say = m => { const e = $('#toast'); e.textContent = m; e.className = 'on'; clearTimeout(say.t); say.t = setTimeout(() => e.className = '', 3200); };

// ---- a lamp: the picture, and a mask that glows in the chosen light colour
const lamp = (c, cls = '') => `<span class="lamp ${cls}" style="--cap:${SHAPES[c.shape].cap}%"><i class="cord"></i><img src="assets/${c.shape}-${c.fin}.webp" alt="" width="1000" height="860"><i class="glow" style="--m:url(${new URL(`assets/${c.shape}-glow.webp`, document.baseURI)})"></i></span>`;
function drawing(c) {
  const k = 260 / c.size, r = c.size / 2 * k, p = SHAPES[c.shape].p, H = high(c) * k, top = 74, y = z => top + H - z * r;
  const cap = p[0][1], side = s => p.map(([a, z]) => `${(200 + s * a * r).toFixed(1)},${y(z).toFixed(1)}`);
  const base = y(0), dim = (x1, y1, x2, y2) => `<path class="dim" d="M${x1} ${y1}L${x2} ${y2}" marker-start="url(#a)" marker-end="url(#a)"/>`;
  return `<svg viewBox="0 0 400 ${Math.round(base + 74)}" role="img" aria-label="${t('drawing', { d: c.size, h: high(c) })}"><defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 1L10 5L0 9z"/></marker></defs>
  <path class="axis" d="M200 26V${base + 16}"/><path class="cut" d="M200 0V${y(cap + .17)}M${200 - .05 * r} ${y(cap + .17)}h${.1 * r}L${200 + .09 * r} ${y(cap)}h${-.18 * r}z"/>
  <polyline class="cut" points="${[...side(-1).reverse(), ...side(1)].join(' ')}"/><path class="cut" d="M${200 - r} ${base}H${200 + r}"/>
  <path class="ext" d="M${200 - r} ${base + 6}v42M${200 + r} ${base + 6}v42M${206 + .05 * r} ${y(cap + .17)}H384M${206 + r} ${base}H384"/>${dim(200 - r, base + 40, 200 + r, base + 40)}${dim(376, y(cap + .17), 376, base)}
  <text x="200" y="${base + 62}" text-anchor="middle">Ø ${c.size}</text><text x="368" y="${(y(cap + .17) + base) / 2}" text-anchor="middle" transform="rotate(-90 368 ${(y(cap + .17) + base) / 2})">${high(c)}</text><text x="212" y="20">${c.cable} m</text></svg>`;
}

// ---- pages
const chips = (key, o, cur, label) => `<div class="chips" role="group" aria-label="${t(label)}">${Object.entries(o).map(([v, x]) => `<button type="button" data-act="${key}" data-v="${v}" aria-pressed="${String(cur) === v}">${x.c ? `<i style="background:${x.c}"></i>` : ''}${x.text || x[lang]}</button>`).join('')}</div>`;
const field = (label, html, val = '') => `<div class="field"><h3>${t(label)}${val ? `<output data-b="${val}"></output>` : ''}</h3>${html}</div>`;
const range = (k, a, b, s, v, label) => `<input type="range" data-r="${k}" min="${a}" max="${b}" step="${s}" value="${v}" aria-label="${t(label)}">`;
const sizeText = Object.fromEntries(Object.keys(SIZES).map(k => [k, { text: k + ' mm' }]));
// The quantity slider moves in even steps of feel, not of number.
const QS = [50, 60, 80, 100, 120, 150, 200, 250, 300, 400, 500, 600, 800, 1000, 1200, 1500, 2000, 3000];
const page = () => `<section class="studio" id="design"><div class="stage"><div class="pool"></div><div class="words"><h1>${t('h1')}</h1><p>${t('lead')}</p></div><div class="hang" data-b="lamp"></div>
  <div class="tune">${field('dim', range('dim', 0, 100, 1, S.dim, 'dim'))}${chips('wall', Object.fromEntries(Object.entries(WALLS).map(([k, x]) => [k, { ...x }])), S.wall, 'wall')}</div></div>
  <div class="panel">${field('shape', `<div class="shapes" role="group" aria-label="${t('shape')}">${Object.entries(SHAPES).map(([k, x]) => `<button type="button" data-act="shape" data-v="${k}"><svg viewBox="-1.1 -1.1 2.2 1.25" aria-hidden="true"><path d="M${[...x.p.map(([a, z]) => `${-a} ${-z}`).reverse(), ...x.p.map(([a, z]) => `${a} ${-z}`)].join('L')}z"/></svg>${x[lang]}</button>`).join('')}</div><p class="hint" data-b="shapeNote"></p>`)}
  ${field('fin', chips('fin', FINISH, S.c.fin, 'fin'))}${field('size', chips('size', sizeText, S.c.size, 'size'))}${field('temp', chips('temp', Object.fromEntries(Object.entries(TEMPS).map(([k, x]) => [k, { c: x.c, text: `${x[lang]} ${k} K` }])), S.c.temp, 'temp'))}
  ${field('cable', range('cable', 1, 5, .5, S.c.cable, 'cable'), 'cable')}${field('qty', range('qty', 0, QS.length - 1, 1, Math.max(0, QS.findLastIndex(q => q <= S.c.qty)), 'qty') + '<p class="hint" data-b="nudge"></p>', 'qty')}
  <div class="price"><p><b data-b="unit"></b> <span>${t('each')}</span></p><p data-b="sub"></p><button type="button" class="btn" data-act="add">${t('addList')}</button></div></div></section>
  <section class="spec" id="spec"><header><div><h2>${t('sheet')}</h2><p>${t('sheetP')}</p></div><button type="button" class="btn line" data-act="print">${t('print')}</button></header><div class="cols"><div class="draw" data-b="drawing"></div><div data-b="table"></div></div>
  <div class="cols two"><div><h3>${t('ladder')}</h3><div data-b="ladder"></div></div><div><h3>${t('market')}</h3>${chips('market', MARKETS, S.market, 'market')}<div data-b="market"></div><h3>${t('ship')}</h3><div data-b="ship"></div></div></div></section>
  <section class="rangeset" id="range"><header><h2>${t('range')}</h2><p>${t('rangeP')}</p></header><ul>${[['cone', 'moss', 300], ['disc', 'chalk', 600], ['bell', 'brass', 400], ['dome', 'graphite', 400]].map(([shape, fin, size]) => `<li>${lamp({ shape, fin })}<h3>${SHAPES[shape][lang]}</h3><p>${SHAPES[shape].d[lang]}${lang === 'zh' ? '。' : '.'}</p><button type="button" class="btn line" data-act="use" data-v="${shape},${fin},${size}" aria-label="${t('use')}${lang === 'zh' ? '：' : ': '}${SHAPES[shape][lang]}">${t('use')}</button></li>`).join('')}</ul></section>
  <section class="made" id="made"><h2>${t('made')}</h2><ol>${T.steps[L()].map(([a, b], i) => `<li><svg viewBox="0 0 120 70" aria-hidden="true">${['<path d="M8 58h104M60 8v50"/>', '<path d="M12 58Q26 14 60 14T108 58"/><path d="M4 58h112" stroke-dasharray="4 4"/>', '<path class="f" d="M12 58Q26 14 60 14T108 58z"/>', '<path class="f" d="M12 48Q26 10 60 10T108 48z"/><path d="M60 0v10M24 58l-8 10M60 58v12M96 58l8 10"/>'][i]}</svg><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol></section>
  <section class="enquire" id="list"><div><h2>${t('list')}</h2><div data-b="list"></div><div data-b="mine"></div></div><form novalidate><h3>${t('form')}</h3>${['name', 'firm', 'email'].map(k => `<label for="f-${k}">${t(k)}</label><input id="f-${k}" name="${k}" ${k === 'email' ? 'type="email" autocomplete="email"' : `autocomplete="${k === 'name' ? 'name' : 'organization'}"`} maxlength="80" aria-describedby="e-${k}"><p class="err" id="e-${k}"></p>`).join('')}<label for="f-note">${t('note')}</label><textarea id="f-note" name="note" rows="3" maxlength="400"></textarea><button class="btn">${t('send')}</button></form></section>`;

const lines = (ls, cut = 0, rm) => `<ul class="lines">${ls.map((l, i) => `<li><span class="thumb"><img src="assets/${l.shape}-${l.fin}.webp" alt="" width="1000" height="860"></span><div><b>${what(l)}</b><p>${t('pcs', { n: num(l.qty) })}${lang === 'zh' ? '，' : ', '}${l.temp} K${lang === 'zh' ? '，' : ', '}${l.cable} m</p></div><span class="n">${usd(cost([l], cut))}</span>${rm ? `<button type="button" class="plain" data-act="rm" data-v="${i}" aria-label="${t('remove')}${lang === 'zh' ? '：' : ': '}${what(l)}">${t('remove')}</button>` : ''}</li>`).join('')}</ul>`;
const hello = e => t('hello', { x: esc(e.name), n: num(sum(e.lines.map(l => l.qty))), p: usd(cost(e.lines, e.cut)), d: days(e.lines), v: e.days });
const deskHTML = () => { const waiting = S.enq.filter(e => !e.status).length; return `<section class="desk"><header><h1>${t('desk')}</h1><p>${t('deskP')}</p></header><dl class="stats"><div><dt>${t('open')}</dt><dd>${waiting}</dd></div><div><dt>${t('pipe')}</dt><dd>${usd(sum(S.enq.map(e => cost(e.lines, e.cut))))}</dd></div><div><dt>${t('vol')}</dt><dd>${sum(S.enq.flatMap(e => e.lines.map(volume))).toFixed(1)} m³</dd></div></dl>
  <ul class="enqs">${S.enq.map(e => `<li class="s${e.status}"><header><div><h2>${esc(e.firm || e.name)}</h2><p>${esc(e.name)}, ${esc(e.email)}</p></div><p class="tag"><b>${T.st[L()][e.status]}</b><br>${e.id}${lang === 'zh' ? '，' : ', '}${e.sample ? t('ago', { n: e.ago }) + (lang === 'zh' ? '，' : ', ') + t('sample') : t('now')}</p></header>${lines(e.lines, e.cut)}${e.note ? `<blockquote>${esc(e.note)}</blockquote>` : ''}
  <p class="facts">${MARKETS[e.market][lang]}: ${MARKETS[e.market].v}, ${MARKETS[e.market].s}, ${MARKETS[e.market].m}<br>${t('cbm', { v: sum(e.lines.map(volume)).toFixed(1), k: num(Math.round(sum(e.lines.map(l => weight(l) * l.qty)))) })}${lang === 'zh' ? '，' : ', '}${boxes(sum(e.lines.map(volume)))}</p>
  ${e.status ? '' : `<div class="cols two"><div class="field"><h3>${t('cut')}<output>${e.cut}%</output></h3><input type="range" data-cut="${e.id}" min="0" max="10" value="${e.cut}" aria-label="${t('cut')} ${e.id}"></div><div class="field"><h3>${t('validF')}</h3><div class="chips" role="group" aria-label="${t('validF')}">${[15, 30, 60].map(d => `<button type="button" data-act="valid" data-v="${e.id},${d}" aria-pressed="${e.days === d}">${d}</button>`).join('')}</div></div></div>`}
  <h3>${t('reply')}</h3><p class="mail" data-mail="${e.id}">${hello(e)}</p><p class="sum"><span>${t('total')}</span><b data-tot="${e.id}">${usd(cost(e.lines, e.cut))}</b></p>${e.status ? '' : `<button type="button" class="btn" data-act="quote" data-v="${e.id}">${t('quote')}</button>`}</li>`).join('')}</ul></section>`; };

// ---- draw once, then update only what changed
const isDesk = () => location.hash === '#desk';
function render() {
  document.documentElement.lang = lang === 'zh' ? 'zh-Hans' : 'en-GB'; document.title = t('title'); document.body.classList.toggle('is-desk', isDesk());
  $$('[data-t]').forEach(e => e.textContent = t(e.dataset.t)); $('#lang').lang = lang === 'zh' ? 'en' : 'zh-Hans';
  $('#main').innerHTML = isDesk() ? deskHTML() : page(); paint();
}
function paint() {
  const n = S.list.length; $('#count').textContent = n || ''; if (isDesk()) return;
  const c = S.c, set = (k, v) => { const e = $(`[data-b="${k}"]`); if (e.innerHTML !== v) e.innerHTML = v; }, root = $('.studio');
  $$('[data-act][data-v]').forEach(b => { const a = b.dataset.act, v = a in c ? c[a] : S[a]; if (['shape', 'fin', 'size', 'temp', 'wall', 'market'].includes(a)) b.setAttribute('aria-pressed', String(v) === b.dataset.v); });
  const ck = c.shape + c.fin; if (paint.k !== ck || !$('.hang .lamp')) { paint.k = ck; set('lamp', lamp(c)); }
  for (const [k, v] of Object.entries({ wall: WALLS[S.wall].c, light: TEMPS[c.temp].c, dim: S.dim / 100, scale: SIZES[c.size].s, drop: (c.cable - 1) / 4 })) document.documentElement.style.setProperty('--' + k, v);
  set('shapeNote', SHAPES[c.shape].d[lang] + (lang === 'zh' ? '。' : '.')); set('cable', c.cable + ' m'); set('qty', t('pcs', { n: num(c.qty) })); set('unit', usd(unit(c))); set('sub', `${t('total')} <b>${usd(cost([c]))}</b>`);
  $('[data-r=qty]').setAttribute('aria-valuetext', c.qty); $('[data-r=cable]').setAttribute('aria-valuetext', c.cable + ' m');
  const up = TIERS.find(x => x[0] > c.qty); set('nudge', up ? t('more', { n: num(up[0] - c.qty), p: usd(unit(c, up[0])) }) : t('best'));
  set('drawing', drawing(c)); const m = MARKETS[S.market];
  const rows = [['specNo', code(c)], ['material', t(c.fin === 'brass' ? 'brassM' : 'alu')], ['fin', FINISH[c.fin][lang]], ['inside', t('insideV')], ['bulb', `LED, ${c.temp} K`], ['wiring', `${m.v}, ${m.s}`], ['weight', weight(c).toFixed(1) + ' kg'], ['lead2', t('days', { n: days([c]) })]];
  set('table', `<dl class="table">${rows.map(([a, b]) => `<div><dt>${t(a)}</dt><dd>${b}</dd></div>`).join('')}</dl>`);
  const max = unit(c, 50); set('ladder', `<ul class="ladder">${TIERS.map(([q], i) => `<li class="${cutAt(c.qty) === TIERS[i][1] ? 'on' : ''}"><span>${num(q)}${TIERS[i + 1] ? '–' + num(TIERS[i + 1][0] - 1) : '+'}</span><i style="width:${unit(c, q) / max * 100}%"></i><b>${usd(unit(c, q))}</b></li>`).join('')}</ul><p>${t('fob')}</p>`);
  set('market', `<p class="cert">${m.v}, ${m.s}. ${t('mark')}${lang === 'zh' ? '：' : ': '}<b>${m.m}</b>${lang === 'zh' ? '。' : '. '}${t('markNote')}</p>`);
  const v = volume(c); set('ship', `<p>${t('cbm', { v: v.toFixed(1), k: num(Math.round(weight(c) * c.qty)) })}<br><b>${boxes(v)}</b></p><div class="box" aria-hidden="true"><i style="width:${Math.min(100, v / 28 * 100)}%"></i></div>`);
  set('list', S.list.length ? lines(S.list, 0, true) + `<p class="sum"><span>${t('est')}</span><b>${usd(cost(S.list))}</b></p>` : `<p>${t('listEmpty')}</p>`); $('form .btn').disabled = !S.list.length;
  const mine = S.enq.filter(e => !e.sample); set('mine', mine.length ? `<h3>${t('yours')}</h3><ul class="mine">${mine.map(e => `<li><p><b>${e.id}</b> <span class="tag">${T.st[L()][e.status]}</span></p>${e.status ? `<p>${hello(e)}</p>` : `<p>${what(e.lines[0])}${e.lines.length > 1 ? ' +' + (e.lines.length - 1) : ''}</p>`}${e.status === 1 ? `<button type="button" class="btn" data-act="accept" data-v="${e.id}">${t('accept')}</button>` : e.status === 2 ? `<p>${t('thanks')}</p>` : ''}</li>`).join('')}</ul>` : '');
}
const enq = id => S.enq.find(e => e.id === id), calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth';
const ACT = {
  shape(v) { S.c.shape = v; save(); }, fin(v) { S.c.fin = v; save(); }, size(v) { S.c.size = +v; save(); }, temp(v) { S.c.temp = +v; save(); }, wall(v) { S.wall = v; save(); }, market(v) { S.market = v; save(); },
  use(v) { const [shape, fin, size] = v.split(','); Object.assign(S.c, { shape, fin, size: +size }); save(); $('#design').scrollIntoView({ behavior: calm() }); $(`[data-act=shape][data-v=${shape}]`).focus({ preventScroll: true }); },
  add() { S.list.push({ ...S.c }); save(); say(t('added')); }, rm(v) { S.list.splice(+v, 1); save(); ($('[data-act=rm]') || $('#list h2')).focus?.(); },
  print() { window.print(); },
  accept(v) { enq(v).status = 2; save(); },
  valid(v) { const [id, d] = v.split(','); enq(id).days = +d; keep('state', S); const f = document.activeElement?.dataset?.v; render(); $(`[data-v="${f}"]`)?.focus({ preventScroll: true }); },
  quote(v) { enq(v).status = 1; keep('state', S); render(); say(T.st[L()][1]); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.disabled) ACT[b.dataset.act](b.dataset.v); });
document.addEventListener('input', e => {
  const r = e.target.dataset.r, id = e.target.dataset.cut;
  if (r) { const v = +e.target.value; if (r === 'dim') S.dim = v; else S.c[r] = r === 'qty' ? QS[v] : v; save(); }
  if (id) { const q = enq(id); q.cut = +e.target.value; keep('state', S); e.target.closest('.field').querySelector('output').textContent = q.cut + '%'; $(`[data-mail="${id}"]`).innerHTML = hello(q); $(`[data-tot="${id}"]`).textContent = usd(cost(q.lines, q.cut)); }
});
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target, d = Object.fromEntries(['name', 'firm', 'email', 'note'].map(k => [k, f[k].value.trim()]));
  const bad = { name: !d.name && t('needName'), email: !/^\S+@\S+\.\S+$/.test(d.email) && t('needEmail') };
  for (const k of ['name', 'email']) { $('#e-' + k).textContent = bad[k] || ''; f[k].setAttribute('aria-invalid', !!bad[k]); }
  const first = ['name', 'email'].find(k => bad[k]); if (first) return f[first].focus(); if (!S.list.length) return;
  const id = 'WS-0' + S.no++; S.enq.unshift({ id, ...d, market: S.market, lines: S.list, status: 0, cut: 0, days: 30 }); S.list = []; f.reset(); save(); say(t('sent', { n: id })); $('.mine')?.scrollIntoView({ block: 'center', behavior: calm() });
});
$('#lang').onclick = () => { lang = lang === 'zh' ? 'en' : 'zh'; keep('lang', lang); render(); };
$('#reset').onclick = () => { S = fresh(); keep('state', S); render(); scrollTo(0, 0); };
let was = isDesk();
addEventListener('hashchange', () => { if (isDesk() !== was) { was = isDesk(); render(); const to = !was && location.hash.length > 1 && $(location.hash.replace(/[^#\w-]/g, '')); to ? to.scrollIntoView() : scrollTo(0, 0); $('#main').focus({ preventScroll: true }); } });
addEventListener('storage', e => { if (e.key === 'wideshade.state') { S = { ...fresh(), ...load('state', {}) }; isDesk() ? render() : paint(); } });
const start = d => { if (d?.S) ({ S, lang } = d); render(); };
window.claude?.hot?.snapshot?.(() => ({ S, lang }));
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
