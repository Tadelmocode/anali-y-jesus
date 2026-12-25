/**
 * Para Anali Córdoba — JavaScript nativo
 * Configuración fácil de personalizar para Jesús Tadelmo
 */

const CONFIG = {
  // Duración de la pantalla de carga en milisegundos (3.4 segundos)
  loaderDurationMs: 3400,

  // Fecha objetivo de la cuenta regresiva (11 de abril de 2027 aprox.)
  fechaEspecial: '2027-04-11T00:00:00',

  // Ruta a nuestra canción MP3
  cancionSrc: 'assets/musica/yo-te-amo.mp3',
};

document.addEventListener('DOMContentLoaded', () => {
  initLoader();
  initMobileMenu();
  initScrollReveal();
  initReasonsCarousel();
  initMomentsCarousel();
  initMusicPlayer();
  initCountdown();
  initEnvelopeLetter();
  initVideoPlaceholders();
});

/* =========================================================
   0. PANTALLA DE CARGA (Globo girando + palabras flotando)
========================================================= */
function initLoader() {
  const loader = document.getElementById('loader');
  const skipBtn = document.getElementById('skip-loader');
  const replayBtn = document.getElementById('replay-loader-btn');
  const loaderBar = document.getElementById('loader-bar');

  if (!loader) return;

  let hideTimer = null;

  function hideLoader() {
    if (hideTimer) clearTimeout(hideTimer);
    loader.classList.add('opacity-0', 'pointer-events-none');
    document.body.classList.remove('overflow-hidden');
  }

  function showLoader() {
    document.body.classList.add('overflow-hidden');
    loader.classList.remove('opacity-0', 'pointer-events-none');

    // Reiniciar animación de barra
    if (loaderBar) {
      loaderBar.classList.remove('animate-load-bar');
      void loaderBar.offsetWidth;
      loaderBar.classList.add('animate-load-bar');
    }

    hideTimer = setTimeout(hideLoader, CONFIG.loaderDurationMs);
  }

  // Bloquea scroll mientras carga y luego revela suavemente
  document.body.classList.add('overflow-hidden');
  hideTimer = setTimeout(hideLoader, CONFIG.loaderDurationMs);

  if (skipBtn) {
    skipBtn.addEventListener('click', hideLoader);
  }

  if (replayBtn) {
    replayBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showLoader();
    });
  }
}

/* =========================================================
   1. MENÚ MÓVIL
========================================================= */
function initMobileMenu() {
  const btn = document.getElementById('mobile-menu-btn');
  const menu = document.getElementById('mobile-menu');
  if (!btn || !menu) return;

  btn.addEventListener('click', () => {
    menu.classList.toggle('hidden');
  });

  menu.querySelectorAll('.mobile-nav-link').forEach((link) => {
    link.addEventListener('click', () => {
      menu.classList.add('hidden');
    });
  });
}

/* =========================================================
   2. ANIMACIONES SUAVES AL HACER SCROLL
========================================================= */
function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  elements.forEach((el) => observer.observe(el));
}

/* =========================================================
   3. CARRUSELES FLUIDOS INFINITOS ("VARIAS COSITAS" Y "UN POCO DE TODO")
========================================================= */
function createFluidCarousel({ carouselId, prevBtnId, nextBtnId, speedPxPerSec = 52, buttonStep = 300 }) {
  const carousel = document.getElementById(carouselId);
  const prevBtn = document.getElementById(prevBtnId);
  const nextBtn = document.getElementById(nextBtnId);
  if (!carousel) return;

  // Duplicar elementos para crear un bucle infinito sin cortes bruscos
  const originalCards = Array.from(carousel.children);
  originalCards.forEach((card) => {
    const clone = card.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    carousel.appendChild(clone);
  });

  let isPaused = false;
  let isDown = false;
  let startX = 0;
  let scrollLeft = 0;
  let resumeTimer = null;

  // Posición flotante sub-píxel para movimiento 100% fluido (60fps+)
  let floatPos = 0;
  let lastTime = performance.now();

  // Asegurar que el deslizamiento automático sea instantáneo y súper fluido frame a frame
  carousel.style.scrollBehavior = 'auto';

  function animateGlide(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    const halfWidth = carousel.scrollWidth / 2;

    if (!isPaused && !isDown && halfWidth > 0) {
      floatPos += speedPxPerSec * dt;
      if (floatPos >= halfWidth) {
        floatPos -= halfWidth;
      }
      carousel.scrollLeft = floatPos;
    } else {
      floatPos = carousel.scrollLeft;
    }

    requestAnimationFrame(animateGlide);
  }

  requestAnimationFrame(animateGlide);

  function pauseTemporarily(ms = 900) {
    isPaused = true;
    if (resumeTimer) clearTimeout(resumeTimer);
    resumeTimer = setTimeout(() => {
      floatPos = carousel.scrollLeft;
      isPaused = false;
    }, ms);
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      pauseTemporarily(1000);
      carousel.scrollBy({ left: -buttonStep, behavior: 'smooth' });
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      pauseTemporarily(1000);
      carousel.scrollBy({ left: buttonStep, behavior: 'smooth' });
    });
  }

  // Pausar al pasar el mouse o tocar para ver con calma
  carousel.addEventListener('mouseenter', () => {
    isPaused = true;
  });
  carousel.addEventListener('mouseleave', () => {
    isDown = false;
    floatPos = carousel.scrollLeft;
    isPaused = false;
  });
  carousel.addEventListener('touchstart', () => {
    isPaused = true;
  }, { passive: true });
  carousel.addEventListener('touchend', () => {
    pauseTemporarily(1000);
  });

  // Arrastrar con el ratón
  carousel.addEventListener('mousedown', (e) => {
    isDown = true;
    isPaused = true;
    startX = e.pageX - carousel.offsetLeft;
    scrollLeft = carousel.scrollLeft;
  });

  carousel.addEventListener('mouseup', () => {
    isDown = false;
    floatPos = carousel.scrollLeft;
  });

  carousel.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - carousel.offsetLeft;
    const walk = (x - startX) * 1.4;
    carousel.scrollLeft = scrollLeft - walk;
    floatPos = carousel.scrollLeft;
  });
}

