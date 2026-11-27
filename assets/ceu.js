/* O céu do meio-dia, ao vivo.
   Um shader WebGL desenha o céu e uma nuvem grande que muda de forma devagar
   (coração, cruz, borboleta...). Sem dependências.
   Uso: <canvas class="ceu" data-formas="coracao,cruz" data-alvo=".ceu-alvo"></canvas>
   Dispara o evento "ceu:forma" (detail = índice) quando a nuvem começa a virar outra forma. */
(() => {
  const FORMAS = {
    coracao(c) { c.beginPath(); c.moveTo(128, 226); c.bezierCurveTo(40, 160, 10, 110, 24, 76); c.bezierCurveTo(40, 30, 104, 24, 128, 78); c.bezierCurveTo(152, 24, 216, 30, 232, 76); c.bezierCurveTo(246, 110, 216, 160, 128, 226); c.fill(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.moveTo(110, 30); c.lineTo(146, 30); c.lineTo(128, 74); c.fill(); c.globalCompositeOperation = 'source-over'; },
    cruz(c) { rr(c, 98, 34, 60, 188, 26); rr(c, 34, 98, 188, 60, 26); },
    sol(c) { circ(c, 128, 128, 58); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; circ(c, 128 + Math.cos(a) * 98, 128 + Math.sin(a) * 98, 22); } },
    flor(c) { for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5 - Math.PI / 2; circ(c, 128 + Math.cos(a) * 70, 130 + Math.sin(a) * 70, 40); } circ(c, 128, 130, 40); },
    ursinho(c) { circ(c, 128, 148, 78); circ(c, 58, 72, 34); circ(c, 198, 72, 34); },
    osso(c) { c.save(); c.translate(128, 128); c.rotate(-0.42); rr(c, -80, -20, 160, 40, 16); circ(c, -84, -26, 32); circ(c, -84, 26, 32); circ(c, 84, -26, 32); circ(c, 84, 26, 32); c.restore(); },
    borboleta(c) { const e = (x, y, rx, ry, r) => { c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, 7); c.fill(); }; e(70, 84, 60, 54, -0.5); e(186, 84, 60, 54, 0.5); e(84, 182, 44, 38, 0.5); e(172, 182, 44, 38, -0.5); c.globalCompositeOperation = 'destination-out'; c.lineWidth = 30; c.beginPath(); c.moveTo(128, -10); c.lineTo(128, 270); c.stroke(); c.lineWidth = 16; c.beginPath(); c.moveTo(-10, 146); c.lineTo(266, 130); c.stroke(); c.globalCompositeOperation = 'source-over'; c.beginPath(); c.ellipse(128, 128, 9, 66, 0, 0, 7); c.fill(); },
    casa(c) { c.beginPath(); c.moveTo(128, 18); c.lineTo(240, 118); c.lineTo(16, 118); c.closePath(); c.fill(); c.fillRect(50, 110, 156, 116); c.fillRect(170, 36, 26, 60); },
    nuvem(c) { circ(c, 72, 150, 46); circ(c, 120, 116, 62); circ(c, 178, 128, 50); circ(c, 212, 160, 34); circ(c, 42, 172, 28); rr(c, 40, 150, 180, 44, 22); },
    sorriso(c) { circ(c, 128, 128, 108); c.globalCompositeOperation = 'destination-out'; circ(c, 88, 96, 20); circ(c, 168, 96, 20); c.lineWidth = 24; c.lineCap = 'round'; c.beginPath(); c.arc(128, 124, 60, 0.4, Math.PI - 0.4); c.stroke(); c.globalCompositeOperation = 'source-over'; },
  };
  function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); c.fill(); }

  function mascara(nome) {
    const S = 256, a = document.createElement('canvas'), b = document.createElement('canvas');
    a.width = a.height = b.width = b.height = S;
    const c = a.getContext('2d'); c.fillStyle = c.strokeStyle = '#fff';
    if (FORMAS[nome]) FORMAS[nome](c);
    else { // texto: "oi", "?", "404"
      const fam = getComputedStyle(document.documentElement).getPropertyValue('--fonte-titulo') || 'sans-serif';
      let t = 200; c.font = '600 ' + t + 'px ' + fam; c.textAlign = 'center'; c.textBaseline = 'middle';
      while (c.measureText(nome).width > 220 && t > 60) { t -= 10; c.font = '600 ' + t + 'px ' + fam; }
      c.fillText(nome, 128, 138);
    }
    const d = b.getContext('2d'); d.filter = 'blur(12px)'; d.drawImage(a, 0, 0);
    if (d.filter !== 'blur(12px)') { d.globalAlpha = 0.12; for (let i = 0; i < 24; i++) { const g = i * 0.26; d.drawImage(a, Math.cos(g) * 7, Math.sin(g) * 7); } } // Safari sem ctx.filter
    return b;
  }

  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;
