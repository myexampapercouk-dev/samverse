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
      return load(CDN + 'gsap/3.12.5/ScrollTrigger.min.js');
    }).then(initGsap).catch(function () {});
  }

  var group, renderer, scene, camera, mouseX = 0, mouseY = 0, scrollSpin = { v: 0 };

  function init3D() {
    var THREE = window.THREE; if (!THREE) return;
    var size = host.clientWidth || 300;
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.z = 7;
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(size, size);
    var c = renderer.domElement;
    c.className = 'hero-3d';
    host.insertBefore(c, host.firstChild);

    group = new THREE.Group();
    scene.add(group);

    // Faceted violet core
    var core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.45, 1),
      new THREE.MeshStandardMaterial({ color: 0x6D4AFF, flatShading: true, roughness: 0.45, metalness: 0.15, transparent: true, opacity: 0.9 })
    );
    group.add(core);
    // Wireframe shell
    var shell = new THREE.LineSegments(
      new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(2.1, 1)),
      new THREE.LineBasicMaterial({ color: 0x0E7490, transparent: true, opacity: 0.35 })
    );
    group.add(shell);
    // Ring of small nodes (sites / stores)
    var dotMat = new THREE.MeshStandardMaterial({ color: 0x5835E8, roughness: 0.3 });
    for (var i = 0; i < 10; i++) {
      var a = (i / 10) * Math.PI * 2;
      var d = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), dotMat);
      d.position.set(Math.cos(a) * 2.7, Math.sin(a) * 0.5, Math.sin(a) * 2.7);
      group.add(d);
    }

    scene.add(new THREE.AmbientLight(0xffffff, 0.75));
    var key = new THREE.DirectionalLight(0xffffff, 0.9); key.position.set(3, 4, 5); scene.add(key);
    var rim = new THREE.DirectionalLight(0x0E7490, 0.5); rim.position.set(-4, -2, -3); scene.add(rim);

    host.classList.add('has-3d');

    window.addEventListener('pointermove', function (e) {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 0.6;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 0.6;
    }, { passive: true });
    window.addEventListener('resize', function () {
      var s = host.clientWidth || 300; renderer.setSize(s, s);
    });

    var visible = true;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(host);
    }
    var clock = new THREE.Clock();
    (function tick() {
      requestAnimationFrame(tick);
      if (!visible || document.hidden) return;
      var dt = clock.getDelta();
      group.rotation.y += dt * 0.25;
      shell.rotation.x -= dt * 0.08;
      group.rotation.x += ((mouseY + scrollSpin.v) - group.rotation.x) * 0.05;
      group.position.x += (mouseX - group.position.x) * 0.05;
      renderer.render(scene, camera);
    })();
  }

  // ---------- Page-wide 3D layer: shapes spread down the whole page, camera follows scroll ----------
  function initPage3D() {
    var THREE = window.THREE; if (!THREE) return;
    var mobile = window.innerWidth < 760;
    var r = new THREE.WebGLRenderer({ antialias: !mobile, alpha: true });
    r.setPixelRatio(mobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
    r.setSize(window.innerWidth, window.innerHeight);
    r.domElement.className = 'site-3d';
    document.body.insertBefore(r.domElement, document.body.firstChild);
    var sc = new THREE.Scene();
    var cam = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
    cam.position.z = 12;
    sc.add(new THREE.AmbientLight(0xffffff, 0.8));
    var dl = new THREE.DirectionalLight(0xffffff, 0.7); dl.position.set(4, 6, 8); sc.add(dl);

    var geos = [
      new THREE.IcosahedronGeometry(1, 0), new THREE.OctahedronGeometry(1, 0),
      new THREE.TorusGeometry(0.8, 0.28, 10, 28), new THREE.TetrahedronGeometry(1, 0),
      new THREE.TorusKnotGeometry(0.6, 0.2, 60, 8), new THREE.DodecahedronGeometry(0.9, 0)
    ];
    var colors = [0x6D4AFF, 0x0E7490, 0x5835E8, 0xA594FF];
    var SPAN = 60, COUNT = mobile ? 14 : 26, items = [];
    for (var i = 0; i < COUNT; i++) {
      var g = geos[i % geos.length], col = colors[i % colors.length];
      var wire = i % 3 === 0;
      var m = wire
        ? new THREE.LineSegments(new THREE.WireframeGeometry(g), new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.35 }))
        : new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: col, flatShading: true, roughness: 0.5, transparent: true, opacity: 0.22 }));
      var side = i % 2 ? 1 : -1;
      m.position.set(side * (6 + Math.random() * 4), -(i / COUNT) * SPAN + 2, -2 - Math.random() * 5);
      var s = 0.6 + Math.random() * 0.9; m.scale.set(s, s, s);
      m.userData = { rx: (Math.random() - 0.5) * 0.6, ry: (Math.random() - 0.5) * 0.6, fy: m.position.y, ph: Math.random() * 6 };
      sc.add(m); items.push(m);
    }
    window.addEventListener('resize', function () {
      cam.aspect = window.innerWidth / window.innerHeight; cam.updateProjectionMatrix();
      r.setSize(window.innerWidth, window.innerHeight);
    });
    var clk = new THREE.Clock(), tt = 0;
    (function loop() {
      requestAnimationFrame(loop);
      if (document.hidden) return;
      var dt = clk.getDelta(); tt += dt;
      var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var p = window.scrollY / max;
      cam.position.y += ((-p * (SPAN - 4)) - cam.position.y) * 0.08;
      cam.position.x += (mouseX * 1.5 - cam.position.x) * 0.04;
      for (var k = 0; k < items.length; k++) {
        var it = items[k], u = it.userData;
        it.rotation.x += u.rx * dt; it.rotation.y += u.ry * dt;
        it.position.y = u.fy + Math.sin(tt * 0.6 + u.ph) * 0.3;
      }
      r.render(sc, cam);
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

  function initGsap() {
    var gsap = window.gsap, ST = window.ScrollTrigger;
    if (!gsap || !ST) return;
    gsap.registerPlugin(ST);
    // Tilt the 3D object as the hero scrolls away
    gsap.to(scrollSpin, { v: 1.2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-visual', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    // Stagger section headings and cards in
    gsap.utils.toArray('.section h2').forEach(function (h) {
      gsap.from(h, { y: 24, opacity: 0, duration: 0.7, ease: 'power2.out', scrollTrigger: { trigger: h, start: 'top 85%', once: true } });
    });
  }

  function idle() { ('requestIdleCallback' in window) ? requestIdleCallback(start, { timeout: 2500 }) : setTimeout(start, 1200); }
  if (document.readyState === 'complete') idle(); else window.addEventListener('load', idle);
})();
