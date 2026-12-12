/* Lightweight pointer depth and page progress for the cinematic presentation. */
(() => {
  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const progress = document.createElement('div');
  progress.className = 'cinema-progress';
  progress.setAttribute('aria-hidden', 'true');
  progress.innerHTML = '<span></span>';
  document.body.appendChild(progress);
  const fill = progress.firstElementChild;

  let raf = 0;
  const updateProgress = () => {
    raf = 0;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    fill.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
  };
  window.addEventListener('scroll', () => {
    if (!raf) raf = requestAnimationFrame(updateProgress);
  }, { passive: true });
  updateProgress();

  if (reducedMotion.matches || matchMedia('(pointer: coarse)').matches) return;

  const portal = document.querySelector('.portal-halo-wrapper');
  if (portal) {
    const orb = document.createElement('div');
    orb.className = 'cinema-orb';
    orb.setAttribute('aria-hidden', 'true');
    orb.innerHTML = '<i></i>';
    portal.prepend(orb);
  }

  const cards = document.querySelectorAll('.hud-terminal-card,.about-image-card,.project-card,.service-card,.tech-card,.education-card,.experience-card,.contact-form-card');
  cards.forEach(card => {
    card.classList.add('cinema-tilt');
    card.addEventListener('pointermove', event => {
      const box = card.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width;
      const y = (event.clientY - box.top) / box.height;
      const strength = card.classList.contains('hud-terminal-card') ? 7 : 5;
      card.style.setProperty('--tilt-x', `${(x - .5) * strength}deg`);
      card.style.setProperty('--tilt-y', `${(.5 - y) * strength}deg`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
    });
  });

  let pointerFrame = 0;
  window.addEventListener('pointermove', event => {
    if (pointerFrame) return;
    pointerFrame = requestAnimationFrame(() => {
      root.style.setProperty('--pointer-x', `${event.clientX}px`);
      root.style.setProperty('--pointer-y', `${event.clientY}px`);
      pointerFrame = 0;
    });
  }, { passive: true });
})();
