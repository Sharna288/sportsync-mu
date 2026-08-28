const API_BASE = '/api';
const sessionKey = 'sportsync-session';
const body = document.body;
const header = document.querySelector('.header');
const menuButton = document.querySelector('.menu-button');
const authModal = document.querySelector('#authModal');
const registerModal = document.querySelector('#registerModal');
const authCard = authModal?.querySelector('.modal-card');
const selectedEvent = document.querySelector('#selectedEvent');
const toast = document.querySelector('.toast');
let toastTimer;

function getSession() {
  try { return JSON.parse(localStorage.getItem(sessionKey)); } catch (_error) { return null; }
}

function setSession(session) {
  localStorage.setItem(sessionKey, JSON.stringify(session));
}

function clearSession() {
  localStorage.removeItem(sessionKey);
}

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 4200);
}

async function apiRequest(path, options = {}) {
  const session = getSession();
  const headers = { ...(options.headers || {}) };
  if (session?.token) headers.Authorization = `Bearer ${session.token}`;
  const response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const isJson = response.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await response.json() : null;
  if (!response.ok) {
    const error = new Error(data?.message || 'The request could not be completed.');
    error.status = response.status;
    throw error;
  }
  return data;
}

function openModal(modal) {
  if (!modal) return;
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  body.classList.add('modal-open');
  setTimeout(() => modal.querySelector('input, select')?.focus(), 80);
}

function closeModals() {
  document.querySelectorAll('.modal.is-open').forEach((modal) => {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
  });
  body.classList.remove('modal-open');
}

function showLoginForm() {
  authCard?.classList.remove('registration-mode');
  const title = document.querySelector('#modalTitle');
  const description = document.querySelector('#auth-description');
  if (title) title.textContent = 'Welcome to the team.';
  if (description) description.textContent = 'Sign in to manage your events, registrations, and club updates.';
}

function showRegistrationForm() {
  authCard?.classList.add('registration-mode');
  const title = document.querySelector('#modalTitle');
  const description = document.querySelector('#auth-description');
  if (title) title.textContent = 'Join SportsSync MU.';
  if (description) description.textContent = 'Complete your membership profile. An administrator will review your application.';
}

function handleApiError(error) {
  if (error instanceof TypeError && /fetch/i.test(error.message)) {
    showToast('The portal server is unavailable. Run the app with npm start and try again.');
    return;
  }
  showToast(error.message || 'Something went wrong. Please try again.');
}

document.querySelectorAll('.login-trigger').forEach((button) => {
  button.addEventListener('click', () => {
    showLoginForm();
    openModal(authModal);
  });
});

document.querySelectorAll('.join-trigger').forEach((button) => {
  button.addEventListener('click', (event) => {
    if (button.tagName === 'A') event.preventDefault();
    showRegistrationForm();
    openModal(authModal);
  });
});

function bindEventRegistrationButtons(scope = document) {
  scope.querySelectorAll('.register-trigger:not([data-registration-bound])').forEach((button) => {
    button.dataset.registrationBound = 'true';
    button.addEventListener('click', async () => {
    const session = getSession();
    if (!session) {
      showLoginForm();
      openModal(authModal);
      showToast('Please log in with an approved account before registering for an event.');
      return;
    }
    const eventId = button.dataset.eventId;
    if (eventId) {
      try {
        await apiRequest(`/events/${eventId}/register`, { method: 'POST' });
        showToast(`Registration for ${button.dataset.event} was successful.`);
      } catch (error) { handleApiError(error); }
      return;
    }
    if (selectedEvent) selectedEvent.textContent = button.dataset.event || 'this event';
    openModal(registerModal);
    });
  });
}

document.querySelectorAll('[data-close-modal]').forEach((button) => button.addEventListener('click', closeModals));
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeModals(); });

document.querySelector('#authForm')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  submit.textContent = 'Signing in…';
  try {
    const data = await apiRequest('/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form)))
    });
    setSession(data);
    closeModals();
    showToast(`Welcome back, ${data.user.name}.`);
    window.setTimeout(() => { window.location.href = data.user.role === 'admin' ? 'admin.html' : 'profile.html'; }, 650);
  } catch (error) { handleApiError(error); }
  finally { submit.disabled = false; submit.innerHTML = 'Continue <span>→</span>'; }
});

document.querySelector('#memberRegistrationForm')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  submit.textContent = 'Submitting…';
  try {
    const data = await apiRequest('/auth/register', { method: 'POST', body: new FormData(form) });
    form.reset();
    showLoginForm();
    showToast(data.message);
  } catch (error) { handleApiError(error); }
  finally { submit.disabled = false; submit.innerHTML = 'Submit for approval <span>→</span>'; }
});

