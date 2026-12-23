// Samverse hero 3D: Three.js object + GSAP scroll animation.
// Loaded after page load so it never delays LCP. Skips reduced-motion and no-WebGL.
(function () {
  var host = document.querySelector('.hero-visual') || document.createElement('div');
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  try {
    var t = document.createElement('canvas');
    if (!(t.getContext('webgl') || t.getContext('experimental-webgl'))) return;
  } catch (e) { return; }

  function load(src) {
    return new Promise(function (ok, bad) {
      var s = document.createElement('script');
      s.src = src; s.async = true; s.onload = ok; s.onerror = bad;
      document.head.appendChild(s);
    });
  }
  var CDN = 'https://cdnjs.cloudflare.com/ajax/libs/';

  function start() {
    load(CDN + 'three.js/r128/three.min.js').then(function () { init3D(); initPage3D(); initTilt(); }).then(function () {
      return load(CDN + 'gsap/3.12.5/gsap.min.js');
    }).then(function () {
      return Promise.all([load(CDN + 'gsap/3.12.5/ScrollTrigger.min.js'), load(CDN + 'gsap/3.12.5/CustomEase.min.js'), load('https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js').catch(function () {})]);
    }).then(initGsap).catch(function () {});
  }

  var group, renderer, scene, camera, mouseX = 0, mouseY = 0, scrollSpin = { v: 0 };

  function init3D() {
    var THREE = window.THREE; if (!THREE || !host.parentNode) return;
    var size = host.clientWidth || 300;
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.z = 8;
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(size, size);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    var c = renderer.domElement; c.className = 'hero-3d';
    host.insertBefore(c, host.firstChild);

    group = new THREE.Group(); scene.add(group);

    // Coloured shapes the glass refracts (from the three.js "physical transmission" example idea)
    var inner = new THREE.Group(); group.add(inner);
    var cols = [0x6D4AFF, 0x0E7490, 0xA594FF, 0x5835E8, 0x22B8CF];
    for (var i = 0; i < 9; i++) {
      var a = i / 9 * Math.PI * 2;
      var g = i % 2 ? new THREE.TorusGeometry(0.32, 0.12, 16, 40) : new THREE.IcosahedronGeometry(0.34, 0);
      var m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: cols[i % cols.length], roughness: 0.35, metalness: 0.1, flatShading: !(i % 2) }));
      m.position.set(Math.cos(a) * 1.55, Math.sin(a * 2) * 0.55, Math.sin(a) * 1.55);
      m.userData.a = a; inner.add(m);
    }
    var coreM = new THREE.Mesh(new THREE.IcosahedronGeometry(0.75, 1), new THREE.MeshStandardMaterial({ color: 0x6D4AFF, emissive: 0x2a1580, roughness: 0.3, flatShading: true }));
    inner.add(coreM);

    // Glass shell
    var glass = new THREE.Mesh(
      new THREE.SphereGeometry(2.15, 64, 64),
      new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.04, transmission: 1, transparent: true, opacity: 1, clearcoat: 1, clearcoatRoughness: 0.05, reflectivity: 0.6 })
    );
    group.add(glass);
    // Thin orbit ring
    var ring = new THREE.Mesh(new THREE.TorusGeometry(2.75, 0.012, 8, 160), new THREE.MeshBasicMaterial({ color: 0x6D4AFF, transparent: true, opacity: 0.45 }));
    ring.rotation.x = Math.PI / 2.4; group.add(ring);

    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    var k = new THREE.DirectionalLight(0xffffff, 1.4); k.position.set(4, 5, 6); scene.add(k);
    var p1 = new THREE.PointLight(0x8f7bff, 1.6, 20); p1.position.set(-4, -2, 3); scene.add(p1);
    var p2 = new THREE.PointLight(0x22B8CF, 1.2, 20); p2.position.set(4, -3, -2); scene.add(p2);

    host.classList.add('has-3d');
    window.addEventListener('pointermove', function (e) {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 0.6;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 0.6;
    }, { passive: true });
    window.addEventListener('resize', function () { var s = host.clientWidth || 300; renderer.setSize(s, s); });
    var visible = true;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(host);
    var clock = new THREE.Clock(), t = 0;
    (function tick() {
      requestAnimationFrame(tick);
      if (!visible || document.hidden) return;
      var dt = clock.getDelta(); t += dt;
      inner.rotation.y += dt * 0.35; coreM.rotation.x += dt * 0.3;
      inner.children.forEach(function (m) { if (m.userData.a !== undefined) { m.rotation.x += dt; m.rotation.y += dt * 0.7; } });
      ring.rotation.z += dt * 0.15;
      group.rotation.x += ((mouseY + scrollSpin.v) - group.rotation.x) * 0.05;
      group.rotation.y += (mouseX * 1.2 - group.rotation.y) * 0.05;
      group.position.y = Math.sin(t * 0.8) * 0.08;
      renderer.render(scene, camera);
    })();
  }

  // ---------- Page-wide particle wave (three.js "points waves" idea); scroll reshapes it per section ----------
  function initPage3D() {
    var THREE = window.THREE; if (!THREE) return;
    var mobile = window.innerWidth < 760;
    var r = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'low-power' });
    r.setPixelRatio(mobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
    r.setSize(window.innerWidth, window.innerHeight);
    r.domElement.className = 'site-3d';
    document.body.insertBefore(r.domElement, document.body.firstChild);
    var sc = new THREE.Scene();
    var cam = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 1, 10000);
    cam.position.set(0, 420, 1000);
    var SEP = 100, AX = mobile ? 40 : 60, AY = mobile ? 30 : 45, N = AX * AY;
    var pos = new Float32Array(N * 3), scl = new Float32Array(N), idx = 0;
    for (var ix = 0; ix < AX; ix++) for (var iy = 0; iy < AY; iy++) {
      pos[idx * 3] = ix * SEP - (AX * SEP) / 2; pos[idx * 3 + 1] = 0; pos[idx * 3 + 2] = iy * SEP - (AY * SEP) / 2; scl[idx] = 1; idx++;
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('scale', new THREE.BufferAttribute(scl, 1));
    var mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { color: { value: new THREE.Color(0x6D4AFF) }, color2: { value: new THREE.Color(0x0E7490) } },
      vertexShader: 'attribute float scale; varying float vX; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vX = position.x; gl_PointSize = scale * (300.0 / -mv.z); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform vec3 color; uniform vec3 color2; varying float vX; void main(){ if(length(gl_PointCoord - vec2(0.5)) > 0.475) discard; vec3 c = mix(color, color2, smoothstep(-2500.0, 2500.0, vX)); gl_FragColor = vec4(c, 0.38); }'
    });
    var pts = new THREE.Points(geo, mat); sc.add(pts);
    window.addEventListener('resize', function () { cam.aspect = window.innerWidth / window.innerHeight; cam.updateProjectionMatrix(); r.setSize(window.innerWidth, window.innerHeight); });
    var count = 0, sp = 0;
    (function loop() {
      requestAnimationFrame(loop);
      if (document.hidden) return;
      var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var p = window.scrollY / max;
      sp += (p - sp) * 0.06;
      // Each part of the page gets a different camera angle and wave height
      var tx = Math.sin(sp * Math.PI * 2) * 600 + mouseX * 400;
      var ty = 300 + Math.cos(sp * Math.PI * 3) * 220 - mouseY * 200;
      cam.position.x += (tx - cam.position.x) * 0.05;
      cam.position.y += (ty - cam.position.y) * 0.05;
      cam.lookAt(sc.position);
      var amp = 50 + sp * 70, a = pts.geometry.attributes.position.array, s = pts.geometry.attributes.scale.array, i = 0, j = 0;
      for (var x = 0; x < AX; x++) for (var y = 0; y < AY; y++) {
        a[i + 1] = Math.sin((x + count) * 0.3) * amp + Math.sin((y + count) * 0.5) * amp;
        s[j] = (Math.sin((x + count) * 0.3) + 1) * 9 + (Math.sin((y + count) * 0.5) + 1) * 9;
        i += 3; j++;
      }
      pts.geometry.attributes.position.needsUpdate = true; pts.geometry.attributes.scale.needsUpdate = true;
      r.render(sc, cam);
      count += 0.06;
    })();
  }

  // ---------- 3D tilt on cards in every section ----------
  function initTilt() {
    if (!(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches)) return;
    var sel = '.service, .industry, .work-card, .post-card, .review, .step, .about-card, .faq-item, .why-card';
    document.querySelectorAll(sel).forEach(function (el) {
      el.classList.add('tilt');
      el.addEventListener('pointermove', function (e) {
        var b = el.getBoundingClientRect();
        var x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
        el.style.transform = 'perspective(900px) rotateX(' + (-y * 7) + 'deg) rotateY(' + (x * 7) + 'deg) translateY(-4px)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  }

  function initPremium(gsap, ST, OUT, IO) {
    var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    var wide = window.innerWidth >= 1024;

    // 1. Smooth inertial scrolling (Lenis) synced with ScrollTrigger
    if (window.Lenis) {
      var lenis = new Lenis({ duration: 1.15, smoothWheel: true, anchors: { offset: -80 } });
      lenis.on('scroll', ST.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
      window.__lenis = lenis;
    }

    // 2. Scroll progress bar
    var bar = document.createElement('div'); bar.className = 'scroll-bar'; document.body.appendChild(bar);
    gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

    // 3. Custom cursor: dot + ring, grows on links, shows "View" on projects
    if (fine) {
      var dot = document.createElement('div'); dot.className = 'cur-dot';
      var ring = document.createElement('div'); ring.className = 'cur-ring'; ring.innerHTML = '<span></span>';
      document.body.append(dot, ring);
      var dx = gsap.quickTo(dot, 'x', { duration: 0.12 }), dy = gsap.quickTo(dot, 'y', { duration: 0.12 });
      var rx = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });
      window.addEventListener('pointermove', function (e) { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); document.documentElement.classList.add('cur-on'); }, { passive: true });
      document.addEventListener('pointerover', function (e) {
        var t = e.target.closest('a, button, .tilt, summary, input, textarea');
        var label = e.target.closest('.work-card, .post-card') ? (e.target.closest('.work-card') ? 'View' : 'Read') : '';
        ring.classList.toggle('big', !!t); ring.classList.toggle('label', !!label);
        ring.firstChild.textContent = label;
      });
    }

    // 4. Hero entrance (decorative parts only, text stays visible for SEO/LCP)
    var hv = document.querySelector('.hero-visual');
    if (hv && window.scrollY < 50) {
      gsap.from('.hero-visual .chip', { scale: 0, opacity: 0, duration: 1, stagger: 0.12, ease: 'back.out(2)', delay: 0.2 });
      gsap.from('.hero-3d', { scale: 0.6, opacity: 0, duration: 1.6, ease: OUT });
      gsap.from('.hero .stats li', { y: 30, opacity: 0, duration: 1, stagger: 0.1, ease: OUT });
    }
    var grad = document.querySelector('.hero h1 .grad, .page-hero h1 span, .hero h1 span');
    if (grad) grad.classList.add('sweep');

    // 5. Work: pinned horizontal gallery on desktop
    var wg = document.getElementById('workGrid');
    if (wg && wide) {
      var sec = wg.closest('section');
      wg.classList.add('hscroll');
      var dist = function () { return wg.scrollWidth - wg.parentElement.clientWidth; };
      gsap.to(wg, { x: function () { return -dist(); }, ease: 'none', scrollTrigger: { trigger: sec, start: 'top top+=70', end: function () { return '+=' + dist(); }, pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1 } });
      gsap.utils.toArray('.hscroll .work-card').forEach(function (c) { c.classList.add('in'); gsap.set(c, { opacity: 1, clearProps: 'transform,clipPath' }); });
    }

    // 6. Big outlined statement band, moves sideways with scroll
    var anchor = document.getElementById('process') || document.querySelector('main .section:nth-of-type(3)');
    if (anchor) {
      var band = document.createElement('div'); band.className = 'big-band'; band.setAttribute('aria-hidden', 'true');
      band.innerHTML = '<div class="bb-row"><span>WordPress</span><b>✦</b><span class="o">Shopify</span><b>✦</b><span>WooCommerce</span><b>✦</b><span class="o">Speed</span><b>✦</b><span>SEO</span></div>' +
        '<div class="bb-row r2"><span class="o">Design</span><b>✦</b><span>Develop</span><b>✦</b><span class="o">Launch</span><b>✦</b><span>Grow</span><b>✦</b><span class="o">Samverse</span></div>';
      anchor.parentNode.insertBefore(band, anchor);
      gsap.fromTo(band.children[0], { xPercent: 0 }, { xPercent: -30, ease: 'none', scrollTrigger: { trigger: band, start: 'top bottom', end: 'bottom top', scrub: 0.5 } });
      gsap.fromTo(band.children[1], { xPercent: -30 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: band, start: 'top bottom', end: 'bottom top', scrub: 0.5 } });
    }

    // 7. Section index numbers that slide in at the side
    gsap.utils.toArray('main .section .section-head').forEach(function (h, i) {
      var n = document.createElement('span'); n.className = 'sec-num'; n.setAttribute('aria-hidden', 'true');
      n.textContent = String(i + 1).padStart(2, '0'); h.style.position = 'relative'; h.prepend(n);
      gsap.from(n, { x: -40, opacity: 0, duration: 1.2, ease: OUT, scrollTrigger: { trigger: h, start: 'top 80%' } });
    });

    // 8. Page transition: violet panel wipes up with the logo before leaving for another page
    var wipe = document.createElement('div'); wipe.className = 'page-wipe'; wipe.innerHTML = '<span>sam<em>verse</em></span>';
    document.body.appendChild(wipe);
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      if (a.target === '_blank' || a.hasAttribute('download')) return;
      var u = new URL(a.href, location.href);
      if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash)) return;
      e.preventDefault();
      gsap.timeline({ onComplete: function () { location.href = u.href; } })
        .set(wipe, { display: 'grid' })
        .fromTo(wipe, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, ease: IO })
        .fromTo(wipe.firstChild, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: OUT }, 0.3);
    });
    window.addEventListener('pageshow', function (ev) { if (ev.persisted) gsap.set(wipe, { display: 'none' }); });

    // 9. Eyebrow labels decode letter by letter when their section arrives
    var CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    gsap.utils.toArray('main .eyebrow').forEach(function (el) {
      var final = el.textContent;
      ST.create({ trigger: el, start: 'top 85%', once: true, onEnter: function () {
        var o = { p: 0 };
        gsap.to(o, { p: 1, duration: 1.1, ease: 'none', onUpdate: function () {
          var n = Math.floor(o.p * final.length), s = final.slice(0, n);
          for (var i = n; i < final.length; i++) s += final[i] === ' ' ? ' ' : CH[(Math.random() * CH.length) | 0];
          el.textContent = s;
        }, onComplete: function () { el.textContent = final; } });
      } });
    });

    // 10. Giant footer wordmark that fills from outline to solid as you reach the end
    var fb = document.querySelector('.footer-bottom');
    if (fb) {
      var wm = document.createElement('div'); wm.className = 'wordmark'; wm.setAttribute('aria-hidden', 'true');
      wm.innerHTML = '<span class="wm-o">samverse</span><span class="wm-f">samverse</span>';
      fb.parentNode.insertBefore(wm, fb);
      gsap.fromTo(wm.querySelector('.wm-f'), { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: wm, start: 'top bottom', end: 'bottom bottom', scrub: 0.6 } });
      gsap.from(wm, { yPercent: 30, ease: 'none', scrollTrigger: { trigger: wm, start: 'top bottom', end: 'bottom bottom', scrub: 0.6 } });
    }

    // 11. Magnetic "Let's talk" circle in the contact section (opens WhatsApp)
    var cc = document.querySelector('.contact-copy');
    if (cc && fine) {
      var lt = document.createElement('a'); lt.className = 'talk-circle';
      lt.href = 'https://wa.me/917417049145?text=Hi%2C%20I%20saw%20your%20website%20and%20have%20a%20project.'; lt.target = '_blank'; lt.rel = 'noopener';
      lt.innerHTML = '<svg viewBox="0 0 200 200" aria-hidden="true"><defs><path id="tc" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0"/></defs><text><textPath href="#tc">LET’S TALK • WHATSAPP • LET’S TALK • WHATSAPP • </textPath></text></svg><b>↗</b>';
      lt.setAttribute('aria-label', 'Chat on WhatsApp');
      cc.appendChild(lt);
      gsap.to(lt.querySelector('svg'), { rotation: 360, duration: 14, repeat: -1, ease: 'none', transformOrigin: '50% 50%' });
      var lx = gsap.quickTo(lt, 'x', { duration: 0.6, ease: 'elastic.out(1,0.4)' }), ly = gsap.quickTo(lt, 'y', { duration: 0.6, ease: 'elastic.out(1,0.4)' });
      lt.addEventListener('pointermove', function (e) { var r = lt.getBoundingClientRect(); lx((e.clientX - r.left - r.width / 2) * 0.4); ly((e.clientY - r.top - r.height / 2) * 0.4); });
      lt.addEventListener('pointerleave', function () { lx(0); ly(0); });
    }

    // Recalculate pin/trigger positions whenever the page height changes (images, fonts, lazy content)
    var lastH = 0, rt;
    var recalc = function () { var h = document.documentElement.scrollHeight; if (Math.abs(h - lastH) > 2) { lastH = h; clearTimeout(rt); rt = setTimeout(function () { ST.refresh(); }, 150); } };
    if ('ResizeObserver' in window) new ResizeObserver(recalc).observe(document.querySelector('main') || document.body);
    window.addEventListener('load', function () { ST.refresh(); });
    document.querySelectorAll('img').forEach(function (im) { if (!im.complete) im.addEventListener('load', recalc, { once: true }); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
    ST.refresh();
  }

  function initGsap() {
    var gsap = window.gsap, ST = window.ScrollTrigger;
    if (!gsap || !ST) return;
    gsap.registerPlugin(ST);
    if (window.CustomEase) { gsap.registerPlugin(CustomEase); CustomEase.create('luxOut', '0.16,1,0.3,1'); CustomEase.create('luxIO', '0.77,0,0.18,1'); }
    var OUT = window.CustomEase ? 'luxOut' : 'expo.out', IO = window.CustomEase ? 'luxIO' : 'power4.inOut';
    var vh = window.innerHeight;
    function below(el) { return el.getBoundingClientRect().top > vh * 0.92; }
    document.documentElement.classList.add('motion-on');

    // Split a heading's plain text into masked words that rise
    function splitWords(h) {
      if (h.dataset.split) return h.querySelectorAll('.w > span');
      h.dataset.split = 1;
      var nodes = [].slice.call(h.childNodes);
      h.innerHTML = '';
      nodes.forEach(function (n) {
        if (n.nodeType === 3) {
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { h.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'); w.className = 'w';
            var i = document.createElement('span'); i.textContent = part; w.appendChild(i); h.appendChild(w);
          });
        } else {
          var w2 = document.createElement('span'); w2.className = 'w';
          var i2 = document.createElement('span'); i2.appendChild(n); w2.appendChild(i2); h.appendChild(w2);
        }
      });
      return h.querySelectorAll('.w > span');
    }

    // Each section: its own timeline (eyebrow, words, line, copy, then cards in sequence)
    gsap.utils.toArray('main .section').forEach(function (sec) {
      var head = sec.querySelector('.section-head');
      if (!head || !below(head)) return;
      head.classList.add('in');
      var eb = head.querySelector('.eyebrow'), h2 = head.querySelector('h2'), ps = head.querySelectorAll('p');
      var line = document.createElement('span'); line.className = 'orn'; if (h2) h2.after(line);
      var words = h2 ? splitWords(h2) : [];
      var cards = [].slice.call(sec.querySelectorAll('.reveal')).filter(function (c) { return c !== head && below(c); });
      cards.forEach(function (c) { c.classList.add('in'); });
      gsap.set(words, { y: 24 });
      if (eb) gsap.set(eb, { letterSpacing: '.6em' });
      gsap.set(line, { scaleX: 0 });
      gsap.set(ps, { y: 20 });
      gsap.set(cards, { y: 70, rotateX: 8, transformPerspective: 900 });
      var tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top 72%' }, defaults: { ease: OUT } });
      if (eb) tl.to(eb, { opacity: 1, letterSpacing: '.18em', duration: 1.2 }, 0);
      tl.to(words, { y: 0, duration: 1.1, stagger: 0.06 }, 0.1)
        .to(line, { scaleX: 1, duration: 1.1, ease: IO }, 0.35)
        .to(ps, { y: 0, opacity: 1, duration: 0.9 }, 0.45)
        .to(cards, { y: 0, opacity: 1, rotateX: 0, clipPath: 'inset(0% 0% 0% 0% round 18px)', duration: 1.15, stagger: { each: 0.09, from: 'start' }, clearProps: 'transform,clipPath' }, 0.55);
      // Slow drift of the head while the section passes
      if (!sec.querySelector('#workGrid')) gsap.to(head, { y: -40, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: 0.7 } });
    });

    // Project screenshots: mask wipe + settle from zoom, then parallax inside the frame
    gsap.utils.toArray('.work-card img, .post-card-img img').forEach(function (img) {
      var frame = img.parentElement; frame.classList.add('mask');
      gsap.fromTo(img, { scale: 1.18 }, { scale: 1.04, ease: 'none', scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
    });

    // Process: big numbers count, a connecting line draws as you scroll
    var proc = document.querySelector('.process');
    if (proc) {
      var rail = document.createElement('span'); rail.className = 'proc-rail'; proc.prepend(rail);
      gsap.fromTo(rail, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: proc, start: 'top 80%', end: 'bottom 55%', scrub: 0.6 } });
      proc.querySelectorAll('.step').forEach(function (s, i) {
        gsap.from(s, { textContent: 0, snap: { textContent: 1 }, duration: 1.2, delay: i * 0.12, ease: 'power2.out', scrollTrigger: { trigger: proc, start: 'top 75%' }, onUpdate: function () { s.textContent = String(Math.round(+s.textContent)).padStart(2, '0'); } });
      });
    }

    // Marquee leans with scroll speed
    var mq = document.querySelector('.marquee-track');
    if (mq) {
      var skew = gsap.quickTo(mq, 'skewX', { duration: 0.5, ease: 'power3' });
      ST.create({ onUpdate: function (self) { skew(gsap.utils.clamp(-12, 12, self.getVelocity() / -250)); } });
    }

    // Magnetic buttons
    if (matchMedia('(hover: hover)').matches) {
      document.querySelectorAll('.btn').forEach(function (b) {
        var xTo = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3' }), yTo = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3' });
        b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * 0.25); yTo((e.clientY - r.top - r.height / 2) * 0.35); });
        b.addEventListener('pointerleave', function () { xTo(0); yTo(0); });
      });
    }

    initPremium(gsap, ST, OUT, IO);

    // Footer closing stagger
    var foot = document.querySelector('.footer');
    if (foot && below(foot)) {
      var cols = foot.querySelectorAll('.container > *');
      gsap.from(cols, { y: 40, duration: 1, stagger: 0.1, ease: OUT, scrollTrigger: { trigger: foot, start: 'top 88%' } });
    }
    // Tilt the 3D object as the hero scrolls away
    gsap.to(scrollSpin, { v: 1.2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-visual', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }

  // Only desktop-class devices on a fast, non-data-saver connection get the motion layer, and only after the first interaction.
  var nc = navigator.connection || {};
  if (nc.saveData || /^(slow-2g|2g|3g)$/.test(nc.effectiveType || '')) return;
  if (!(window.matchMedia && matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine)').matches)) return;
  var started = false;
  function go() {
    if (started) return; started = true;
    ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach(function (e) { removeEventListener(e, go); });
    ('requestIdleCallback' in window) ? requestIdleCallback(start, { timeout: 1500 }) : setTimeout(start, 200);
  }
  ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach(function (e) { addEventListener(e, go, { passive: true }); });
})();
