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
  authCard?.classList.remove('teacher-registration-mode');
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
  showJoinRole('member');
}

function showJoinRole(role) {
  authCard?.classList.toggle('teacher-registration-mode', role === 'teacher');
  document.querySelectorAll('.join-role-option').forEach((button) => {
    button.classList.toggle('is-active', button.dataset.role === role);
  });
  const title = document.querySelector('#modalTitle');
  const description = document.querySelector('#auth-description');
  if (role === 'teacher') {
    if (title) title.textContent = 'Join as a Teacher.';
    if (description) description.textContent = 'Add your teacher profile and submit it for the club administrator.';
  } else {
    if (title) title.textContent = 'Join SportsSync MU.';
    if (description) description.textContent = 'Complete your student membership profile. An administrator will review your application.';
  }
}

document.querySelectorAll('.join-role-option').forEach((button) => {
  button.addEventListener('click', () => showJoinRole(button.dataset.role));
});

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
        const data = await apiRequest(`/events/${eventId}/register`, { method: 'POST' });
        showToast(`${button.dataset.event}: ${data.registration.registrationStatus}.`);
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
    window.setTimeout(() => { window.location.href = ['admin', 'teacher'].includes(data.user.role) ? 'admin.html' : 'profile.html'; }, 650);
  } catch (error) { handleApiError(error); }
  finally { submit.disabled = false; submit.innerHTML = 'Continue <span>→</span>'; }
});

document.querySelector('#memberRegistrationForm')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const formData = new FormData(form);
  if (formData.get('password') !== formData.get('confirmPassword')) {
    showToast('Password and confirm password do not match.');
    return;
  }
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  submit.textContent = 'Submitting…';
  try {
    const data = await apiRequest('/auth/register', { method: 'POST', body: formData });
    form.reset();
    showLoginForm();
    showToast(data.message);
  } catch (error) { handleApiError(error); }
  finally { submit.disabled = false; submit.innerHTML = 'Submit for approval <span>→</span>'; }
});

document.querySelector('#teacherRegistrationForm')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const formData = new FormData(form);
  if (formData.get('password') !== formData.get('confirmPassword')) {
    showToast('Password and confirm password do not match.');
    return;
  }
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  submit.textContent = 'Submitting…';
  try {
    const data = await apiRequest('/auth/register', { method: 'POST', body: formData });
    form.reset();
    showLoginForm();
    showToast(data.message);
  } catch (error) { handleApiError(error); }
  finally { submit.disabled = false; submit.innerHTML = 'Submit as Teacher <span>→</span>'; }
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

function renderEventCards(events, startIndex = 0, allowRegistration = true) {
  return events.map((event, index) => {
    const remaining = Math.max(0, Number(event.capacity || 0) - Number(event.confirmedCount || 0));
    const registrationAction = allowRegistration
      ? `<button class="button event-button register-trigger" data-event-id="${escapeHtml(event._id)}" data-event="${escapeHtml(event.name)}">${remaining === 0 ? 'Join Waitlist' : 'Enroll Now'} <span>→</span></button>`
      : '<p class="event-ended">Registration closed</p>';
    return `
      <article class="event-card">
        <div class="card-topline"><span class="tag-badge">${escapeHtml(event.category)}</span><span class="event-number">${String(startIndex + index + 1).padStart(2, '0')}</span></div>
        <h3>${escapeHtml(event.name)}</h3>
        <p>${escapeHtml(event.description)}</p>
        <div class="event-date"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"></rect><path d="M8 3v4M16 3v4M3 10h18"></path></svg><time datetime="${escapeHtml(event.date)}">${new Date(event.date).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' })}${event.location ? ` · ${escapeHtml(event.location)}` : ''}</time></div>
        <p class="event-capacity">${remaining} of ${Number(event.capacity || 0)} places remaining</p>
        ${registrationAction}
      </article>`;
  }).join('');
}

