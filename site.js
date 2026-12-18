(() => {
  'use strict';
  const get = (selector, inside = document) => inside.querySelector(selector);
  const all = (selector, inside = document) => Array.from(inside.querySelectorAll(selector));
  const supportsDialog = typeof window.HTMLDialogElement !== 'undefined' && typeof HTMLDialogElement.prototype.showModal === 'function';

  const menuToggle = get('.menu-toggle');
  const menu = get('#menu');
  function setMenu(open) {
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    get('use', menuToggle).setAttribute('href', open ? '#close' : '#hamburger');
    menu.classList.toggle('active', open);
  }
  menuToggle.addEventListener('click', () => setMenu(!menu.classList.contains('active')));
  document.addEventListener('click', (event) => {
    if (!menuToggle.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.classList.contains('active')) {
      setMenu(false);
      menuToggle.focus();
    }
  });
  get('.mast').addEventListener('focusout', (event) => {
    if (event.relatedTarget && !get('.mast').contains(event.relatedTarget)) setMenu(false);
  });

  const photos = all('.photos a');
  const chapters = all('.chapters details');
  const chapterImage = get('#chapter-image');
  const chapterLink = get('.image-link');
  chapters.forEach((chapter) => {
    chapter.addEventListener('toggle', () => {
      if (!chapter.open) return;
      const photo = photos.find((link) => link.dataset.pic === chapter.dataset.frame);
      chapterImage.alt = get('img', photo).alt;
      chapterImage.src = chapterLink.href = photo.href;
      chapterLink.dataset.pic = photo.dataset.pic;
      chapterLink.setAttribute('aria-label', 'View full screenshot, ' + photo.dataset.caption);
    });
  });

  const viewer = get('#lightbox');
  const full = get('.full-photo');
  let index = 0;
  function showImage(next) {
    index = (next + photos.length) % photos.length;
    const selected = photos[index];
    full.alt = get('img', selected).alt;
    full.src = selected.href;
    get('.save-photo').href = selected.href;
    get('.caption span').textContent = (index + 1) + ' / ' + photos.length;
    get('.caption strong').textContent = selected.dataset.caption;
  }
  const ordinaryClick = event => !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey && event.button === 0;
  if (supportsDialog) {
    all('a[data-pic]').forEach((link) => link.addEventListener('click', (event) => {
      if (!ordinaryClick(event)) return;
      event.preventDefault();
      showImage(photos.findIndex((el) => el.dataset.pic === link.dataset.pic));
      viewer.showModal();
    }));
    all('dialog').forEach((modal) => {
      get('.dismiss', modal).addEventListener('click', () => modal.close());
      modal.addEventListener('click', (event) => {
        if (event.target === modal) modal.close();
      });
    });
    get('.prev').addEventListener('click', () => showImage(index - 1));
    get('.next').addEventListener('click', () => showImage(index + 1));
    viewer.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') showImage(index - 1);
      if (event.key === 'ArrowRight') showImage(index + 1);
    });
    let touchStart = null;
    full.addEventListener('touchstart', (event) => {
      touchStart = event.touches.length === 1 ? event.touches[0] : null;
    }, { passive: true });
    full.addEventListener('touchend', (event) => {
      if (!touchStart || !event.changedTouches.length) return;
      const dx = event.changedTouches[0].clientX - touchStart.clientX;
      const dy = event.changedTouches[0].clientY - touchStart.clientY;
      touchStart = null;
      if (Math.abs(dx) >= 52 && Math.abs(dx) > 1.45 * Math.abs(dy)) showImage(index + (dx > 0 ? -1 : 1));
    }, { passive: true });
  }

  // Probe the public file without preloading the full trailer. On file://, use native metadata.
  const trailer = get('#trailer');
  const clip = get('video', trailer);
  const cta = get('#watch');
  const videoLink = get('.trailer-link');
  function enableTrailer() {
    if (!videoLink.hidden) return;
    cta.href = videoLink.href;
    get('span', cta).textContent = 'Watch trailer';
    get('use', cta).setAttribute('href', '#play');
    videoLink.hidden = false;
    if (supportsDialog) {
      cta.setAttribute('aria-haspopup', 'dialog');
      cta.addEventListener('click', (event) => {
        if (!ordinaryClick(event)) return;
        event.preventDefault();
        trailer.showModal();
        clip.play().catch(() => { /* Native playback controls remain available. */ });
      });
      trailer.addEventListener('close', () => clip.pause());
    }
  }
  function loadMetadata() {
    clip.addEventListener('loadedmetadata', () => {
      if (clip.videoWidth && clip.videoHeight) enableTrailer();
    }, { once: true });
    clip.preload = 'metadata';
    clip.src = videoLink.href;
  }
  if (location.protocol === 'file:') {
    loadMetadata();
  } else {
    fetch(videoLink.href, {method: 'HEAD'}).then((response) => {
      if (response.status === 405) return loadMetadata();
      if (!response.ok || response.headers.get('Content-Length') === '0') return;
      if (!/^video\//i.test(response.headers.get('Content-Type') || '')) return loadMetadata();
      clip.src = videoLink.href;
      enableTrailer();
    }).catch(loadMetadata);
  }

  const embers = get('.embers');
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (let i = 0; i < 26; i++) {
      const ember = document.createElement('i');
      const duration = 6 + Math.random() * 11;
      ember.style.setProperty('--x', Math.random() * 100 + '%');
      ember.style.setProperty('--y', (20 + Math.random() * 80) + '%');
      ember.style.setProperty('--size', (1 + Math.random() * 2.2) + 'px');
      ember.style.setProperty('--cycle', duration + 's');
      ember.style.setProperty('--start', -Math.random() * duration + 's');
      ember.style.setProperty('--dx', (Math.random() * 88 - 44) + 'px');
      embers.appendChild(ember);
    }
  }
})();
