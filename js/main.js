/**
 * ESTUDIOARQ — main.js
 * ---------------------------------------------------------------------
 * Todo el JS del sitio vive en este único archivo, cargado en cada página.
 * Cada bloque comprueba si los elementos que necesita existen en la
 * página actual antes de hacer nada — así un mismo archivo sirve para
 * home, portafolio, nosotros, agenda y contacto sin duplicar código.
 *
 * Índice (en el orden en que aparecen abajo):
 *   1. Header: compactado al hacer scroll + color según fondo (claro/oscuro)
 *   2. Menú móvil (ícono hamburguesa + panel de navegación)
 *   3. Link activo del menú según la página actual
 *   4. Carrusel del Hero (crossfade + ken burns)
 *   5. Reveal genérico al hacer scroll (clase .reveal)
 *   6. Parallax de números en Servicios (NO TOCAR sin motivo — ver aviso)
 *   7. Parallax + zoom de la imagen de "Nuestra historia"
 *   8. Portafolio: tarjetas "sticky" por mouse + modal + "Ver más"
 *   9. Parallax de la imagen grande en páginas internas (page-hero)
 *  10. Formulario de contacto (envío simulado, sin backend)
 *  11. Equipo: zoom de imágenes al hacer scroll
 *  12. Sistema de transición "sticky" entre secciones (helpers + wiring)
 * ---------------------------------------------------------------------
 */
