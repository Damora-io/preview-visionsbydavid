/* Visions by David preview v1 (Damora, 2026-12-16). No libraries. Native scroll, one rAF loop. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = () => innerWidth <= 760;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const track = (event, extra = {}) => window.dataLayer && window.dataLayer.push({ event, ...extra });

  /* ---------- hero chapter reel ---------- */
  const reel = $('[data-reel]');
  if (reel) {
    const slides = $$('.reel__slide', reel);
    const bars = $('.reel__bars', reel);
    const DUR = 6000;
    let i = 0, timer;
    slides.forEach((s, k) => {
      const b = document.createElement('button');
      b.setAttribute('role', 'tab');
      b.innerHTML = `<i></i>${s.dataset.chapter}`;
      b.style.setProperty('--dur', DUR + 'ms');
      b.onclick = () => go(k, true);
      bars.appendChild(b);
      // a film for this chapter (Bunny Stream MP4/HLS URL) replaces the photo when it is set
      if (s.dataset.video) {
        const v = document.createElement('video');
        Object.assign(v, { src: s.dataset.video, muted: true, playsInline: true, loop: true, preload: 'none', poster: s.querySelector('img').currentSrc });
        s.replaceChildren(v);
      }
    });
    const btns = $$('button', bars);
    function go(k) {
      slides[i].classList.remove('is-on'); btns[i].classList.remove('is-on');
      const v0 = slides[i].querySelector('video'); if (v0) v0.pause();
      i = (k + slides.length) % slides.length;
      void btns[i].offsetWidth;
      slides[i].classList.add('is-on'); btns[i].classList.add('is-on');
      const v = slides[i].querySelector('video'); if (v) { v.currentTime = 0; v.play().catch(() => {}); }
      clearTimeout(timer); timer = setTimeout(() => go(i + 1), DUR);
    }
    btns[0].classList.add('is-on');
    if (!reduce) timer = setTimeout(() => go(1), DUR);
  }

  /* ---------- word fill: split the line into words ---------- */
  const line = $('.intro__line');
  let words = [];
  if (line) {
    line.innerHTML = line.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
    words = $$('.w', line);
  }

  /* ---------- count up ---------- */
  const counted = new WeakSet();
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting || counted.has(e.target)) return;
    counted.add(e.target);
    const el = e.target, end = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || '';
    if (reduce) { el.textContent = end.toFixed(dec) + suf; return; }
    const t0 = performance.now();
    const step = t => { const p = clamp((t - t0) / 1400); const e2 = 1 - Math.pow(1 - p, 3); el.textContent = (end * e2).toFixed(dec) + suf; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => io.observe(el));

  /* ---------- arch, rows, spotlight, day: one scroll loop ---------- */
  const arch = $('[data-arch]'), archFront = $('.arch__front'), archBack = $('.arch__back'), archA = $('.arch__a'), archB = $('.arch__b');
  const rows = $$('[data-row]');
  const spot = $$('.spot li');
  const day = $('[data-day]'), steps = $$('[data-step]'), tcEl = $('[data-tc]'), ruler = $('[data-ruler]'), dLabel = $('[data-daylabel]'), dText = $('[data-daytext]');
  const DAY = [
    ['09:00', 'Getting ready', 'Mirrors, lights and the last pin. We arrive before the nerves do.'],
    ['10:30', 'The details', 'The rings, the shoes, the things you chose for months.'],
    ['12:00', 'The first look', 'One doorway, two people, and the breath before.'],
    ['14:00', 'The ceremony', 'Every vow, every face in the front row.'],
    ['16:00', 'Portraits', 'Thirty years of light, in twenty minutes between events.'],
    ['18:00', 'The grand entrance', 'Your people on their feet. We are already in position.'],
    ['21:00', 'The first dance', 'Low fog, string lights, and no one else in the room.'],
    ['23:00', 'The same-day edit', 'The film of your day, shown before the night is over.'],
  ];
  let lastStep = -1;
  // sideways strip: the section is as tall as the row is wide, so it scrolls exactly to the last photo
  const hstrips = reduce ? [] : $$('[data-hstrip]');
  const sizeStrips = () => hstrips.forEach(h => { const tr = h.firstElementChild; h.style.height = (tr.scrollWidth - innerWidth + innerHeight) + 'px'; });
  sizeStrips(); addEventListener('load', sizeStrips);
  // photos arrive late: re-measure whenever the row's width changes
  if (window.ResizeObserver) { const ro = new ResizeObserver(sizeStrips); hstrips.forEach(h => ro.observe(h.firstElementChild)); }
  let lastW = innerWidth; addEventListener('resize', () => { if (innerWidth !== lastW) { lastW = innerWidth; sizeStrips(); } });
  const toTC = m => { const h = Math.floor(m / 60), mm = Math.floor(m % 60); return String(h).padStart(2, '0') + ':' + String(mm).padStart(2, '0'); };

  function frame() {
    const vh = innerHeight;
    // word fill: words light up as the line moves from 80% to 35% of the screen
    if (words.length) {
      const r = line.getBoundingClientRect();
      const p = clamp((vh * .82 - r.top) / (r.height + vh * .35));
      const n = Math.round(p * words.length);
      words.forEach((w, k) => w.classList.toggle('on', k < n));
    }
    // arch: push through the arch opening into Venice
    if (arch && !reduce) {
      const r = arch.getBoundingClientRect();
      const p = clamp(-r.top / (r.height - vh));
      const z = 1 + Math.pow(p, 2.2) * 9;
      archFront.style.transform = `scale(${z})`;
      archFront.style.opacity = String(1 - clamp((p - .55) / .25));
      archBack.style.transform = `scale(${1.25 - .25 * clamp((p - .45) / .55)})`;
      archA.classList.toggle('on', p > .04 && p < .4);
      archB.classList.toggle('on', p > .72);
    }
    // destination rows: the card grows as its row reaches the middle of the screen
    rows.forEach(row => {
      const r = row.getBoundingClientRect();
      const d = Math.abs((r.top + r.height / 2) - vh / 2) / (vh * .55);
      const k = clamp(1 - d);
      const s = phone() ? .9 + .1 * k : .3 + .7 * Math.pow(k, 1.4);
      row.style.setProperty('--s', s.toFixed(3));
      row.style.setProperty('--o', (phone() ? clamp(k * 2) : clamp(k * 1.6)).toFixed(3));
      row.classList.toggle('is-on', k > .55);
    });
    // spotlight: the line nearest the middle turns black
    if (spot.length) {
      let best = null, bd = 1e9;
      spot.forEach(li => { const r = li.getBoundingClientRect(); const d = Math.abs(r.top + r.height / 2 - vh / 2); if (d < bd) { bd = d; best = li; } });
      spot.forEach(li => li.classList.toggle('on', li === best && bd < vh * .3));
    }
    // sideways strips: vertical scroll moves the row of photos sideways
    hstrips.forEach(h => {
      const r = h.getBoundingClientRect(), tr = h.firstElementChild;
      const p = clamp(-r.top / (r.height - vh));
      tr.style.transform = `translateX(${-(tr.scrollWidth - innerWidth) * p}px)`;
    });
    // a day in timecode: 09:00 to 23:30 across the section
    if (day) {
      const r = day.getBoundingClientRect();
      const p = clamp(-r.top / (r.height - vh));
      const mins = 9 * 60 + p * (14.5 * 60);
      tcEl.textContent = toTC(mins);
      ruler.style.transform = `translateX(${-(p * 2800)}px)`;
      const k = Math.min(DAY.length - 1, Math.floor(p * DAY.length));
      if (k !== lastStep) {
        lastStep = k;
        steps.forEach((im, j) => im.classList.toggle('on', j === k));
        dLabel.textContent = DAY[k][1]; dText.textContent = DAY[k][2];
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* ---------- moments: masonry + filter + glide lightbox ---------- */
  const mas = $('[data-masonry]');
  let items = [];
  const bindItems = () => { items = $$('.m', mas); items.forEach(el => el.addEventListener('click', () => openLB(el))); };
  // the corporate page builds its wall from pages.json (events, portraits, food)
  if (mas && mas.dataset.masonry === 'static') bindItems();
  if (mas && mas.dataset.masonry === 'corporate') fetch('/img/pages.json').then(r => r.json()).then(p => {
    const c = p.corporate, mixed = [];
    for (let k = 0; k < 16; k++) [['events', c.events], ['portraits', c.portraits], ['food', c.food], ['events', c.events.slice(8)]].forEach(([cat, l]) => l[k] && mixed.push({ ...l[k], cat }));
    const seen = new Set();
    mas.innerHTML = mixed.filter(x => !seen.has(x.name) && seen.add(x.name)).map(x => `<figure class="m" data-cat="${x.cat}"><img src="/img/${x.name}-s.webp" data-full="/img/${x.name}.webp" width="${x.w}" height="${x.h}" alt="" loading="lazy"></figure>`).join('');
    bindItems();
  });
  if (mas && !mas.dataset.masonry || $('[data-swap]')) fetch('/img/manifest.json').then(r => r.json()).then(m => {
    const order = ['portraits', 'celebration', 'blackwhite', 'ceremony', 'engagement', 'details'];
    const g = [...m.gallery];
    // interleave categories so "All" reads like a wedding, not a list
    const byCat = Object.fromEntries(order.map(c => [c, g.filter(x => x.cat === c)]));
    const mixed = [];
    for (let k = 0; mixed.length < g.length; k++) order.forEach(c => byCat[c][k] && mixed.push(byCat[c][k]));
    if (mas && !mas.dataset.masonry) {
      mas.innerHTML = mixed.map(x => `<figure class="m" data-cat="${x.cat}"><img src="/img/${x.name}-s.webp" data-full="/img/${x.name}.webp" width="${x.w}" height="${x.h}" alt="" loading="lazy"></figure>`).join('');
      bindItems();
    }
    // events swap grid (Partizan): 6 tiles, images rotate
    const ev = m.events.map(x => `/img/${x.name}-s.webp`);
    const sw = $('[data-swap]');
    if (!sw) return;
    const N = phone() ? 4 : 6;
    let next = N;
    sw.innerHTML = Array.from({ length: N }, (_, k) => `<figure><img src="${ev[k]}" alt="" loading="lazy"><img class="next" alt=""></figure>`).join('');
    if (!reduce) setInterval(() => {
      if (document.hidden) return;
      const f = sw.children[Math.floor(Math.random() * N)];
      const [a, b] = f.querySelectorAll('img');
      b.src = ev[next++ % ev.length];
      b.onload = () => { b.classList.remove('next'); a.classList.add('next'); setTimeout(() => { a.src = b.src; a.classList.remove('next'); b.classList.add('next'); }, 1100); };
    }, 1800);
  });

  $$('[data-filter] button').forEach(b => b.addEventListener('click', () => {
    $$('[data-filter] button').forEach(x => x.classList.toggle('is-on', x === b));
    const c = b.dataset.cat;
    items.forEach(el => { const show = c === 'all' || el.dataset.cat === c; el.classList.toggle('out', !show); if (show) { el.classList.add('enter'); } });
    requestAnimationFrame(() => requestAnimationFrame(() => items.forEach((el, k) => setTimeout(() => el.classList.remove('enter'), (k % 9) * 45))));
    track('gallery_filter', { category: c });
    mas.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }));

  const lb = $('[data-lb]'), lbTrack = $('[data-lbtrack]'), lbCount = $('[data-lbcount]'), lbProg = $('[data-lbprog]');
  let lbList = [], lbI = 0;
  function openLB(el) {
    lbList = items.filter(x => !x.classList.contains('out'));
    lbI = lbList.indexOf(el);
    lbTrack.innerHTML = lbList.map(x => `<figure><img src="${x.querySelector('img').dataset.full}" alt=""></figure>`).join('');
    // glide: the clicked photo flies from its card to the centre (Gavin Schneider)
    const src = el.querySelector('img'), r = src.getBoundingClientRect();
    const fl = document.createElement('img');
    fl.className = 'flip'; fl.src = src.src;
    Object.assign(fl.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    document.body.appendChild(fl);
    lb.hidden = false; lb.style.opacity = 0; setLB(false);
    const target = lbTrack.children[lbI].querySelector('img');
    requestAnimationFrame(() => {
      const fit = Math.min(innerWidth * (phone() ? .88 : .76) / r.width, innerHeight * .78 / r.height);
      const w = r.width * fit, h = r.height * fit;
      Object.assign(fl.style, { left: (innerWidth - w) / 2 + 'px', top: (innerHeight * .82 - h) / 2 + 'px', width: w + 'px', height: h + 'px', borderRadius: '10px' });
      setTimeout(() => { lb.style.transition = 'opacity .25s'; lb.style.opacity = 1; setTimeout(() => fl.remove(), 260); }, reduce ? 0 : 560);
    });
    document.documentElement.style.overflow = 'hidden';
    track('gallery_open');
  }
  function setLB(anim = true) {
    lbTrack.style.transition = anim ? '' : 'none';
    const fw = lbTrack.children[0] ? lbTrack.children[0].getBoundingClientRect().width : innerWidth * .76;
    const gap = parseFloat(getComputedStyle(lbTrack).gap) || 0;
    lbTrack.style.transform = `translateX(${-lbI * (fw + gap)}px)`;
    lbCount.textContent = String(lbI + 1).padStart(2, '0') + ' / ' + String(lbList.length).padStart(2, '0');
    lbProg.style.width = ((lbI + 1) / lbList.length * 100) + '%';
  }
  const lbGo = d => { lbI = clamp(lbI + d, 0, lbList.length - 1); setLB(); };
  const closeLB = () => { lb.hidden = true; document.documentElement.style.overflow = ''; };
  $('[data-lbnext]').onclick = () => lbGo(1);
  $('[data-lbprev]').onclick = () => lbGo(-1);
  $('[data-lbclose]').onclick = closeLB;
  addEventListener('keydown', e => { if (lb.hidden) return; if (e.key === 'ArrowRight') lbGo(1); if (e.key === 'ArrowLeft') lbGo(-1); if (e.key === 'Escape') closeLB(); });
  let sx = null;
  lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) lbGo(dx < 0 ? 1 : -1); sx = null; });

  /* ---------- film cards: hover to play (desk), centre to play (phone) ---------- */
  $$('.card').forEach(c => {
    const url = c.dataset.video;
    const play = document.createElement('span'); play.className = 'card__play'; play.textContent = '▶'; c.appendChild(play);
    if (!url) return;
    const v = document.createElement('video');
    Object.assign(v, { src: url, muted: true, playsInline: true, loop: true, preload: 'none', poster: c.querySelector('img').src });
    c.insertBefore(v, c.firstChild.nextSibling);
    c.addEventListener('pointerenter', () => v.play().catch(() => {}));
    c.addEventListener('pointerleave', () => v.pause());
    c.addEventListener('click', () => track('film_play', { film: c.querySelector('h3').textContent }));
  });

  /* ---------- form: chips, a tidy "more" list, follow-ups that match the tradition, preview submit ---------- */
  // events before the ceremony, by tradition; the base list fits every wedding
  const PRE = {
    'South Asian': ['Mehndi', 'Sangeet', 'Haldi', 'Baraat'], 'Hindu': ['Mehndi', 'Sangeet', 'Haldi', 'Baraat'],
    'Sikh': ['Maiyan', 'Jaggo', 'Mehndi', 'Baraat'], 'Muslim': ['Mehndi', 'Dholki'], 'Tamil': ['Nalangu', 'Mehndi'],
    'Jewish': ['Aufruf', 'Tisch and bedeken'], 'Chinese': ['Tea ceremony', 'Door games'], 'Vietnamese': ['Tea ceremony'],
    'Greek Orthodox': ['Krevati'], 'Persian': ['Henna night'], 'Caribbean': ['Henna night']
  };
  const BASE = ['Welcome party', 'Rehearsal dinner', 'Bridal shower'];
  const onVals = g => g ? $$('button.is-on', g).map(x => x.dataset.v || x.textContent) : [];
  const syncPre = f => {
    const box = $('[data-pre]', f); if (!box) return;
    const parts = onVals($('[data-parts]', f)), trad = onVals($('[data-trad]', f));
    const show = parts.includes('Pre-wedding events');
    box.hidden = !show; if (!show) return;
    const keep = new Set(onVals($('.chips', box)));
    const list = [...new Set(trad.flatMap(x => PRE[x] || []).concat(BASE))];
    $('.chips', box).innerHTML = list.map(x => `<button type="button"${keep.has(x) ? ' class="is-on"' : ''}>${x}</button>`).join('');
    $('[data-prehint]', box).textContent = trad.length ? 'Matched to your wedding. Pick any.' : 'Pick your wedding above and we show its traditions here.';
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('.chips button'); if (!b) return;
    const g = b.parentElement, f = b.closest('form');
    if (b.hasAttribute('data-more')) {
      const open = g.classList.toggle('expanded');
      b.textContent = open ? 'Fewer' : b.dataset.more; b.setAttribute('aria-expanded', String(open)); return;
    }
    if (g.hasAttribute('data-single')) $$('button', g).forEach(x => x.classList.toggle('is-on', x === b));
    else b.classList.toggle('is-on');
    b.setAttribute('aria-pressed', String(b.classList.contains('is-on')));
    if (g.hasAttribute('data-switch')) $$('[data-pane]', f).forEach(p => { p.hidden = p.dataset.pane !== b.dataset.v; });
    if (f) syncPre(f);
  });
  // the corporate "Get a quote" button lands on the contact form already switched to a company or event
  if (location.hash === '#quote') { const qb = $('[data-switch] [data-v="corporate"]'); if (qb) { qb.click(); $('#date').scrollIntoView(); } }
  $$('[data-form]').forEach(f => {
    syncPre(f);
    f.addEventListener('submit', e => {
      e.preventDefault();
      track('generate_lead', { form: f.dataset.form || 'check_your_date' });
      $('[data-formnote]', f).textContent = 'Preview: this form is not connected yet. On the live site it saves your request straight to the studio.';
    });
  });
  $$('[data-track]').forEach(a => a.addEventListener('click', () => track(a.dataset.track)));

  /* ---------- phone menu: the pill opens a list of every page ---------- */
  const pill = $('.pill'), menuBtn = $('[data-menu]');
  if (pill && menuBtn) {
    const setMenu = open => { pill.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', String(open)); menuBtn.textContent = open ? 'Close' : 'Menu'; };
    menuBtn.addEventListener('click', e => { e.stopPropagation(); setMenu(!pill.classList.contains('open')); });
    $$('.pill__links a').forEach(a => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('click', e => { if (!pill.contains(e.target)) setMenu(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---------- dropdowns: hover on desktop, a toggle inside the phone menu ---------- */
  $$('.dd__tog').forEach(b => b.addEventListener('click', e => {
    e.stopPropagation();
    const dd = b.parentElement, open = !dd.classList.contains('open');
    $$('.dd').forEach(x => { x.classList.remove('open'); $('.dd__tog', x).setAttribute('aria-expanded', 'false'); });
    dd.classList.toggle('open', open); b.setAttribute('aria-expanded', String(open));
  }));
  /* story pages: the frames open in the same glide lightbox */
  const sfs = $$('.sf');
  if (sfs.length && !mas) { items = sfs; sfs.forEach(el => el.addEventListener('click', () => openLB(el))); }

  /* ---------- pill nav: light the section in view ---------- */
  const links = $$('.pill__links a').filter(a => a.getAttribute('href').startsWith('#'));
  const secs = links.map(a => $(a.getAttribute('href')));
  const nio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    links.forEach(a => a.classList.toggle('is-on', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  secs.forEach(s => s && nio.observe(s));
})();
