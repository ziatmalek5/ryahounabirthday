/* =========================================================================
   A LITTLE BOOK ABOUT YOU — script.js (vanilla JS, no libraries)
   ========================================================================= */
(() => {
  'use strict';

  /* -----------------------------------------------------------------------
     1 · SETTINGS — the easy-to-edit part
     ----------------------------------------------------------------------- */
  const CONFIG = {
    herName: 'Her Name',            // <- her name, shown on the cover, letter and notes
    myName: 'Your Name',            // <- your name, shown on the letter signature
    birthday: { day: 20, month: 12, year: 2003 },
    music: 'birthday-song.mp3',
    musicVolume: 0.55,
    turnMs: 950,                    // keep in sync with --turn in style.css
  };

  const REASONS = [
    'You are the strongest girl I know, and the softest heart too.',
    'You work so hard for your dream of becoming a doctor.',
    'Your confidence lights up every room you walk into.',
    'You are the best big sister anyone could ask for.',
    'You are kind in a way that makes people feel safe.',
    'Your taste is effortlessly classy and aesthetic.',
    'You keep going, even on the hardest days.',
    'You make a cup of coffee feel like a little celebration.',
    'You are ambitious and gentle at the same time.',
    'Your smile can fix a bad day.',
    'You are loyal to the people you love.',
    'You dream big, pink Porsche included.',
    'You make ordinary days feel like memories worth keeping.',
    'You care about people deeply, and that will make you an amazing doctor.',
    'You are graceful under pressure.',
    'You have grown so much, and you are still growing.',
    'You are a safe place to talk to.',
    'You look beautiful in soft pink, and in everything else too.',
    'You make the people around you want to be better.',
    'You stay true to who you are.',
    'You make friendship feel like home, since 2021.',
    'You are a blessing in the lives of everyone who knows you.',
    'Simply because you are you, and there is no one else like you.',
  ];

  const WRONG_MESSAGES = [
    'Oops, that is not it, gorgeous! Try again ♡',
    'Hmm… even your coffee knows that is not right ☕',
    'Not quite, future doctor! Check the date once more ♡',
    'So close! Think of a beautiful December day ❄',
  ];
  const HINT_MESSAGE = 'Psst… it is in December, and it is a very special day ♡';

  /* -----------------------------------------------------------------------
     helpers
     ----------------------------------------------------------------------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const rand = (min, max) => Math.random() * (max - min) + min;

  /* -----------------------------------------------------------------------
     2 · FILL IN NAMES + BUILD THE 23 REASONS
     ----------------------------------------------------------------------- */
  function bindNames() {
    $$('[data-bind]').forEach((el) => {
      const value = CONFIG[el.dataset.bind];
      if (value) el.textContent = value;
    });
    document.title = `A Little Book About You ♡ ${CONFIG.herName}`;
  }

  function buildReasons() {
    const list = $('#reasons-list');
    const tilts = [-1.6, 1.2, -0.8, 1.6, -1.2];
    REASONS.forEach((text, i) => {
      const li = document.createElement('li');
      li.className = 'reveal';
      li.style.setProperty('--r', `${tilts[i % tilts.length]}deg`);
      li.style.setProperty('--d', `${(i % 3) * 0.1}s`);
      li.innerHTML = `<span class="num">${String(i + 1).padStart(2, '0')}</span><span class="txt"></span>`;
      $('.txt', li).textContent = text;
      list.appendChild(li);
    });
  }

  /* -----------------------------------------------------------------------
     3 · IMAGE PLACEHOLDERS — a missing photo shows its file name
     ----------------------------------------------------------------------- */
  function watchImages() {
    $$('img.ph').forEach((img) => {
      const host = img.closest('.photo, .strip-frame');
      const mark = () => {
        if (!host) return;
        host.classList.add('is-missing');
        host.dataset.file = img.getAttribute('src');
      };
      img.addEventListener('error', mark);
    });
  }

  function preloadImages() {
    $$('img.ph').forEach((img) => {
      const src = img.getAttribute('src');
      if (!src) return;
      img.loading = 'eager';
      const probe = new Image();
      probe.src = src;
    });
  }

  /* -----------------------------------------------------------------------
     4 · MUSIC
     ----------------------------------------------------------------------- */
  const audio = $('#bgm');
  const btnMusic = $('#btn-music');
  const btnMute = $('#btn-mute');
  const muteUse = $('#mute-use');
  const toastEl = $('#toast');
  let userPaused = false;
  let toastTimer;

  function toast(msg, ms = 3600) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), ms);
  }

  function syncMusicUI() {
    const playing = !audio.paused && !audio.ended;
    btnMusic.classList.toggle('is-playing', playing);
    btnMusic.setAttribute('aria-pressed', String(playing));
    btnMusic.setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
    btnMute.classList.toggle('is-off', audio.muted);
    btnMute.setAttribute('aria-pressed', String(audio.muted));
    btnMute.setAttribute('aria-label', audio.muted ? 'Unmute music' : 'Mute music');
    muteUse.setAttribute('href', audio.muted ? '#i-speaker-off' : '#i-speaker');
  }

  function fadeInVolume() {
    if (reduceMotion) { audio.volume = CONFIG.musicVolume; return; }
    audio.volume = 0;
    const step = () => {
      audio.volume = Math.min(CONFIG.musicVolume, audio.volume + 0.04);
      if (audio.volume < CONFIG.musicVolume && !audio.paused) setTimeout(step, 120);
    };
    step();
  }

  async function playMusic() {
    try {
      if (audio.paused) {
        audio.volume = CONFIG.musicVolume;
        await audio.play();
        fadeInVolume();
      }
      userPaused = false;
    } catch (err) {
      const missing = audio.error || err.name === 'NotSupportedError';
      toast(missing
        ? `Music file not found. Add it as ${CONFIG.music}`
        : 'Tap the music button to start the song ♡');
    }
    syncMusicUI();
  }

  function pauseMusic() {
    audio.pause();
    userPaused = true;
    syncMusicUI();
  }

  function initMusic() {
    audio.src = CONFIG.music;
    audio.volume = CONFIG.musicVolume;
    btnMusic.addEventListener('click', () => (audio.paused ? playMusic() : pauseMusic()));
    btnMute.addEventListener('click', () => { audio.muted = !audio.muted; syncMusicUI(); });
    ['play', 'pause', 'ended', 'volumechange'].forEach((ev) => audio.addEventListener(ev, syncMusicUI));
    syncMusicUI();
  }

  /* -----------------------------------------------------------------------
     5 · CONFETTI (canvas) + FLOATING HEARTS
     ----------------------------------------------------------------------- */
  const canvas = $('#confetti');
  const ctx = canvas.getContext('2d');
  let pieces = [];
  let rafId = null;
  let dpr = 1;

  function sizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
  }

  const CONFETTI_COLORS = ['#f4b6c6', '#e87f9c', '#c9506f', '#7a2338', '#fff3ea', '#fbeeb8', '#f7d96b', '#f9dde4'];

  function heartPath(c, s) {
    c.beginPath();
    c.moveTo(0, s * 0.35);
    c.bezierCurveTo(-s, -s * 0.4, -s * 0.35, -s * 1.05, 0, -s * 0.4);
    c.bezierCurveTo(s * 0.35, -s * 1.05, s, -s * 0.4, 0, s * 0.35);
    c.closePath();
  }

  function burst({ count = 140, x = 0.5, y = 0.45, spread = 1, hearts = true } = {}) {
    if (reduceMotion) return;
    sizeCanvas();
    for (let i = 0; i < count; i++) {
      const angle = rand(-Math.PI * 0.95, -Math.PI * 0.05);
      const speed = rand(5, 15);
      pieces.push({
        x: innerWidth * x, y: innerHeight * y,
        vx: Math.cos(angle) * speed * rand(0.5, 1.2), vy: Math.sin(angle) * speed - rand(0, 4),
        size: rand(6, 12), rot: rand(0, Math.PI * 2), vr: rand(-0.25, 0.25),
        color: CONFETTI_COLORS[(Math.random() * CONFETTI_COLORS.length) | 0],
        shape: hearts && Math.random() < 0.3 ? 'heart' : Math.random() < 0.5 ? 'rect' : 'dot',
        life: 0, max: rand(110, 190),
      });
    }
    if (!rafId) rafId = requestAnimationFrame(tick);
  }

  function tick() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    pieces = pieces.filter((p) => p.life < p.max && p.y < innerHeight + 40);
    for (const p of pieces) {
      p.life++; p.vy += 0.32; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, 1 - p.life / p.max);
      ctx.fillStyle = p.color;
      if (p.shape === 'heart') { heartPath(ctx, p.size * 0.9); ctx.fill(); }
      else if (p.shape === 'dot') { ctx.beginPath(); ctx.arc(0, 0, p.size * 0.38, 0, Math.PI * 2); ctx.fill(); }
      else ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      ctx.restore();
    }
    rafId = pieces.length ? requestAnimationFrame(tick) : null;
    if (!pieces.length) ctx.clearRect(0, 0, innerWidth, innerHeight);
  }

  const floatLayer = $('#fx-float');
  function spawnFloat() {
    if (document.hidden || reduceMotion || floatLayer.childElementCount > 14) return;
    const el = document.createElement('span');
    el.className = 'float-item';
    const size = rand(11, 22);
    const isStar = Math.random() < 0.35;
    el.style.cssText = `left:${rand(2, 96)}%;width:${size}px;height:${size}px;` +
      `--dur:${rand(10, 17)}s;--dx:${rand(-60, 60)}px;--rot:${rand(-35, 35)}deg;` +
      `color:${isStar ? '#fff6c8' : ['#f08aa6', '#f4b6c6', '#d98ea2', '#fff'][(Math.random() * 4) | 0]};`;
    el.innerHTML = `<svg aria-hidden="true"><use href="#${isStar ? 'i-star' : 'i-heart'}"/></svg>`;
    el.addEventListener('animationend', () => el.remove());
    floatLayer.appendChild(el);
  }

  /* -----------------------------------------------------------------------
     6 · REVEAL-ON-SCROLL (polaroids and letter lines appear gradually)
     ----------------------------------------------------------------------- */
  const observers = new WeakMap();
  function initReveal(page) {
    if (observers.has(page)) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { root: page, threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    $$('.reveal', page).forEach((el) => io.observe(el));
    observers.set(page, io);
  }

  /* -----------------------------------------------------------------------
     7 · PAGE NAVIGATION (no reloads, so the music keeps playing)
     ----------------------------------------------------------------------- */
  const pages = $$('.spread');
  const tabs = $$('[data-tab]');
  const prevBtn = $('#nav-prev');
  const nextBtn = $('#nav-next');
  let current = 0;
  let busy = false;
  let unlocked = false;

  function updateNav() {
    tabs.forEach((t) => {
      const i = Number(t.dataset.tab);
      if (i === current) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current');
      t.classList.toggle('is-lockedtab', !unlocked && i > 0);
    });
    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === pages.length - 1;
  }

  function goTo(index) {
    if (busy || index === current || index < 0 || index >= pages.length) return;
    if (!unlocked && index > 0) {
      toast('Enter your birthday on the cover to open the book ♡');
      return;
    }
    busy = true;
    const from = pages[current];
    const to = pages[index];
    const dir = index > current ? 'fwd' : 'back';

    to.hidden = false;
    to.scrollTop = 0;
    initReveal(to);
    from.classList.add('is-leaving', dir);
    to.classList.add('is-entering', dir);

    const finish = () => {
      from.hidden = true;
      from.classList.remove('is-leaving', 'fwd', 'back');
      to.classList.remove('is-entering', 'fwd', 'back');
      current = index;
      busy = false;
      updateNav();
      to.focus({ preventScroll: true });
    };
    setTimeout(finish, reduceMotion ? 260 : CONFIG.turnMs + 40);
  }

  function initNav() {
    tabs.forEach((t) => t.addEventListener('click', () => goTo(Number(t.dataset.tab))));
    prevBtn.addEventListener('click', () => goTo(current - 1));
    nextBtn.addEventListener('click', () => goTo(current + 1));
    $$('[data-go]').forEach((b) => b.addEventListener('click', () => {
      const t = b.dataset.go;
      goTo(t === 'next' ? current + 1 : t === 'prev' ? current - 1 : Number(t));
    }));
    document.addEventListener('keydown', (e) => {
      if (!unlocked || /input|textarea/i.test(document.activeElement.tagName)) return;
      if (e.key === 'ArrowRight') goTo(current + 1);
      if (e.key === 'ArrowLeft') goTo(current - 1);
    });
    updateNav();
  }

  /* -----------------------------------------------------------------------
     8 · PAGE 1 — THE BIRTHDAY DATE
     ----------------------------------------------------------------------- */
  const form = $('#date-form');
  const input = $('#bday-input');
  const msg = $('#date-msg');
  const envelope = $('#envelope');
  const journal = $('#journal');
  let wrongCount = 0;

  function formatTyping() {
    const d = input.value.replace(/\D/g, '').slice(0, 8);
    let out = d.slice(0, 2);
    if (d.length > 2) out += ' / ' + d.slice(2, 4);
    if (d.length > 4) out += ' / ' + d.slice(4, 8);
    input.value = out;
  }

  function isRightDate(digits) {
    const { day, month, year } = CONFIG.birthday;
    const dd = String(day).padStart(2, '0');
    const mm = String(month).padStart(2, '0');
    return digits === `${dd}${mm}${year}` || digits === `${year}${mm}${dd}`;
  }

  function say(text, ok = false) {
    msg.textContent = text;
    msg.classList.toggle('ok', ok);
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (unlocked) return;
    const digits = input.value.replace(/\D/g, '');

    if (digits.length < 8) {
      say('Please write the full date: DD / MM / YYYY ♡');
      shake();
      return;
    }

    if (!isRightDate(digits)) {
      wrongCount++;
      say(wrongCount % 3 === 0 ? HINT_MESSAGE : WRONG_MESSAGES[(wrongCount - 1) % WRONG_MESSAGES.length]);
      shake();
      return;
    }

    // correct!
    unlocked = true;
    document.body.classList.remove('is-locked');
    input.blur(); input.disabled = true; $('#date-btn').disabled = true;
    say('Yes! Happy birthday, beautiful ♡', true);
    updateNav();

    playMusic();                       // this click counts as the visitor interaction
    preloadImages();
    envelope.classList.add('opened');
    burst({ count: 170, x: 0.5, y: 0.5, spread: 1 });
    setTimeout(() => burst({ count: 90, x: 0.2, y: 0.4 }), 350);
    setTimeout(() => burst({ count: 90, x: 0.8, y: 0.4 }), 600);

    await sleep(reduceMotion ? 300 : 2300);
    journal.classList.add('unlocked');
    goTo(1);
  }

  function shake() {
    const card = form;
    card.classList.remove('shake');
    void card.offsetWidth;
    card.classList.add('shake');
  }

  function initCover() {
    input.addEventListener('input', formatTyping);
    form.addEventListener('submit', onSubmit);
    // if she comes back to the cover later, show the opened envelope
    pages[0].addEventListener('focus', () => {});
  }

  /* -----------------------------------------------------------------------
     9 · PAGE 5 — THE FINAL SURPRISE
     ----------------------------------------------------------------------- */
  function initFinal() {
    const btn = $('#final-btn');
    const hint = $('#final-hint');
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      hint.textContent = open ? 'tap again to close the envelope' : 'tap the envelope';
      if (open) {
        const r = btn.getBoundingClientRect();
        const x = (r.left + r.width / 2) / innerWidth;
        const y = Math.max(0.25, (r.top + r.height * 0.2) / innerHeight);
        setTimeout(() => burst({ count: 120, x, y, hearts: true }), 650);
        // scroll so the whole message is visible
        setTimeout(() => btn.closest('.block-final').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' }), 200);
      }
    });
  }

  /* -----------------------------------------------------------------------
     START
     ----------------------------------------------------------------------- */
  function init() {
    bindNames();
    buildReasons();
    watchImages();
    initMusic();
    initNav();
    initCover();
    initFinal();
    initReveal(pages[0]);
    sizeCanvas();
    addEventListener('resize', sizeCanvas);
    spawnFloat();
    setInterval(spawnFloat, 1500);
  }

  init();
})();