async function hydrateEventActions() {
  try {
    const { events } = await apiRequest('/events');
    const grid = document.querySelector('#event-grid');
    const moreGrid = document.querySelector('#more-event-grid');
    const moreControl = document.querySelector('#more-events-control');
    const moreButton = document.querySelector('#toggle-more-events');
    const previousSection = document.querySelector('#previous-events');
    const previousSummary = document.querySelector('#previous-events-summary');
    const previousGrid = document.querySelector('#previous-event-grid');
    if (!grid || !moreGrid || !moreControl || !moreButton || !previousSection || !previousSummary || !previousGrid) return;

    const now = Date.now();
    const visibleEvents = events.filter((event) => event.status !== 'Draft');
    const getEventEnd = (event) => event.endDate
      ? new Date(event.endDate).getTime()
      : new Date(event.date).getTime() + 60 * 60 * 1000;
    const upcoming = visibleEvents
      .filter((event) => event.status === 'Open' && getEventEnd(event) >= now)
      .sort((left, right) => new Date(left.date) - new Date(right.date));
    const previous = visibleEvents
      .filter((event) => event.status !== 'Open' || getEventEnd(event) < now)
      .sort((left, right) => new Date(right.date) - new Date(left.date));
    const featuredEvents = upcoming.slice(0, 6);
    const moreEvents = upcoming.slice(6);

    grid.innerHTML = featuredEvents.length
      ? renderEventCards(featuredEvents)
      : '<p class="event-empty">No upcoming events right now.</p>';
    moreGrid.innerHTML = renderEventCards(moreEvents, featuredEvents.length);
    moreGrid.hidden = true;
    moreControl.hidden = moreEvents.length === 0;
    moreButton.setAttribute('aria-expanded', 'false');
    moreButton.textContent = `Show more upcoming events (${moreEvents.length})`;
    moreButton.onclick = () => {
      const expanded = moreGrid.hidden;
      moreGrid.hidden = !expanded;
      moreButton.setAttribute('aria-expanded', String(expanded));
      moreButton.textContent = expanded ? 'Show fewer upcoming events' : `Show more upcoming events (${moreEvents.length})`;
    };

    previousSection.hidden = previous.length === 0;
    previousSummary.textContent = `Previous Events (${previous.length})`;
    previousGrid.innerHTML = renderEventCards(previous, 0, false);
    bindEventRegistrationButtons(grid);
    bindEventRegistrationButtons(moreGrid);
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
  const container = document.querySelector('#committee-container');
  if (!container) return;

  const categories = ['Patrons', 'Advisors', 'Executive Committee'];
  let members;

  try {
    const data = await apiRequest('/committee');
    if (!Array.isArray(data.members)) throw new Error('The committee response is invalid.');
    members = data.members;
  } catch (error) {
    container.innerHTML = `<p role="status">Committee information could not be loaded. ${escapeHtml(error.message)}</p>`;
    return;
  }

  function renderCategory(category = null) {
    if (!category) {
      container.innerHTML = `<div class="category-folder-grid">${categories.map((name) => {
        const count = members.filter((member) => member.category === name).length;
        return `<button class="category-folder-card" type="button" data-committee-category="${escapeHtml(name)}"><span class="folder-icon" aria-hidden="true">👥</span><h3>${escapeHtml(name)}</h3><p>${count} Members</p></button>`;
      }).join('')}</div>`;
      return;
    }

    const categoryMembers = members.filter((member) => member.category === category);
    container.innerHTML = `<button class="back-category-btn" type="button" data-committee-back>← Back to Categories</button><h3 class="committee-category-title">${escapeHtml(category)}</h3><div class="committee-grid">${categoryMembers.length
      ? categoryMembers.map((member) => {
        const name = member.fullName || 'Member';
        const image = member.photo?.url || `/images/members/${encodeURIComponent(name.trim())}.jpeg`;
        return `<article class="member-card"><div class="avatar"><img src="${escapeHtml(image)}" alt="${escapeHtml(name)}" class="member-poster-photo" /><span class="member-photo-fallback">${escapeHtml(name.charAt(0).toUpperCase())}</span></div><h3>${escapeHtml(name)}</h3><span class="role-badge">${escapeHtml(member.position || '')}</span>${member.department ? `<p>${escapeHtml(member.department)}</p>` : ''}</article>`;
      }).join('')
      : '<p style="color:var(--muted);">No members found.</p>'}</div>`;
    container.querySelectorAll('.member-poster-photo').forEach((image) => {
      image.addEventListener('error', () => {
        image.style.display = 'none';
        image.nextElementSibling.style.display = 'flex';
      }, { once: true });
    });
  }

  container.addEventListener('click', (event) => {
    const categoryButton = event.target.closest('[data-committee-category]');
    if (categoryButton) {
      renderCategory(categoryButton.dataset.committeeCategory);
      return;
    }
    if (event.target.closest('[data-committee-back]')) renderCategory();
  });

  renderCategory();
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
    const upcoming = events
      .filter((event) => (event.endDate ? new Date(event.endDate) : new Date(new Date(event.date).getTime() + 60 * 60 * 1000)) >= new Date())
      .sort((left, right) => new Date(left.date) - new Date(right.date));
    if (!upcoming.length) return;
    root.innerHTML = `<div><p class="section-kicker">EVENT CALENDAR</p><h3>Plan your next game</h3></div><div class="calendar-event-list">${upcoming.slice(0, 4).map((event) => `<span class="calendar-event"><strong>${new Date(event.date).toLocaleDateString(undefined, { day: '2-digit', month: 'short' })}</strong>${escapeHtml(event.category)}${event.location ? ` · ${escapeHtml(event.location)}` : ''}</span>`).join('')}</div>`;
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
