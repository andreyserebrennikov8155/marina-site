/* Сайт Марины Бикмаметовой: меню, появление блоков, подсветка раздела, просмотр фото. */
'use strict';

(function () {
  // ---------- Мобильное меню ----------
  const menuBtn = document.getElementById('menuBtn');
  const nav = document.getElementById('nav');

  if (menuBtn && nav) {
    menuBtn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menuBtn.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    });

    nav.addEventListener('click', (event) => {
      if (event.target.tagName === 'A') {
        nav.classList.remove('open');
        menuBtn.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.setAttribute('aria-label', 'Открыть меню');
      }
    });
  }

  // ---------- Появление блоков и активный раздел ----------
  // Обычный scroll + getBoundingClientRect: работает в любом браузере.
  const reveals = Array.from(document.querySelectorAll('.reveal'));
  const links = Array.from(document.querySelectorAll('.nav a[href^="#"]'));
  const sections = links
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  function updateReveals() {
    reveals.forEach((el) => {
      if (el.classList.contains('visible')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
        el.classList.add('visible');
      }
    });
  }

  function updateActiveNav() {
    if (!sections.length) return;
    let current = sections[0].id;
    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= window.innerHeight * 0.45) {
        current = section.id;
      }
    });
    links.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + current);
    });
  }

  function onScroll() {
    updateReveals();
    updateActiveNav();
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('load', onScroll);
  onScroll();

  // ---------- Просмотр фотографий ----------
  const items = Array.from(document.querySelectorAll('.gallery-item'));
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCount = document.getElementById('lightboxCount');
  const closeBtn = document.getElementById('lightboxClose');
  const prevBtn = document.getElementById('lightboxPrev');
  const nextBtn = document.getElementById('lightboxNext');
  let currentIndex = 0;

  function showPhoto(index) {
    if (!items.length) return;
    currentIndex = (index + items.length) % items.length;
    const item = items[currentIndex];
    const img = item.querySelector('img');
    lightboxImg.src = item.getAttribute('data-full') || img.src;
    lightboxImg.alt = img.alt || 'Фотография из сообщества';
    lightboxCount.textContent = (currentIndex + 1) + ' / ' + items.length;
  }

  function openLightbox(index) {
    if (!lightbox) return;
    showPhoto(index);
    lightbox.hidden = false;
    document.body.classList.add('lightbox-open');
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.classList.remove('lightbox-open');
    lightboxImg.src = '';
  }

  items.forEach((item, index) => {
    item.addEventListener('click', () => openLightbox(index));
  });

  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  if (prevBtn) prevBtn.addEventListener('click', () => showPhoto(currentIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => showPhoto(currentIndex + 1));

  if (lightbox) {
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', (event) => {
    if (!lightbox || lightbox.hidden) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowLeft') showPhoto(currentIndex - 1);
    if (event.key === 'ArrowRight') showPhoto(currentIndex + 1);
  });

  // ---------- Переключение видео ----------
  const video = document.getElementById('marinaVideo');
  const videoChoices = Array.from(document.querySelectorAll('.video-choice'));
  const videoTitle = document.getElementById('videoTitle');
  const videoDownload = document.getElementById('videoDownload');

  videoChoices.forEach((choice) => {
    choice.addEventListener('click', () => {
      if (!video) return;
      video.pause();
      video.poster = choice.getAttribute('data-poster') || '';
      const src = choice.getAttribute('data-src');
      video.querySelector('source').setAttribute('src', src);
      if (videoDownload) videoDownload.href = src;
      if (videoTitle) videoTitle.textContent = choice.getAttribute('data-title') || '';
      videoChoices.forEach((c) => c.classList.toggle('active', c === choice));
      video.load();
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
    });
  });

  // ---------- Переключение песен ----------
  const audio = document.getElementById('marinaAudio');
  const tracks = Array.from(document.querySelectorAll('.track'));
  const audioTitle = document.getElementById('audioTitle');
  const audioSub = document.querySelector('.audio-sub');
  const audioDownload = document.getElementById('audioDownload');

  tracks.forEach((track) => {
    track.addEventListener('click', () => {
      if (!audio) return;
      audio.pause();
      const src = track.getAttribute('data-src');
      audio.querySelector('source').setAttribute('src', src);
      if (audioDownload) audioDownload.href = src;
      if (audioTitle) audioTitle.textContent = track.getAttribute('data-title') || '';
      if (audioSub) {
        audioSub.textContent = 'Из архива Марины Бриз · ' + (track.getAttribute('data-duration') || '');
      }
      tracks.forEach((t) => t.classList.toggle('active', t === track));
      audio.load();
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
    });
  });

  // Не даём видео и музыке играть одновременно
  if (video && audio) {
    video.addEventListener('play', () => audio.pause());
    audio.addEventListener('play', () => video.pause());
  }

  // ---------- Год в подвале ----------
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
