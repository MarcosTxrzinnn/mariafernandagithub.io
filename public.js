const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
const easeOut = 'cubic-bezier(0.23, 1, 0.32, 1)';
const supportsViewTimeline = Boolean(
  window.CSS?.supports?.('(animation-timeline: view()) and (animation-range: entry)')
);

// Reusable iOS Segmented Control with Gliding Thumb
function initSegmented(container, onSelect) {
  if (!container) return;
  const thumb = container.querySelector('.seg-thumb');
  const buttons = [...container.querySelectorAll('.seg-btn')];
  if (!buttons.length) return;

  const positionThumb = target => {
    if (!thumb || !target) return;
    thumb.style.width = `${target.offsetWidth}px`;
    thumb.style.height = `${target.offsetHeight}px`;
    thumb.style.transform = `translate3d(${target.offsetLeft}px, ${target.offsetTop}px, 0)`;
    thumb.dataset.ready = 'true';
  };

  const activate = (button, triggerCallback = true) => {
    for (const btn of buttons) {
      const active = btn === button;
      btn.classList.toggle('is-active', active);
      if (btn.hasAttribute('aria-pressed')) btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      if (btn.hasAttribute('aria-selected')) btn.setAttribute('aria-selected', active ? 'true' : 'false');
    }
    positionThumb(button);
    if (triggerCallback && onSelect) onSelect(button);
  };

  const initial = buttons.find(btn => btn.classList.contains('is-active')) || buttons[0];
  requestAnimationFrame(() => positionThumb(initial));
  window.addEventListener('resize', () => {
    const current = buttons.find(btn => btn.classList.contains('is-active')) || buttons[0];
    positionThumb(current);
  }, { passive: true });

  for (const btn of buttons) {
    btn.addEventListener('click', () => activate(btn, true));
  }
}

// 1. Hero Quick-Consultation Dock
const heroFocus = document.querySelector('[data-hero-focus]');
const heroBooking = document.querySelector('#hero-booking');
if (heroFocus && heroBooking) {
  const waNumber = heroBooking.dataset.whatsappNumber;
  const isWhatsappConfigured = /^\d{10,15}$/.test(waNumber || '');
  initSegmented(heroFocus, btn => {
    const area = btn.dataset.focusArea;
    if (!area || !isWhatsappConfigured) return;
    const text = `Olá! Gostaria de agendar uma avaliação estética com foco em ${area} com a Dra. Maria Fernanda.`;
    heroBooking.href = 'https://wa.me/' + waNumber + '?' + new URLSearchParams({ text });
  });
}

// 2. Featured Monograph 3-Tab Clinical Spec Switcher
const specTabs = document.querySelector('[data-spec-tabs]');
if (specTabs) {
  const panels = [...document.querySelectorAll('.spec-panel')];
  initSegmented(specTabs, btn => {
    const key = btn.dataset.specKey;
    for (const panel of panels) {
      panel.hidden = panel.id !== `spec-panel-${key}`;
    }
  });
}

// 3. Interactive Horizontal Procedure Showcase Explorer
const showcaseFilter = document.querySelector('[data-showcase-filter]');
const showcaseRail = document.querySelector('.showcase-rail');
const showcaseCount = document.querySelector('#showcase-count');
const showcasePrev = document.querySelector('#showcase-prev');
const showcaseNext = document.querySelector('#showcase-next');

if (showcaseRail) {
  const cards = [...showcaseRail.querySelectorAll('.showcase-card')];

  if (showcaseFilter) {
    initSegmented(showcaseFilter, btn => {
      const selected = btn.dataset.filterCategory || 'Todas';
      let visibleCount = 0;
      const shownCards = [];

      for (const card of cards) {
        const match = selected === 'Todas' || card.dataset.category === selected;
        card.hidden = !match;
        if (match) {
          visibleCount++;
          shownCards.push(card);
        }
      }

      if (showcaseCount) {
        showcaseCount.textContent = `${visibleCount} ${visibleCount === 1 ? 'procedimento' : 'procedimentos'}`;
      }

      showcaseRail.scrollTo({ left: 0, behavior: reducedMotion?.matches ? 'auto' : 'smooth' });

      if (!reducedMotion?.matches && shownCards.length) {
        shownCards.slice(0, 6).forEach((card, i) => {
          card.animate?.(
            [
              { opacity: 0, transform: 'scale(0.96)' },
              { opacity: 1, transform: 'scale(1)' },
            ],
            { duration: 240, delay: Math.min(i * 35, 140), easing: easeOut, fill: 'backwards' }
          );
        });
      }
    });
  }

  const scrollRailBy = direction => {
    const firstVisible = cards.find(c => !c.hidden);
    const step = (firstVisible?.offsetWidth || 300) + 18;
    showcaseRail.scrollBy({ left: direction * step, behavior: reducedMotion?.matches ? 'auto' : 'smooth' });
  };

  showcasePrev?.addEventListener('click', () => scrollRailBy(-1));
  showcaseNext?.addEventListener('click', () => scrollRailBy(1));

  // Fine-pointer Drag-to-Scroll with click preservation
  let isDown = false;
  let dragged = false;
  let startX = 0;
  let startScroll = 0;

  showcaseRail.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    isDown = true;
    dragged = false;
    startX = event.clientX;
    startScroll = showcaseRail.scrollLeft;
    showcaseRail.classList.add('is-dragging');
  });

  window.addEventListener('pointermove', event => {
    if (!isDown) return;
    const dx = event.clientX - startX;
    if (Math.abs(dx) > 6) dragged = true;
    if (dragged) showcaseRail.scrollLeft = startScroll - dx;
  });

  window.addEventListener('pointerup', () => {
    if (!isDown) return;
    isDown = false;
    showcaseRail.classList.remove('is-dragging');
  });

  showcaseRail.addEventListener('click', event => {
    if (dragged) {
      event.preventDefault();
      dragged = false;
    }
  });
}

