/* ===================================================================
   DR BASIM DENTAL CLINIC — SCRIPT
   Vanilla JS only. Sections:
   1. Preloader            5. Scroll reveals (GSAP)      9.  Booking form (visual)
   2. Custom cursor        6. Tilt cards                 10. Modal
   3. Navbar               7. Counters                   11. Toast
   4. Hero 3D (Three.js)   8. Testimonial carousel
   =================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* =========================================================
     1. PRELOADER
     ========================================================= */
  const preloader = document.getElementById('preloader');
  const preloaderBar = preloader.querySelector('.preloader__bar span');

  // animate the loading bar, then reveal the site
  gsap.to(preloaderBar, {
    width: '100%',
    duration: 1.6,
    ease: 'power2.inOut',
    onComplete: () => {
      preloader.classList.add('is-done');
      document.body.classList.add('reveal-ready');
      initScrollReveals();          // start scroll-triggered animations only once visible
      animateHeroIn();              // play the hero entrance once preloader clears
    }
  });

  /* =========================================================
     2. CUSTOM CURSOR
     ========================================================= */
  const cursorDot = document.getElementById('cursorDot');
  const cursorRing = document.getElementById('cursorRing');
  const supportsFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (supportsFinePointer) {
    let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX; mouseY = e.clientY;
      cursorDot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%,-50%)`;
      document.body.classList.add('cursor-ready');
    });

    // smoothed ring follow (lerp) via rAF for a softer trailing feel
    function tickRing(){
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      cursorRing.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%,-50%)`;
      requestAnimationFrame(tickRing);
    }
    tickRing();

    document.querySelectorAll('[data-cursor="hover"], a, button').forEach(el => {
      el.addEventListener('mouseenter', () => cursorRing.classList.add('is-hover'));
      el.addEventListener('mouseleave', () => cursorRing.classList.remove('is-hover'));
    });
  }

  /* =========================================================
     3. NAVBAR
     ========================================================= */
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('is-scrolled', window.scrollY > 40);
  });

  navToggle.addEventListener('click', () => {
    navLinks.classList.toggle('is-open');
    document.body.classList.toggle('nav-open');
  });

  // close mobile menu after choosing a link
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('is-open');
      document.body.classList.remove('nav-open');
    });
  });

  /* =========================================================
     4. HERO — THREE.JS FACETED "GEM TOOTH" + PARTICLES
     ========================================================= */
  initHeroScene();
  initHeroParticles();

  function initHeroScene(){
    const canvas = document.getElementById('hero-canvas');
    const hero = document.querySelector('.hero');
    if (!canvas || typeof THREE === 'undefined') return;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, hero.clientWidth / hero.clientHeight, 0.1, 100);
    camera.position.set(0, 0, 6.5);

    function sizeRenderer(){
      const w = hero.clientWidth, h = hero.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    sizeRenderer();

    // -- lighting: warm gold key light + cool navy fill, for a jewel-case look --
    scene.add(new THREE.AmbientLight(0x404868, 1.1));
    const keyLight = new THREE.PointLight(0xE8D5A8, 26, 30);
    keyLight.position.set(4, 3, 5);
    scene.add(keyLight);
    const fillLight = new THREE.PointLight(0x3a5a8a, 10, 30);
    fillLight.position.set(-5, -2, -3);
    scene.add(fillLight);

    // -- the signature shape: a faceted "gem-tooth" (low-poly icosahedron) --
    const group = new THREE.Group();
    scene.add(group);

    const gemGeo = new THREE.IcosahedronGeometry(1.7, 0);
    const gemMat = new THREE.MeshStandardMaterial({
      color: 0x16213A,
      metalness: 0.35,
      roughness: 0.22,
      emissive: 0x1a2540,
      emissiveIntensity: 0.4,
      flatShading: true
    });
    const gem = new THREE.Mesh(gemGeo, gemMat);
    group.add(gem);

    // gold wireframe edges traced over every facet
    const edges = new THREE.EdgesGeometry(gemGeo);
    const edgeMat = new THREE.LineBasicMaterial({ color: 0xC9A769, transparent: true, opacity: 0.85 });
    const wireframe = new THREE.LineSegments(edges, edgeMat);
    wireframe.scale.setScalar(1.001);
    group.add(wireframe);

    // a smaller inner gem for depth / sparkle
    const innerGeo = new THREE.IcosahedronGeometry(0.9, 0);
    const innerMat = new THREE.MeshStandardMaterial({
      color: 0xC9A769, metalness: 0.7, roughness: 0.15, flatShading: true,
      emissive: 0xC9A769, emissiveIntensity: 0.15
    });
    const innerGem = new THREE.Mesh(innerGeo, innerMat);
    group.add(innerGem);

    // floating gold dust particles around the gem
    const dustCount = 90;
    const dustGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++){
      const r = 2.4 + Math.random() * 2.2;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos((Math.random() * 2) - 1);
      positions[i*3]     = r * Math.sin(phi) * Math.cos(theta);
      positions[i*3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i*3 + 2] = r * Math.cos(phi);
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const dustMat = new THREE.PointsMaterial({ color: 0xE8D5A8, size: 0.035, transparent: true, opacity: 0.7 });
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    // mouse parallax target
    let targetRotX = 0, targetRotY = 0;
    window.addEventListener('mousemove', (e) => {
      const nx = (e.clientX / window.innerWidth) - 0.5;
      const ny = (e.clientY / window.innerHeight) - 0.5;
      targetRotY = nx * 0.6;
      targetRotX = ny * 0.4;
    });

    let frame = 0;
    function animate(){
      frame += 1;
      group.rotation.y += 0.0035;
      group.rotation.x += (targetRotX - group.rotation.x) * 0.02;
      group.rotation.y += (targetRotY * 0.3);
      innerGem.rotation.y -= 0.006;
      innerGem.rotation.x += 0.003;
      dust.rotation.y += 0.0006;
      keyLight.position.x = 4 * Math.cos(frame * 0.002);
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    }
    animate();

    window.addEventListener('resize', sizeRenderer);
  }

  function initHeroParticles(){
    const wrap = document.getElementById('heroParticles');
    if (!wrap) return;
    const count = window.innerWidth < 700 ? 16 : 32;
    for (let i = 0; i < count; i++){
      const span = document.createElement('span');
      const size = Math.random() * 3 + 1.5;
      span.style.width = size + 'px';
      span.style.height = size + 'px';
      span.style.left = Math.random() * 100 + '%';
      span.style.bottom = (Math.random() * 30 - 10) + '%';
      span.style.animationDuration = (10 + Math.random() * 14) + 's';
      span.style.animationDelay = (Math.random() * 12) + 's';
      wrap.appendChild(span);
    }
  }

  function animateHeroIn(){
    gsap.utils.toArray('.hero [data-reveal]').forEach((el, i) => {
      gsap.to(el, { opacity: 1, y: 0, duration: 1, delay: 0.15 + i * 0.12, ease: 'power3.out' });
    });
  }

  /* =========================================================
     5. SCROLL REVEALS (GSAP + ScrollTrigger)
     ========================================================= */
  function initScrollReveals(){
    gsap.registerPlugin(ScrollTrigger);

    // fade/slide reveal for every [data-reveal] element outside the hero
    gsap.utils.toArray('[data-reveal]').forEach(el => {
      if (el.closest('.hero')) return; // hero handles its own entrance
      const dir = el.getAttribute('data-reveal');
      const fromX = dir === 'left' ? -46 : dir === 'right' ? 46 : 0;
      const fromY = dir ? 0 : 36;

      gsap.fromTo(el,
        { opacity: 0, x: fromX, y: fromY },
        {
          opacity: 1, x: 0, y: 0, duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none none' }
        }
      );
    });

    // stagger the services + gallery grids for a richer entrance
    gsap.utils.toArray('.services__grid, .gallery__grid').forEach(grid => {
      gsap.from(grid.children, {
        opacity: 0, y: 40, duration: 0.7, ease: 'power3.out', stagger: 0.12,
        scrollTrigger: { trigger: grid, start: 'top 85%' }
      });
    });

    // subtle parallax drift on hero gradient as user scrolls away
    gsap.to('.hero__bg-gradient', {
      yPercent: 15, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });

    ScrollTrigger.refresh();
  }

  /* =========================================================
     6. 3D TILT CARDS (Services)
     ========================================================= */
  document.querySelectorAll('[data-tilt]').forEach(card => {
    const maxTilt = 9;
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;   // 0..1
      const py = (e.clientY - rect.top) / rect.height;    // 0..1
      const rotY = (px - 0.5) * maxTilt * 2;
      const rotX = (0.5 - py) * maxTilt * 2;
      card.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-4px)`;
      card.style.setProperty('--mx', `${px * 100}%`);
      card.style.setProperty('--my', `${py * 100}%`);
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(900px) rotateX(0) rotateY(0) translateY(0)';
    });
  });

  /* =========================================================
     7. ANIMATED COUNTERS (Why Choose Us)
     ========================================================= */
  const counters = document.querySelectorAll('[data-count-to]');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.getAttribute('data-count-to'), 10);
      gsap.to(el, {
        innerText: target,
        duration: 1.8,
        ease: 'power2.out',
        snap: { innerText: 1 },
        onUpdate: () => { el.innerText = Math.floor(el.innerText).toLocaleString(); }
      });
      counterObserver.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach(c => counterObserver.observe(c));

  /* =========================================================
     8. TESTIMONIAL CAROUSEL (auto-slide + draggable + dots)
     ========================================================= */
  const track = document.getElementById('testiTrack');
  const viewport = document.getElementById('testiViewport');
  const dotsWrap = document.getElementById('testiDots');
  const prevBtn = document.getElementById('testiPrev');
  const nextBtn = document.getElementById('testiNext');

  if (track) {
    const slides = Array.from(track.children);
    let current = 0;
    let autoplayId = null;

    slides.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.setAttribute('aria-label', 'Go to testimonial ' + (i + 1));
      if (i === 0) dot.classList.add('is-active');
      dot.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(dot);
    });
    const dots = Array.from(dotsWrap.children);

    function goTo(index){
      current = (index + slides.length) % slides.length;
      track.style.transform = `translateX(-${current * 100}%)`;
      dots.forEach((d, i) => d.classList.toggle('is-active', i === current));
    }
    function next(){ goTo(current + 1); }
    function prev(){ goTo(current - 1); }

    nextBtn.addEventListener('click', () => { next(); restartAutoplay(); });
    prevBtn.addEventListener('click', () => { prev(); restartAutoplay(); });

    function startAutoplay(){ autoplayId = setInterval(next, 5500); }
    function restartAutoplay(){ clearInterval(autoplayId); startAutoplay(); }
    startAutoplay();
    viewport.addEventListener('mouseenter', () => clearInterval(autoplayId));
    viewport.addEventListener('mouseleave', startAutoplay);

    // drag / swipe support
    let isDragging = false, startX = 0, deltaX = 0;
    const dragStart = (x) => { isDragging = true; startX = x; track.style.transition = 'none'; clearInterval(autoplayId); };
    const dragMove = (x) => {
      if (!isDragging) return;
      deltaX = x - startX;
      track.style.transform = `translateX(calc(-${current * 100}% + ${deltaX}px))`;
    };
    const dragEnd = () => {
      if (!isDragging) return;
      isDragging = false;
      track.style.transition = 'transform .6s cubic-bezier(.22,1,.36,1)';
      if (deltaX < -60) next();
      else if (deltaX > 60) prev();
      else goTo(current);
      deltaX = 0;
      startAutoplay();
    };

    viewport.addEventListener('mousedown', (e) => dragStart(e.clientX));
    window.addEventListener('mousemove', (e) => dragMove(e.clientX));
    window.addEventListener('mouseup', dragEnd);
    viewport.addEventListener('touchstart', (e) => dragStart(e.touches[0].clientX), { passive: true });
    viewport.addEventListener('touchmove', (e) => dragMove(e.touches[0].clientX), { passive: true });
    viewport.addEventListener('touchend', dragEnd);

    window.addEventListener('resize', () => goTo(current));
  }

  /* =========================================================
     9. BOOKING FORM (visual only — no real submission)
     ========================================================= */
  const bookingForm = document.getElementById('bookingForm');
  const toast = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message){
    toast.querySelector('span').textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 4200);
  }

  if (bookingForm){
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = bookingForm.querySelector('button[type="submit"] span');
      const original = btn.textContent;
      btn.textContent = 'Confirmed ✓';
      showToast('Appointment request captured — this is a frontend preview only.');
      setTimeout(() => {
        btn.textContent = original;
        bookingForm.reset();
      }, 2200);
    });
  }

  /* =========================================================
     10. BOOKING MODAL
     ========================================================= */
  const overlay = document.getElementById('bookingModalOverlay');
  const modal = document.getElementById('bookingModal');
  const modalClose = document.getElementById('modalClose');
  const modalForm = document.getElementById('modalForm');
  const modalDoneBtn = document.getElementById('modalDoneBtn');

  function openModal(){
    overlay.classList.add('is-open');
    document.body.classList.add('nav-open'); // reuse class to lock scroll
  }
  function closeModal(){
    overlay.classList.remove('is-open');
    document.body.classList.remove('nav-open');
    setTimeout(() => {
      modal.classList.remove('is-success');
      if (modalForm) modalForm.reset();
    }, 400);
  }

  document.querySelectorAll('.js-open-booking').forEach(btn => {
    btn.addEventListener('click', openModal);
  });
  modalClose.addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  if (modalForm){
    modalForm.addEventListener('submit', (e) => {
      e.preventDefault();
      modal.classList.add('is-success');
      // re-trigger the success icon draw animation each time it's shown
      const icon = modal.querySelector('.modal__success-icon');
      icon.querySelectorAll('circle, polyline').forEach(shape => {
        shape.style.animation = 'none';
        requestAnimationFrame(() => { shape.style.animation = ''; });
      });
    });
  }
  if (modalDoneBtn){ modalDoneBtn.addEventListener('click', closeModal); }

});