if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#site-nav');
const welcomeScreen = document.querySelector('#welcome-screen');
const enterButton = document.querySelector('#enter-site');

function closeWelcomeScreen() {
  if (welcomeScreen.classList.contains('is-closing')) return;
  welcomeScreen.classList.add('is-closing');
  document.body.classList.add('site-entering');
  document.body.classList.remove('welcome-open');
  welcomeScreen.setAttribute('aria-hidden', 'true');
  welcomeScreen.removeAttribute('aria-modal');
  window.setTimeout(() => {
    welcomeScreen.hidden = true;
    document.body.classList.remove('site-entering');
    document.querySelector('#main').setAttribute('tabindex', '-1');
    document.querySelector('#main').focus({ preventScroll: true });
  }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1150);
}

enterButton.addEventListener('click', closeWelcomeScreen);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !welcomeScreen.hidden) closeWelcomeScreen();
});
enterButton.focus();

toggle.addEventListener('click', () => {
  const isOpen = toggle.getAttribute('aria-expanded') === 'true';
  toggle.setAttribute('aria-expanded', String(!isOpen));
  toggle.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
  nav.classList.toggle('open', !isOpen);
});

nav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation');
  });
});

document.querySelector('#year').textContent = new Date().getFullYear();
document.querySelector('.print-button').addEventListener('click', () => window.print());

const progressBar = document.querySelector('#reading-progress-bar');
let progressTicking = false;
window.addEventListener('scroll', () => {
  if (progressTicking) return;
  progressTicking = true;
  window.requestAnimationFrame(() => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    progressBar.style.width = `${progress}%`;
    progressTicking = false;
  });
}, { passive: true });

// Reveal sections as they enter the viewport. Keep content visible when unsupported.
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('reveal-ready');
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach((section) => observer.observe(section));
}