// 4. Offscreen Ambient Loop Pause
const marquee = document.querySelector('.procedure-marquee');
const offscreenTargets = [document.querySelector('.hero-aura'), marquee].filter(Boolean);
if (offscreenTargets.length && 'IntersectionObserver' in window) {
  const loopObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      entry.target.dataset.offscreen = entry.isIntersecting ? 'false' : 'true';
    }
  }, { threshold: 0 });
  for (const el of offscreenTargets) loopObserver.observe(el);
}

// 5. Sticky Evaluation Step Sync & Isolated Spotlight Glow
const stepCards = [...document.querySelectorAll('.step-card[data-step-idx]')];
const evalIndices = [...document.querySelectorAll('[data-eval-index]')];
if (stepCards.length && evalIndices.length && 'IntersectionObserver' in window) {
  const stepObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const idx = entry.target.dataset.stepIdx;
      for (const li of evalIndices) {
        li.classList.toggle('is-active', li.dataset.evalIndex === idx);
      }
    }
  }, { rootMargin: '-35% 0px -45% 0px', threshold: 0 });
  for (const card of stepCards) stepObserver.observe(card);
}

const spotlightCards = [...document.querySelectorAll('[data-spotlight]')];
if (spotlightCards.length && (!reducedMotion || !reducedMotion.matches)) {
  for (const card of spotlightCards) {
    card.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch') return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      card.style.setProperty('--my', `${event.clientY - rect.top}px`);
    });
  }
}

// 6. Contact Quick-Topic Chips & Async Form
const contact = document.querySelector('#contact-form');
if (contact) {
  const chips = [...contact.querySelectorAll('.topic-chip[data-topic-text]')];
  const messageField = contact.querySelector('textarea[name="message"]');
  let lastChipText = '';

  for (const chip of chips) {
    chip.addEventListener('click', () => {
      for (const item of chips) item.classList.toggle('is-active', item === chip);
      if (!messageField) return;
      const current = messageField.value.trim();
      if (!current || current === lastChipText) {
        messageField.value = chip.dataset.topicText;
        lastChipText = chip.dataset.topicText;
      }
      messageField.focus();
    });
  }

  contact.addEventListener('submit', async event => {
    event.preventDefault();
    const status = contact.querySelector('#contact-status');
    const button = contact.querySelector('button[type="submit"]');
    if (button.disabled) return;
    button.disabled = true;
    button.classList.add('is-submitting');
    status.textContent = 'Enviando mensagem…';
    try {
      const body = new URLSearchParams(new FormData(contact));
      const result = await fetch(contact.action, { method: 'POST', body, headers: { Accept: 'application/json' } });
      if (!result.headers.get('content-type')?.includes('application/json')) throw new Error();
      const data = await result.json();
      if (typeof data.message !== 'string') throw new Error();
      if (result.ok && new URLSearchParams(new FormData(contact)).toString() === body.toString()) {
        contact.reset();
        lastChipText = '';
        for (const item of chips) item.classList.remove('is-active');
      }
      status.textContent = data.message;
    } catch {
      status.textContent = 'Não foi possível enviar agora. Tente novamente.';
    } finally {
      button.classList.remove('is-submitting');
      button.disabled = false;
    }
  });
}

