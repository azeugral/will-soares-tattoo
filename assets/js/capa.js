/* Capa: três molduras que se traçam (placa do letreiro dele, com a ponteira do portão),
   a tinta que aparece antes da pele e a câmera que percorre cada braço.
   No celular as três viram um carrossel que gira sozinho e aceita o dedo. */
(() => {
  const capa = document.getElementById('capa'), palco = document.getElementById('palco');
  if (!capa || !palco) return;
  const qs = [...palco.querySelectorAll('.quadro')];
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const giro = matchMedia('(orientation: portrait)');
  const NS = 'http://www.w3.org/2000/svg';

  /* ---------- moldura em SVG, desenhada no tamanho exato do quadro ---------- */
  const el = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  function meia(w, h, d, r, lado) {
    const x = v => (lado > 0 ? v : w - v).toFixed(1), s = lado > 0 ? 0 : 1;
    return `M${(w / 2).toFixed(1)} ${d}L${x(w - d - r)} ${d}A${r} ${r} 0 0 ${s} ${x(w - d)} ${d + r}L${x(w - d)} ${h - d - r}A${r} ${r} 0 0 ${s} ${x(w - d - r)} ${h - d}L${(w / 2).toFixed(1)} ${h - d}`;
  }
  const VOLUTA = 'M5 -4C16 -4 20 -19 33 -19C43 -19 46 -9 40 -5C35 -2 29 -6 32 -11';
  const CAUDA = 'M39 -5C50 -9 58 -2 74 0';
  const LANCA = 'M0 -44C3 -34 8 -29 8 -22C8 -16 4 -13 2.4 -9L2.4 0L-2.4 0L-2.4 -9C-4 -13 -8 -16 -8 -22C-8 -29 -3 -34 0 -44ZM0 -29C-2.6 -25 -3.4 -24 -3.4 -21.5C-3.4 -19 -1.5 -17 0 -14.5C1.5 -17 3.4 -19 3.4 -21.5C3.4 -24 2.6 -25 0 -29Z';
  function ponteira(x, y, k, baixo) {
    const g = el('g', { transform: `translate(${x} ${y}) scale(${k} ${baixo ? -k : k})`, class: 'ponta' });
    for (const s of [1, -1]) {
      const m = el('g', { transform: `scale(${s} 1)` });
      m.append(el('path', { d: VOLUTA, class: 'risco', pathLength: 1 }), el('path', { d: CAUDA, class: 'risco', pathLength: 1 }));
      g.append(m);
    }
    g.append(el('path', { d: LANCA, class: 'lanca', 'fill-rule': 'evenodd' }));
    return g;
  }
  function moldar(q) {
    const w = q.clientWidth, h = q.clientHeight;
    if (!w || (q._w === w && q._h === h)) return;
    q._w = w; q._h = h;
    let svg = q.querySelector('svg');
    if (!svg) { svg = el('svg', { class: 'ferro', 'aria-hidden': 'true' }); q.append(svg); }
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.replaceChildren();
    const r = w < 260 ? 12 : 17, k = w < 260 ? .78 : 1;
    for (const s of [1, -1]) {
      svg.append(el('path', { d: meia(w, h, 1, r, s), class: 'risco fora', pathLength: 1 }));
      svg.append(el('path', { d: meia(w, h, 8, r, s), class: 'risco dentro', pathLength: 1 }));
      svg.append(el('path', { d: meia(w, h, 1, r, s), class: 'faisca', pathLength: 100 }));
    }
    svg.append(ponteira(w / 2, 1, k, false), ponteira(w / 2, h - 1, k * .62, true));
  }
  const moldarTodos = () => qs.forEach(moldar);
  moldarTodos();
  if ('ResizeObserver' in window) { const ro = new ResizeObserver(moldarTodos); qs.forEach(q => ro.observe(q)); }
  else addEventListener('resize', moldarTodos);

  /* ---------- revelação: primeiro a tinta, depois a pele ---------- */
  const FS = `precision highp float;varying vec2 v;uniform sampler2D f;uniform vec4 c;uniform vec2 px;uniform float t;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),g=fract(p);g=g*g*(3.-2.*g);return mix(mix(h(i),h(i+vec2(1,0)),g.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),g.x),g.y);}
  float L(vec2 u){return dot(texture2D(f,u).rgb,vec3(.333));}
  void main(){vec2 u=c.xy+v*c.zw;vec3 q=texture2D(f,u).rgb;float l=dot(q,vec3(.333));
   vec2 p=v*px;float m=n(p/90.)*.6+n(p/26.)*.4;float g=h(floor(p/1.6));
   /* tinta: ponto escuro com pele clara por perto; o fundo preto não conta */
   vec2 e=vec2(.012,.012*px.x/px.y)*c.zw;
   float viz=max(max(L(u+e),L(u-e)),max(L(u+vec2(e.x,-e.y)),L(u+vec2(-e.x,e.y))));
   float tinta=smoothstep(.06,.30,viz-l);
   float ord=v.y*.46+m*.26;
   float a1=smoothstep(ord,ord+.10,t*1.05+g*.05-.05);
   float a2=smoothstep(ord+.26,ord+.52,t*1.30);
   vec3 papel=vec3(.060,.048,.042);
   vec3 traco=mix(papel,vec3(.80,.62,.36),tinta*(.35+.65*g));
   vec3 col=mix(papel,traco,a1);col=mix(col,q,a2);
   float fr=t*1.05-ord;float frente=smoothstep(0.,.05,fr)*smoothstep(.13,.05,fr);
   col+=vec3(.75,.10,.07)*frente*(.20+.8*g)*(.25+tinta);
   gl_FragColor=vec4(col,1.);}`;
  function revelar() {
    const fim = q => { const c = q.querySelector('canvas'); q.classList.add('pronta'); if (c) setTimeout(() => c.remove(), 500); };
    const off = document.createElement('canvas');
    const gl = !reduz && off.getContext('webgl', { antialias: false, preserveDrawingBuffer: true });
    if (!gl) { qs.forEach(fim); return; }
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { qs.forEach(fim); return; }
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
    const U = {}; ['c', 'px', 't'].forEach(k => U[k] = gl.getUniformLocation(pr, k));
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const ativos = qs.filter(q => q.clientWidth > 0);
    qs.filter(q => !ativos.includes(q)).forEach(fim);
    const itens = [];
    const DUR = 1900, ATRASO = [0, 180, 360];
    let maxW = 1, maxH = 1, falhas = 0;
    ativos.forEach((q, i) => {
      const img = q.querySelector('img'), foto = q.querySelector('.foto');
      const cv = document.createElement('canvas');
      cv.width = Math.round(foto.clientWidth * dpr); cv.height = Math.round(foto.clientHeight * dpr);
      foto.append(cv);
      const vai = () => {
        const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
        try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); } catch (e) { falhas++; fim(q); return; }
        for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
        const R = cv.width / cv.height, I = img.naturalWidth / img.naturalHeight;
        const [ox, oy] = getComputedStyle(img).objectPosition.split(' ').map(v => parseFloat(v) / 100);
        const sw = Math.min(1, R / I), st = Math.min(1, I / R);
        maxW = Math.max(maxW, cv.width); maxH = Math.max(maxH, cv.height);
        itens.push({ q, cv, x: cv.getContext('2d'), tx, c: [(1 - sw) * ox, (1 - st) * oy, sw, st], t0: performance.now() + (giro.matches ? 0 : ATRASO[i] || 0) + 120 });
        if (itens.length === 1) requestAnimationFrame(quadro);
      };
      img.decode ? img.decode().then(vai, vai) : img.complete ? vai() : img.addEventListener('load', vai, { once: true });
    });
    let parar = false;
    function quadro(agora) {
      if (parar) return;
      if (off.width !== maxW || off.height !== maxH) { off.width = maxW; off.height = maxH; }
      let resta = 0;
      for (const o of itens) {
        if (o.fim) continue;
        const t = Math.min(1, Math.max(0, (agora - o.t0) / DUR));
        gl.viewport(0, maxH - o.cv.height, o.cv.width, o.cv.height);
        gl.bindTexture(gl.TEXTURE_2D, o.tx);
        gl.uniform4f(U.c, ...o.c); gl.uniform2f(U.px, o.cv.width, o.cv.height); gl.uniform1f(U.t, t);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        o.x.drawImage(off, 0, 0, o.cv.width, o.cv.height, 0, 0, o.cv.width, o.cv.height);
        if (t >= 1) { o.fim = true; fim(o.q); } else resta++;
      }
      if (resta || itens.length + falhas < ativos.length) requestAnimationFrame(quadro);
      else { const x = gl.getExtension('WEBGL_lose_context'); x && x.loseContext(); }
    }
    /* rede lenta ou GPU ocupada: em 6 s a foto aparece de qualquer jeito */
    setTimeout(() => { if (qs.some(q => !q.classList.contains('pronta'))) { parar = true; qs.forEach(q => q.classList.contains('pronta') || fim(q)); } }, 6000);
  }
  requestAnimationFrame(() => { capa.classList.add('abre'); revelar(); });

  /* ---------- carrossel do celular ---------- */
  let atual = 0, relogio = 0, visivel = true;
  function posicionar() {
    qs.forEach((q, i) => {
      const d = (i - atual + qs.length) % qs.length;
      q.dataset.pos = d === 0 ? 'meio' : d === 1 ? 'dir' : 'esq';
    });
  }
  function ir(d) { atual = (atual + d + qs.length) % qs.length; posicionar(); armar(); }
  function armar() { clearTimeout(relogio); if (!reduz) relogio = setTimeout(() => { if (giro.matches && visivel && !document.hidden) ir(1); else armar(); }, 5200); }
  posicionar(); armar();
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; capa.classList.toggle('longe', !visivel); }).observe(capa);
  let x0 = null, y0 = 0;
  palco.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  palco.addEventListener('touchend', e => {
    if (x0 === null || !giro.matches) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 34 && Math.abs(dx) > Math.abs(dy)) ir(dx < 0 ? 1 : -1);
    x0 = null;
  });
  qs.forEach((q, i) => q.addEventListener('click', () => { if (giro.matches && i !== atual) ir(q.dataset.pos === 'dir' ? 1 : -1); }));
})();