uniform vec2 uRes;uniform float uT,uMix,uDpr,uAmb,uTr,uBanco;uniform sampler2D uA,uB;uniform vec4 uBox,uLimpo;uniform vec3 uMouse;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 r=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){v+=a*n(p);p=r*p;a*=.5;}return v;}
float fbm3(vec2 p){float v=0.,a=.5;mat2 r=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<3;i++){v+=a*n(p);p=r*p;a*=.5;}return v;}
float M(vec2 s,float k){if(s.x<0.||s.y<0.||s.x>1.||s.y>1.)return 0.;return mix(texture2D(uA,s).a,texture2D(uB,s).a,k);}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uDpr; vec2 R=uRes/uDpr; float y=px.y/R.y;
  vec3 zen=vec3(.04,.38,.90), hor=vec3(.17,.54,.97);
  vec3 col=mix(zen,hor,pow(y,1.15));
  col+=vec3(.16,.14,.08)*exp(-length((px-vec2(R.x*.82,-R.y*.15))/R.y)*2.6);
  // nuvens de fundo, baixas e esparsas
  vec2 q=px/420.+vec2(uT*.006,0.);
  float a=fbm(q+fbm3(q*.6+uT*.002)*.9);
  vec2 lz=(px-uLimpo.xy)/max(uLimpo.zw,vec2(1.));
  float cov=mix(.74,.58,smoothstep(.35,1.,y))+(1.-uAmb)*.5+.22*exp(-dot(lz,lz)*1.6);
  float aa=smoothstep(cov,cov+.16,a);
  float sh=smoothstep(cov,cov+.35,fbm(q+vec2(0.,-.05)+fbm3(q*.6+uT*.002)*.9));
  col=mix(col,mix(vec3(.80,.89,1.),vec3(1.),1.-sh*.5),aa*.95);
  // banco de nuvens no pé do céu, que vira o branco da página
  if(uBanco>0.){
    float e=R.y-uBanco*(.45+.8*fbm3(vec2(px.x/300.+uT*.008,3.1)));
    float bd=(px.y-e)/36.+(fbm(px/80.+vec2(uT*.012,0.))-.5)*1.6;
    float bu=(px.y-6.-e)/36.+(fbm((px-vec2(0.,6.))/80.+vec2(uT*.012,0.))-.5)*1.6;
    float ab=smoothstep(0.,.5,bd);
    vec3 cb=mix(vec3(.80,.88,.99),vec3(1.),clamp(.75+(bd-bu)*1.4+smoothstep(.5,3.,bd),0.,1.));
    col=mix(col,cb,ab);
    col=mix(col,vec3(1.),smoothstep(R.y-uBanco*.3,R.y-4.,px.y));
  }
  // a nuvem que vira forma
  vec2 c=(px-uBox.xy)/uBox.zw+.5; vec4 nv=vec4(0.);
  if(c.x>-.25&&c.x<1.25&&c.y>-.25&&c.y<1.25){
    vec2 w=vec2(fbm3(c*2.5+uT*.03),fbm3(c*2.5+7.3-uT*.025))-.5;
    vec2 m=(px-uMouse.xy)/uBox.z; float pm=uMouse.z*exp(-dot(m,m)*9.);
    vec2 s=c+w*.06+normalize(m+1e-4)*pm*.05;
    float k=smoothstep(0.,1.,clamp(uMix*1.7-fbm3(c*4.)*.7,0.,1.));
    float fade=1.-.3*sin(uMix*3.14159);
    vec2 up=vec2(0.,-.028); vec2 dr=vec2(uT*.012,uT*.004);
    float b0=M(s,k)*fade, b1=M(s+up,k)*fade;
    float l0=fbm(c*4.2+w*1.4+dr), l1=fbm((c+up)*4.2+w*1.4+dr);
    float F=b0+(l0-.5)*.62, Fu=b1+(l1-.5)*.62;
    float al=smoothstep(.40,.60,F);
    float thick=M(s+vec2(0.,-.16),k)*fade;
    float lit=.82+(F-Fu)*2.4-thick*.26;
    vec3 cc=mix(vec3(.60,.73,.92),vec3(1.),clamp(lit,0.,1.));
    cc+=vec3(.05)*(1.-smoothstep(.40,.66,F));
    col=mix(col,cc,al); nv=vec4(cc,al);
  }
  gl_FragColor=uTr>.5?nv:vec4(col,1.);
}`;

  function iniciar(cv) {
    const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const estudio = cv.dataset.estudio, tr = cv.dataset.transparente === '1';
    const gl = cv.getContext('webgl', { antialias: false, alpha: tr, premultipliedAlpha: false, preserveDrawingBuffer: !!estudio });
    if (!gl) return;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = {}; ['uRes', 'uT', 'uMix', 'uDpr', 'uA', 'uB', 'uBox', 'uMouse', 'uAmb', 'uTr', 'uLimpo', 'uBanco'].forEach((n) => U[n] = gl.getUniformLocation(pr, n));
    const tex = (unit) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
    const tA = tex(0), tB = tex(1);
    const sobe = (unit, t, canvas) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas); };
    gl.uniform1i(U.uA, 0); gl.uniform1i(U.uB, 1);

    const semForma = !cv.dataset.formas;
    const formas = semForma ? ['nuvem'] : cv.dataset.formas.split(',');
    const masc = {}; const pega = (f) => masc[f] || (masc[f] = mascara(f));
    let idx = 0; sobe(0, tA, pega(formas[0])); sobe(1, tB, pega(formas[1 % formas.length]));
    const SEGURA = 6.5, MUDA = 3.2; let fase = 0, mix = 0, avisou = false;
    gl.uniform1f(U.uAmb, cv.dataset.ambiente === '0' ? 0 : 1); gl.uniform1f(U.uBanco, parseFloat(cv.dataset.banco || 0)); gl.uniform1f(U.uTr, tr ? 1 : 0);

    const palco = cv.closest('section') || document;
    const alvo = cv.dataset.alvo && palco.querySelector(cv.dataset.alvo), limpo = cv.dataset.limpo && palco.querySelector(cv.dataset.limpo);
    let dpr = 1, W = 0, H = 0, caixa = [0, 0, 1, 1], zona = [-9999, -9999, 1, 1];
    const mede = () => {
      const r = cv.getBoundingClientRect(); W = r.width; H = r.height;
      const fino = W < 760; dpr = estudio ? 1 : Math.min(devicePixelRatio || 1, fino ? 1.25 : 1.5) * (fino ? 0.7 : 0.75);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      gl.viewport(0, 0, cv.width, cv.height);
      if (semForma) caixa = [-9999, -9999, 1, 1];
      else if (alvo) { const a = alvo.getBoundingClientRect(); caixa = [a.left - r.left + a.width / 2, a.top - r.top + a.height / 2, Math.max(a.width, a.height), Math.max(a.width, a.height)]; }
      else caixa = [W * 0.5, H * 0.5, Math.min(W, H) * 0.9, Math.min(W, H) * 0.9];
      if (limpo) { const z = limpo.getBoundingClientRect(); zona = [z.left - r.left + z.width / 2, z.top - r.top + z.height / 2, z.width * 0.6, z.height * 0.6]; }
      gl.uniform4f(U.uLimpo, zona[0], zona[1], zona[2], zona[3]);
    };
    mede(); addEventListener('resize', mede);
    if (document.fonts) document.fonts.ready.then(() => { Object.keys(masc).forEach((k) => delete masc[k]); sobe(0, tA, pega(formas[idx])); sobe(1, tB, pega(formas[(idx + 1) % formas.length])); mede(); });

    let rato = [-9999, -9999, 0], ratoAlvo = 0;
    cv.parentElement.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); rato[0] = e.clientX - r.left; rato[1] = e.clientY - r.top; ratoAlvo = 1; });
    cv.parentElement.addEventListener('pointerleave', () => { ratoAlvo = 0; });

    const t0 = estudio ? performance.now() - parseFloat(estudio) * 1000 : performance.now() - 40000 * Math.random(); let ult = 0, visivel = true, rodando = false;
    const desenha = (agora) => {
      const t = (agora - t0) / 1000;
      if (formas.length > 1 && !calmo) {
        const dt = Math.min(0.1, (agora - (ult || agora)) / 1000); fase += dt;
        if (fase > SEGURA) {
          if (!avisou) { avisou = true; cv.dispatchEvent(new CustomEvent('ceu:forma', { detail: (idx + 1) % formas.length, bubbles: true })); }
          mix = Math.min(1, (fase - SEGURA) / MUDA);
          if (mix >= 1) { idx = (idx + 1) % formas.length; fase = 0; mix = 0; avisou = false; sobe(0, tA, pega(formas[idx])); sobe(1, tB, pega(formas[(idx + 1) % formas.length])); }
        }
      }
      ult = agora;
      rato[2] += (ratoAlvo - rato[2]) * 0.04;
      gl.uniform2f(U.uRes, cv.width, cv.height); gl.uniform1f(U.uDpr, dpr); gl.uniform1f(U.uT, calmo ? 12 : t);
      gl.uniform1f(U.uMix, mix); gl.uniform4f(U.uBox, caixa[0], caixa[1], caixa[2], caixa[3]); gl.uniform3f(U.uMouse, rato[0], rato[1], calmo ? 0 : rato[2]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    let ultQuadro = 0;
    const laco = (agora) => {
      if (!visivel || document.hidden) { rodando = false; return; }
      if (agora - ultQuadro > 30) { desenha(agora); ultQuadro = agora; } // ~30 quadros por segundo bastam para nuvem
      requestAnimationFrame(laco);
    };
    const liga = () => { if (!rodando && !calmo) { rodando = true; ult = 0; requestAnimationFrame(laco); } };
    if (estudio) { cv.estudio = () => { mede(); sobe(0, tA, pega(formas[0])); sobe(1, tB, pega(formas[0])); desenha(t0 + parseFloat(estudio) * 1000); return cv.toDataURL('image/png'); }; return; }
    if (calmo) { const d = () => desenha(performance.now()); d(); addEventListener('resize', d); if (document.fonts) document.fonts.ready.then(() => setTimeout(d, 50)); }
    else {
      new IntersectionObserver((es) => { visivel = es[0].isIntersecting; if (visivel) liga(); }).observe(cv);
      document.addEventListener('visibilitychange', liga);
      liga();
    }
    cv.classList.add('vivo');
    cv.ceuVaiPara = (i) => { if (i === idx) return; idx = i; fase = 0; mix = 0; avisou = false; sobe(0, tA, pega(formas[idx])); sobe(1, tB, pega(formas[(idx + 1) % formas.length])); if (calmo) desenha(performance.now()); };
  }
  window.CeuVivo = { mascara, FORMAS };
  document.querySelectorAll('canvas.ceu').forEach(iniciar);
})();
