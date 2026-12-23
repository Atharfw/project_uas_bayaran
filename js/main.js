const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const still = () => reducedMotion.matches;

const menuButton = document.querySelector('.menu-btn');
const links = document.querySelector('.links');

function setMenu(open) {
  links.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
}

menuButton.addEventListener('click', () => setMenu(!links.classList.contains('open')));

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && links.classList.contains('open')) {
    setMenu(false);
    menuButton.focus();
  }
});

const scrollJobs = [];
let queued = false;

function runScrollJobs() {
  queued = false;
  scrollJobs.forEach((job) => job());
}

function queueScrollJobs() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(runScrollJobs);
}

window.addEventListener('scroll', queueScrollJobs, { passive: true });
window.addEventListener('resize', queueScrollJobs);
reducedMotion.addEventListener('change', queueScrollJobs);

const hero = document.querySelector('.hero');

if (hero) {
  const layers = hero.querySelectorAll('[data-speed]');
  scrollJobs.push(() => {
    const offset = still() ? 0 : Math.min(window.scrollY, hero.offsetHeight);
    layers.forEach((layer) => {
      layer.style.transform = `translate3d(0, ${offset * layer.dataset.speed}px, 0)`;
    });
  });
}

const revealTargets = document.querySelectorAll('.facts div, .index li, .era .prose, .meaning, .stage .prose, .stage .photo, .object, .city, .split-text .prose, .steps .prose, .farewell > *');
const zoomTargets = document.querySelectorAll('.era .photo, .city .photo:not(:has(figcaption))');

revealTargets.forEach((element) => {
  element.classList.add('reveal');
  if (element.matches('.stage .photo')) element.classList.add('from-right');
  if (element.parentElement.matches('.meanings, .steps, .farewell, .facts')) {
    const index = [...element.parentElement.children].indexOf(element);
    element.style.transitionDelay = `${Math.min(index, 3) * 120}ms`;
  }
});

zoomTargets.forEach((element) => element.classList.add('zoom'));

const seen = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('in');
    seen.unobserve(entry.target);
  });
}, { rootMargin: '0px 0px -10% 0px' });

[...revealTargets, ...zoomTargets].forEach((element) => seen.observe(element));

const timeline = document.querySelector('.timeline');

if (timeline) {
  const stages = timeline.querySelectorAll('.stage');
  scrollJobs.push(() => {
    const mark = window.innerHeight * 0.6;
    const box = timeline.getBoundingClientRect();
    const progress = still() ? 1 : Math.min(Math.max((mark - box.top) / box.height, 0), 1);
    timeline.style.setProperty('--progress', progress.toFixed(3));
    stages.forEach((stage) => stage.classList.toggle('lit', still() || stage.getBoundingClientRect().top < mark));
  });
}

if (window.matchMedia('(hover: hover)').matches) {
  document.querySelectorAll('.object .photo').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      if (still()) return;
      const box = card.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;
      const y = (event.clientY - box.top) / box.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 10).toFixed(2)}deg) scale(1.02)`;
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });
}

const riddle = document.querySelector('.riddle');

if (riddle) {
  const riddles = [
    { q: 'Semakin banyak kamu ambil dariku, semakin besar aku. Apa aku?', a: ['lubang'], h: 'Ada di tanah, di baju, dan di kaos kaki.' },
    { q: 'Bulat dan putih, berisi manis, direbus lalu dimakan sekeluarga di malam purnama. Apa aku?', a: ['tangyuan', 'tang yuan', 'yuanxiao', 'yuan xiao', 'onde', 'onde onde', 'ronde', 'wedang ronde'], h: 'Hidangan utama festival ini.' },
    { q: 'Semakin lama aku menyala, semakin pendek aku. Apa aku?', a: ['lilin', 'dian', 'pelita'], h: 'Sering dipasang di dalam lentera.' },
  ];
  const count = riddle.querySelector('.riddle-count');
  const question = riddle.querySelector('.riddle-q');
  const answerRow = riddle.querySelector('.riddle-row');
  const input = riddle.querySelector('input');
  const note = riddle.querySelector('.riddle-note');
  const again = riddle.querySelector('.riddle-again');
  let current = 0;

  const normalize = (text) => text.toLowerCase().replace(/[^a-z]+/g, ' ').trim();

  const turn = (from, to, duration, easing) => {
    const motion = riddle.animate([{ transform: `perspective(900px) rotateY(${from}deg)` }, { transform: `perspective(900px) rotateY(${to}deg)` }], { duration, easing });
    return Promise.race([motion.finished, new Promise((resolve) => setTimeout(resolve, duration + 60))]);
  };

  async function flip(change) {
    if (still() || document.hidden) {
      change();
      return;
    }
    await turn(0, 90, 220, 'ease-in');
    change();
    await turn(-90, 0, 280, 'ease-out');
  }

  function show(index) {
    current = index;
    const done = index >= riddles.length;
    count.textContent = done ? 'Selesai' : `Teka-teki ${index + 1} dari ${riddles.length}`;
    question.textContent = done ? 'Tiga dari tiga. Hadiahmu semangkuk tangyuan hangat, anggap saja sudah di tangan.' : riddles[index].q;
    answerRow.hidden = done;
    again.hidden = !done;
    input.value = '';
  }

  riddle.addEventListener('submit', async (event) => {
    event.preventDefault();
    const answer = normalize(input.value);
    if (!answer) {
      note.textContent = 'Tulis dulu jawabanmu.';
      input.focus();
      return;
    }
    if (!riddles[current].a.includes(answer)) {
      note.textContent = `Belum tepat. Petunjuk: ${riddles[current].h}`;
      if (!still()) riddle.animate([{ transform: 'translate3d(0, 0, 0)' }, { transform: 'translate3d(-8px, 0, 0)' }, { transform: 'translate3d(8px, 0, 0)' }, { transform: 'translate3d(0, 0, 0)' }], { duration: 320 });
      input.select();
      return;
    }
    const last = current + 1 >= riddles.length;
    note.textContent = last ? 'Benar!' : `Benar, jawabannya ${input.value.trim()}. Lanjut ke teka-teki berikutnya.`;
    await flip(() => show(current + 1));
    (last ? again : input).focus();
  });

  again.addEventListener('click', async () => {
    note.textContent = '';
    await flip(() => show(0));
    input.focus();
  });
}

const map = document.querySelector('.map');

if (map) {
  const pins = new Map([...map.querySelectorAll('a')].map((pin) => [pin.getAttribute('href').slice(1), pin]));
  const mark = (id) => pins.forEach((pin, key) => pin.classList.toggle('active', key === id));
  const watcher = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) mark(entry.target.id);
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('.city').forEach((city) => watcher.observe(city));
  pins.forEach((pin, id) => pin.addEventListener('click', () => mark(id)));
}

const drift = document.querySelectorAll('.split-media img');

if (drift.length) {
  scrollJobs.push(() => {
    const middle = window.innerHeight / 2;
    drift.forEach((image, index) => {
      if (still()) {
        image.style.transform = '';
        return;
      }
      const box = image.parentElement.getBoundingClientRect();
      const limit = box.height * 0.08;
      const shift = Math.max(-limit, Math.min(limit, (box.top + box.height / 2 - middle) * 0.12)) * (index % 2 ? -1 : 1);
      image.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0) scale(1.2)`;
    });
  });
}