// 7. WhatsApp Custom Message Composer
const whatsapp = document.querySelector('#whatsapp-compose');
if (whatsapp && /^\d{10,15}$/.test(whatsapp.dataset.whatsappNumber)) {
  const details = whatsapp.querySelector('.whatsapp-custom');
  const message = details.querySelector('textarea');
  const link = details.querySelector('#whatsapp-open-custom');
  const fallback = whatsapp.querySelector('#whatsapp-open').href;

  function syncWhatsappLink() {
    const text = message.value.trim();
    link.href = text
      ? 'https://wa.me/' + whatsapp.dataset.whatsappNumber + '?' + new URLSearchParams({ text })
      : fallback;
  }

  syncWhatsappLink();
  details.hidden = false;
  message.addEventListener('input', syncWhatsappLink);
  link.addEventListener('click', syncWhatsappLink);
}

// 8. Disciplined Scroll-Reveal Fallback (only when native CSS View Timelines are unsupported)
const revealTargets = [...document.querySelectorAll('[data-reveal]')];
if (!supportsViewTimeline && revealTargets.length && 'IntersectionObserver' in window && (!reducedMotion || !reducedMotion.matches)) {
  const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
  const pending = [];
  for (const el of revealTargets) {
    const rect = el.getBoundingClientRect();
    if (rect.top < viewportHeight * 0.92) {
      el.dataset.revealed = 'true';
    } else {
      pending.push(el);
    }
  }
  if (pending.length) {
    document.documentElement.classList.add('has-reveal');
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.dataset.revealed = 'true';
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.14, rootMargin: '0px 0px -48px 0px' });
    for (const el of pending) observer.observe(el);
  }
}

// 9. Top-Layer Exit Feature Detection
let supportsDisplayTransition;
function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.className = 'probe-display-transition';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.classList.add('is-hidden');
  supportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return supportsDisplayTransition;
}

function supportsTopLayerExit() {
  return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
}

async function closeTopLayer(element) {
  if (!element.open) return;
  if (!supportsTopLayerExit()) {
    element.setAttribute('data-closing', '');
    const animations = element.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map(a => a.finished)),
        new Promise(r => setTimeout(r, 400)),
      ]);
    }
    if (!element.hasAttribute('data-closing')) return;
    element.removeAttribute('data-closing');
  }
  element.close();
}

