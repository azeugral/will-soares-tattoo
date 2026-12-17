(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const ZAP = '5518996772956';
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const ano = $('#ano');
  if (ano) ano.textContent = new Date().getFullYear();

  /* fundo do hero: fumaça de tinta em preto e cinza, sem interação.
     Desktop: WebGL ao vivo (tinta.js). Celular: MP4 renderizado do mesmo shader. */
  const hero = $('.hero'), tela = $('#tinta'), video = $('#tinta-video');
  const celular = matchMedia('(max-width: 760px), (hover: none) and (pointer: coarse)');
  const deitado = matchMedia('(orientation: landscape)');
  let glAtivo = false, videoAtivo = false;
  function escolherFundo() {
    if (celular.matches) { if (!videoAtivo) iniciarVideo(); }
    else if (!glAtivo) iniciarTinta();
  }
  function iniciarVideo() {
    if (!video) return;
    videoAtivo = true;
    video.muted = true;
    video.preload = 'auto';
    trocarVideo();
    deitado.addEventListener ? deitado.addEventListener('change', trocarVideo) : deitado.addListener(trocarVideo);
  }
  function trocarVideo() {
    const src = deitado.matches ? video.dataset.deitado : video.dataset.emPe;
    if (video.getAttribute('src') !== src) {
      const t = video.currentTime || 0;
      video.src = src;
      video.addEventListener('loadedmetadata', () => { try { video.currentTime = t % (video.duration || 12); } catch (e) {} }, { once: true });
    }
    const p = video.play();
    if (p && p.catch) p.catch(() => {});
  }
  function iniciarTinta() {
    if (!hero || !tela || !window.tintaGL) return;
    const t = window.tintaGL(tela);
    if (!t) return;
    glAtivo = true;
    const PERIODO = 20, RAIO = .35;
    function medir() {
      const w = Math.max(1, Math.round(tela.clientWidth * .6)), h = Math.max(1, Math.round(tela.clientHeight * .6));
      if (tela.width !== w || tela.height !== h) { tela.width = w; tela.height = h; }
    }
    medir(); addEventListener('resize', medir);
    let visivel = true;
    new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }).observe(hero);
    const t0 = performance.now();
    function quadro(agora) {
      if (visivel && !celular.matches) {
        medir();
        t.desenhar(reduz ? 1 : ((agora - t0) / 1000 / PERIODO) * Math.PI * 2, RAIO);
        tela.classList.add('pronto');
      }
      if (!reduz) requestAnimationFrame(quadro);
    }
    requestAnimationFrame(quadro);
  }
  escolherFundo();
  celular.addEventListener ? celular.addEventListener('change', escolherFundo) : celular.addListener(escolherFundo);

  /* topo sólido + WhatsApp flutuante */
  const topo = $('#topo'), zap = $('.zap');
  function rolar() {
    const y = scrollY;
    const limite = hero ? hero.offsetHeight * .75 : 120;
    if (hero) topo && topo.classList.toggle('solido', y > 40);
    zap && zap.classList.toggle('visivel', y > limite);
  }
  addEventListener('scroll', rolar, { passive: true });
  rolar();

  /* link ativo no menu */
  const links = $$('.topo nav a[href^="#"]');
  if (links.length) {
    const io = new IntersectionObserver(ents => ents.forEach(e => {
      if (e.isIntersecting) links.forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + e.target.id));
    }), { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(s => io.observe(s));
  }

  /* menu de celular */
  const gaveta = $('#gaveta'), menuBtn = $('.menu-btn');
  function gavetaAbrir(abrir) {
    if (!gaveta) return;
    gaveta.classList.toggle('aberta', abrir);
    gaveta.setAttribute('aria-hidden', String(!abrir));
    menuBtn && menuBtn.setAttribute('aria-expanded', String(abrir));
    document.documentElement.style.overflow = abrir ? 'hidden' : '';
    if (abrir) $('.fechar', gaveta).focus();
  }
  menuBtn && menuBtn.addEventListener('click', () => gavetaAbrir(true));
  gaveta && $('.fechar', gaveta).addEventListener('click', () => gavetaAbrir(false));
  gaveta && $$('a', gaveta).forEach(a => a.addEventListener('click', () => gavetaAbrir(false)));

  /* entradas */
  const surge = $$('.surge');
  if ('IntersectionObserver' in window && !reduz) {
    const io = new IntersectionObserver(ents => ents.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    surge.forEach(el => io.observe(el));
  } else surge.forEach(el => el.classList.add('visto'));

  /* portfólio: grade 4:5 */
  const CATS = { todos: 'Todos', real: 'Realismo', fine: 'Fine line', black: 'Blackwork', esc: 'Escrita', cob: 'Reformas' };
  const galeria = $('#galeria');
  const obras = window.OBRAS || [];
  let visiveis = [];
  if (galeria && obras.length) {
    const limite = +galeria.dataset.limite || Infinity;
    galeria.innerHTML = obras.map((o, i) => `<button class="obra" type="button" data-c="${o.c}" data-i="${i}" aria-label="Ampliar: ${o.t}">
      <span class="moldura"><img src="assets/obras/${o.f}-640.webp" alt="${o.t}" width="640" height="800"></span></button>`).join('');
    const filtros = $('.filtros');
    filtros.innerHTML = Object.entries(CATS).map(([k, v], i) =>
      `<button type="button" data-f="${k}" aria-pressed="${i === 0}">${v}</button>`).join('');
    function filtrar(cat) {
      let n = 0;
      $$('.obra', galeria).forEach(b => {
        const ok = cat === 'todos' || b.dataset.c === cat;
        b.classList.toggle('oculta', !(ok && n < limite));
        if (ok) n++;
      });
      visiveis = $$('.obra:not(.oculta)', galeria);
      $$('button', filtros).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === cat)));
    }
    filtros.addEventListener('click', e => { const b = e.target.closest('button'); if (b) filtrar(b.dataset.f); });
    filtrar('todos');
    galeria.addEventListener('click', e => { const b = e.target.closest('.obra'); if (b) abrirLuz(visiveis.indexOf(b)); });
  }

  /* tela cheia */
  const luz = $('#luz'), luzImg = $('#luz-img'), luzCont = $('#luz-cont');
  let li = 0, ultimoFoco = null;
  function pintarLuz() {
    const b = visiveis[li]; if (!b) return;
    const i = +b.dataset.i, o = obras[i];
    luzImg.style.opacity = 0;
    const src = `assets/obras/${o.f}-1200.webp`;
    const tmp = new Image(); tmp.src = src;
    const mostrar = () => { luzImg.src = src; luzImg.alt = o.t; luzImg.style.opacity = 1; };
    tmp.decode ? tmp.decode().then(mostrar, mostrar) : mostrar();
    luzCont.textContent = '';
    const leg = $('#luz-leg'); if (leg) leg.textContent = o.t;
  }
  function abrirLuz(i) {
    if (!luz || i < 0) return;
    ultimoFoco = document.activeElement;
    li = i; pintarLuz();
    luz.classList.add('aberta'); luz.setAttribute('aria-hidden', 'false');
    document.documentElement.style.overflow = 'hidden';
    $('.fechar-luz', luz).focus();
  }
  function fecharLuz() {
    luz.classList.remove('aberta'); luz.setAttribute('aria-hidden', 'true');
    document.documentElement.style.overflow = '';
    ultimoFoco && ultimoFoco.focus();
  }
  function passo(d) { li = (li + d + visiveis.length) % visiveis.length; pintarLuz(); }
  if (luz) {
    $('.fechar-luz', luz).addEventListener('click', fecharLuz);
    $('.ant', luz).addEventListener('click', () => passo(-1));
    $('.prox', luz).addEventListener('click', () => passo(1));
    luz.addEventListener('click', e => { if (e.target === luz || e.target.classList.contains('luz-palco')) fecharLuz(); });
    addEventListener('keydown', e => {
      if (e.key === 'Escape') { if (luz.classList.contains('aberta')) fecharLuz(); else if (gaveta && gaveta.classList.contains('aberta')) gavetaAbrir(false); }
      if (!luz.classList.contains('aberta')) return;
      if (e.key === 'ArrowLeft') passo(-1);
      if (e.key === 'ArrowRight') passo(1);
    });
    let x0 = null;
    luz.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    luz.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 45) passo(dx < 0 ? 1 : -1);
      x0 = null;
    });
  }

  /* dicas da sessão longa: abre e fecha com a altura animada, em vez do salto do <details> */
  $$('.dicas details').forEach(d => {
    const s = $('summary', d), p = $('p', d);
    let anim = null;
    const curva = 'cubic-bezier(.16,.84,.32,1)';
    s.addEventListener('click', e => {
      if (reduz || !d.animate) return;
      e.preventDefault();
      const de = d.offsetHeight;
      if (anim) anim.cancel();
      if (!d.open || d.classList.contains('fechando')) {
        d.classList.remove('fechando');
        d.open = true;
        const ate = d.offsetHeight;
        anim = d.animate({ height: [de + 'px', ate + 'px'] }, { duration: 520, easing: curva });
        p.animate({ opacity: [0, 1], transform: ['translateY(-6px)', 'none'] }, { duration: 420, delay: 80, easing: curva, fill: 'backwards' });
        anim.onfinish = () => { anim = null; };
      } else {
        d.classList.add('fechando');
        const ate = s.offsetHeight;
        anim = d.animate({ height: [de + 'px', ate + 'px'] }, { duration: 420, easing: curva });
        p.animate({ opacity: [1, 0] }, { duration: 220, easing: 'ease-out', fill: 'forwards' }).onfinish = function () { this.cancel(); };
        anim.onfinish = () => { d.open = false; d.classList.remove('fechando'); anim = null; };
      }
    });
  });

  /* orçamento -> WhatsApp */
  const form = $('#form-cupom');
  const marcar = (nome, valor) => { const r = form && form.querySelector(`input[name="${nome}"][value="${valor}"]`); if (r) r.checked = true; };
  const ESTILO = { real: 'Realismo', fine: 'Fine line', black: 'Blackwork', esc: 'Escrita' };
  function preencher(o) {
    if (!form || !o) return;
    $('#c-ideia').value = `Quero uma tattoo parecida com "${o.t}", do portfólio.`;
    if (ESTILO[o.c]) marcar('estilo', ESTILO[o.c]); else marcar('cobre', 'Sim');
  }
  const quero = $('#luz-quero');
  quero && quero.addEventListener('click', () => {
    const b = visiveis[li], o = b && obras[+b.dataset.i];
    if (!form) { try { sessionStorage.setItem('quero', JSON.stringify(o)); } catch (e) {} location.href = 'index.html#orcamento'; return; }
    fecharLuz(); preencher(o); $('#orcamento').scrollIntoView({ behavior: reduz ? 'auto' : 'smooth' });
  });
  if (form) {
    try { const q = sessionStorage.getItem('quero'); if (q) { preencher(JSON.parse(q)); sessionStorage.removeItem('quero'); } } catch (e) {}
    $$('[data-cobre]').forEach(a => a.addEventListener('click', () => marcar('cobre', 'Sim')));
    const aviso = (id, mostra) => { $('#e-' + id).hidden = !mostra; $('#c-' + id).setAttribute('aria-invalid', String(mostra)); };
    ['nome', 'ideia'].forEach(id => $('#c-' + id).addEventListener('input', () => aviso(id, false)));
    form.addEventListener('submit', e => {
      e.preventDefault();
      const d = new FormData(form);
      const n = (d.get('nome') || '').trim(), ideia = (d.get('ideia') || '').trim();
      aviso('nome', !n); aviso('ideia', !ideia);
      if (!n) { $('#c-nome').focus(); return; }
      if (!ideia) { $('#c-ideia').focus(); return; }
      const msg = [
        `Olá, Will! Sou *${n}* e quero um orçamento.`, '',
        `*Ideia:* ${ideia}`,
        `*Estilo:* ${d.get('estilo')}`,
        `*Cobertura ou reforma:* ${d.get('cobre')}`,
        `*Local:* ${d.get('local')}`,
        `*Tamanho:* ${d.get('tamanho')}`,
        `*Quando:* ${d.get('quando')}`, '',
        '(pedido enviado pelo site)',
      ].join('\n');
      window.open(`https://wa.me/${ZAP}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    });
  }
})();