document.addEventListener('DOMContentLoaded', function () {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ============ 1. HEADER: compactado + color según fondo ============
  // Nav translúcido: se compacta al hacer scroll; la promo-bar se oculta.
  const nav = document.getElementById('siteNav');
  const promoBar = document.getElementById('promoBar');
  if (nav) {
    const onScroll = () => {
      const scrolled = window.scrollY > 20;
      nav.classList.toggle('compact', window.scrollY > 80);
      if (promoBar) promoBar.classList.toggle('hidden', scrolled);
      nav.classList.toggle('no-promo', scrolled || !promoBar);
    };
    window.addEventListener('scroll', onScroll);
    onScroll();
  }

  // Color del header según el fondo que tenga detrás: gris fijo sobre
  // secciones claras, adaptativo (mix-blend-mode) sobre secciones oscuras.
  const bgSections = document.querySelectorAll('[data-bg]');
  if (nav && bgSections.length) {
    let tickingBg = false;
    function updateHeaderTone() {
      const probeY = nav.getBoundingClientRect().bottom - 2;
      let current = null;
      bgSections.forEach(sec => {
        const r = sec.getBoundingClientRect();
        if (r.top <= probeY && r.bottom >= probeY) current = sec;
      });
      if (current) nav.classList.toggle('on-light', current.dataset.bg === 'light');
      tickingBg = false;
    }
    window.addEventListener('scroll', () => {
      if (!tickingBg) { requestAnimationFrame(updateHeaderTone); tickingBg = true; }
    });
    updateHeaderTone();
  }

  // ============ 2. MENÚ MÓVIL ============
  // Ícono de hamburguesa: abre/cierra el panel de navegación en pantallas
  // de smartphone (≤680px, ver media query en style.css). Se cierra al
  // tocar un link o al presionar Escape.
  const navToggle = document.getElementById('navToggle');
  const navLinksEl = document.getElementById('navLinks');
  if (navToggle && navLinksEl) {
    function setMenuOpen(open) {
      navToggle.classList.toggle('is-open', open);
      navLinksEl.classList.toggle('is-open', open);
      navToggle.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    }
    navToggle.addEventListener('click', () => {
      setMenuOpen(!navLinksEl.classList.contains('is-open'));
    });
    navLinksEl.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => setMenuOpen(false));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    });
  }

  // ============ 3. LINK ACTIVO DEL MENÚ ============
  // Resaltar link activo del menú según la página actual
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a[data-page]').forEach(a => {
    if (a.dataset.page === path) a.classList.add('is-active');
  });

  // ============ 4. CARRUSEL DEL HERO ============
  // Carrusel de hero: crossfade + ken burns
  const slides = document.querySelectorAll('.hero-slide');
  const dotsWrap = document.getElementById('heroDots');
  if (slides.length && dotsWrap) {
    slides.forEach((_, i) => {
      const dot = document.createElement('span');
      if (i === 0) dot.classList.add('active');
      dotsWrap.appendChild(dot);
    });
    const dots = dotsWrap.querySelectorAll('span');
    let current = 0;
    function goToSlide(i) {
      slides[current].classList.remove('active');
      dots[current].classList.remove('active');
      current = i;
      slides[current].classList.add('active');
      dots[current].classList.add('active');
      const img = slides[current].querySelector('img');
      img.style.animation = 'none';
      void img.offsetWidth;
      img.style.animation = '';
    }
    setInterval(() => { goToSlide((current + 1) % slides.length); }, 5000);
  }

  // ============ 5. REVEAL GENÉRICO AL HACER SCROLL ============
  // Reveal on scroll
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); io.unobserve(entry.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // ============ 6. SERVICIOS: parallax de números ============
  // ⚠️ AVISO: esta sección (y toda la de Servicios en CSS/HTML) costó
  // mucho ajustar — no modificar sin que se pida explícitamente.
  // Parallax suave en la sección de servicios (fondo + números)
  const servicesSection = document.querySelector('.services');
  const servicesBg = document.querySelector('.services-bg');
  if (servicesSection) {
    const nums = servicesSection.querySelectorAll('.service-row .num');
    let ticking = false;
    function onParallax() {
      const rect = servicesSection.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.bottom > 0 && rect.top < vh) {
        const progress = (vh - rect.top) / (vh + rect.height);
        if (servicesBg) servicesBg.style.transform = `translateY(${(progress - .5) * 60}px)`;
        nums.forEach((n, i) => {
          const depth = (i % 2 === 0) ? 1 : 1.6;
          n.style.setProperty('--parallax', `${(progress - .5) * -18 * depth}px`);
        });
      }
      ticking = false;
    }
    window.addEventListener('scroll', () => {
      if (!ticking) { requestAnimationFrame(onParallax); ticking = true; }
    });
    onParallax();
  }

  // ============ 7. "NUESTRA HISTORIA": imagen — zoom in + desplazamiento ============
  // La imagen se desplaza levemente hacia la derecha (recortada por el
  // overflow:hidden del contenedor, así nunca se monta sobre el texto) y
  // aplica el efecto de salida enfoque→desenfoque + zoom in, activado
  // enseguida, a medida que se acerca la sección "Equipo". Las tarjetas
  // "Rigor técnico / Transparencia / Sostenibilidad" ya no viven aquí
  // (se movieron al hero de "Nosotros", ver sección 12), así que esta
  // sección no necesita ninguna compuerta.
  const aboutMediaImg = document.querySelector('.about-media img');
  const historiaNextSection = document.getElementById('panelEquipo');
  if (aboutMediaImg && historiaNextSection) {
    let tickingHistoriaImg = false;
    function updateHistoriaImg() {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const out = eased(scrollProgress(historiaNextSection, vh), 0.05);
      const translateX = out * 46; // hacia la derecha
      const scale = 1 + out * 0.16; // zoom in
      aboutMediaImg.style.opacity = String(Math.max(1 - out * 1.1, 0));
      aboutMediaImg.style.filter = `blur(${Math.min(out * 14, 14)}px)`;
      aboutMediaImg.style.transform = `translateX(${translateX}px) scale(${scale})`;
      tickingHistoriaImg = false;
    }
    window.addEventListener('scroll', () => {
      if (!tickingHistoriaImg) { requestAnimationFrame(updateHistoriaImg); tickingHistoriaImg = true; }
    });
    updateHistoriaImg();
  }

  // ============ 8. PORTAFOLIO: tarjetas, modal y "Ver más" ============
  // Portafolio / Obras destacadas: activación "sticky" por mouse — la
  // tarjeta activada (2/4 de ancho, zoom, número e info) se queda así
  // hasta que el mouse activa otra tarjeta del mismo grupo.
  document.querySelectorAll('.pf-grid').forEach(grid => {
    const tiles = grid.querySelectorAll('.pf-tile');
    tiles.forEach(tile => {
      tile.addEventListener('mouseenter', () => {
        tiles.forEach(t => { if (t !== tile) t.classList.remove('is-active'); });
        tile.classList.add('is-active');
      });
    });
  });

  // Portafolio: ventana flotante (modal) al hacer click en un proyecto
  const pfModal = document.getElementById('pfModal');
  if (pfModal) {
    const modalImg = pfModal.querySelector('.pf-modal-media img');
    const modalBadge = pfModal.querySelector('.pf-modal-badge');
    const modalNum = pfModal.querySelector('.pf-modal-num');
    const modalTitle = pfModal.querySelector('.pf-modal-body h3');
    const modalDesc = pfModal.querySelector('.pf-modal-body p');
    const closeBtn = pfModal.querySelector('.pf-modal-close');

    function openModal(tile) {
      const img = tile.querySelector('img');
      modalImg.src = img.src;
      modalImg.alt = img.alt;
      modalBadge.textContent = tile.querySelector('.pf-badge').textContent;
      modalNum.textContent = tile.querySelector('.pf-num').textContent;
      modalTitle.textContent = tile.querySelector('.pf-info h3').textContent;
      modalDesc.textContent = tile.querySelector('.pf-desc').textContent;
      pfModal.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    }
    function closeModal() {
      pfModal.classList.remove('is-open');
      document.body.style.overflow = '';
    }
    document.querySelectorAll('.pf-tile').forEach(tile => {
      tile.addEventListener('click', () => openModal(tile));
    });
    closeBtn.addEventListener('click', closeModal);
    pfModal.addEventListener('click', (e) => { if (e.target === pfModal) closeModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
  }

  // Obras destacadas (home): al hacer click en una imagen, ir al Portafolio
  const featuredGrid = document.querySelector('#proyectos .pf-grid');
  if (featuredGrid && !pfModal) {
    featuredGrid.querySelectorAll('.pf-tile').forEach(tile => {
      tile.addEventListener('click', () => { window.location.href = 'portafolio.html'; });
    });
  }

  // Portafolio: "Ver más" filas (2 filas visibles, 3 filas ocultas por defecto)
  const moreBtn = document.getElementById('pfMoreBtn');
  if (moreBtn) {
    moreBtn.addEventListener('click', () => {
      document.querySelectorAll('.pf-row-hidden').forEach((row, i) => {
        setTimeout(() => {
          row.classList.remove('pf-row-hidden');
          row.classList.add('pf-row-fade');
          requestAnimationFrame(() => requestAnimationFrame(() => row.classList.add('is-visible')));
        }, i * 140);
      });
      moreBtn.closest('.pf-more-wrap').classList.add('is-done');
    });
  }

  // ============ 9. PARALLAX DE IMAGEN GRANDE EN PÁGINAS INTERNAS ============
  // Parallax en la imagen grande de cabecera (page-hero) al hacer scroll
  const pageHeroImg = document.querySelector('.page-hero-bg img');
  if (pageHeroImg) {
    const pageHero = document.querySelector('.page-hero');
    let ticking2 = false;
    function onHeroParallax() {
      const rect = pageHero.getBoundingClientRect();
      if (rect.bottom > 0) {
        const offset = Math.max(-rect.top, 0) * 0.28;
        pageHeroImg.style.transform = `translateY(${offset}px) scale(1.12)`;
      }
      ticking2 = false;
    }
    window.addEventListener('scroll', () => {
      if (!ticking2) { requestAnimationFrame(onHeroParallax); ticking2 = true; }
    });
    onHeroParallax();
  }

  // ============ 10. FORMULARIO DE CONTACTO ============
  // Actualización envío de formulario mediante Formspree ----------(27/12/2026)
  const form = document.getElementById('leadForm');
  if (form) {
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      const button = form.querySelector('button[type="submit"]');
      button.disabled = true;

      try {
        const response = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' }
        });

        if (!response.ok) {
          throw new Error('Error al enviar el formulario');
        }

        form.reset();
        document.getElementById('formFields').style.display = 'none';
        document.getElementById('formSuccess').style.display = 'block';
      } catch (error) {
        alert('No se pudo enviar el mensaje. Inténtalo nuevamente.');
      } finally {
        button.disabled = false;
      }
    });
  }

  // ============ 11. EQUIPO: ZOOM DE IMÁGENES AL HACER SCROLL ============
  // Equipo: imágenes con efecto de zoom out mientras se hace scroll,
  // igual que la imagen de "Nuestra historia" (independiente del hover).
  document.querySelectorAll('.team-card img').forEach(img => {
    window.addEventListener('scroll', () => {
      const rect = img.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.bottom > 0 && rect.top < vh) {
        const progress = Math.min(Math.max((vh - rect.top) / (vh + rect.height), 0), 1);
        const scale = 1.26 - progress * 0.26; // de 1.26 a 1.0 aprox.
        img.style.setProperty('--zoom-scale', scale.toFixed(3));
      }
    });
  });

  // ============ 12. SISTEMA DE TRANSICIÓN "STICKY" ENTRE SECCIONES ============
  //
  // Cómo funciona (resumen para poder tocarlo a mano sin sorpresas):
  //
  //  · HTML: una sección "A" que debe quedarse fija mientras la sección
  //    "B" (la siguiente) sube y la cubre necesita la clase .sticky-panel.
  //    "B" NO necesita esa clase — sólo necesita background sólido.
  //
  //  · CSS: cada sección de la cadena tiene su propio z-index (creciente,
  //    definido cerca de ".sticky-panel" en style.css) para que la que
  //    viene después pinte por encima de la que queda fija debajo.
  //
  //  · JS (aquí abajo): dos funciones hacen todo el trabajo visual, más
  //    un helper de "compuerta" (makeGate) que ambas pueden usar:
  //
  //      wirePanelTransition(contentEl, selfSectionEl, nextSectionEl, outThreshold, gateEl, gateAllDevices)
  //        "Entrada" (desenfoque→enfoque + zoom out) mientras selfSectionEl
  //        sube a su posición, y opcionalmente "salida" (se desvanece y
  //        desenfoca) cuando nextSectionEl empieza a cubrirla. Pasar
  //        nextSectionEl = null si esa sección no debe ocultarse nunca.
  //        (La entrada nunca se retrasa por gateEl — sólo la salida.)
  //
  //      wireOutgoingZoomIn(contentEl, nextSectionEl, outThreshold, gateEl, gateAllDevices)
  //        Sólo "salida" (enfoque→desenfoque + zoom in): empieza nítida y
  //        a tamaño normal, y se desenfoca/agranda cuando nextSectionEl
  //        la cubre. Se usa para el Hero y para "Nosotros".
  //
  //      makeGate(gateEl, gateAllDevices)
  //        Devuelve una función isOpen(vh) que hay que consultar en cada
  //        tick: antes de que gateEl se haya visto por completo en
  //        pantalla al menos una vez, responde false (el efecto de
  //        salida queda "cerrado", sin animar); después, true para
  //        siempre. Si gateAllDevices es false (por defecto), sólo
  //        aplica en móvil/tablet — en escritorio se considera abierta
  //        desde el inicio. Si gateEl es null, siempre está abierta.
  //        Ejemplos ya usados: el Hero no se desenfoca hasta ver el
  //        botón de WhatsApp (sólo en móvil/tablet); "Nuestra historia"
  //        no se desenfoca hasta ver la tarjeta "03 Sostenibilidad" (en
  //        todos los dispositivos).
  //
  //    outThreshold (0 a 1) es qué porcentaje del recorrido de scroll debe
  //    pasar ANTES de que empiece a notarse el efecto — con un valor bajo
  //    (p.ej. 0.05) el efecto "se activa enseguida"; con uno alto (p.ej.
  //    0.68) se deja ver el contenido completo antes de que arranque.
  //
  //  · Los efectos propios de cada tarjeta/imagen (hover, sticky-active,
  //    zoom individual, numeración) NUNCA se tocan aquí: estas funciones
  //    sólo animan el contenedor exterior (opacity/filter/transform).
  //
  //  · La sección de Servicios está deliberadamente fuera de este sistema
  //    de "cubrir" — no se le aplica ni wirePanelTransition ni
  //    wireOutgoingZoomIn a nivel de sección (sólo a sus dos bloques
  //    internos, más abajo). No agregar ese comportamiento sin que se
  //    pida explícitamente.

  // ---- Helpers ----
  function scrollProgress(el, vh) {
    const rect = el.getBoundingClientRect();
    return 1 - Math.min(Math.max(rect.top / vh, 0), 1);
  }
  function eased(raw, threshold) {
    if (raw <= threshold) return 0;
    return Math.min((raw - threshold) / (1 - threshold), 1);
  }
  // "Móvil o tablet" (vertical u horizontal): mismo corte de ancho que la
  // media query de 1024px usada para tablet en style.css. Se usa para
  // aplicar la "compuerta" (gate) que retrasa un efecto de salida hasta
  // que cierto elemento ya se haya visto completo — en pantallas chicas,
  // donde hay menos espacio para leer antes de que el scroll dispare el
  // efecto (salvo que se pida para todos los dispositivos, ver abajo).
  function isMobileOrTablet() {
    return window.innerWidth <= 1024;
  }

  // "Compuerta" reutilizable: dado un gateEl, devuelve una función que
  // hay que llamar en cada tick de scroll y que responde si el efecto ya
  // puede activarse. Antes de que gateEl se haya mostrado por completo en
  // pantalla al menos una vez, la respuesta es false; a partir de ahí
  // queda true para siempre (no se vuelve a cerrar aunque se suba de
  // nuevo). Si gateAllDevices es false (por defecto), la compuerta sólo
  // aplica en móvil/tablet — en escritorio se considera abierta desde el
  // inicio. Si gateEl es null, siempre está abierta.
  function makeGate(gateEl, gateAllDevices) {
    let open = !gateEl;
    return function isOpen(vh) {
      if (open) return true;
      if (!gateAllDevices && !isMobileOrTablet()) { open = true; return true; }
      const rect = gateEl.getBoundingClientRect();
      if (rect.bottom > 0 && rect.bottom <= vh) open = true;
      return open;
    };
  }

  // Entrada (desenfoque→enfoque + zoom out) opcionalmente combinada con
  // desvanecimiento de salida cuando llega la siguiente sección.
  //
  // gateEl / gateAllDevices (opcionales): ver makeGate — retrasan sólo la
  // parte de SALIDA (la entrada nunca se retrasa).
  function wirePanelTransition(contentEl, selfSectionEl, nextSectionEl, outThreshold, gateEl, gateAllDevices) {
    if (!contentEl || !selfSectionEl) return;
    outThreshold = outThreshold === undefined ? 0.6 : outThreshold;
    const gateOpen = makeGate(gateEl, gateAllDevices);
    let ticking = false;
    function update() {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const settled = Math.min(scrollProgress(selfSectionEl, vh) * 1.4, 1);
      let opacity = settled;
      let blur = (1 - settled) * 14;
      const scale = 1 + (1 - settled) * 0.14;

      if (nextSectionEl && gateOpen(vh)) {
        const out = eased(scrollProgress(nextSectionEl, vh), outThreshold);
        opacity = Math.max(opacity - out * 1.35, 0);
        blur = Math.min(blur + out * 14, 14);
      }

      contentEl.style.opacity = String(opacity);
      contentEl.style.filter = `blur(${blur}px)`;
      contentEl.style.transform = `scale(${scale})`;
      ticking = false;
    }
    window.addEventListener('scroll', () => {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    });
    update();
  }

  // Salida (enfoque→desenfoque + zoom in): empieza nítido y a tamaño
  // normal, y al cubrirse por la siguiente sección se desenfoca y agranda.
  // gateEl / gateAllDevices (opcionales): ver makeGate.
  function wireOutgoingZoomIn(contentEl, nextSectionEl, outThreshold, gateEl, gateAllDevices) {
    if (!contentEl || !nextSectionEl) return;
    outThreshold = outThreshold === undefined ? 0.6 : outThreshold;
    const gateOpen = makeGate(gateEl, gateAllDevices);
    let ticking = false;
    function update() {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const out = gateOpen(vh) ? eased(scrollProgress(nextSectionEl, vh), outThreshold) : 0;
      contentEl.style.opacity = String(Math.max(1 - out * 1.35, 0));
      contentEl.style.filter = `blur(${Math.min(out * 14, 14)}px)`;
      contentEl.style.transform = `scale(${1 + out * 0.14})`;
      ticking = false;
    }
    window.addEventListener('scroll', () => {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    });
    update();
  }

  // ---- Nosotros ----
  const panelNosotros = document.getElementById('panelNosotros');
  const panelHistoria = document.getElementById('panelHistoria');
  const panelEquipo = document.getElementById('panelEquipo');
  if (panelNosotros && panelHistoria) {
    // "Nosotros": enfoque→desenfoque + zoom in al entrar "Nuestra historia".
    // Las tarjetas de Rigor técnico / Transparencia / Sostenibilidad viven
    // dentro de .sticky-panel-content y heredan el mismo efecto de salida.
    // Actualización (28/12/2026): si el panel supera la altura de la ventana,
    // se ajusta su posición sticky para permitir el desplazamiento completo
    // de las tarjetas antes de que la sección siguiente las cubra.
    // Se mantiene el umbral de salida en 0.05 y el espacio inferior del CSS.
    
    // Actualización: permitir leer las tarjetas antes del parallax ----------(28/12/2026)
const ajustarAlturaNosotros = () => {
  const alturaVentana = window.innerHeight;
  const alturaPanel = panelNosotros.offsetHeight;
  panelNosotros.style.top = Math.min(0, alturaVentana - alturaPanel) + 'px';
};

ajustarAlturaNosotros();
window.addEventListener('resize', ajustarAlturaNosotros);
const observadorNosotros = new ResizeObserver(ajustarAlturaNosotros);
observadorNosotros.observe(panelNosotros);

wireOutgoingZoomIn(panelNosotros.querySelector('.sticky-panel-content'), panelHistoria, 0.05);
  }
  if (panelHistoria) {
    // Actualización: ajustar la posición sticky de
    // Nuestra historia para mostrar todo el contenido antes del efecto Paralax y mostrar Equipo.-------(28/12/2026)
    const ajustarAlturaHistoria = () => {
      panelHistoria.style.top = Math.min(0, window.innerHeight - panelHistoria.offsetHeight) + 'px';
    };
    ajustarAlturaHistoria();
    window.addEventListener('resize', ajustarAlturaHistoria);
    const observadorHistoria = new ResizeObserver(ajustarAlturaHistoria);
    observadorHistoria.observe(panelHistoria);
    

    // "Nuestra historia": el panel completo (imagen + texto) hace su
    // entrada de desenfoque→enfoque + zoom out al subir, y se desvanece
    // cuando "Equipo" lo cubre.
    const historiaContent = panelHistoria.querySelector('.sticky-panel-content');
    wirePanelTransition(historiaContent, panelHistoria, panelEquipo, 0.6);

    // Además, el texto (independiente de la imagen, que tiene su propio
    // efecto de zoom + desplazamiento) suma un efecto de salida propio:
    // enfoque→desenfoque + zoom in, activado enseguida posterior muestre todo el contenido.
    const aboutText = panelHistoria.querySelector('.about-text');
    if (aboutText) wireOutgoingZoomIn(aboutText, panelEquipo, 0.05);
  }
  if (panelEquipo) {
    // "Equipo": misma entrada de desenfoque→enfoque + zoom out al subir.
    const equipoContent = panelEquipo.querySelector('.sticky-panel-content') || panelEquipo.querySelector('.wrap');
    wirePanelTransition(equipoContent, panelEquipo, null, 0.6);
  }

  // ---- Home ----
  // Orden de la página: Hero → Partners → Servicios → Testimonios →
  // Proyectos ("Obras destacadas") → Footer. Contacto vive en su propia
  // página (contacto.html) para no arriesgar el sistema de scroll aquí.
  const panelHero = document.getElementById('panelHero');
  const panelPartners = document.getElementById('panelPartners');
  const panelServicios = document.getElementById('servicios');
  const panelProyectos = document.getElementById('proyectos');
  const panelTestimonios = document.getElementById('panelTestimonios');

  if (panelHero) {
    // Hero: enfoque→desenfoque + zoom in al ser cubierto por Partners.
    // Se activa enseguida (umbral muy bajo) apenas empieza el scroll.
    // En móvil/tablet, además, no se activa hasta haber visto todo el
    // texto y el botón de WhatsApp (compuerta — ver wireOutgoingZoomIn).
    const heroWhatsappBtn = panelHero.querySelector('.hero-actions a:last-child');
    wireOutgoingZoomIn(panelHero.querySelector('.sticky-panel-content'), panelPartners, 0.05, heroWhatsappBtn);
  }
  if (panelPartners) {
    // Partners: entrada de desenfoque→enfoque + zoom out al subir sobre
    // Hero, y se desvanece cuando Servicios lo cubre.
    wirePanelTransition(panelPartners.querySelector('.sticky-panel-content'), panelPartners, panelServicios, 0.6);
  }

  // Servicios: los bloques "+120/+15/24h" y "Lo que hacemos / Servicios"
  // tienen su propia entrada de desenfoque→enfoque + zoom out al subir,
  // cada uno según su propia posición en el scroll.
  if (panelServicios) {
    const heroTrust = panelServicios.querySelector('.hero-trust');
    const serviciosHead = panelServicios.querySelector('.section-head');
    if (heroTrust) wirePanelTransition(heroTrust, heroTrust, null, 0.55);
    if (serviciosHead) wirePanelTransition(serviciosHead, serviciosHead, null, 0.55);
  }

  if (panelTestimonios) {
    // Testimonios: entrada de desenfoque→enfoque + zoom out al aparecer,
    // y se desvanece cuando Proyectos ("Obras destacadas") la cubre.
    const testimoniosContent = document.getElementById('testimoniosContent');
    wirePanelTransition(testimoniosContent, panelTestimonios, panelProyectos, 0.6);
  }

  // Obras destacadas: entrada de desenfoque→enfoque + zoom out al subir
  // sobre Testimonios, con suficiente recorrido para ver el botón
  // "Ver portafolio completo". Fluye normal hasta el Footer (nada la
  // cubre a ella), garantizando que quede visible todo el trayecto.
  const proyectosContent = document.getElementById('proyectosContent');
  if (panelProyectos && proyectosContent) {
    wirePanelTransition(proyectosContent, panelProyectos, null, 0.68);
  }
});
