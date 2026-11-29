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

// Draw and animate a lightweight, CSS/SVG neural sphere in the hero.
const sphere = document.querySelector('.neural-sphere-svg');
const heroVisual = document.querySelector('.hero-visual');
if (sphere && heroVisual) {
  const svgNS = 'http://www.w3.org/2000/svg';
  const count = 58;
  const points = Array.from({ length: count }, (_, index) => {
    const y = 1 - (index / (count - 1)) * 2;
    const radius = Math.sqrt(1 - y * y);
    const angle = Math.PI * (3 - Math.sqrt(5)) * index;
    return { x: Math.cos(angle) * radius, y, z: Math.sin(angle) * radius };
  });
  const edges = [];
  points.forEach((point, index) => {
    points.map((other, otherIndex) => ({ otherIndex, distance: (point.x - other.x) ** 2 + (point.y - other.y) ** 2 + (point.z - other.z) ** 2 }))
      .filter((item) => item.otherIndex !== index)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 3)
      .forEach(({ otherIndex }) => {
        if (otherIndex > index) edges.push([index, otherIndex]);
      });
  });
  const lines = edges.map(() => {
    const line = document.createElementNS(svgNS, 'line');
    line.setAttribute('class', 'sphere-edge');
    sphere.append(line);
    return line;
  });
  const nodes = points.map((point) => {
    const circle = document.createElementNS(svgNS, 'circle');
    circle.setAttribute('class', 'sphere-node');
    circle.setAttribute('r', point.z > 0 ? '2.1' : '1.45');
    sphere.append(circle);
    return circle;
  });
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let pointerX = 0;
  let pointerY = 0;
  heroVisual.addEventListener('pointermove', (event) => {
    if (reducedMotion) return;
    const bounds = heroVisual.getBoundingClientRect();
    pointerX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
    pointerY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
    heroVisual.style.setProperty('--sphere-shift-x', `${pointerX * 9}px`);
    heroVisual.style.setProperty('--sphere-shift-y', `${pointerY * 7}px`);
  });
  heroVisual.addEventListener('pointerleave', () => {
    pointerX = 0;
    pointerY = 0;
    heroVisual.style.setProperty('--sphere-shift-x', '0px');
    heroVisual.style.setProperty('--sphere-shift-y', '0px');
  });
  const drawSphere = (time = 0) => {
    const rotation = reducedMotion ? 0 : time * 0.00016;
    const tilt = reducedMotion ? 0.12 : 0.16 + pointerY * 0.08;
    const yaw = rotation + pointerX * 0.12;
    const projected = points.map(({ x, y, z }) => {
      const x1 = x * Math.cos(yaw) - z * Math.sin(yaw);
      const z1 = x * Math.sin(yaw) + z * Math.cos(yaw);
      const y1 = y * Math.cos(tilt) - z1 * Math.sin(tilt);
      const z2 = y * Math.sin(tilt) + z1 * Math.cos(tilt);
      const scale = 1 / (1.8 - z2 * 0.42);
      return { x: 120 + x1 * 86 * scale, y: 120 + y1 * 86 * scale, depth: z2 };
    });
    lines.forEach((line, index) => {
      const [from, to] = edges[index];
      const a = projected[from];
      const b = projected[to];
      const depth = (a.depth + b.depth) / 2;
      line.setAttribute('x1', a.x);
      line.setAttribute('y1', a.y);
      line.setAttribute('x2', b.x);
      line.setAttribute('y2', b.y);
      line.style.opacity = String(0.12 + (depth + 1) * 0.27);
    });
    nodes.forEach((node, index) => {
      const point = projected[index];
      node.setAttribute('cx', point.x);
      node.setAttribute('cy', point.y);
      node.style.opacity = String(0.22 + (point.depth + 1) * 0.38);
    });
    if (!reducedMotion) window.requestAnimationFrame(drawSphere);
  };
  drawSphere();
}

