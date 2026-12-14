const whatsappNumber = 'https://wa.me/5511945489950';
const casesData = {
  automotivo: {
    service: 'automotivo',
    request: 'captação automotiva',
    description: 'Registro de um carro de corrida em pista. O enquadramento acompanha a ação e destaca o carro no traçado.'
  },
  corporativo: {
    service: 'institucional',
    request: 'fotografia corporativa',
    description: 'Retrato profissional em ambiente de trabalho para apresentar quem está por trás da marca.'
  },
  imobiliario: {
    service: 'imobiliario',
    request: 'fotografia imobiliária',
    description: 'Imagem de um chalé que mostra a arquitetura, a implantação no terreno e a paisagem ao redor.'
  },
  produto: {
    service: 'fotografia',
    request: 'fotografia de produto',
    description: 'Composição de produto em fundo colorido, com foco nas embalagens e nos detalhes dos rótulos.'
  }
};

function motionIsEnabled() {
  return document.documentElement.classList.contains('motion-enabled');
}

function initMobileMenu() {
  const toggle = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('#site-nav');
  const mobile = matchMedia('(max-width: 760px)');

  function setMenuOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
  }

  function updateLayout() {
    if (!mobile.matches && document.activeElement === toggle) {
      navigation.querySelector('a').focus();
    }
    toggle.hidden = !mobile.matches;
    setMenuOpen(false);
  }

  navigation.classList.add('is-collapsible');
  updateLayout();
  mobile.addEventListener('change', updateLayout);
  toggle.addEventListener('click', () => setMenuOpen(toggle.getAttribute('aria-expanded') === 'false'));
  navigation.addEventListener('click', event => {
    if (!mobile.matches || !event.target.closest('a')) return;
    setMenuOpen(false);
  });
  toggle.closest('header').addEventListener('keydown', event => {
    if (event.key !== 'Escape' || toggle.getAttribute('aria-expanded') !== 'true') return;
    setMenuOpen(false);
    toggle.focus();
  });
}

function initCases() {
  const dialog = document.querySelector('#case-dialog');
  const gallery = document.querySelector('.case-gallery');
  const controls = document.querySelector('.gallery-controls');
  const previous = controls.querySelector('[data-gallery-step="-1"]');
  const next = controls.querySelector('[data-gallery-step="1"]');
  const viewport = gallery.closest('.case-viewport');
  const dialogImage = document.querySelector('#drawer-image');
  const dialogLink = document.querySelector('#drawer-cta');
  let visible = false;
  let moving = false;
  let gesture = null;
  let swiped = false;

  function updateVisibleCards() {
    const rightEdge = viewport.getBoundingClientRect().right;
    for (const item of gallery.children) {
      item.inert = item.getBoundingClientRect().left >= rightEdge;
    }
  }

  async function moveGallery(direction) {
    if (moving || dialog.open) return;
    moving = true;
    const first = gallery.firstElementChild;
    const step = gallery.children[1].offsetLeft - first.offsetLeft;

    if (direction < 0) gallery.prepend(gallery.lastElementChild);
    if (motionIsEnabled()) {
      const start = direction < 0 ? -step : 0;
      const end = direction < 0 ? 0 : -step;
      await gallery.animate(
        [{ transform: 'translateX(' + start + 'px)' }, { transform: 'translateX(' + end + 'px)' }],
        { duration: 450, easing: 'ease-in-out' }
      ).finished;
    }
    if (direction > 0) gallery.append(first);

    updateVisibleCards();
    moving = false;
  }

  previous.addEventListener('click', () => moveGallery(-1));
  next.addEventListener('click', () => moveGallery(1));

  viewport.addEventListener('pointerdown', event => {
    if (!event.isPrimary) return;
    swiped = false;
    if (event.pointerType !== 'mouse') {
      gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
    }
  });
  viewport.addEventListener('pointerup', event => {
    if (gesture?.id !== event.pointerId) return;
    const distanceX = event.clientX - gesture.x;
    const distanceY = event.clientY - gesture.y;
    gesture = null;
    if (Math.abs(distanceX) < 38 || Math.abs(distanceX) <= Math.abs(distanceY)) return;
    swiped = true;
    moveGallery(distanceX < 0 ? 1 : -1);
  });
  viewport.addEventListener('pointercancel', event => {
    if (gesture?.id === event.pointerId) gesture = null;
  });

  viewport.classList.add('is-carousel');
  controls.hidden = false;
  new ResizeObserver(updateVisibleCards).observe(viewport);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  }, { threshold: 0.2 }).observe(viewport);

  window.setInterval(() => {
    if (!motionIsEnabled() || !visible || document.hidden || gesture || viewport.querySelector(':focus-visible')) return;
    moveGallery(1);
  }, 5200);

  gallery.addEventListener('click', event => {
    const card = event.target.closest('[data-case]');
    if (swiped && event.detail > 0) {
      swiped = false;
      return;
    }
    if (!card) return;

    const data = casesData[card.dataset.case];
    document.querySelector('#drawer-badge').textContent = card.querySelector('.eyebrow').textContent;
    document.querySelector('#drawer-title').textContent = card.querySelector('strong').textContent;
    document.querySelector('#drawer-description').textContent = data.description;
    dialogImage.src = card.querySelector('img').src;
    const message = 'Olá! Vim pelo site da 777 Audiovisual e gostaria de um orçamento para ' +
      data.request + '.\nCidade:\nData ou mês previsto:';
    dialogLink.href = whatsappNumber + '?text=' + encodeURIComponent(message);
    dialogLink.dataset.waService = data.service;
    dialogLink.dataset.waCase = card.dataset.case;
    dialog.showModal();
    dialog.scrollTop = 0;
  });

  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left) dialog.close();
  });
}