document.querySelector('#registerForm')?.addEventListener('submit', (event) => {
  event.preventDefault();
  closeModals();
  showToast(`Your registration for ${selectedEvent?.textContent || 'this event'} has been received.`);
  event.currentTarget.reset();
});

if (menuButton && header) {
  menuButton.addEventListener('click', () => {
    const open = header.classList.toggle('menu-open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
}

const sectionLinks = [...document.querySelectorAll('.main-nav a')];
const linkedSections = sectionLinks.map((link) => ({ link, section: document.querySelector(link.getAttribute('href')) })).filter(({ section }) => section);
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    linkedSections.forEach(({ link, section }) => link.classList.toggle('active', section === entry.target));
  }), { rootMargin: '-35% 0px -55% 0px', threshold: 0 });
  linkedSections.forEach(({ section }) => observer.observe(section));
}
sectionLinks.forEach((link) => link.addEventListener('click', () => {
  header?.classList.remove('menu-open');
  menuButton?.setAttribute('aria-expanded', 'false');
}));

function openLightbox(image) {
  const lightbox = document.querySelector('#galleryLightbox');
  if (!lightbox) return;
  lightbox.querySelector('img').src = image.src;
  lightbox.querySelector('img').alt = image.alt;
  lightbox.classList.add('is-open');
}

function initializeGallery() {
  const grid = document.querySelector('#gallery-grid');
  const search = document.querySelector('#gallery-search');
  const category = document.querySelector('#gallery-category');
  if (!grid || !search || !category) return;
  const filterCards = () => {
    const query = search.value.toLowerCase().trim();
    [...grid.children].forEach((card) => {
      const matchesText = card.textContent.toLowerCase().includes(query);
      const matchesCategory = !category.value || card.dataset.category === category.value;
      card.classList.toggle('is-hidden', !matchesText || !matchesCategory);
    });
  };
  search.addEventListener('input', filterCards);
  category.addEventListener('change', filterCards);
  grid.addEventListener('click', (event) => {
    const image = event.target.closest('.gallery-card')?.querySelector('img');
    if (image) openLightbox(image);
  });
  apiRequest('/gallery').then(({ gallery }) => {
    if (!gallery.length) return;
    grid.innerHTML = gallery.flatMap((item) => item.images.map((image) => `
      <article class="gallery-card" data-category="${escapeHtml(item.category)}"><img src="${escapeHtml(image.url)}" alt="${escapeHtml(image.alt || item.eventName)}" /><div><span>${escapeHtml(item.category).toUpperCase()}</span><h3>${escapeHtml(item.eventName)}</h3><p>${new Date(item.eventDate).toLocaleDateString()}</p></div></article>
    `)).join('');
    filterCards();
  }).catch(() => {});
}

function escapeHtml(value = '') {
  return String(value).replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[character]);
}

async function hydrateEventActions() {
  try {
    const { events } = await apiRequest('/events?status=Open');
    const grid = document.querySelector('#event-grid');
    if (!events.length || !grid) return;
    grid.innerHTML = events.slice(0, 6).map((event, index) => `
      <article class="event-card">
        <div class="card-topline"><span class="tag-badge">${escapeHtml(event.category)}</span><span class="event-number">${String(index + 1).padStart(2, '0')}</span></div>
        <h3>${escapeHtml(event.name)}</h3>
        <p>${escapeHtml(event.description)}</p>
        <div class="event-date"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"></rect><path d="M8 3v4M16 3v4M3 10h18"></path></svg><time datetime="${escapeHtml(event.date)}">${new Date(event.date).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' })}${event.location ? ` · ${escapeHtml(event.location)}` : ''}</time></div>
        <button class="button event-button register-trigger" data-event-id="${escapeHtml(event._id)}" data-event="${escapeHtml(event.name)}">Enroll Now <span>→</span></button>
      </article>`).join('');
    bindEventRegistrationButtons(grid);
  } catch (_error) { /* Static cards remain usable while the backend is unavailable. */ }
}

async function hydrateNotices() {
  try {
    const { notices } = await apiRequest('/notices');
    const list = document.querySelector('#notice-list');
    if (!notices.length || !list) return;
    list.innerHTML = notices.slice(0, 4).map((notice) => `<article class="notice-card"><div class="notice-icon">i</div><div><h3>${escapeHtml(notice.title)}</h3><p>${escapeHtml(notice.text)}</p></div><time datetime="${escapeHtml(notice.publishedDate)}">Published: ${new Date(notice.publishedDate).toLocaleDateString()}</time></article>`).join('');
  } catch (_error) { /* Keep the welcoming sample notices until content is available. */ }
}

