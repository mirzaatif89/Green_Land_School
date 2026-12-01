const menuButton = document.querySelector('.menu');
const mobileNavigation = document.querySelector('#mobileNavigation');
const siteHeader = document.querySelector('.site-header');

function setMobileMenu(open) {
  if (!menuButton || !mobileNavigation) return;
  mobileNavigation.classList.toggle('open', open);
  mobileNavigation.setAttribute('aria-hidden', String(!open));
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}

menuButton?.addEventListener('click', () => setMobileMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
mobileNavigation?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMobileMenu(false)));
document.addEventListener('keydown', event => { if (event.key === 'Escape') setMobileMenu(false); });
window.addEventListener('resize', () => { if (window.innerWidth > 760) setMobileMenu(false); });

function updateHeader() {
  siteHeader?.classList.toggle('scrolled', window.scrollY > 24);
}
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

const copyrightYear = document.querySelector('#copyright-year');
if (copyrightYear) copyrightYear.textContent = String(new Date().getFullYear());

if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -35px 0px' });
  document.querySelectorAll('.reveal').forEach(element => {
    if (element.getBoundingClientRect().top < window.innerHeight) element.classList.add('is-visible');
    else revealObserver.observe(element);
  });
} else {
  document.querySelectorAll('.reveal').forEach(element => element.classList.add('is-visible'));
}

async function loadSchoolBanners() {
  try {
    const response = await fetch('/api/banners');
    if (!response.ok) return;
    const data = await response.json();
    const banners = (Array.isArray(data.banners) ? data.banners : [])
      .filter(banner => banner.isActive !== false && banner.imageUrl);
    const container = document.querySelector('.additional-banners');
    if (!container) return;
    for (const banner of banners) {
      const url = new URL(banner.imageUrl, window.location.origin);
      if (!['http:', 'https:'].includes(url.protocol)) continue;
      const img = document.createElement('img');
      img.src = url.href;
      img.alt = banner.title || 'Green Land Model School Jand announcement';
      img.loading = 'lazy';
      img.addEventListener('error', () => img.remove());
      container.append(img);
    }
  } catch (_) { /* Keep the homepage available if announcements cannot load. */ }
}
loadSchoolBanners();