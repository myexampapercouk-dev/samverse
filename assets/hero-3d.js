// Samverse hero 3D: Three.js object + GSAP scroll animation.
// Loaded after page load so it never delays LCP. Skips reduced-motion and no-WebGL.
(function () {
  var host = document.querySelector('.hero-visual');
  if (!host) return;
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
    load(CDN + 'three.js/r128/three.min.js').then(init3D).then(function () {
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