function rubberband(overshoot, dimension, constant = 0.55) {
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

// 10. Gallery Lightbox with Interruptible Directional Crossfade + 1:1 Pointer Swipe & Momentum
const dialog = document.querySelector('#gallery-viewer');
const thumbnails = [...document.querySelectorAll('[data-gallery]')];
if (dialog && thumbnails.length) {
  const stage = dialog.querySelector('.gallery-stage');
  const caption = dialog.querySelector('figcaption');
  const counter = dialog.querySelector('#gallery-counter');
  const close = dialog.querySelector('form[method="dialog"] button');
  let picture = dialog.querySelector('img');
  let index = 0;
  let opener;
  let imageRevision = 0;
  let fade;
  let shownCaption = '';
  caption.setAttribute('aria-live', 'polite');

  async function loadPicture(source, alt) {
    const image = new Image();
    image.alt = alt;
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = reject;
      image.src = source;
    });
    if (image.decode) await image.decode().catch(() => {});
    return image;
  }

  async function showImage(position, { opening = false, direction = 0, fromX = 0 } = {}) {
    index = (position + thumbnails.length) % thumbnails.length;
    const thumbnail = thumbnails[index].querySelector('img');
    const source = thumbnail.currentSrc || thumbnail.src;
    const description = thumbnails.length > 1
      ? `${thumbnail.alt} · ${index + 1} de ${thumbnails.length}`
      : thumbnail.alt;
    const revision = ++imageRevision;

    if (counter) {
      counter.textContent = `${index + 1} / ${thumbnails.length}`;
    }

    if (opening) {
      fade?.animation.cancel();
      fade = undefined;
      if (picture.src && picture.src !== source) {
        picture.removeAttribute('src');
        picture.alt = '';
        shownCaption = '';
      }
    }

    if (picture.src === source) {
      picture.alt = thumbnail.alt;
      shownCaption = description;
      caption.textContent = description;
      return;
    }

    const loadingCaption = shownCaption || 'Carregando foto…';
    if (caption.textContent !== loadingCaption) caption.textContent = loadingCaption;
    let incoming;
    try {
      incoming = await loadPicture(source, thumbnail.alt);
    } catch {
      if (dialog.open && revision === imageRevision) {
        caption.textContent = [shownCaption, 'Não foi possível carregar a foto selecionada.']
          .filter(Boolean).join(' · ');
      }
      return;
    }

    if (revision !== imageRevision || !dialog.open) return;

    if (fade) {
      fade.animation.cancel();
      fade.outgoing?.remove();
      fade = undefined;
    }

    const outgoing = picture;
    picture = incoming;
    shownCaption = description;
    caption.textContent = description;

    if (!stage || !outgoing.src || !reducedMotion || reducedMotion.matches || !incoming.animate) {
      outgoing.replaceWith(incoming);
      return;
    }

    outgoing.setAttribute('aria-hidden', 'true');
    stage.append(incoming);
    const offset = fromX || direction * 18;
    const animation = incoming.animate(
      [
        { opacity: 0, transform: `translateX(${offset}px)`, filter: 'blur(3px)' },
        { opacity: 1, transform: 'translateX(0)', filter: 'blur(0px)' },
      ],
      { duration: 250, easing: easeOut }
    );
    const settle = () => {
      outgoing.remove();
      if (fade?.animation === animation) fade = undefined;
    };
    fade = { animation, outgoing, settled: animation.finished.then(settle, settle) };
  }

  if (stage) {
    let dragPointerId = null;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastTime = 0;
    let locked = false;
    let snapAnim;

    const resetDrag = () => {
      dragPointerId = null;
      locked = false;
    };

    stage.addEventListener('pointerdown', event => {
      if (event.button !== 0 || dragPointerId !== null || !dialog.open) return;
      snapAnim?.cancel();
      dragPointerId = event.pointerId;
      startX = lastX = event.clientX;
      startY = event.clientY;
      lastTime = performance.now();
      locked = false;
      stage.setPointerCapture?.(event.pointerId);
    });

    stage.addEventListener('pointermove', event => {
      if (event.pointerId !== dragPointerId || !picture) return;
      const dx = event.clientX - startX;
      const dy = event.clientY - startY;
      if (!locked) {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
        if (Math.abs(dy) > Math.abs(dx)) {
          resetDrag();
          return;
        }
        locked = true;
      }
      const width = stage.clientWidth || 360;
      const tx = thumbnails.length < 2 ? rubberband(dx, width) : dx;
      picture.style.transform = `translateX(${tx}px)`;
      lastX = event.clientX;
      lastTime = performance.now();
    });

    const endDrag = event => {
      if (event.pointerId !== dragPointerId) return;
      const dx = event.clientX - startX;
      const wasLocked = locked;
      const elapsed = Math.max(1, performance.now() - lastTime);
      const velocity = Math.abs(event.clientX - lastX) / elapsed;
      resetDrag();

      if (!wasLocked || !picture) return;

      if (thumbnails.length > 1 && (Math.abs(dx) > 64 || velocity > 0.11)) {
        const direction = dx < 0 ? 1 : -1;
        picture.style.transform = '';
        showImage(index + direction, { direction, fromX: direction * 28 });
        return;
      }

      const currentTransform = picture.style.transform || 'translateX(0px)';
      picture.style.transform = '';
      if (!reducedMotion?.matches && picture.animate) {
        snapAnim = picture.animate(
          [{ transform: currentTransform }, { transform: 'translateX(0px)' }],
          { duration: 260, easing: easeOut }
        );
      }
    };

    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);
  }

  thumbnails.forEach((button, position) => button.addEventListener('click', () => {
    if (dialog.open) return;
    dialog.removeAttribute('data-closing');
    opener = button;
    dialog.showModal();
    showImage(position, { opening: true, direction: 0 });
    close?.focus();
  }));

  dialog.querySelector('#gallery-previous')?.addEventListener('click', () => {
    showImage(index - 1, { direction: -1 });
  });
  dialog.querySelector('#gallery-next')?.addEventListener('click', () => {
    showImage(index + 1, { direction: 1 });
  });

  dialog.querySelector('form[method="dialog"]')?.addEventListener('submit', event => {
    event.preventDefault();
    closeTopLayer(dialog);
  });

  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    closeTopLayer(dialog);
  });

  dialog.addEventListener('click', event => {
    if (event.target === dialog) closeTopLayer(dialog);
  });

  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    dialog.removeAttribute('data-closing');
    imageRevision++;
    fade?.animation.cancel();
    fade = undefined;
    opener?.focus();
  });

  reducedMotion?.addEventListener?.('change', () => {
    if (reducedMotion.matches) fade?.animation.cancel();
  });

  dialog.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || thumbnails.length < 2) return;
    const actions = {
      ArrowLeft: () => showImage(index - 1, { direction: -1 }),
      ArrowRight: () => showImage(index + 1, { direction: 1 }),
      Home: () => showImage(0, { direction: -1 }),
      End: () => showImage(thumbnails.length - 1, { direction: 1 }),
    };
    if (!Object.hasOwn(actions, event.key)) return;
    event.preventDefault();
    actions[event.key]();
  });
}
