const contact = document.querySelector('#contact-form');

contact?.addEventListener('submit', async event => {
  event.preventDefault();
  const status = contact.querySelector('#contact-status');
  const button = contact.querySelector('button[type="submit"]');
  if (button.disabled) return;
  button.disabled = true;
  status.textContent = 'Enviando mensagem…';
  try {
    const body = new URLSearchParams(new FormData(contact));
    const result = await fetch(contact.action, { method: 'POST', body, headers: { Accept: 'application/json' } });
    if (!result.headers.get('content-type')?.includes('application/json')) throw new Error();
    const data = await result.json();
    if (typeof data.message !== 'string') throw new Error();
    if (result.ok && new URLSearchParams(new FormData(contact)).toString() === body.toString()) {
      contact.reset();
    }
    status.textContent = data.message;
  } catch {
    status.textContent = 'Não foi possível enviar agora. Tente novamente.';
  } finally {
    button.disabled = false;
  }
});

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

const dialog = document.querySelector('#gallery-viewer');
const thumbnails = [...document.querySelectorAll('[data-gallery]')];
if (dialog && thumbnails.length) {
  const stage = dialog.querySelector('.gallery-stage');
  const caption = dialog.querySelector('figcaption');
  const close = dialog.querySelector('form[method="dialog"] button');
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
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

  async function showImage(position, opening = false) {
    index = (position + thumbnails.length) % thumbnails.length;
    const thumbnail = thumbnails[index].querySelector('img');
    const source = thumbnail.currentSrc || thumbnail.src;
    const description = thumbnails.length > 1
      ? `${thumbnail.alt} · ${index + 1} de ${thumbnails.length}`
      : thumbnail.alt;
    const revision = ++imageRevision;

    if (opening) {
      fade?.animation.cancel();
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
    if (fade) await fade.settled;
    if (revision !== imageRevision || !dialog.open) return;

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
    const animation = incoming.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 220,
      easing: 'ease-in-out',
    });
    const settle = () => {
      outgoing.remove();
      fade = undefined;
    };
    fade = { animation, settled: animation.finished.then(settle, settle) };
  }

  thumbnails.forEach((button, position) => button.addEventListener('click', () => {
    if (dialog.open) return;
    opener = button;
    dialog.showModal();
    showImage(position, true);
    close?.focus();
  }));
  dialog.querySelector('#gallery-previous').addEventListener('click', () => showImage(index - 1));
  dialog.querySelector('#gallery-next').addEventListener('click', () => showImage(index + 1));
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    imageRevision++;
    fade?.animation.cancel();
    opener?.focus();
  });
  reducedMotion?.addEventListener?.('change', () => {
    if (reducedMotion.matches) fade?.animation.cancel();
  });

  dialog.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || thumbnails.length < 2) return;
    const positions = {
      ArrowLeft: index - 1,
      ArrowRight: index + 1,
      Home: 0,
      End: thumbnails.length - 1,
    };
    if (!Object.hasOwn(positions, event.key)) return;
    event.preventDefault();
    showImage(positions[event.key]);
  });
}