function initReasonsCarousel() {
  createFluidCarousel({
    carouselId: 'reasons-carousel',
    prevBtnId: 'reasons-prev',
    nextBtnId: 'reasons-next',
    speedPxPerSec: 52,
    buttonStep: 300,
  });
}

function initMomentsCarousel() {
  createFluidCarousel({
    carouselId: 'moments-carousel',
    prevBtnId: 'moments-prev',
    nextBtnId: 'moments-next',
    speedPxPerSec: 52,
    buttonStep: 280,
  });
}

/* =========================================================
   4. REPRODUCTOR DE VINILO "NUESTRA CANCIÓN"
========================================================= */
function initMusicPlayer() {
  const playBtn = document.getElementById('play-song-btn');
  const playIcon = document.getElementById('play-song-icon');
  const vinyl = document.getElementById('vinyl-disc');
  const progressBar = document.getElementById('song-progress-bar');
  const progressTrack = document.getElementById('song-progress-track');
  const currentEl = document.getElementById('song-current');
  const durationEl = document.getElementById('song-duration');
  const audio = document.getElementById('our-song-audio');

  if (!playBtn || !vinyl) return;

  let isPlaying = false;
  let demoTimer = null;
  let demoSeconds = 72; // 1:12
  const demoTotal = 225; // 3:45

  if (CONFIG.cancionSrc && audio) {
    audio.src = CONFIG.cancionSrc;
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function updateUI(current, total) {
    const pct = total > 0 ? Math.min(100, (current / total) * 100) : 0;
    if (progressBar) progressBar.style.width = `${pct}%`;
    if (currentEl) currentEl.textContent = formatTime(current);
    if (durationEl) durationEl.textContent = formatTime(total);
  }

  function setPlayingState(playing) {
    isPlaying = playing;
    if (playIcon) {
      playIcon.textContent = playing ? '❚❚' : '▶';
      playIcon.classList.toggle('ml-0.5', !playing);
    }
    vinyl.classList.toggle('animate-vinyl-spin', playing);
  }

  playBtn.addEventListener('click', () => {
    if (CONFIG.cancionSrc && audio) {
      if (audio.paused) {
        audio.play().then(() => setPlayingState(true)).catch(() => showToast('Agrega tu archivo MP3 en assets/musica/'));
      } else {
        audio.pause();
        setPlayingState(false);
      }
      return;
    }

    // Modo vista previa (mientras se escoge la canción)
    if (!isPlaying) {
      setPlayingState(true);
      showToast('Vista previa · Cuando elijan la canción la conectamos aquí ♡');
      demoTimer = setInterval(() => {
        demoSeconds = demoSeconds >= demoTotal ? 0 : demoSeconds + 1;
        updateUI(demoSeconds, demoTotal);
      }, 1000);
    } else {
      setPlayingState(false);
      if (demoTimer) clearInterval(demoTimer);
    }
  });

  if (audio) {
    audio.addEventListener('loadedmetadata', () => {
      if (!isNaN(audio.duration)) {
        updateUI(audio.currentTime, audio.duration);
      }
    });
    audio.addEventListener('timeupdate', () => {
      if (!isNaN(audio.duration)) {
        updateUI(audio.currentTime, audio.duration);
      }
    });
    audio.addEventListener('ended', () => setPlayingState(false));
  }

  if (progressTrack) {
    progressTrack.addEventListener('click', (e) => {
      const rect = progressTrack.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      if (CONFIG.cancionSrc && audio && !isNaN(audio.duration)) {
        audio.currentTime = ratio * audio.duration;
      } else {
        demoSeconds = Math.floor(ratio * demoTotal);
        updateUI(demoSeconds, demoTotal);
      }
    });
  }
}

/* =========================================================
   5. CUENTA REGRESIVA
========================================================= */
function initCountdown() {
  const daysEl = document.getElementById('cd-days');
  const hoursEl = document.getElementById('cd-hours');
  const minutesEl = document.getElementById('cd-minutes');
  const secondsEl = document.getElementById('cd-seconds');

  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

  if (!CONFIG.fechaEspecial) {
    return; // Mantiene 00:00:00:00 tal como en el diseño hasta definir fecha
  }

  const target = new Date(CONFIG.fechaEspecial).getTime();

  function tick() {
    const now = Date.now();
    const diff = Math.max(0, target - now);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    daysEl.textContent = String(days).padStart(2, '0');
    hoursEl.textContent = String(hours).padStart(2, '0');
    minutesEl.textContent = String(minutes).padStart(2, '0');
    secondsEl.textContent = String(seconds).padStart(2, '0');
  }

  tick();
  setInterval(tick, 1000);
}

/* =========================================================
   6. SOBRE INTERACTIVO Y CARTA MULTIPÁGINA
========================================================= */
function initEnvelopeLetter() {
  const envelopeBtn = document.getElementById('envelope-btn');
  const letterCard = document.getElementById('letter-card');
  const hint = document.getElementById('envelope-hint');
  const pages = Array.from(document.querySelectorAll('.letter-page'));
  const dots = Array.from(document.querySelectorAll('.letter-dot'));
  const prevBtn = document.getElementById('letter-prev-btn');
  const nextBtn = document.getElementById('letter-next-btn');
  const counterEl = document.getElementById('letter-page-counter');

  if (!envelopeBtn || !letterCard) return;

  let isOpen = false;
  let currentPage = 1;
  const totalPages = pages.length || 1;

  function renderPage(pageNum) {
    currentPage = Math.max(1, Math.min(totalPages, pageNum));

    pages.forEach((pageEl) => {
      const p = Number(pageEl.getAttribute('data-page'));
      pageEl.classList.toggle('hidden', p !== currentPage);
    });

    dots.forEach((dot) => {
      const p = Number(dot.getAttribute('data-go-page'));
      if (p === currentPage) {
        dot.classList.remove('w-2', 'bg-cream');
        dot.classList.add('w-6', 'bg-wine-800');
      } else {
        dot.classList.remove('w-6', 'bg-wine-800');
        dot.classList.add('w-2', 'bg-cream');
      }
    });

    if (counterEl) {
      counterEl.textContent = `Página ${currentPage} de ${totalPages}`;
    }
    if (prevBtn) prevBtn.disabled = currentPage === 1;
    if (nextBtn) nextBtn.disabled = currentPage === totalPages;
  }

  envelopeBtn.addEventListener('click', () => {
    isOpen = !isOpen;
    envelopeBtn.setAttribute('aria-expanded', String(isOpen));

    if (isOpen) {
      letterCard.classList.remove('hidden');
      requestAnimationFrame(() => {
        letterCard.classList.remove('opacity-0', 'scale-95');
        letterCard.classList.add('opacity-100', 'scale-100');
      });
      if (hint) hint.textContent = 'Toca el sobre para guardar la carta';
      renderPage(currentPage);
    } else {
      letterCard.classList.add('opacity-0', 'scale-95');
      letterCard.classList.remove('opacity-100', 'scale-100');
      setTimeout(() => {
        if (!isOpen) letterCard.classList.add('hidden');
      }, 350);
      if (hint) hint.textContent = 'Toca el sobre para abrir la carta';
    }
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      renderPage(currentPage - 1);
      letterCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      renderPage(currentPage + 1);
      letterCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const target = Number(dot.getAttribute('data-go-page'));
      renderPage(target);
    });
  });

  renderPage(1);
}

/* =========================================================
   7. PLACEHOLDERS DE VIDEO + TOAST
========================================================= */
function initVideoPlaceholders() {
  document.querySelectorAll('[data-video-placeholder]').forEach((card) => {
    card.addEventListener('click', () => {
      const label = card.getAttribute('data-video-placeholder') || 'Video';
      showToast(`${label} · Listo para agregar tu video en assets/videos/`);
    });
  });
}

let toastTimeout = null;
function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;

  toast.textContent = message;
  toast.classList.remove('opacity-0', 'translate-y-4');
  toast.classList.add('opacity-100', 'translate-y-0');

  if (toastTimeout) clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-4');
    toast.classList.remove('opacity-100', 'translate-y-0');
  }, 3000);
}