function initBrandCarousel() {
  const track = document.querySelector('.brand-track');
  const copy = track.firstElementChild.cloneNode(true);
  copy.classList.add('brand-copy');
  copy.setAttribute('aria-hidden', 'true');
  track.append(copy);
  track.classList.add('is-looping');
}

function initMetrics() {
  const metrics = document.querySelector('.metrics');
  const values = Array.from(metrics.querySelectorAll('.metric-value'), element => ({
    element,
    total: Number(element.textContent)
  }));

  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    if (!motionIsEnabled()) return;

    const start = performance.now();
    function countUp(now) {
      const progress = motionIsEnabled() ? Math.min(1, (now - start) / 1200) : 1;
      const eased = progress * (2 - progress);
      for (const { element, total } of values) {
        element.textContent = Math.floor(total * eased);
      }
      if (progress < 1) requestAnimationFrame(countUp);
    }
    requestAnimationFrame(countUp);
  }, { threshold: 0.35 });
  observer.observe(metrics);
}

function initSectionReveals() {
  const elements = document.querySelectorAll('[data-reveal], .service-list > li, .faq-list > details');
  const observer = new IntersectionObserver((entries, activeObserver) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      activeObserver.unobserve(target);
      if (motionIsEnabled() && !target.matches(':focus-within')) {
        target.classList.add('scroll-reveal');
      }
    }
  }, { rootMargin: '0px 0px -24px', threshold: 0.1 });

  function clearReveal(event) {
    if (event.animationName === 'section-reveal') {
      event.target.classList.remove('scroll-reveal');
    }
  }

  document.addEventListener('animationend', clearReveal);
  document.addEventListener('animationcancel', clearReveal);
  elements.forEach(element => observer.observe(element));
}

function initMotionPreference() {
  const video = document.querySelector('.hero-media');
  const toggle = document.querySelector('.motion-toggle');
  const systemPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const storageKey = '777-reduce-motion';
  let reduceMotion = false;

  try {
    reduceMotion = localStorage.getItem(storageKey) === 'true';
  } catch {
    // The preference still works for this visit if storage is unavailable.
  }

  function applyPreference() {
    const disabled = systemPreference.matches || reduceMotion;
    document.documentElement.classList.toggle('motion-enabled', !disabled);
    toggle.hidden = systemPreference.matches;
    toggle.setAttribute('aria-pressed', String(disabled));

    if (disabled) {
      video.pause();
      if (video.hasAttribute('src')) {
        video.removeAttribute('src');
        video.load();
      }
      return;
    }

    const source = matchMedia('(max-width: 760px)').matches
      ? video.dataset.mobileSource
      : video.dataset.source;
    video.src = source;
    video.muted = true;
    video.play().catch(error => {
      if (error.name !== 'AbortError' && video.getAttribute('src') === source) {
        video.removeAttribute('src');
        video.load();
      }
    });
  }

  toggle.addEventListener('click', () => {
    reduceMotion = !reduceMotion;
    try {
      localStorage.setItem(storageKey, String(reduceMotion));
    } catch {
      // Keep the setting in memory when storage is unavailable.
    }
    applyPreference();
  });
  systemPreference.addEventListener('change', applyPreference);
  applyPreference();
}

function initWhatsAppTracking() {
  const params = new URLSearchParams(location.search);
  const campaign = {};
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign']) {
    const value = params.get(key) || '';
    if (/^[a-z0-9 _-]{1,80}$/i.test(value)) campaign[key] = value;
  }

  function trackClick(event) {
    if (event.type === 'auxclick' && event.button !== 1) return;
    const link = event.target.closest('a[data-wa-position]');
    if (!link) return;

    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: 'whatsapp_click',
      cta_position: link.dataset.waPosition,
      service: link.dataset.waService || '',
      case_id: link.dataset.waCase || '',
      ...campaign
    });
  }

  document.addEventListener('click', trackClick);
  document.addEventListener('auxclick', trackClick);
}

initMotionPreference();
initMobileMenu();
initBrandCarousel();
initMetrics();
initCases();
initSectionReveals();
initWhatsAppTracking();