const sound = document.querySelector('.sound');

if (sound) {
  const text = sound.querySelector('.sound-text');
  const drums = 'x..x.x..x..x.xxx';
  const bells = '..x...x...x...x.';
  let audio;
  let master;
  let noise;
  let timer;
  let step = 0;

  function drum(time) {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.frequency.setValueAtTime(140, time);
    osc.frequency.exponentialRampToValueAtTime(45, time + 0.35);
    gain.gain.setValueAtTime(0.9, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.45);
    osc.connect(gain).connect(master);
    osc.start(time);
    osc.stop(time + 0.5);
  }

  function cymbal(time) {
    const source = audio.createBufferSource();
    const filter = audio.createBiquadFilter();
    const gain = audio.createGain();
    source.buffer = noise;
    filter.type = 'highpass';
    filter.frequency.value = 5000;
    gain.gain.setValueAtTime(0.35, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.3);
    source.connect(filter).connect(gain).connect(master);
    source.start(time);
    source.stop(time + 0.32);
  }

  function tick() {
    const time = audio.currentTime + 0.05;
    if (drums[step] === 'x') drum(time);
    if (bells[step] === 'x') cymbal(time);
    step = (step + 1) % drums.length;
  }

  function stop() {
    clearInterval(timer);
    if (audio) audio.suspend();
    sound.setAttribute('aria-pressed', 'false');
    text.textContent = 'Putar genderang dan simbal';
  }

  sound.addEventListener('click', async () => {
    if (sound.getAttribute('aria-pressed') === 'true') {
      stop();
      return;
    }
    if (!audio) {
      audio = new AudioContext();
      master = audio.createGain();
      master.gain.value = 0.5;
      master.connect(audio.destination);
      noise = audio.createBuffer(1, audio.sampleRate * 0.4, audio.sampleRate);
      noise.getChannelData(0).forEach((_, index, data) => {
        data[index] = Math.random() * 2 - 1;
      });
    }
    await audio.resume();
    step = 0;
    timer = setInterval(tick, 150);
    sound.setAttribute('aria-pressed', 'true');
    text.textContent = 'Hentikan suara';
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && sound.getAttribute('aria-pressed') === 'true') stop();
  });
}

const dusk = document.querySelector('.dusk');
const toTop = document.querySelector('.to-top');

if (dusk && toTop) {
  scrollJobs.push(() => {
    const room = document.documentElement.scrollHeight - window.innerHeight;
    const progress = room > 0 ? Math.min(window.scrollY / room, 1) : 0;
    dusk.style.opacity = (1 - progress).toFixed(3);
    toTop.classList.toggle('show', progress > 0.4);
  });
  toTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: still() ? 'auto' : 'smooth' });
    document.querySelector('.brand').focus({ preventScroll: true });
  });
}

runScrollJobs();
