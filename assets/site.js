/* Kodara: scroll, história, formulário */
(function () {
  const $ = (q, r) => (r || document).querySelector(q), $$ = (q, r) => [...(r || document).querySelectorAll(q)];
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
  const out = t => 1 - Math.pow(1 - t, 3), io = t => t * t * (3 - 2 * t);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Menu ---------- */
  const mt = $('#mt'), menu = $('#menu');
  const setMenu = on => { menu.classList.toggle('on', on); mt.setAttribute('aria-expanded', on); mt.textContent = on ? 'Fechar' : 'Menu'; };
  mt.onclick = () => setMenu(!menu.classList.contains('on'));
  menu.addEventListener('click', e => e.target.closest('a') && setMenu(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('on')) { setMenu(false); mt.focus(); } });

  /* ---------- Contacto ---------- */
  const wa = KODARA.whatsapp.replace(/\D/g, ''), ct = $('#ct');
  const row = (k, v, href) => { const li = document.createElement('li'), s = document.createElement('span'); s.textContent = k; const a = document.createElement(href ? 'a' : 'span'); a.textContent = v; if (href) { a.href = href; a.rel = 'noopener'; } li.append(s, a); ct.append(li); };
  if (wa) row('WhatsApp', '+' + wa, 'https://wa.me/' + wa);
  if (KODARA.email) row('Email', KODARA.email, 'mailto:' + KODARA.email);
  row('Instagram', '@' + KODARA.instagram, 'https://www.instagram.com/' + KODARA.instagram);
  $('#send').textContent = wa ? 'Enviar por WhatsApp' : 'Copiar e abrir o Instagram';
  $('#hint').textContent = wa ? 'Abre o WhatsApp com a mensagem já escrita. Só segue quando carregares em enviar.' : 'Copiamos o pedido e abrimos a conversa no Instagram. É só colar e enviar.';
  $$('[data-pick]').forEach(a => a.addEventListener('click', () => { const v = a.dataset.pick.split(','); $$('.chips input').forEach(i => { i.checked = v.includes(i.value); }); }));
  $('#form').addEventListener('submit', async e => {
    e.preventDefault();
    const st = $('#st'), n = $('#n').value.trim(), b = $('#b').value.trim(), m = $('#m').value.trim(), w = $$('.chips input:checked').map(i => i.value);
    if (!n) { st.textContent = 'Falta o teu nome.'; $('#n').setAttribute('aria-invalid', 'true'); $('#n').focus(); return; }
    $('#n').removeAttribute('aria-invalid');
    const t = ['Olá Kodara! Sou ' + n + (b ? ', do negócio: ' + b : '') + '.', w.length ? 'Preciso de: ' + w.join(', ') + '.' : 'Queria pedir um orçamento.', m].filter(Boolean).join('\n');
    if (wa) { open('https://wa.me/' + wa + '?text=' + encodeURIComponent(t), '_blank', 'noopener'); st.textContent = 'Abrimos o WhatsApp noutro separador. Falta só carregares em enviar.'; return; }
    let ok = true; const tab = open('', '_blank');
    try { await navigator.clipboard.writeText(t); } catch (_) { ok = false; }
    const url = 'https://ig.me/m/' + KODARA.instagram;
    if (tab) { tab.opener = null; tab.location = url; }
    st.textContent = (ok ? 'Pedido copiado. ' : 'Não conseguimos copiar o pedido. Escreve-nos diretamente. ') + (tab ? 'Abrimos o Instagram noutro separador.' : 'Abre a conversa com @' + KODARA.instagram + ' no Instagram.') + (ok ? ' Cola a mensagem e envia.' : '');
  });

  /* ---------- Frase que se enche ---------- */
  const words = $('#words');
  words.innerHTML = words.textContent.split(' ').map(w => '<span>' + w + '</span>').join(' ');
  const W = $$('span', words);
  function fill() {
    if (still) return;
    const r = words.getBoundingClientRect(), q = clamp((innerHeight * .86 - r.top) / (r.height + innerHeight * .3));
    W.forEach((w, i) => { w.style.opacity = .22 + .78 * clamp((q * (W.length + 3) - i) / 3); });
  }

  /* ---------- Visita + história ---------- */
  const track = $('#track'), stage = $('#stage'), cv = $('#cv'), ball = $('#ball');
  const play = $('#play'), KEY = 'kodara-animacao';
  let chosen = false; try { chosen = localStorage.getItem(KEY) === '1'; } catch (_) {}
  // Telemóvel com "reduzir movimento": versão parada, com um botão para ligar a animação
  if (still && !chosen) {
    play.hidden = false;
    play.onclick = () => { play.hidden = true; try { localStorage.setItem(KEY, '1'); } catch (_) {} scrollTo(0, 0); film(); };
    return;
  }
  film();

  function film() {
  let walk = null;
  try { walk = window.THREE && createWalk(cv); } catch (err) { console.warn('Kodara: sem 3D', err); }
  if (!walk) { cv.style.display = 'none'; walk = photo(); } // sem 3D: a mesma história, a partir da imagem da loja

  document.documentElement.classList.add('film');
  const END = walk.END, START = [0, 1.5, 3, 4.7, 6.15].map(x => END + x), LAST = END + 7.4;
  track.style.height = 'calc(100svh * ' + (LAST + 1) + ')';
  const scenes = $$('.sc').map((el, i) => ({
    el, s: START[i], len: (START[i + 1] || LAST) - START[i],
    parts: $$('[data-at]', el).map(p => ({ p, at: +p.dataset.at, from: p.dataset.from })), b: $('[data-ball]', el)
  }));
  const tags = (walk.photo ? [] : $$('.tag')).map(el => ({ el, w: el.dataset.w.split(',').map(Number) }));
  const hero = $('#hero'), cta = $('#cta'), jump = $('#jump'), typed = $('#typed'), query = typed.textContent;
  let vw = 0, vh = 0, A = [], goal = 0, s = 0, last = 0, shown = -1, dirty = true;

  function place(el) { // posição sem as transformações
    let x = 0, y = 0, e = el; while (e && e !== stage) { x += e.offsetLeft + (e === el ? 0 : e.clientLeft); y += e.offsetTop + (e === el ? 0 : e.clientTop); e = e.offsetParent; }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight };
  }
  function measure() {
    vw = stage.clientWidth; vh = stage.clientHeight; walk.resize(vw, vh);
    const b = walk.ballAt(); A = [{ x: b.x - b.r, y: b.y - b.r, w: b.r * 2, h: b.r * 2 }].concat(scenes.map(k => place(k.b)));
    dirty = true;
  }
  const win = (s, w) => Math.min(clamp((s - w[0]) / (w[1] - w[0])), 1 - clamp((s - w[2]) / (w[3] - w[2])));
  const OFF = { up: [0, 70], left: [-90, 0], right: [90, 0], drop: [0, -70], grow: [0, 0] };

  function draw(s) {
    if (s <= END + .02) walk.render(s);
    const h = 1 - clamp((s - .25) / .4);
    hero.style.opacity = h; hero.style.visibility = h > 0 ? 'visible' : 'hidden'; hero.style.transform = 'translateY(' + (h - 1) * 40 + 'px)';
    tags.forEach(t => { const o = win(s, t.w); t.el.style.visibility = o > 0 ? 'visible' : 'hidden'; t.el.style.opacity = o; t.el.style.transform = 'translateY(' + (1 - out(o)) * 24 + 'px)'; });

    // a bola viaja entre as âncoras e muda a cor do ecrã à passagem
    let B = A[0], lift = 0;
    for (let i = 0; i < scenes.length; i++) {
      const a = i ? scenes[i].s + .2 : END + .02, q = clamp((s - a) / (i ? .5 : .35)); if (q <= 0) break;
      const e = io(q), f = A[i], t = A[i + 1];
      B = { x: lerp(f.x, t.x, e), y: lerp(f.y, t.y, e), w: lerp(f.w, t.w, e), h: lerp(f.h, t.h, e) };
      lift = i ? Math.sin(q * Math.PI) * vh * (i === 3 ? .16 : .07) : 0;
      if (i === 4) B.rad = lerp(f.h / 2, 10, e);
    }
    const on = s >= END;
    const done = s >= scenes[4].s + .7; // a bola já é o botão
    ball.style.visibility = on && !done ? 'visible' : 'hidden';
    ball.style.width = B.w + 'px'; ball.style.height = B.h + 'px'; ball.style.borderRadius = (B.rad || B.h / 2) + 'px';
    ball.style.transform = 'translate(' + B.x + 'px,' + (B.y - lift) + 'px)';
    cta.style.visibility = done ? 'visible' : 'hidden';

    scenes.forEach((k, i) => {
      const next = scenes[i + 1], vis = s >= k.s && !(next && s >= next.s + .5);
      k.el.style.visibility = vis ? 'visible' : 'hidden'; if (!vis) return;
      if (i) {
        const q = clamp((s - k.s) / .48), o = A[i], cx = o.x + o.w / 2, cy = o.y + o.h / 2;
        const R = Math.hypot(Math.max(cx, vw - cx), Math.max(cy, vh - cy));
        k.el.style.clipPath = q >= 1 ? 'none' : 'circle(' + (o.w / 2 * Math.min(1, q * 20) + R * q * q) + 'px at ' + cx + 'px ' + cy + 'px)';
      } else k.el.style.opacity = clamp((s - k.s) / .22);
      const p = (s - k.s) / k.len;
      k.parts.forEach(m => {
        const q = out(clamp((p - m.at) / .16)), d = OFF[m.from];
        m.p.style.opacity = clamp(q * 1.6);
        m.p.style.transform = m.from === 'grow' ? 'scale(' + q + ')' : 'translate(' + d[0] * (1 - q) + 'px,' + d[1] * (1 - q) + 'px)';
        if (m.from === 'grow') m.p.style.transformOrigin = '50% 100%';
      });
      if (!i) typed.textContent = query.slice(0, Math.round(clamp((p - .08) / .3) * query.length)) || '\u00a0';
    });
    jump.style.visibility = s > .5 && s < scenes[4].s + .3 ? 'visible' : 'hidden';
  }

  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min(60, now - last); last = now;
    goal = clamp((scrollY - track.offsetTop) / vh, 0, LAST + 1);
    if (Math.abs(goal - s) > 3.5) s = goal; // saltos pelo menu não repetem o filme
    s += (goal - s) * (1 - Math.exp(-dt / 120)); if (Math.abs(goal - s) < .0008) s = goal;
    if (s !== shown || dirty) { if (s < LAST + 1 || shown < LAST + 1) draw(s); shown = s; dirty = false; }
    fill();
  }
  let bw = 0;
  function onSize() { if (innerWidth === bw && Math.abs(stage.clientHeight - vh) < 2) return; bw = innerWidth; measure(); }
  addEventListener('resize', onSize);
  (document.fonts ? document.fonts.load('600 40px Gabarito').then(() => document.fonts.ready) : Promise.resolve()).then(measure);
  measure(); requestAnimationFrame(tick);
  window.__s = () => s;
  }

  // Alternativa sem WebGL: aproxima a imagem da loja até ao branco
  function photo() {
    const img = document.createElement('div'), white = document.createElement('div'); let w = 0, h = 0;
    img.className = 'photo'; white.className = 'photo white'; cv.after(img, white);
    return {
      END: 1.6, photo: true, resize(a, b) { w = a; h = b; },
      render(s) { const q = clamp(s / 1.6); img.style.transform = 'scale(' + (1 + 2.4 * q * q) + ')'; white.style.opacity = clamp((q - .55) / .4); },
      ballAt() { return { x: w / 2, y: h / 2, r: 24 }; }
    };
  }
})();
