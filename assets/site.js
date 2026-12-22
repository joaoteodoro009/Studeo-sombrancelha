(function(){
  /* Número do WhatsApp com DDI e DDD, só dígitos */
  var WHATSAPP_NUMBER = "5531998085453";
  var WHATSAPP_URL = "https://w.app/fptahn";

  /* Links de WhatsApp com mensagem pronta (com fallback se o número estiver vazio) */
  var waLinks = document.querySelectorAll('[data-wa]');
  for (var i = 0; i < waLinks.length; i++) {
    var el = waLinks[i];
    el.href = WHATSAPP_NUMBER
      ? "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(el.getAttribute('data-wa'))
      : WHATSAPP_URL;
    el.target = "_blank";
    el.rel = "noopener";
  }

  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* Formulário de orçamento: monta a mensagem e abre o WhatsApp.
     Nada é enviado para servidor nem salvo no navegador. */
  var quote = document.getElementById('quoteForm');
  if (quote) {
    quote.addEventListener('submit', function(ev){
      ev.preventDefault();
      var err = document.getElementById('quoteErr');
      if (quote.elements.website && quote.elements.website.value) return; /* armadilha anti-robô */
      var nome = (quote.elements.nome.value || '').trim();
      var servico = quote.elements.servico.value;
      var detalhes = (quote.elements.detalhes.value || '').trim();
      var ok = quote.elements.consent.checked;
      if (nome.length < 2) { err.textContent = 'Por favor, escreva o seu nome.'; quote.elements.nome.focus(); return; }
      if (!ok) { err.textContent = 'Marque a autorização para seguirmos pelo WhatsApp.'; quote.elements.consent.focus(); return; }
      err.textContent = '';
      var msg = 'Olá, Bárbara! Vim pelo site.\n\nNome: ' + nome + '\nServiço: ' + servico;
      if (detalhes) msg += '\n\n' + detalhes;
      window.open('https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    });
  }

  var reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* O botão flutuante se esconde na seção de contato, para não cobrir o
     botão do formulário no celular. Ali o próprio bloco já tem o CTA. */
  var waFloat = document.querySelector('.wa-float');
  var contato = document.getElementById('contato');
  if (waFloat && contato && 'IntersectionObserver' in window) {
    new IntersectionObserver(function(en){
      waFloat.classList.toggle('oculto', en[0].isIntersecting);
    }, {threshold: .12}).observe(contato);
  }

  /* Cabeçalho e barra de progresso (rAF com passive scroll) */
  var header = document.getElementById('top');
  var progress = document.getElementById('progress');
  var ticking = false;
  function onScroll(){
    var max = (document.documentElement.scrollHeight || document.body.scrollHeight) - window.innerHeight;
    var y = window.pageYOffset || document.documentElement.scrollTop || 0;
    if (progress) progress.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    if (header) header.classList.toggle('scrolled', y > 40);
    ticking = false;
  }
  function requestScroll(){
    if (!ticking) { ticking = true; (window.requestAnimationFrame || setTimeout)(onScroll); }
  }
  window.addEventListener('scroll', requestScroll, {passive: true});
  window.addEventListener('resize', requestScroll);
  onScroll();

  /* Revelação ao rolar (fallback: mostra tudo se não houver IntersectionObserver) */
  var revealEls = document.querySelectorAll('.reveal:not(.in)');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, {threshold: .12, rootMargin: '0px 0px -40px 0px'});
    for (var r = 0; r < revealEls.length; r++) io.observe(revealEls[r]);
  } else {
    for (var s = 0; s < revealEls.length; s++) revealEls[s].classList.add('in');
  }

  /* Filtro de resultados */
  var filterBtns = document.querySelectorAll('.filter-btn');
  for (var f = 0; f < filterBtns.length; f++) {
    filterBtns[f].addEventListener('click', function(){
      var btn = this;
      var filter = btn.getAttribute('data-filter');
      for (var k = 0; k < filterBtns.length; k++) {
        var on = filterBtns[k] === btn;
        filterBtns[k].classList.toggle('active', on);
        filterBtns[k].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      var items = document.querySelectorAll('.result');
      for (var j = 0; j < items.length; j++) {
        items[j].classList.toggle('hide', filter !== 'all' && items[j].getAttribute('data-cat') !== filter);
      }
    });
  }

  /* Vídeo do processo: só toca se estiver visível e o usuário não pediu movimento reduzido */
  var video = document.getElementById('techVideo');
  if (video) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      video.removeAttribute('loop');
      video.pause();
    } else {
      var vio = new IntersectionObserver(function(entries){
        entries.forEach(function(e){
          if (e.isIntersecting) { var p = video.play(); if (p && p.catch) p.catch(function(){}); }
          else video.pause();
        });
      }, {threshold: .25});
      vio.observe(video);
    }
  }

  /* Inclinação 3D suave da foto do Hero (só mouse fino e tela ampla) */
  var heroFrame = document.getElementById('heroFrame');
  if (heroFrame && window.matchMedia && matchMedia('(pointer:fine) and (min-width: 901px)').matches && !reduceMotion) {
    var heroSec = document.getElementById('hero');
    heroSec.addEventListener('mousemove', function(e){
      var r = heroFrame.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - .5;
      var y = (e.clientY - r.top) / r.height - .5;
      heroFrame.style.transform = 'rotateX(' + (-y*6) + 'deg) rotateY(' + (x*8) + 'deg)';
    });
    heroSec.addEventListener('mouseleave', function(){ heroFrame.style.transform = ''; });
  }

  /* Cenas 3D e fundo em shader: só rodam se Three.js carregou e há WebGL */
  function hasWebGL(){
    try {
      var c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
    } catch (e) { return false; }
  }
  /* As cenas 3D são decorativas. Em celular, conexão econômica ou aparelho fraco
     o arquivo do Three.js nem chega a ser baixado: o site fica mais leve e o
     visual continua completo, porque o fundo rosado é feito em CSS. */
  function wants3D(){
    if (reduceMotion || !hasWebGL()) return false;
    var c = navigator.connection || {};
    if (c.saveData) return false;
    if (/^(slow-2g|2g|3g)$/.test(c.effectiveType || '')) return false;
    if ((navigator.deviceMemory || 8) < 4) return false;
    if (window.innerWidth < 900) return false;
    return true;
  }
  function hideScenes(){
    var hide = ['scene','aboutScene'];
    for (var h = 0; h < hide.length; h++) { var n = document.getElementById(hide[h]); if (n) n.style.display = 'none'; }
  }
  function startScenes(){
    if (typeof THREE === 'undefined' || reduceMotion || !hasWebGL()) { hideScenes(); return; }
    initShaderBg();
    initHeroScene();
    initAboutScene();
  }
  /* Three.js só é buscado quando vale a pena, e depois que a página já carregou */
  function load3D(){
    if (!wants3D()) { hideScenes(); return; }
    var s = document.createElement('script');
    s.src = '/assets/three.min.js';
    s.onload = startScenes;
    s.onerror = hideScenes;
    document.head.appendChild(s);
  }

  /* Luzes e cores do Three.js mudaram depois da versão r128. Estes dois ajustes
     reproduzem exatamente o visual anterior na versão atual da biblioteca. */
  var LIGHT_FIX = Math.PI * 1.3;
  function legacyColors(renderer){
    if (THREE.LinearSRGBColorSpace) renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  }

  function initShaderBg(){
    var FRAG = [
      'precision mediump float;',
      'uniform float uTime;',
      'uniform vec2 uRes;',
      'uniform vec2 uMouse;',
      'float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
      'float noise(vec2 p){',
      '  vec2 i = floor(p); vec2 f = fract(p);',
      '  f = f * f * (3.0 - 2.0 * f);',
      '  float a = hash(i), b = hash(i + vec2(1.0, 0.0)), c = hash(i + vec2(0.0, 1.0)), d = hash(i + vec2(1.0, 1.0));',
      '  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);',
      '}',
      'float fbm(vec2 p){',
      '  float v = 0.0; float a = 0.5;',
      '  for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.02; a *= 0.5; }',
      '  return v;',
      '}',
      'void main(){',
      '  vec2 uv = gl_FragCoord.xy / uRes;',
      '  vec2 p = (uv - 0.5) * vec2(uRes.x / uRes.y, 1.0);',
      '  float t = uTime * 0.05;',
      '  vec2 q = vec2(fbm(p * 1.3 + t), fbm(p * 1.3 + vec2(5.2, 1.3) - t));',
      '  vec2 r = vec2(fbm(p + 1.7 * q + vec2(1.7, 9.2) + 0.15 * t), fbm(p + 1.7 * q + vec2(8.3, 2.8) - 0.12 * t));',
      '  float f = fbm(p + 2.2 * r);',
      '  vec3 c1 = vec3(0.99, 0.93, 0.95);',
      '  vec3 c2 = vec3(0.96, 0.72, 0.79);',
      '  vec3 c3 = vec3(0.83, 0.42, 0.52);',
      '  vec3 col = mix(c1, c2, smoothstep(0.2, 0.7, f));',
      '  col = mix(col, c3, smoothstep(0.5, 0.95, f) * 0.5 * (0.5 + 0.5 * r.x));',
      '  float sheen = pow(abs(sin(f * 6.283 + q.x * 3.0 + uTime * 0.12)), 10.0);',
      '  col += vec3(0.98, 0.8, 0.9) * sheen * 0.22;',
      '  vec2 m = (uMouse - 0.5) * vec2(uRes.x / uRes.y, 1.0);',
      '  float g = exp(-length(p - m) * 2.6);',
      '  col += vec3(1.0, 0.82, 0.88) * g * 0.2;',
      '  col *= 1.0 - 0.1 * length(uv - 0.5);',
      '  col += (hash(gl_FragCoord.xy + uTime) - 0.5) * 0.012;',
      '  gl_FragColor = vec4(col, 1.0);',
      '}'
    ].join('\n');

    var c = document.createElement('canvas');
    c.id = 'bgShader';
    c.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(c, document.body.firstChild);

    var renderer;
    try { renderer = new THREE.WebGLRenderer({canvas: c, antialias: false}); }
    catch (err) { c.parentNode.removeChild(c); return; }
    legacyColors(renderer);
    var mobile = window.innerWidth < 720;
    var pixelRatio = mobile ? 0.6 : Math.min(window.devicePixelRatio || 1, 1);
    renderer.setPixelRatio(pixelRatio);
    renderer.setClearColor(0xFFFDFD, 1);
    renderer.autoClear = false;

    var uniforms = {
      uTime: {value: 0},
      uRes: {value: new THREE.Vector2(1, 1)},
      uMouse: {value: new THREE.Vector2(0.5, 0.5)}
    };
    var bgScene = new THREE.Scene();
    var orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    bgScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      uniforms: uniforms, depthWrite: false, depthTest: false,
      vertexShader: 'void main(){ gl_Position = vec4(position, 1.0); }',
      fragmentShader: FRAG
    })));

    /* Pérolas flutuando por cima do fundo */
    var pearlScene = new THREE.Scene();
    pearlScene.add(new THREE.AmbientLight(0xffffff, 1 * LIGHT_FIX));
    var key = new THREE.DirectionalLight(0xffffff, 0.9 * LIGHT_FIX);
    key.position.set(4, 6, 8);
    pearlScene.add(key);
    var persp = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    persp.position.z = 14;
    var pearlMat = new THREE.MeshStandardMaterial({color: 0xF7D3DC, roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.55});
    var pearls = [];
    var count = mobile ? 5 : 10;
    for (var i = 0; i < count; i++) {
      var m = new THREE.Mesh(new THREE.SphereGeometry(0.25 + Math.random()*0.45, 24, 24), pearlMat);
      m.position.set((Math.random()-.5)*26, (Math.random()-.5)*12, -Math.random()*6);
      m.userData = {vy: 0.004 + Math.random()*0.006, ph: Math.random()*6.28};
      pearlScene.add(m);
      pearls.push(m);
    }

    function resize(){
      var w = window.innerWidth, h = window.innerHeight;
      renderer.setSize(w, h, false);
      var pr = renderer.getPixelRatio();
      uniforms.uRes.value.set(w * pr, h * pr);
      persp.aspect = w / h;
      persp.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize);

    var tx = 0.5, ty = 0.5, mx = 0.5, my = 0.5;
    if (window.matchMedia('(pointer:fine)').matches) {
      window.addEventListener('mousemove', function(e){ tx = e.clientX / window.innerWidth; ty = 1 - e.clientY / window.innerHeight; }, {passive: true});
    }
    var running = !document.hidden;
    document.addEventListener('visibilitychange', function(){ if (!dead) running = !document.hidden; });

    var start = Date.now(), checked = false, dead = false;
    (function frame(){
      if (dead) return;
      requestAnimationFrame(frame);
      if (!running) return;
      var t = (Date.now() - start) / 1000;
      uniforms.uTime.value = t;
      mx += (tx - mx) * 0.04;
      my += (ty - my) * 0.04;
      uniforms.uMouse.value.set(mx, my);
      for (var p = 0; p < pearls.length; p++) {
        var u = pearls[p].userData;
        pearls[p].position.y += u.vy;
        if (pearls[p].position.y > 6.5) pearls[p].position.y = -6.5;
        pearls[p].position.x += Math.sin(t * 0.3 + u.ph) * 0.003;
        pearls[p].rotation.y += 0.004;
      }
      renderer.clear();
      renderer.render(bgScene, orthoCam);
      if (!checked) {
        checked = true;
        try {
          var gl = renderer.getContext(), px = new Uint8Array(4);
          gl.readPixels(Math.floor(gl.drawingBufferWidth/2), Math.floor(gl.drawingBufferHeight/2), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
          if (px[0] + px[1] + px[2] < 300) { running = false; dead = true; c.parentNode.removeChild(c); return; }
        } catch (e) {}
      }
      renderer.clearDepth();
      persp.position.y = -(window.pageYOffset || 0) * 0.0025;
      renderer.render(pearlScene, persp);
    })();
  }

  /* Cena 3D atrás da foto da especialista */
  function initAboutScene(){
    var canvas = document.getElementById('aboutScene');
    if (!canvas) return;
    var renderer;
    try { renderer = new THREE.WebGLRenderer({canvas: canvas, alpha: true, antialias: true}); }
    catch (err) { canvas.style.display = 'none'; return; }
    legacyColors(renderer);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    var scene = new THREE.Scene();
    scene.add(new THREE.AmbientLight(0xffffff, 0.95 * LIGHT_FIX));
    var key = new THREE.DirectionalLight(0xffffff, 1.0 * LIGHT_FIX);
    key.position.set(3, 4, 5);
    scene.add(key);
    var camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.z = 9;
    var group = new THREE.Group();
    scene.add(group);
    var pearlMat = new THREE.MeshStandardMaterial({color: 0xF3C3CF, roughness: .25, metalness: .05, transparent: true, opacity: .6});
    var ringMat = new THREE.MeshStandardMaterial({color: 0xD9A0AE, roughness: .35, metalness: .6, transparent: true, opacity: .55});
    var rings = [];
    [[2.6, -0.6, 0.4, 0.8, 0.3], [3.3, 0.5, -0.8, -0.6, 0.9]].forEach(function(a){
      var r = new THREE.Mesh(new THREE.TorusGeometry(a[0], 0.03, 16, 140), ringMat);
      r.position.set(a[1], a[2], -1.5);
      r.rotation.set(a[3], a[4], 0);
      group.add(r);
      rings.push(r);
    });
    var pearls = [];
    for (var i = 0; i < 6; i++) {
      var m = new THREE.Mesh(new THREE.SphereGeometry(0.18 + Math.random()*0.22, 24, 24), pearlMat);
      m.position.set((Math.random()-.5)*6, (Math.random()-.5)*5, (Math.random()-.5)*2);
      m.userData = {b: m.position.y, s: 0.3 + Math.random()*0.4, p: Math.random()*6.28};
      group.add(m);
      pearls.push(m);
    }
    function resize(){
      var w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize);
    var visible = true;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function(en){ visible = en[0].isIntersecting; }).observe(canvas);
    }
    var start = Date.now();
    (function frame(){
      requestAnimationFrame(frame);
      if (!visible) return;
      var t = (Date.now() - start) / 1000;
      for (var r = 0; r < rings.length; r++) rings[r].rotation.z += 0.002 * (r + 1);
      for (var p = 0; p < pearls.length; p++) {
        var u = pearls[p].userData;
        pearls[p].position.y = u.b + Math.sin(t * u.s + u.p) * 0.25;
      }
      group.rotation.y = Math.sin(t * 0.2) * 0.15;
      renderer.render(scene, camera);
    })();
  }

  /* Cena 3D discreta no fundo do Hero */
  function initHeroScene(){
    var canvas = document.getElementById('scene');
    var hero = document.getElementById('hero');
    if (!canvas || !hero) return;
    var renderer;
    try { renderer = new THREE.WebGLRenderer({canvas: canvas, alpha: true, antialias: true}); }
    catch (err) { canvas.style.display = 'none'; return; }
    legacyColors(renderer);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);

    var scene = new THREE.Scene();
    scene.add(new THREE.AmbientLight(0xffffff, 0.95 * LIGHT_FIX));
    var key = new THREE.DirectionalLight(0xffffff, 1.0 * LIGHT_FIX);
    key.position.set(4, 5, 6);
    scene.add(key);
    var camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 10;

    var mobile = window.innerWidth < 720;
    var count = mobile ? 4 : 8;
    var pearlMat = new THREE.MeshStandardMaterial({color: 0xF3C3CF, roughness: .25, metalness: .05, transparent: true, opacity: .55});
    var ringMat = new THREE.MeshStandardMaterial({color: 0xD9A0AE, roughness: .35, metalness: .6, transparent: true, opacity: .5});
    var group = new THREE.Group();
    scene.add(group);
    var pearls = [];
    for (var i = 0; i < count; i++) {
      var m = new THREE.Mesh(new THREE.SphereGeometry(.22 + Math.random()*.3, 24, 24), pearlMat);
      m.position.set((Math.random()-.5)*12, (Math.random()-.5)*6, (Math.random()-.5)*3);
      m.userData = {baseY: m.position.y, s: .3 + Math.random()*.4, p: Math.random()*6.28};
      group.add(m);
      pearls.push(m);
    }
    var ring = new THREE.Mesh(new THREE.TorusGeometry(2.8, .03, 16, 140), ringMat);
    ring.position.set(-3.2, -1.5, -2);
    ring.rotation.set(1.1, .3, 0);
    group.add(ring);

    function resize(){
      var w = hero.clientWidth, h = hero.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize);

    var tx = 0, ty = 0, mx = 0, my = 0, visible = true;
    if (window.matchMedia('(pointer:fine)').matches) {
      window.addEventListener('mousemove', function(e){ tx = e.clientX / window.innerWidth - .5; ty = e.clientY / window.innerHeight - .5; }, {passive: true});
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function(en){ visible = en[0].isIntersecting; }).observe(hero);
    }
    var start = Date.now();
    (function frame(){
      requestAnimationFrame(frame);
      if (!visible) return;
      var t = (Date.now() - start) / 1000;
      mx += (tx - mx) * .04;
      my += (ty - my) * .04;
      group.rotation.y = mx * .25;
      group.rotation.x = my * .15;
      for (var p = 0; p < pearls.length; p++) {
        var u = pearls[p].userData;
        pearls[p].position.y = u.baseY + Math.sin(t * u.s + u.p) * .25;
      }
      ring.rotation.z += .0015;
      renderer.render(scene, camera);
    })();
  }

  /* Carrega o Three.js depois da página pronta, e só onde faz sentido */
  if (document.readyState === 'complete') load3D();
  else window.addEventListener('load', load3D);
})();
