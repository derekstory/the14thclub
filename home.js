const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const hero = document.querySelector('.hero');
const catalog = document.querySelector('#catalog');
// One silent preview per visit. Tapping the phone pauses or replays the shot.
const phone = hero.querySelector('.phone');
const preview = phone.querySelector('video');
const autoPreview = !reducedMotion.matches && !navigator.connection?.saveData;
let timer;
function playShot() {
  clearTimeout(timer);
  preview.play().catch(() => { /* The still remains visible in Low Power Mode. */ });
}
phone.disabled = false;
phone.addEventListener('click', () => preview.paused ? playShot() : preview.pause());
preview.addEventListener('playing', () => {
  phone.classList.add('playing');
  phone.setAttribute('aria-label', 'Pause shot preview');
});
preview.addEventListener('pause', () => phone.setAttribute('aria-label', 'Play shot preview'));
preview.addEventListener('ended', () => phone.classList.remove('playing'));
if (autoPreview) {
  timer = setTimeout(() => {
    if (hero.getBoundingClientRect().bottom > 0 && !document.hidden && !movie.open) playShot();
  }, 1500);
}
reducedMotion.addEventListener('change', () => {
  clearTimeout(timer);
  preview.pause();
  phone.classList.remove('playing');
});

function bindSwipe(element, change) {
  let start;
  element.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  element.addEventListener('touchend', event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > 50 && Math.abs(dx) > 1.6 * Math.abs(end.clientY - start.clientY)) {
      change(dx < 0 ? 1 : -1);
    }
    start = null;
  });
}

// The standalone, crawlable guide is also the gallery's single source of scorecards.
async function initGallery() {
  const response = await fetch('/courses/');
  if (!response.ok) return;
  const guide = document.createElement('template');
  guide.innerHTML = await response.text();
  const courses = Array.from(guide.content.querySelectorAll('article.course'), article => ({
    name: article.querySelector('h2').textContent,
    src: article.querySelector('img').getAttribute('src'),
    alt: article.querySelector('img').alt,
    stats: article.querySelector('.stats').textContent,
    note: article.querySelector('.note').textContent,
    tables: [...article.querySelectorAll('table')]
  }));
  if (!courses.length) return;
  const tour = document.querySelector('.tour');
  const cards = tour.querySelector('.postcards');
  const paper = cards.querySelector('.paper');
  const photo = cards.querySelector('.course-photo');
  const flip = tour.querySelector('.flip');
  const scorecard = cards.querySelector('.scorecard');
  let selected = 0;

  function renderScorecard() {
    const {name, tables} = courses[selected];
    const title = document.createElement('strong');
    title.textContent = name;
    scorecard.replaceChildren(title, ...tables);
  }

  flip.addEventListener('click', () => {
    const expanded = cards.classList.toggle('flipped');
    if (expanded) renderScorecard();
    paper.setAttribute('aria-hidden', String(expanded));
    scorecard.setAttribute('aria-hidden', String(!expanded));
    flip.setAttribute('aria-expanded', String(expanded));
    flip.textContent = expanded ? 'Course view' : 'Scorecard';
  });

  function selectCourse(index) {
    selected = (index + courses.length) % courses.length;
    const {name, src, alt, stats, note} = courses[selected];
    photo.src = src;
    photo.alt = alt;
    paper.querySelector('figcaption span').textContent = name;
    paper.querySelector('small').textContent = String(selected + 1).padStart(2, '0') + ' / ' + courses.length;
    tour.querySelector('.course-stats').textContent = stats;
    tour.querySelector('.course-note').textContent = note;
    if (cards.classList.contains('flipped')) {
      renderScorecard();
    } else if (!reducedMotion.matches) {
      paper.animate([
        {transform: 'translate(12%, -5%) rotate(11deg)', opacity: .25},
        {transform: 'rotate(5deg)', opacity: 1}
      ], {duration: 410, easing: 'cubic-bezier(.15,.7,.25,1)'});
    }
  }

  tour.querySelector('.previous').addEventListener('click', () => selectCourse(selected - 1));
  tour.querySelector('.next').addEventListener('click', () => selectCourse(selected + 1));
  bindSwipe(cards, direction => selectCourse(selected + direction));
  tour.querySelector('.course-actions').hidden = false;
  tour.querySelector('.fallback-guide').hidden = true;
  tour.querySelector('.all-courses').addEventListener('click', () => {
    const grid = catalog.querySelector('.catalog-grid');
    if (!grid.childElementCount) {
      courses.forEach(({src, name}, index) => {
        const button = document.createElement('button');
        const img = new Image();
        img.alt = '';
        img.src = src;
        const crop = document.createElement('span');
        crop.append(img);
        button.append(crop, name);
        button.addEventListener('click', () => {
          catalog.close();
          selectCourse(index);
        });
        grid.append(button);
      });
    }
    grid.querySelector('[aria-current]')?.removeAttribute('aria-current');
    grid.children[selected].setAttribute('aria-current', 'true');
    catalog.showModal();
    grid.children[selected].scrollIntoView({block: 'nearest'});
  });
}

initGallery().catch(() => { /* Leave the ordinary link to the guide available. */ });

// Course ambience is opt-in. Let each film use its own soundtrack.
const sound = hero.querySelector('.sound');
const ambience = hero.querySelector('audio');
const movie = document.querySelector('#movie');
const video = movie.querySelector('video');
const captions = video.querySelector('track');
function setSound(enabled) {
  sound.setAttribute('aria-pressed', String(enabled));
  if (enabled) ambience.play().catch(() => setSound(false));
  else ambience.pause();
}
sound.hidden = false;
sound.addEventListener('click', () => setSound(ambience.paused));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    setSound(false);
    video.pause();
    preview.pause();
  }
});

function bindFilm(selector, label, src, poster, track) {
  const trigger = document.querySelector(selector);
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    ambience.pause();
    preview.pause();
    movie.setAttribute('aria-label', label);
    video.poster = poster;
    captions.src = track;
    video.src = src;
    movie.showModal();
    video.play().catch(() => { /* Native controls allow playback if autoplay is blocked. */ });
  });
}
bindFilm('.watch', 'The 14th Club gameplay', '/media/gameplay.mp4', '/media/gameplay.jpg', '/media/gameplay.vtt');
bindFilm('.replay', 'Eagle on the first hole at Laurel Ridge', '/journal/media/laurel-ridge-eagle.mp4',
  '/journal/media/three-wood.jpg', '/journal/media/laurel-ridge-eagle.vtt');
movie.addEventListener('close', () => {
  video.pause();
  if (sound.getAttribute('aria-pressed') === 'true') setSound(true);
});
for (const dialog of [movie, catalog]) {
  dialog.querySelector('.dismiss').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
}
