// Language switching, newsletter and videos.

/* ---- Language ----------------------------------------------------------- */
const text = (key) => TEXT[key]?.[document.documentElement.lang] ?? TEXT[key]?.en;

function setLanguage(lang) {
  if (!TEXT.intro[lang]) lang = 'en';
  document.documentElement.lang = lang;

  document.querySelectorAll('[data-text]').forEach((el) => {
    const key = el.dataset.text;
    if (el.fallback === undefined) el.fallback = el.innerHTML;
    const html = text(key) ?? el.fallback;
    if (el.current !== html) el.innerHTML = el.current = html;
  });

  document.querySelectorAll('[data-placeholder]').forEach((el) => { el.placeholder = text(el.dataset.placeholder); });
  showNewsletter(lang);
  showVideos(lang);
  document.querySelectorAll('[data-lang]').forEach((el) => { el.toggleAttribute('aria-current', el.dataset.lang === lang); });
}

/* ---- Is a site blocked or down? ------------------------------------------ */
const checks = {};

function reachable(site) {                     // can this visitor load the site's icon?
  return checks[site] ??= new Promise((answer) => {
    const icon = new Image();
    icon.onload = () => answer(true);
    icon.onerror = () => answer(false);
    setTimeout(() => answer(false), 5000);     // blocked sites often just never answer
    icon.src = site + '/favicon.ico?' + Date.now();
  });
}

/* ---- Newsletter: Substack, or our own form in Chinese / when Substack fails - */
async function showNewsletter(lang) {
  const substacks = document.querySelectorAll('.substack'), own = document.querySelectorAll('.own-newsletter');
  const show = (works) => { substacks.forEach((el) => { el.hidden = !works; }); own.forEach((el) => { el.hidden = works; }); };
  if (lang === 'zh' || location.protocol === 'file:') return show(false);     // Substack refuses pages opened from disk

  const site = new URL(substacks[0].dataset.src).origin;
  if (checks[site] === undefined) {
    show(true);
    substacks.forEach((el) => { el.style.visibility = 'hidden'; el.src = el.dataset.src; });
  }
  const works = await reachable(site);
  substacks.forEach((el) => { el.style.visibility = ''; });
  if (document.documentElement.lang !== 'zh') show(works);
}

/* ---- Videos --------------------------------------------------------------- */
// <div class="video" data-youtube="id" data-file="videos/name"> shows the YouTube video, or our own
// videos/name.mp4 with thumbnail videos/name.jpg:
//  - always in Chinese (YouTube is blocked in China, so it isn't even tried)
//  - in other languages when YouTube can't be reached, or its player doesn't answer or reports an error
// Nothing is downloaded from videos/ unless it is shown.
const YOUTUBE = 'https://www.youtube.com';

async function showVideos(lang) {
  const boxes = document.querySelectorAll('[data-youtube]');
  if (lang === 'zh') return boxes.forEach(showOwnVideo);
  const works = await reachable(YOUTUBE);
  if (document.documentElement.lang !== lang) return;             // switched language in the meantime
  boxes.forEach((box) => (works && !box.youtubeFailed ? showYouTube(box) : showOwnVideo(box)));
}

function showOwnVideo(box) {
  if (box.querySelector('video')) return;
  box.innerHTML = `<video controls playsinline preload="metadata" poster="${box.dataset.file}.jpg" src="${box.dataset.file}.mp4"></video>`;
}

function showYouTube(box) {
  if (box.querySelector('iframe')) return;
  box.innerHTML = `<iframe src="${YOUTUBE}/embed/${box.dataset.youtube}?enablejsapi=1" title="${box.dataset.title}" allow="fullscreen; encrypted-media; picture-in-picture" allowfullscreen loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  const player = box.firstChild;
  player.addEventListener('load', () => {      // say hello until the player answers
    let tries = 0;
    const hello = setInterval(() => {
      if (player.answered || !player.isConnected) return clearInterval(hello);
      if (++tries > 20) { clearInterval(hello); return youtubeFailed(box); }
      player.contentWindow.postMessage('{"event":"listening"}', '*');
    }, 500);
  });
}

function youtubeFailed(box) {
  box.youtubeFailed = true;
  showOwnVideo(box);
}

window.addEventListener('message', (e) => {
  if (e.origin !== YOUTUBE) return;
  const player = [...document.querySelectorAll('[data-youtube] iframe')].find((p) => p.contentWindow === e.source);
  if (!player) return;
  player.answered = true;
  let data = {};
  try { data = JSON.parse(e.data); } catch { /* not for us */ }
  if (data.event === 'onError' || data.info?.videoData?.errorCode) youtubeFailed(player.parentNode);
});

// A video whose file isn't there (yet) is hidden instead of showing a broken player.
document.addEventListener('error', (e) => {
  if (e.target.tagName === 'VIDEO' && e.target.error?.code === MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED) e.target.hidden = true;
}, true);

// Every language has its own page (made by build.js), but a click switches the text without loading it.
document.querySelectorAll('[data-lang]').forEach((link) => {
  link.addEventListener('click', (e) => {
    try { localStorage.language = link.dataset.lang; } catch { /* storage is blocked */ }
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;             // opens in a new tab or window
    e.preventDefault();
    setLanguage(link.dataset.lang);
    if (location.protocol === 'file:') return;
    const address = link.href;
    const base = document.querySelector('base') ?? document.head.appendChild(document.createElement('base'));
    base.href = document.baseURI;                                 // keeps gfx/, js/ and videos/ working at the new address
    history.replaceState(null, '', address);
  });
});

// The game tiles and the email icon at the top. A normal #contact link would go to the English page, because of the <base> in the others.
document.querySelectorAll('[href^="#"]').forEach((link) => {
  link.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;             // opens in a new tab or window
    e.preventDefault();
    document.querySelector(link.getAttribute('href')).scrollIntoView();
  });
});

// The main page picks the language chosen before, or else that of the browser. /zh/, /ja/, ... are always in their own.
function firstLanguage() {
  const page = document.documentElement.lang;
  if (page !== 'en') return page;
  let chosen;
  try { chosen = localStorage.language; } catch { /* storage is blocked */ }
  return chosen || (navigator.language || 'en').substring(0, 2);
}

setLanguage(firstLanguage());

/* ---- Own newsletter form (Cloudflare Worker at /api/subscribe) ----------- */
document.querySelectorAll('.subscribe').forEach((form) => {
  const formMessage = form.parentNode.querySelector('.subscribe-message');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    formMessage.textContent = text('newsletter_sending');

    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email.value }),
      });
      const data = await res.json();

      if (data.success) {
        formMessage.textContent = text('newsletter_success');
        form.reset();
      } else {
        formMessage.textContent = text('newsletter_error') + (data.error ? ': ' + data.error : '');
      }
    } catch (err) {
      formMessage.textContent = text('newsletter_error');
      console.error(err);
    }
  });
});
