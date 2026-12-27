/* Kodara: loja 3D, simulador, menu e formulário */
(function () {
  const $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Menu ---------- */
  const mt = $('#mt'), menu = $('#menu');
  const setMenu = on => { menu.classList.toggle('on', on); mt.setAttribute('aria-expanded', on); mt.textContent = on ? 'Fechar' : 'Menu'; };
  mt.onclick = () => setMenu(!menu.classList.contains('on'));
  menu.addEventListener('click', e => e.target.closest('a') && setMenu(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('on')) { setMenu(false); mt.focus(); } });
  // botão fixo no telemóvel: sai quando o formulário está à vista
  if ('IntersectionObserver' in window) {
    const seen = new Set(), io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); $('#bot').classList.toggle('off', seen.size > 0); });
    io.observe($('#contacto')); io.observe($('.hero .acts')); io.observe($('footer'));
  }

  /* ---------- Simulador ---------- */
  const B = '#1E3FAE', N = '#14192B', W = '#fff';
  const TYPES = {
    restaurante: { c: 'Restaurante', h: 'Mesa posta, é só chegar.', b: 'Reservar mesa', s: ['Almoços', 'Jantares', 'Para levar'],
      a: `<circle cx="100" cy="80" r="56" fill="${W}"/><circle cx="100" cy="80" r="36" fill="${B}"/><path d="M22 28v30a11 11 0 0 0 22 0V28M33 28v104M172 132V28c-16 8-18 34-14 58h14" fill="none" stroke="${N}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>` },
    cabeleireiro: { c: 'Cabeleireiro', h: 'O teu cabelo em boas mãos.', b: 'Marcar hora', s: ['Corte', 'Cor', 'Penteados'],
      a: `<path d="M64 98 142 14M136 98 58 14" stroke="${N}" stroke-width="13" stroke-linecap="round"/><g fill="none" stroke="${B}" stroke-width="13"><circle cx="52" cy="118" r="23"/><circle cx="148" cy="118" r="23"/></g><circle cx="100" cy="58" r="6" fill="${W}"/>` },
    oficina: { c: 'Oficina', h: 'O carro pronto, sem surpresas.', b: 'Marcar revisão', s: ['Revisões', 'Travões', 'Pneus'],
      a: `<path d="M14 108V84a14 14 0 0 1 12-14l22-5 22-27a16 16 0 0 1 12-6h42a16 16 0 0 1 13 6l20 26 18 4a14 14 0 0 1 11 14v26Z" fill="${B}"/><path d="M66 64 82 45h18v19ZM110 45h15l15 19h-30Z" fill="${W}"/><g fill="${N}"><circle cx="56" cy="110" r="21"/><circle cx="146" cy="110" r="21"/></g><g fill="${W}"><circle cx="56" cy="110" r="8"/><circle cx="146" cy="110" r="8"/></g>` },
    loja: { c: 'Loja', h: 'Coisas boas, perto de ti.', b: 'Ver produtos', s: ['Novidades', 'Mais vendidos', 'Encomendas'],
      a: `<path d="M44 50h112l10 92H34Z" fill="${B}"/><path d="M72 72V42a28 28 0 0 1 56 0v30" fill="none" stroke="${N}" stroke-width="9" stroke-linecap="round"/><path d="M78 98a22 22 0 0 0 44 0" fill="none" stroke="${W}" stroke-width="9" stroke-linecap="round"/>` },
    clinica: { c: 'Clínica', h: 'Cuidamos de ti, com tempo.', b: 'Marcar consulta', s: ['Consultas', 'Tratamentos', 'Equipa'],
      a: `<path d="M100 146C52 112 24 86 24 54a38 38 0 0 1 76-10 38 38 0 0 1 76 10c0 32-28 58-76 92Z" fill="${B}"/><path d="M100 54v46M77 77h46" stroke="${W}" stroke-width="13" stroke-linecap="round"/>` },
    obras: { c: 'Remodelações', h: 'A tua casa, bem feita.', b: 'Pedir orçamento', s: ['Remodelações', 'Pintura', 'Canalização'],
      a: `<path d="M38 74h124v70H38Z" fill="${W}"/><path d="M18 80 100 16l82 64" fill="none" stroke="${B}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><path d="M84 144v-40h32v40Z" fill="${B}"/><path d="M132 92h16v18h-16ZM52 92h16v18H52Z" fill="${N}"/>` }
  };
  const nome = $('#nome'), nome2 = $('#nome2');
  let shop = null, paint = () => {};
  function setName(v, from) {
    [nome, nome2].forEach(i => { if (i !== from) i.value = v; });
    const t = v.trim(); $$('[data-n]').forEach(e => { e.textContent = t || 'O teu negócio'; });
    if (shop) { shop.setName(t); paint(); }
  }
  function setType(anim) {
    const t = TYPES[$('#tipos input:checked').value];
    $('#vh').textContent = t.h; $('#vb').textContent = t.b; $('#vc').textContent = t.c; $('#va').innerHTML = '<svg viewBox="0 0 200 160" aria-hidden="true">' + t.a + '</svg>';
    $('#vs').replaceChildren(...t.s.map(x => { const li = document.createElement('li'); li.textContent = x; return li; }));
    if (anim) ['#vh', '#va', '#vs'].forEach(q => { const e = $(q); e.classList.remove('swap'); void e.offsetWidth; e.classList.add('swap'); });
  }
  [nome, nome2].forEach(i => i.addEventListener('input', () => setName(i.value, i)));
  $('#tipos').addEventListener('change', () => setType(true));
  $('#try').addEventListener('submit', e => { e.preventDefault(); nome.blur(); $('#sim').scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); });
  setType(false); setName(nome.value || nome2.value);

  /* ---------- Contacto ---------- */
  const wa = KODARA.whatsapp.replace(/\D/g, ''), ct = $('#ct');
  const row = (k, v, href) => { const li = document.createElement('li'), s = document.createElement('span'), a = document.createElement('a'); s.textContent = k; a.textContent = v; a.href = href; a.rel = 'noopener'; li.append(s, a); ct.append(li); };
  if (wa) row('WhatsApp', '+' + wa, 'https://wa.me/' + wa);
  if (KODARA.email) row('Email', KODARA.email, 'mailto:' + KODARA.email);
  row('Instagram', '@' + KODARA.instagram, 'https://www.instagram.com/' + KODARA.instagram);
  $('#send').textContent = wa ? 'Enviar por WhatsApp' : 'Copiar e abrir o Instagram';
  $('#hint').textContent = wa ? 'Abre o WhatsApp com a mensagem já escrita. Só segue quando carregares em enviar.' : 'Copiamos o pedido e abrimos a conversa no Instagram. É só colar e enviar.';
  const pick = v => $$('#form .chips input').forEach(i => { i.checked = v.includes(i.value); });
  $$('[data-pick]').forEach(a => a.addEventListener('click', () => pick(a.dataset.pick.split(','))));
  $('#quero').addEventListener('click', () => { pick(['Website']); const t = nome2.value.trim(); $('#b').value = (t ? t + ', ' : '') + TYPES[$('#tipos input:checked').value].c.toLowerCase(); });
  $('#form').addEventListener('submit', async e => {
    e.preventDefault();
    const st = $('#st'), n = $('#n').value.trim(), b = $('#b').value.trim(), m = $('#m').value.trim(), w = $$('#form .chips input:checked').map(i => i.value);
    if (!n) { st.textContent = 'Falta o teu nome.'; $('#n').setAttribute('aria-invalid', 'true'); $('#n').focus(); return; }
    $('#n').removeAttribute('aria-invalid');
    const t = ['Olá Kodara! Sou ' + n + (b ? ', do negócio: ' + b : '') + '.', w.length ? 'Preciso de: ' + w.join(', ') + '.' : 'Queria pedir um orçamento.', m].filter(Boolean).join('\n');
    if (wa) { open('https://wa.me/' + wa + '?text=' + encodeURIComponent(t), '_blank', 'noopener'); st.textContent = 'Abrimos o WhatsApp noutro separador. Falta só carregares em enviar.'; return; }
    // copiar antes de abrir: com outro separador à frente, a cópia pode ser recusada
    const copy = navigator.clipboard ? navigator.clipboard.writeText(t).then(() => true, () => false) : Promise.resolve(false);
    const tab = open('', '_blank'), ok = await copy, url = 'https://ig.me/m/' + KODARA.instagram;
    if (tab) { tab.opener = null; tab.location = url; }
    st.textContent = (ok ? 'Pedido copiado. ' : 'Não conseguimos copiar o pedido. Escreve-nos diretamente. ') + (tab ? 'Abrimos o Instagram noutro separador.' : 'Abre a conversa com @' + KODARA.instagram + ' no Instagram.') + (ok ? ' Cola a mensagem e envia.' : '');
  });

  /* ---------- Loja 3D: carrega depois da página, nunca prende o scroll ---------- */
  const box = $('#shop'), load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
  async function start() {
    try {
      await load('assets/three.min.js'); await load('assets/shop.js?v=3');
      if (document.fonts) await document.fonts.load('600 40px Gabarito');
      const sh = createShop($('#cv')), phone = matchMedia('(max-width:899px)');
      let queued = false;
      paint = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; sh.render(); }); } };
      const size = () => { sh.resize(box.clientWidth, box.clientHeight, phone.matches); paint(); };
      let w0 = 0; addEventListener('resize', () => { if (innerWidth !== w0 || !phone.matches) { w0 = innerWidth; size(); } });
      shop = sh; size(); sh.setName(nome.value.trim()); sh.door(still ? 1 : 0); sh.render(); box.classList.add('on');
      if (still) return;
      // a porta abre uma vez, sozinha
      const t0 = performance.now() + 500;
      (function open(now) { const q = Math.min(1, Math.max(0, (now - t0) / 1300)); sh.door(1 - Math.pow(1 - q, 3)); sh.render(); if (q < 1) requestAnimationFrame(open); })(performance.now());
      if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
        let tx = 0, ty = 0, x = 0, y = 0, on = false;
        const step = () => { x += (tx - x) * .08; y += (ty - y) * .08; sh.look(x, y); sh.render(); on = Math.abs(tx - x) + Math.abs(ty - y) > .002; if (on) requestAnimationFrame(step); };
        $('.hero').addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; if (!on) { on = true; requestAnimationFrame(step); } });
      }
    } catch (err) { console.warn('Kodara: loja 3D indisponível', err); } // fica a imagem
  }
  window.requestIdleCallback ? requestIdleCallback(start, { timeout: 1200 }) : setTimeout(start, 300);
})();
