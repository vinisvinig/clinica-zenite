/* Clínica · comportamento das 5 páginas, sem dependências */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WA = (window.CLINICA && window.CLINICA.whatsapp) || '';

  /* nav ganha fundo ao rolar */
  const nav = $('.nav');
  const palco = document.querySelector('.palco');
  const marcaNav = () => nav.classList.toggle('rolou', scrollY > (palco ? palco.offsetHeight - 70 : 24));
  marcaNav(); addEventListener('scroll', marcaNav, { passive: true });

  /* menu do celular */
  const botao = $('.nav-menu'), menu = $('#menu-celular');
  const abreMenu = (abrir) => {
    botao.setAttribute('aria-expanded', abrir);
    nav.classList.toggle('menu-aberto', abrir);
    document.body.classList.toggle('menu-aberto-body', abrir);
    if (abrir) { menu.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('aberto'))); document.body.style.overflow = 'hidden'; }
    else { menu.classList.remove('aberto'); document.body.style.overflow = ''; setTimeout(() => { if (botao.getAttribute('aria-expanded') === 'false') menu.hidden = true; }, 700); }
  };
  botao && botao.addEventListener('click', () => abreMenu(botao.getAttribute('aria-expanded') !== 'true'));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && botao.getAttribute('aria-expanded') === 'true') { abreMenu(false); botao.focus(); } });

  /* aviso (toast) */
  const aviso = $('.aviso'); let tAviso;
  const avisa = (html) => { aviso.innerHTML = html; aviso.classList.add('mostra'); clearTimeout(tAviso); tAviso = setTimeout(() => aviso.classList.remove('mostra'), 5200); };

  /* WhatsApp: com número configurado abre a conversa; sem número, mostra a mensagem (modo demonstração) */
  const abreWhats = (texto) => {
    if (WA) { window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(texto), '_blank', 'noopener'); return; }
    const esc = texto.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
    avisa('<b>Demonstração.</b> No site da clínica, isto abre o WhatsApp da recepção com: “' + esc + '”');
  };
  $$('[data-wa]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); if (botao && botao.getAttribute('aria-expanded') === 'true') abreMenu(false); abreWhats(a.dataset.wa); }));

  /* revelação ao entrar na tela */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  $$('.revela').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 90 + 'ms'; io.observe(el); });

  /* legenda da nuvem: acompanha a forma que o céu está desenhando */
  const leg = $('.legenda');
  if (leg) {
    const L = ['legendas', 'pareces', 'nomes', 'salas'].map((k) => JSON.parse(leg.dataset[k]));
    const raiz = leg.getAttribute('href').split('especialidades/')[0];
    document.addEventListener('ceu:forma', (e) => {
      const i = e.detail;
      leg.classList.add('troca');
      setTimeout(() => {
        leg.href = raiz + 'especialidades/#' + L[0][i];
        $('.legenda-parece b', leg).textContent = L[1][i];
        $('.legenda-nome', leg).textContent = L[2][i];
        $('.legenda-sala', leg).textContent = L[3][i];
        leg.classList.remove('troca');
      }, calmo ? 0 : 1500);
    });
  }

  /* frase que acende palavra por palavra conforme a rolagem */
  const frase = $('[data-palavras]');
  let palavras = [];
  if (frase) {
    const fortes = JSON.parse(frase.dataset.fortes || '[]');
    frase.innerHTML = frase.textContent.trim().split(/\s+/).map((p) => '<span class="pal' + (fortes.includes(p) ? ' forte' : '') + '">' + p + '</span>').join(' ');
    palavras = $$('.pal', frase);
  }

  /* rastro de avião entre os passos */
  const rastro = $('.rastro');
  const rastroPath = rastro && $('path', rastro);
  const aviao = rastro && $('.aviaozinho', rastro);
  let rastroLen = 0;
  if (rastroPath) { rastroLen = rastroPath.getTotalLength(); rastroPath.style.strokeDasharray = rastroLen; rastroPath.style.strokeDashoffset = calmo ? 0 : rastroLen; }

  const aoRolar = () => {
    const h = innerHeight;
    if (palavras.length && !calmo) {
      const r = frase.getBoundingClientRect();
      const prog = Math.min(1, Math.max(0, (h * 0.85 - r.top) / (r.height + h * 0.35)));
      const n = prog * palavras.length;
      palavras.forEach((p, i) => p.style.setProperty('--o', Math.min(1, Math.max(0.16, n - i + 0.16)).toFixed(2)));
    }
    if (rastroPath && !calmo) {
      const r = rastro.getBoundingClientRect();
      const prog = Math.min(1, Math.max(0, (h * 0.9 - r.top) / (h * 0.6)));
      rastroPath.style.strokeDashoffset = (rastroLen * (1 - prog)).toFixed(1);
      if (aviao) { const pt = rastroPath.getPointAtLength(rastroLen * prog); aviao.style.transform = 'translate(' + (pt.x / 1000 * r.width) + 'px,' + (pt.y / 60 * r.height) + 'px)'; aviao.style.opacity = prog > 0.02 && prog < 0.98 ? 1 : 0; }
    }
  };
  if (palavras.length || rastroPath) { aoRolar(); addEventListener('scroll', () => requestAnimationFrame(aoRolar), { passive: true }); addEventListener('resize', aoRolar); }

  /* contadores (Sobre) */
  const contador = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return; contador.unobserve(e.target);
    const el = e.target, fim = parseInt(el.dataset.conta, 10), ini = fim > 1000 ? fim - 12 : 0, t0 = performance.now(), dur = 1400;
    if (calmo) return;
    const passo = (t) => { const k = Math.min(1, (t - t0) / dur), ease = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(ini + (fim - ini) * ease); if (k < 1) requestAnimationFrame(passo); };
    requestAnimationFrame(passo);
  }), { threshold: 0.6 });
  $$('[data-conta]').forEach((el) => contador.observe(el));

  /* índice de especialidades acompanha a rolagem */
  const links = $$('.indice a');
  if (links.length) {
    const marca = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => { const on = a.getAttribute('href') === '#' + e.target.id; a.classList.toggle('ativo', on); if (on) a.scrollIntoView({ block: 'nearest', inline: 'center', behavior: calmo ? 'auto' : 'smooth' }); });
    }), { rootMargin: '-45% 0px -50% 0px' });
    $$('.esp').forEach((s) => marca.observe(s));
  }

  /* filtro da equipe */
  const chips = $$('.chip');
  chips.forEach((c) => c.addEventListener('click', () => {
    chips.forEach((x) => x.setAttribute('aria-pressed', x === c));
    const f = c.dataset.filtro;
    $$('.card:not(.card-cta)').forEach((card) => { card.hidden = !!f && card.dataset.esp !== f; });
  }));

  /* formulário de contato → mensagem pronta no WhatsApp */
  const form = $('#form-agenda');
  if (form) {
    const sel = form.elements.esp;
    const q = new URLSearchParams(location.search).get('esp');
    if (q && [...sel.options].some((o) => o.value === q)) sel.value = q;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nome = form.elements.nome;
      if (!nome.value.trim()) { nome.setAttribute('aria-invalid', 'true'); nome.focus(); avisa('Só falta o seu nome.'); return; }
      nome.removeAttribute('aria-invalid');
      const op = sel.selectedOptions[0];
      const periodo = form.elements.periodo.value;
      let txt = 'Olá! Sou ' + nome.value.trim() + '. ';
      txt += op.value ? 'Gostaria de agendar ' + op.dataset.nome + ' com ' + op.dataset.medico + '. ' : 'Ainda não sei qual especialidade procurar, podem me ajudar? ';
      txt += 'Prefiro ' + (periodo === 'Sábado' ? 'sábado' : 'de ' + periodo.toLowerCase()) + '.';
      if (form.elements.msg.value.trim()) txt += ' ' + form.elements.msg.value.trim();
      abreWhats(txt);
    });
  }

  /* aberto agora? (hora de Brasília) */
  const agora = $('.agora');
  if (agora) {
    try {
      const hs = JSON.parse(agora.dataset.horarios);
      const p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
      const dia = p.find((x) => x.type === 'weekday').value, min = +p.find((x) => x.type === 'hour').value * 60 + +p.find((x) => x.type === 'minute').value;
      const m = (s) => +s.slice(0, 2) * 60 + +s.slice(3);
      const hoje = hs.find((h) => h.schema.includes(dia));
      if (hoje && min >= m(hoje.abre) && min < m(hoje.fecha)) { agora.textContent = 'Aberto agora · fecha às ' + hoje.fecha.replace(':00', 'h'); agora.style.setProperty('--cor', '#16A37A'); }
      else { agora.textContent = 'Fechado agora · deixe sua mensagem no WhatsApp'; agora.style.setProperty('--cor', '#E0A100'); }
    } catch (_) {}
  }
})();