async function hydrateCommittee() {
  try {
    const { members } = await apiRequest('/committee');
    const grid = document.querySelector('#committee-grid');
    if (!members.length || !grid) return;
    grid.innerHTML = members.slice(0, 6).map((member) => {
      const avatar = member.photo?.url ? `<img src="${escapeHtml(member.photo.url)}" alt="${escapeHtml(member.fullName)}" />` : escapeHtml(member.fullName?.charAt(0) || 'M');
      return `<article class="member-card"><div class="avatar">${avatar}</div><h3>${escapeHtml(member.fullName)}</h3><span class="role-badge">${escapeHtml(member.position)}</span><p>${escapeHtml(member.department || 'Metropolitan University')}${member.studentId ? ` · ${escapeHtml(member.studentId)}` : ''}</p>${member.phoneNumber ? `<a href="tel:${escapeHtml(member.phoneNumber)}">${escapeHtml(member.phoneNumber)}</a>` : ''}</article>`;
    }).join('');
  } catch (_error) { /* Keep the sample committee until content is available. */ }
}

async function hydrateAchievements() {
  try {
    const { achievements } = await apiRequest('/achievements');
    const grid = document.querySelector('#achievement-grid');
    if (!achievements.length || !grid) return;
    grid.innerHTML = achievements.slice(0, 4).map((achievement) => {
      const imageStyle = achievement.image?.url ? ` style="background-image: url('${escapeHtml(achievement.image.url)}')"` : '';
      return `<article class="achievement-card${achievement.image?.url ? ' has-image' : ''}"${imageStyle}><span class="achievement-mark" aria-hidden="true">★</span><p>${escapeHtml(achievement.awardLevel)}</p><h3>${escapeHtml(achievement.title)}</h3><span>${escapeHtml(achievement.summary)} · ${escapeHtml(achievement.sport)} · ${new Date(achievement.achievedOn).toLocaleDateString()}</span></article>`;
    }).join('');
  } catch (_error) { /* Keep the introductory achievement cards until content is available. */ }
}

async function hydrateCalendar() {
  try {
    const { events } = await apiRequest('/events?status=Open');
    const root = document.querySelector('#event-calendar');
    if (!events.length || !root) return;
    root.innerHTML = `<div><p class="section-kicker">EVENT CALENDAR</p><h3>Plan your next game</h3></div><div class="calendar-event-list">${events.slice(0, 4).map((event) => `<span class="calendar-event"><strong>${new Date(event.date).toLocaleDateString(undefined, { day: '2-digit', month: 'short' })}</strong>${escapeHtml(event.category)}${event.location ? ` · ${escapeHtml(event.location)}` : ''}</span>`).join('')}</div>`;
  } catch (_error) { /* The calendar remains useful as an empty-state prompt while offline. */ }
}

function initializeClubGuide() {
  const toggle = document.querySelector('#clubGuideToggle');
  const panel = document.querySelector('#clubGuidePanel');
  const close = document.querySelector('#clubGuideClose');
  const form = document.querySelector('#clubGuideForm');
  const answer = document.querySelector('#clubGuideAnswer');
  if (!toggle || !panel || !form || !answer) return;
  const setOpen = (open) => { panel.classList.toggle('is-open', open); panel.setAttribute('aria-hidden', String(!open)); toggle.setAttribute('aria-expanded', String(open)); };
  toggle.addEventListener('click', () => setOpen(!panel.classList.contains('is-open')));
  close?.addEventListener('click', () => setOpen(false));
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const submit = form.querySelector('button[type="submit"]');
    const question = form.querySelector('textarea').value.trim();
    if (!question) return;
    submit.disabled = true; answer.textContent = 'Finding the latest club information…';
    try {
      const data = await apiRequest('/assistant', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question }) });
      answer.textContent = data.answer;
    } catch (error) { answer.textContent = error.message || 'The Club Guide is unavailable right now.'; }
    finally { submit.disabled = false; }
  });
}

function initializeLightbox() {
  const lightbox = document.querySelector('#galleryLightbox');
  if (!lightbox) return;
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox || event.target.matches('button')) lightbox.classList.remove('is-open');
  });
}

initializeGallery();
initializeLightbox();
bindEventRegistrationButtons();
hydrateEventActions();
hydrateNotices();
hydrateCommittee();
hydrateAchievements();
hydrateCalendar();
initializeClubGuide();
