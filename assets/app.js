/* Kodara: letreiro, simulador, menu e formulário */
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
  // bg: cor do fundo da imagem; claro: texto escuro por cima
  const TYPES = {
    restaurante: { c: 'Restaurante', q: 'restaurante', h: 'Mesa posta, é só chegar.', d: 'Comida de casa, feita todos os dias com o que há de fresco.', b: 'Reservar mesa', bg: '#1234A2', s: [['Almoços', 'Prato do dia, de segunda a sexta'], ['Jantares', 'Carta completa e vinhos da região'], ['Para levar', 'Encomenda por telefone e vem buscar']] },
    cabeleireiro: { c: 'Cabeleireiro', q: 'cabeleireiro', h: 'O teu cabelo em boas mãos.', d: 'Corte, cor e tratamento, com hora marcada e sem pressas.', b: 'Marcar hora', bg: '#BECCE7', claro: true, s: [['Corte', 'Feminino, masculino e criança'], ['Cor', 'Madeixas, raízes e coloração completa'], ['Tratamentos', 'Hidratação e reparação']] },
    oficina: { c: 'Oficina', q: 'oficina', h: 'O carro pronto, sem surpresas.', d: 'Dizemos o que é preciso e quanto custa antes de começar.', b: 'Marcar revisão', bg: '#101833', s: [['Revisões', 'Óleo, filtros e verificação geral'], ['Travões', 'Pastilhas, discos e líquido'], ['Pneus', 'Montagem, equilíbrio e alinhamento']] },
    loja: { c: 'Loja', q: 'loja', h: 'Coisas boas, perto de ti.', d: 'Escolhidas uma a uma, para ti ou para oferecer.', b: 'Ver produtos', bg: '#EEA428', claro: true, s: [['Novidades', 'O que acabou de chegar'], ['Presentes', 'Com embrulho incluído'], ['Encomendas', 'Reserva e levanta na loja']] },
    clinica: { c: 'Clínica', q: 'clínica', h: 'Cuidamos de ti, com tempo.', d: 'Uma equipa que te ouve e explica cada passo.', b: 'Marcar consulta', bg: '#CBD7F0', claro: true, s: [['Consultas', 'Presenciais, com hora marcada'], ['Tratamentos', 'Plano adaptado a cada pessoa'], ['Equipa', 'Conhece quem te vai receber']] },
    obras: { c: 'Remodelações', q: 'remodelações', h: 'A tua casa, bem feita.', d: 'Visitamos, orçamentamos e cumprimos o prazo combinado.', b: 'Pedir orçamento', bg: '#193FB8', s: [['Remodelações', 'Cozinhas, casas de banho e interiores'], ['Pintura', 'Interior e exterior'], ['Canalização', 'Instalação e reparação']] }
  };
  const nome = $('#nome'), nome2 = $('#nome2'), view = $('#view'), pg = $('#pg');
  const put = (q, v) => $$(q).forEach(e => { e.textContent = v; });
  const type = () => $('#tipos input:checked').value;
  const pen = document.createElement('canvas').getContext('2d');
  function setName(v, from) {
    [nome, nome2].forEach(i => { if (i !== from) i.value = v; });
    const t = v.trim(); put('[data-n]', t || 'O teu negócio');
    // letreiro: o nome enche a caixa de luz sem sair dela
    pen.font = '600 100px Gabarito, sans-serif';
    const fs = Math.min(.12, .9 / (pen.measureText(t || 'K').width / 100));
    $$('.sign').forEach(s => { const b = s.querySelector('b'); s.querySelector('svg').style.display = t ? 'none' : ''; b.hidden = !t; b.textContent = t; b.style.setProperty('--fs', fs.toFixed(4)); });
    const slug = t.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, m => /^[\u0300-\u036f]+$/.test(m) ? '' : '-').replace(/^-|-$/g, '');
    $('#url').textContent = (slug || 'o-teu-negocio') + '.pt';
  }
  function setType(anim) {
    const k = type(), t = TYPES[k];
    put('[data-h]', t.h); put('[data-d]', t.d); put('[data-b]', t.b); put('#vc', t.c); put('#q', t.q + ' perto de mim');
    $$('[data-im]').forEach(i => { i.src = 'assets/x-' + k + '.webp'; });
    $('#vs').replaceChildren(...t.s.map(x => { const li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span'); b.textContent = x[0]; s.textContent = x[1]; li.append(b, s); return li; }));
    const st = view.style; st.setProperty('--bg', t.bg); st.setProperty('--fg', t.claro ? '#14192B' : '#fff');
    st.setProperty('--cta', t.claro ? (k === 'loja' ? '#14192B' : '#1E3FAE') : '#F5B72E'); st.setProperty('--ctaf', t.claro ? '#fff' : '#14192B');
    if (anim) { view.classList.remove('swap'); void view.offsetWidth; view.classList.add('swap'); }
  }
  const tabs = $$('.tabs button');
  const page = n => { pg.dataset.p = n; tabs.forEach((b, i) => b.setAttribute('aria-pressed', i === n)); };
  tabs.forEach((b, i) => { b.onclick = () => page(i); });
  [nome, nome2].forEach(i => i.addEventListener('input', () => setName(i.value, i)));
  $('#tipos').addEventListener('change', () => { page(0); setType(true); });
  $('#try').addEventListener('submit', e => { e.preventDefault(); nome.blur(); $('#sim').scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); });
  setType(false); setName(nome.value || nome2.value);
  if (document.fonts) document.fonts.load('600 40px Gabarito').then(() => setName(nome.value));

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
  $('#quero').addEventListener('click', () => { pick(['Website']); const t = nome2.value.trim(); $('#b').value = (t ? t + ', ' : '') + TYPES[type()].c.toLowerCase(); });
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
})();
