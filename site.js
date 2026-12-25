// Demon Daycare. Plays the clips that are on screen, keeps words in step with them.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const phone = matchMedia('(max-width: 820px) and (orientation: portrait)');
  const less = matchMedia('(prefers-reduced-motion: reduce)');
  let still = less.matches || !!(navigator.connection && navigator.connection.saveData);

  // clips
  const clips = $$('.clip');
  const file = c => phone.matches && c.dataset.phone ? c.dataset.phone : c.dataset.film;
  const load = c => {
    const v = $('video', c), f = file(c);
    if (v.dataset.f !== f) { v.dataset.f = f; v.src = f; c.classList.remove('on'); }
    return v;
  };
  const play = c => { const v = load(c), p = v.play(); if (p) p.catch(() => {}); };
  const see = new IntersectionObserver(es => es.forEach(e => {
    const c = e.target; c.seen = e.isIntersecting;
    if (c.seen && !still) play(c); else $('video', c).pause();
  }), { rootMargin: '20% 0px' });
  clips.forEach(c => {
    $('video', c).addEventListener('playing', () => c.classList.add('on'));
    see.observe(c);
  });
  phone.addEventListener('change', () => clips.forEach(c => c.seen && !still && play(c)));

  // words that follow a clip: data-t is the second they start at
  $$('[data-with]').forEach(box => {
    const v = $('video', $('#' + box.dataset.with)), words = $$('[data-t]', box);
    const marks = words.flatMap(w => w.dataset.t.split(' ').map(t => [+t, w])).sort((a, b) => a[0] - b[0]);
    const show = t => { let on = words[0]; marks.forEach(([at, w]) => { if (at <= t + .02) on = w; }); words.forEach(w => w.classList.toggle('on', w === on)); };
    show(0);
    if (v.requestVideoFrameCallback) { const f = (_, m) => { show(m.mediaTime); v.requestVideoFrameCallback(f); }; v.requestVideoFrameCallback(f); }
    else v.addEventListener('timeupdate', () => show(v.currentTime));
  });

  // the bar comes in after the first screen
  new IntersectionObserver(([e]) => $('#bar').classList.toggle('show', !e.isIntersecting), { rootMargin: '-80px 0px 0px' }).observe($('.hero'));

  // trailer
  const frame = $('.frame'), film = $('#trailer-video');
  const roll = () => {
    if (phone.matches && !frame.classList.contains('on')) film.src = film.dataset.phone;
    frame.classList.add('on'); film.controls = true; film.play().catch(() => {});
  };
  $('.play').addEventListener('click', () => { roll(); film.focus(); });
  $('[data-play]').addEventListener('click', roll);

  // pick a child. until someone does, they take turns
  const kids = $$('.row button'), stage = $('#knacks'), says = $('#knack');
  let turn = true;
  const pick = b => {
    kids.forEach(k => k.setAttribute('aria-pressed', k === b));
    const n = b.dataset.kid;
    stage.dataset.film = `assets/film/k-${n}.mp4`; stage.dataset.phone = `assets/film/k-${n}-p.mp4`;
    $('source', stage).srcset = `assets/film/k-${n}-p.webp`; $('img', stage).src = `assets/film/k-${n}.webp`;
    says.innerHTML = `<b>${b.textContent.trim()}</b> ${b.dataset.does}`;
    if (!still && stage.seen) play(stage);
  };
  kids.forEach(b => b.addEventListener('click', () => { turn = false; pick(b); }));
  const kv = $('video', stage); kv.loop = false; let round = 0;
  kv.addEventListener('ended', () => {
    if (turn && ++round > 1) { round = 0; pick(kids[(kids.findIndex(k => k.getAttribute('aria-pressed') === 'true') + 1) % kids.length]); }
    else kv.play().catch(() => {});
  });

  // on a phone the house is wider than the screen, so it slides by as you scroll
  const house = $('.house-view');
  const pan = () => {
    if (!phone.matches) return;
    const r = house.getBoundingClientRect(), h = innerHeight;
    if (r.bottom > 0 && r.top < h) house.style.setProperty('--pan', Math.min(1, Math.max(0, (h * .78 - r.top) / (h * .78 + r.height * .1))).toFixed(4));
  };
  addEventListener('scroll', () => requestAnimationFrame(pan), { passive: true }); addEventListener('resize', pan); pan();

  // stop button
  const btn = $('#still');
  const set = s => {
    still = s; document.documentElement.classList.toggle('still', s);
    btn.setAttribute('aria-pressed', s); btn.textContent = s ? 'Play the videos' : 'Pause the videos';
    clips.forEach(c => s ? $('video', c).pause() : c.seen && play(c));
  };
  btn.addEventListener('click', () => set(!still));
  set(still);
})();
