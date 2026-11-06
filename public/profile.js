(function initializeProfile() {
  const sessionKey = 'sportsync-session';
  const root = document.querySelector('#profilePage');
  const logoutButton = document.querySelector('#logoutButton');
  const session = (() => { try { return JSON.parse(localStorage.getItem(sessionKey)); } catch (_error) { return null; } })();

  function escapeHtml(value = '') {
    return String(value).replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[character]);
  }

  async function request(path, options = {}) {
    const response = await fetch(`/api${path}`, { ...options, headers: { Authorization: `Bearer ${session.token}`, ...(options.headers || {}) } });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Request failed.');
    return data;
  }

  function render(user) {
    const photo = user.profilePhoto?.url || `https://ui-avatars.com/api/?background=172a47&color=fff&name=${encodeURIComponent(user.name)}`;
    root.innerHTML = `
      <section class="profile-hero">
        <div class="profile-photo"><img src="${escapeHtml(photo)}" alt="${escapeHtml(user.name)}" /></div>
        <div><p class="section-kicker">MEMBER PROFILE</p><h1>${escapeHtml(user.name)}</h1><span class="profile-status">${escapeHtml(user.status)}</span></div>
      </section>
      <section class="profile-layout">
        <article class="profile-card profile-details"><div class="card-heading"><h2>My details</h2><button class="button small-button" data-toggle="edit">Edit profile</button></div>
          <dl><div><dt>Email</dt><dd>${escapeHtml(user.email)}</dd></div><div><dt>Phone</dt><dd>${escapeHtml(user.phone)}</dd></div><div><dt>Student ID</dt><dd>${escapeHtml(user.studentId)}</dd></div><div><dt>Department</dt><dd>${escapeHtml(user.department)}</dd></div><div><dt>Batch</dt><dd>${escapeHtml(user.batch)}</dd></div><div><dt>Session</dt><dd>${escapeHtml(user.session)}</dd></div><div><dt>Joined date</dt><dd>${new Date(user.joinedAt).toLocaleDateString()}</dd></div></dl>
          <form id="profileForm" class="profile-form" enctype="multipart/form-data"><div class="form-grid"><label>Full name<input name="name" required value="${escapeHtml(user.name)}" /></label><label>Phone<input name="phone" required value="${escapeHtml(user.phone)}" /></label><label>Department<input name="department" required value="${escapeHtml(user.department)}" /></label><label>Batch<input name="batch" required value="${escapeHtml(user.batch)}" /></label><label>Session<input name="session" required value="${escapeHtml(user.session)}" /></label><label>Gender<select name="gender"><option value="">Prefer not to say</option>${['Female', 'Male', 'Non-binary'].map((option) => `<option ${user.gender === option ? 'selected' : ''}>${option}</option>`).join('')}</select></label><label>Profile photo<input name="profilePhoto" type="file" accept="image/*" /></label></div><button class="button" type="submit">Save changes</button></form>
        </article>
        <aside class="profile-card"><h2>Account security</h2><p>Use a unique password to help keep your membership account secure.</p><form id="passwordForm"><label>Current password<input name="currentPassword" type="password" required /></label><label>New password<input name="newPassword" type="password" minlength="8" required /></label><button class="button" type="submit">Change password</button></form></aside>
      </section>
      <section class="profile-card event-history"><h2>Registered events</h2><div id="registeredEvents"><p class="muted-copy">Loading your event registrations…</p></div></section>
      <section class="profile-card event-history"><h2>Notifications</h2><div id="notifications"><p class="muted-copy">Loading notifications…</p></div></section>`;

    root.querySelector('[data-toggle="edit"]').addEventListener('click', () => root.querySelector('.profile-details').classList.toggle('is-editing'));
    root.querySelector('#profileForm').addEventListener('submit', saveProfile);
    root.querySelector('#passwordForm').addEventListener('submit', changePassword);
  }

  async function saveProfile(event) {
    event.preventDefault();
    const submit = event.currentTarget.querySelector('button');
    submit.disabled = true;
    try {
      const data = await request('/auth/profile', { method: 'PATCH', body: new FormData(event.currentTarget) });
      localStorage.setItem(sessionKey, JSON.stringify({ ...session, user: data.user }));
      render(data.user);
      showToast('Profile updated successfully.');
    } catch (error) { showToast(error.message); }
    finally { submit.disabled = false; }
  }

  async function changePassword(event) {
    event.preventDefault();
    try {
      const data = await request('/auth/change-password', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))) });
      event.currentTarget.reset();
      showToast(data.message);
    } catch (error) { showToast(error.message); }
  }

  async function loadSupportingData() {
    try {
      const [events, notifications] = await Promise.all([request('/registrations/mine').catch(() => ({ registrations: [] })), request('/auth/notifications')]);
      const eventRoot = document.querySelector('#registeredEvents');
      eventRoot.innerHTML = events.registrations?.length ? events.registrations.map((item) => `<article class="history-row"><b>${escapeHtml(item.eventName)}</b><span>${new Date(item.registrationDate).toLocaleDateString()} · Registration: ${escapeHtml(item.registrationStatus)} · Attendance: ${escapeHtml(item.participationStatus)}</span></article>`).join('') : '<p class="muted-copy">You have not registered for an event yet.</p>';
      const notificationRoot = document.querySelector('#notifications');
      notificationRoot.innerHTML = notifications.notifications.length ? notifications.notifications.map((item) => `<article class="history-row"><b>${escapeHtml(item.title)}</b><span>${escapeHtml(item.message)}</span></article>`).join('') : '<p class="muted-copy">No notifications yet.</p>';
    } catch (error) { showToast(error.message); }
  }

  if (!session?.token) { window.location.replace('index.html'); return; }
  logoutButton?.addEventListener('click', () => { localStorage.removeItem(sessionKey); window.location.replace('index.html'); });
  request('/auth/me').then(({ user }) => { render(user); loadSupportingData(); }).catch(() => { localStorage.removeItem(sessionKey); window.location.replace('index.html'); });
})();
