const body = document.body;
const header = document.querySelector('.header');
const menuButton = document.querySelector('.menu-button');
const authModal = document.querySelector('#authModal');
const registerModal = document.querySelector('#registerModal');
const selectedEvent = document.querySelector('#selectedEvent');
const toast = document.querySelector('.toast');
let toastTimer;

function openModal(modal) {
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  body.classList.add('modal-open');
  const firstField = modal.querySelector('input, select');
  if (firstField) setTimeout(() => firstField.focus(), 80);
}

function closeModals() {
  document.querySelectorAll('.modal.is-open').forEach((modal) => {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
  });
  body.classList.remove('modal-open');
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3600);
}

document.querySelectorAll('.login-trigger').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelector('#modalTitle').innerHTML = 'Welcome to<br /><i>the team.</i>';
    openModal(authModal);
  });
});

document.querySelectorAll('.join-trigger').forEach((button) => {
  button.addEventListener('click', (event) => {
    if (button.tagName === 'A') event.preventDefault();
    closeModals();
    openModal(authModal);
    document.querySelector('#modalTitle').innerHTML = 'Join <i>the team.</i>';
  });
});

document.querySelectorAll('.register-trigger').forEach((button) => {
  button.addEventListener('click', () => {
    selectedEvent.textContent = button.dataset.event || 'this event';
    openModal(registerModal);
  });
});

document.querySelectorAll('[data-close-modal]').forEach((button) => {
  button.addEventListener('click', closeModals);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeModals();
});

document.querySelector('#authForm').addEventListener('submit', (event) => {
  event.preventDefault();
  closeModals();
  showToast('You’re signed in. Your SportSync dashboard is ready.');
  event.currentTarget.reset();
});

document.querySelector('#registerForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const eventName = selectedEvent.textContent;
  closeModals();
  showToast(`You’re in! Your registration for ${eventName} has been received.`);
  event.currentTarget.reset();
});

document.querySelectorAll('[data-toast]').forEach((element) => {
  element.addEventListener('click', () => showToast(element.dataset.toast));
});

menuButton.addEventListener('click', () => {
  const open = header.classList.toggle('menu-open');
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
});

document.querySelectorAll('.main-nav a').forEach((link) => {
  link.addEventListener('click', () => {
    header.classList.remove('menu-open');
    menuButton.setAttribute('aria-expanded', 'false');
  });
});

const sectionLinks = [...document.querySelectorAll('.main-nav a')];
const linkedSections = sectionLinks
  .map((link) => ({ link, section: document.querySelector(link.getAttribute('href')) }))
  .filter(({ section }) => section);

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    linkedSections.forEach(({ link, section }) => link.classList.toggle('active', section === entry.target));
  });
}, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });

linkedSections.forEach(({ section }) => observer.observe(section));
