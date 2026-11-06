(function initializeAdminDashboard() {
  const sessionKey = 'sportsync-session';
  const viewRoot = document.querySelector('#adminView');
  const titleRoot = document.querySelector('#adminTitle');
  const nameRoot = document.querySelector('#adminName');
  const session = (() => { try { return JSON.parse(localStorage.getItem(sessionKey)); } catch (_error) { return null; } })();
  const viewTitles = {
    dashboard: 'Dashboard overview', members: 'Member approvals', registrations: 'Event registrations',
    committee: 'Executive committee', events: 'Events', notices: 'Notices', gallery: 'Gallery management',
    achievements: 'Club achievements', logins: 'Login history', activity: 'Activity logs', exports: 'Excel exports'
  };

  function escapeHtml(value = '') {
    return String(value).replace(/[&<>'"]/g, (character) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
    })[character]);
  }
  function showToast(message) {
    const toast = document.querySelector('.toast');
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove('show'), 4000);
  }
  function date(value) { return value ? new Date(value).toLocaleString() : '—'; }
  function dateInput(value) {
    const parsed = value ? new Date(value) : null;
    return parsed && !Number.isNaN(parsed.valueOf()) ? parsed.toISOString().slice(0, 10) : '';
  }
  function dateTimeInput(value) {
    const parsed = value ? new Date(value) : null;
    if (!parsed || Number.isNaN(parsed.valueOf())) return '';
    const pad = (part) => String(part).padStart(2, '0');
    return `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getDate())}T${pad(parsed.getHours())}:${pad(parsed.getMinutes())}`;
  }
  function normalizeEventDateTimes(formData) {
    ['date', 'endDate'].forEach((field) => {
      const value = formData.get(field);
      if (value) formData.set(field, new Date(value).toISOString());
    });
    return formData;
  }
  function emptyState(message) { return `<p class="muted-copy">${escapeHtml(message)}</p>`; }
  function formatImage(url, label) {
    return url
      ? `<img class="committee-thumb" src="${escapeHtml(url)}" alt="${escapeHtml(label)}" />`
      : '<span class="committee-thumb" aria-hidden="true"></span>';
  }
  function statusPill(status) {
    return `<span class="status-pill ${escapeHtml(status).toLowerCase()}">${escapeHtml(status)}</span>`;
  }
  async function request(path, options = {}) {
    const response = await fetch(`/api${path}`, {
      ...options,
      headers: { Authorization: `Bearer ${session.token}`, ...(options.headers || {}) }
    });
    const data = response.headers.get('content-type')?.includes('application/json') ? await response.json() : null;
    if (!response.ok) throw new Error(data?.message || 'Request failed.');
    return data;
  }
  function formDataWithoutEmptyFile(form, fieldName) {
    const formData = new FormData(form);
    const file = formData.get(fieldName);
    if (file instanceof File && !file.size) formData.delete(fieldName);
    return formData;
  }

  function renderChart(id, type, data, color = '#0d6efd') {
    const root = document.querySelector(`#${id}`);
    if (!root) return;
    if (!window.React || !window.ReactDOM || !window.Recharts) {
      root.innerHTML = '<p class="empty-chart">Chart library is unavailable.</p>';
      return;
    }
    if (!data.length) {
      root.innerHTML = '<p class="empty-chart">No data available yet.</p>';
      return;
    }
    const h = React.createElement;
    const { ResponsiveContainer, LineChart, BarChart, Line, Bar, CartesianGrid, XAxis, YAxis, Tooltip } = Recharts;
    const chart = type === 'line'
      ? h(LineChart, { data, margin: { top: 5, right: 8, bottom: 5, left: -22 } },
        h(CartesianGrid, { stroke: '#edf0f5', strokeDasharray: '3 3' }),
        h(XAxis, { dataKey: 'name', fontSize: 10, tickLine: false, axisLine: false }),
        h(YAxis, { allowDecimals: false, fontSize: 10, tickLine: false, axisLine: false }),
        h(Tooltip, null), h(Line, { type: 'monotone', dataKey: 'value', stroke: color, strokeWidth: 3, dot: false }))
      : h(BarChart, { data, margin: { top: 5, right: 8, bottom: 5, left: -22 } },
        h(CartesianGrid, { stroke: '#edf0f5', strokeDasharray: '3 3' }),
        h(XAxis, { dataKey: 'name', fontSize: 10, tickLine: false, axisLine: false, interval: 0 }),
        h(YAxis, { allowDecimals: false, fontSize: 10, tickLine: false, axisLine: false }),
        h(Tooltip, null), h(Bar, { dataKey: 'value', fill: color, radius: [4, 4, 0, 0] }));
    ReactDOM.createRoot(root).render(h(ResponsiveContainer, { width: '100%', height: '100%' }, chart));
  }

  async function showDashboard() {
    const data = await request('/admin/dashboard');
    const cards = [
      ['Total Members', data.statistics.totalMembers], ['Pending Members', data.statistics.pendingMembers],
      ['Approved Members', data.statistics.approvedMembers], ['Total Events', data.statistics.totalEvents],
      ['Total Registrations', data.statistics.totalRegistrations], ['Gallery Images', data.statistics.galleryImages],
      ['Executive Members', data.statistics.executiveMembers], ['Achievements', data.statistics.achievementCount],
      ["Today's Logins", data.statistics.todayLogins], ['Total Logins', data.statistics.totalLogins]
    ];
    viewRoot.innerHTML = `
      <div class="statistics-grid">${cards.map(([label, value]) => `<article class="stat-card"><span>${label}</span><b>${value}</b></article>`).join('')}</div>
      <div class="chart-grid">
        <article class="chart-card"><h2>Monthly registrations</h2><div class="chart-box" id="registrationsChart"></div></article>
        <article class="chart-card"><h2>Monthly logins</h2><div class="chart-box" id="loginsChart"></div></article>
        <article class="chart-card"><h2>Department-wise members</h2><div class="chart-box" id="departmentsChart"></div></article>
        <article class="chart-card"><h2>Event-wise participation</h2><div class="chart-box" id="participationChart"></div></article>
      </div>`;
    renderChart('registrationsChart', 'line', data.charts.monthlyRegistrations);
    renderChart('loginsChart', 'line', data.charts.monthlyLogins, '#17345f');
    renderChart('departmentsChart', 'bar', data.charts.departmentMembers, '#0d6efd');
    renderChart('participationChart', 'bar', data.charts.eventParticipation, '#17345f');
  }

  function memberRow(user) {
    return `<tr>
      <td>${escapeHtml(user.name)}<br /><small>${escapeHtml(user.email)}</small></td>
      <td>${escapeHtml(user.studentId)}</td><td>${escapeHtml(user.department)}</td><td>${escapeHtml(user.phone)}</td>
      <td>${date(user.joinedAt)}</td><td>${statusPill(user.status)}</td>
      <td><select aria-label="Role for ${escapeHtml(user.name)}" data-member-role="${user._id}">
        <option value="member"${user.role === 'member' ? ' selected' : ''}>Student / Member</option>
        <option value="teacher"${user.role === 'teacher' ? ' selected' : ''}>Teacher / Organizer</option>
      </select></td>
      <td><div class="table-actions">
        ${user.role === 'member' && user.status !== 'Approved' ? `<button data-member-id="${user._id}" data-member-status="Approved">Approve</button>` : ''}
        ${user.role === 'member' && user.status !== 'Rejected' ? `<button class="danger" data-member-id="${user._id}" data-member-status="Rejected">Reject</button>` : ''}
      </div></td>
    </tr>`;
  }
  async function showMembers() {
    const { users } = await request('/admin/users');
    viewRoot.innerHTML = `<section class="data-panel"><div class="view-toolbar"><h2>Members and organizers</h2><input id="memberSearch" type="search" placeholder="Search name, ID, or department" /></div><div class="table-wrap"><table class="admin-table"><thead><tr><th>Name</th><th>Student ID</th><th>Department</th><th>Contact</th><th>Registered</th><th>Status</th><th>Role</th><th>Action</th></tr></thead><tbody id="membersTable">${users.map(memberRow).join('')}</tbody></table></div></section>`;
    document.querySelector('#memberSearch').addEventListener('input', (event) => {
      const query = event.target.value.toLowerCase();
      document.querySelectorAll('#membersTable tr').forEach((row) => { row.hidden = !row.textContent.toLowerCase().includes(query); });
    });
    viewRoot.querySelectorAll('[data-member-status]').forEach((button) => button.addEventListener('click', async () => {
      try {
        await request(`/admin/users/${button.dataset.memberId}/status`, {
          method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: button.dataset.memberStatus })
        });
        showToast('Member status updated.');
        showMembers();
      } catch (error) { showToast(error.message); }
    }));
    viewRoot.querySelectorAll('[data-member-role]').forEach((select) => select.addEventListener('change', async () => {
      try {
        await request(`/admin/users/${select.dataset.memberRole}/role`, {
          method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: select.value })
        });
        showToast('User role updated.');
        showMembers();
      } catch (error) {
        showToast(error.message);
        showMembers();
      }
    }));
  }

  function registrationSelect(field, values, selected, id) {
    return `<select aria-label="${field}" data-registration-id="${id}" data-registration-field="${field}">${values.map((value) => `<option${value === selected ? ' selected' : ''}${value === 'Waitlisted' && value !== selected ? ' disabled' : ''}>${value}</option>`).join('')}</select>`;
  }
  async function showRegistrations() {
    const { registrations } = await request('/registrations?limit=100');
    viewRoot.innerHTML = `<section class="data-panel"><div class="view-toolbar"><h2>Event registrations</h2>${session.user.role === 'admin' ? '<button class="tiny-button" data-export="registrations">Export Excel</button>' : ''}</div><div class="table-wrap"><table class="admin-table"><thead><tr><th>Student</th><th>Student ID</th><th>Department</th><th>Phone</th><th>Event</th><th>Registered</th><th>Registration</th><th>Participation</th></tr></thead><tbody>${registrations.map((item) => `<tr><td>${escapeHtml(item.studentName)}</td><td>${escapeHtml(item.studentId)}</td><td>${escapeHtml(item.department)}</td><td>${escapeHtml(item.phone)}</td><td>${escapeHtml(item.eventName)}</td><td>${date(item.registrationDate)}</td><td>${registrationSelect('registrationStatus', ['Pending', 'Confirmed', 'Waitlisted', 'Cancelled'], item.registrationStatus, item._id)}</td><td>${registrationSelect('participationStatus', ['Not marked', 'Participated', 'Absent'], item.participationStatus, item._id)}</td></tr>`).join('')}</tbody></table></div></section>`;
    viewRoot.querySelectorAll('[data-registration-id]').forEach((select) => select.addEventListener('change', async () => {
      try {
        await request(`/registrations/${select.dataset.registrationId}`, {
          method: 'PATCH', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ [select.dataset.registrationField]: select.value })
        });
        showToast('Registration updated.');
        await showRegistrations();
      } catch (error) { showToast(error.message); showRegistrations(); }
    }));
    bindExportButtons();
  }

  function committeeForm(member = {}) {
    const categories = ['Patrons', 'Advisors', 'Executive Committee'];
    const selectedCategory = member.category || 'Executive Committee';
    return `<form id="committeeForm" class="admin-form" enctype="multipart/form-data" data-id="${member._id || ''}">
      <h2>${member._id ? 'Edit member' : 'Add executive member'}</h2>
      <label>Photo<input name="photo" type="file" accept="image/*" ${member._id ? '' : 'required'} /></label>
      <label>Category<select name="category" required>${categories.map((category) => `<option value="${category}" ${selectedCategory === category ? 'selected' : ''}>${category}</option>`).join('')}</select></label>
      <label>Full name<input name="fullName" required value="${escapeHtml(member.fullName || '')}" /></label>
      <label>Position<input name="position" required value="${escapeHtml(member.position || '')}" /></label>
      <div class="form-grid"><label>Department<input name="department" required value="${escapeHtml(member.department || '')}" /></label><label>Student ID<input name="studentId" required value="${escapeHtml(member.studentId || '')}" /></label><label>Phone number<input name="phoneNumber" required value="${escapeHtml(member.phoneNumber || '')}" /></label><label>Email<input name="email" type="email" required value="${escapeHtml(member.email || '')}" /></label></div>
      <label>Facebook link<input name="facebookLink" type="url" value="${escapeHtml(member.facebookLink || '')}" /></label>
      <label>LinkedIn link<input name="linkedInLink" type="url" value="${escapeHtml(member.linkedInLink || '')}" /></label>
      <label>Short bio<textarea name="shortBio">${escapeHtml(member.shortBio || '')}</textarea></label>
      <label>Sort order<input name="sortOrder" type="number" value="${escapeHtml(member.sortOrder ?? 0)}" /></label>
      <div class="form-actions"><button class="button" type="submit">${member._id ? 'Save changes' : 'Add member'}</button>${member._id ? '<button class="button" type="button" data-cancel-edit>Cancel</button>' : ''}</div>
    </form>`;
  }
  async function showCommittee(editId) {
    const { members } = await request('/committee');
    const editing = members.find((member) => member._id === editId);
    viewRoot.innerHTML = `<div class="admin-split">${committeeForm(editing)}<section class="data-panel"><div class="view-toolbar"><h2>Executive members</h2><button class="tiny-button" data-export="committee">Export Excel</button></div>${members.length ? members.map((member) => `<article class="committee-item">${formatImage(member.photo?.url, member.fullName)}<div><b>${escapeHtml(member.fullName)}</b><span>${escapeHtml(member.position)} · ${escapeHtml(member.department)}</span></div><div class="table-actions"><button class="neutral" data-edit-committee="${member._id}">Edit</button><button class="danger" data-delete-committee="${member._id}">Delete</button></div></article>`).join('') : emptyState('No executive members have been added yet.')}</section></div>`;
    const form = document.querySelector('#committeeForm');
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const id = form.dataset.id;
      try {
        await request(`/committee${id ? `/${id}` : ''}`, { method: id ? 'PATCH' : 'POST', body: formDataWithoutEmptyFile(form, 'photo') });
        showToast(`Committee member ${id ? 'updated' : 'created'}.`);
        showCommittee();
      } catch (error) { showToast(error.message); }
    });
    viewRoot.querySelectorAll('[data-edit-committee]').forEach((button) => button.addEventListener('click', () => showCommittee(button.dataset.editCommittee)));
    viewRoot.querySelectorAll('[data-delete-committee]').forEach((button) => button.addEventListener('click', async () => {
      if (!window.confirm('Delete this committee member?')) return;
      try { await request(`/committee/${button.dataset.deleteCommittee}`, { method: 'DELETE' }); showToast('Committee member deleted.'); showCommittee(); } catch (error) { showToast(error.message); }
    }));
    form.querySelector('[data-cancel-edit]')?.addEventListener('click', () => showCommittee());
    bindExportButtons();
  }

  function eventForm(item = {}) {
    const statuses = ['Open', 'Draft', 'Closed', 'Completed'];
    return `<form id="eventForm" class="admin-form" enctype="multipart/form-data" data-id="${item._id || ''}">
      <h2>${item._id ? 'Edit event' : 'Create event'}</h2>
      <label>Event name<input name="name" required value="${escapeHtml(item.name || '')}" /></label>
      <label>Description<textarea name="description" required>${escapeHtml(item.description || '')}</textarea></label>
      <div class="form-grid"><label>Start date and time<input name="date" type="datetime-local" required value="${dateTimeInput(item.date)}" /></label><label>End date and time<input name="endDate" type="datetime-local" value="${dateTimeInput(item.endDate)}" /></label><label>Category<input name="category" required placeholder="Football" value="${escapeHtml(item.category || '')}" /></label><label>Capacity<input name="capacity" type="number" min="1" value="${escapeHtml(item.capacity || 100)}" /></label><label>Location<input name="location" value="${escapeHtml(item.location || '')}" /></label><label>Status<select name="status">${statuses.map((status) => `<option${(item.status || 'Open') === status ? ' selected' : ''}>${status}</option>`).join('')}</select></label></div>
      <label>Cover image <small>(optional)</small><input name="coverImage" type="file" accept="image/*" /></label>
      <div class="form-actions"><button class="button" type="submit">${item._id ? 'Save changes' : 'Create event'}</button>${item._id ? '<button class="button" type="button" data-cancel-edit>Cancel</button>' : ''}</div>
    </form>`;
  }
  async function showEventManager(editId) {
    const { events } = await request('/events');
    const manageableEvents = isTeacher ? events.filter((event) => String(event.createdBy) === String(session.user._id)) : events;
    const editing = manageableEvents.find((event) => event._id === editId);
    viewRoot.innerHTML = `<div class="admin-split">${eventForm(editing)}<section class="data-panel"><div class="view-toolbar"><h2>Events</h2>${!isTeacher ? '<button class="tiny-button" data-export="events">Export Excel</button>' : ''}</div>${manageableEvents.length ? manageableEvents.map((event) => `<article class="committee-item">${formatImage(event.coverImage?.url, event.name)}<div><b>${escapeHtml(event.name)}</b><span>${escapeHtml(event.category)} · ${date(event.date)} · ${escapeHtml(event.status)}</span></div><div class="table-actions"><button class="neutral" data-edit-event="${event._id}">Edit</button><button class="danger" data-delete-event="${event._id}">Delete</button></div></article>`).join('') : emptyState('No events have been created yet.')}</section></div>`;
    const form = document.querySelector('#eventForm');
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const id = form.dataset.id;
      try {
        await request(`/events${id ? `/${id}` : ''}`, { method: id ? 'PATCH' : 'POST', body: normalizeEventDateTimes(formDataWithoutEmptyFile(form, 'coverImage')) });
        showToast(`Event ${id ? 'updated' : 'created'}.`);
        showEventManager();
      } catch (error) { showToast(error.message); }
    });
    viewRoot.querySelectorAll('[data-edit-event]').forEach((button) => button.addEventListener('click', () => showEventManager(button.dataset.editEvent)));
    viewRoot.querySelectorAll('[data-delete-event]').forEach((button) => button.addEventListener('click', async () => {
      if (!window.confirm('Delete this event?')) return;
      try { await request(`/events/${button.dataset.deleteEvent}`, { method: 'DELETE' }); showToast('Event deleted.'); showEventManager(); } catch (error) { showToast(error.message); }
    }));
    form.querySelector('[data-cancel-edit]')?.addEventListener('click', () => showEventManager());
    bindExportButtons();
  }

  function noticeForm(item = {}) {
    return `<form id="noticeForm" class="admin-form" data-id="${item._id || ''}">
      <h2>${item._id ? 'Edit notice' : 'Create notice'}</h2>
      <label>Title<input name="title" required value="${escapeHtml(item.title || '')}" /></label>
      <label>Category<input name="category" required value="${escapeHtml(item.category || 'Club Update')}" /></label>
      <label>Notice text<textarea name="text" required>${escapeHtml(item.text || '')}</textarea></label>
      <label>Published date<input name="publishedDate" type="date" value="${dateInput(item.publishedDate)}" /></label>
      <div class="form-actions"><button class="button" type="submit">${item._id ? 'Save changes' : 'Publish notice'}</button>${item._id ? '<button class="button" type="button" data-cancel-edit>Cancel</button>' : ''}</div>
    </form>`;
  }
  async function showNoticeManager(editId) {
    const { notices } = await request('/notices');
    const editing = notices.find((notice) => notice._id === editId);
    viewRoot.innerHTML = `<div class="admin-split">${noticeForm(editing)}<section class="data-panel"><div class="view-toolbar"><h2>Notices</h2><button class="tiny-button" data-export="notices">Export Excel</button></div>${notices.length ? notices.map((notice) => `<article class="committee-item"><span class="committee-thumb" aria-hidden="true"></span><div><b>${escapeHtml(notice.title)}</b><span>${escapeHtml(notice.category)} · ${date(notice.publishedDate)}</span></div><div class="table-actions"><button class="neutral" data-edit-notice="${notice._id}">Edit</button><button class="danger" data-delete-notice="${notice._id}">Delete</button></div></article>`).join('') : emptyState('No notices have been published yet.')}</section></div>`;
    const form = document.querySelector('#noticeForm');
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const id = form.dataset.id;
      const payload = Object.fromEntries(new FormData(form));
      if (!payload.publishedDate) delete payload.publishedDate;
      try {
        await request(`/notices${id ? `/${id}` : ''}`, { method: id ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        showToast(`Notice ${id ? 'updated' : 'published'}.`);
        showNoticeManager();
      } catch (error) { showToast(error.message); }
    });
    viewRoot.querySelectorAll('[data-edit-notice]').forEach((button) => button.addEventListener('click', () => showNoticeManager(button.dataset.editNotice)));
    viewRoot.querySelectorAll('[data-delete-notice]').forEach((button) => button.addEventListener('click', async () => {
      if (!window.confirm('Delete this notice?')) return;
      try { await request(`/notices/${button.dataset.deleteNotice}`, { method: 'DELETE' }); showToast('Notice deleted.'); showNoticeManager(); } catch (error) { showToast(error.message); }
    }));
    form.querySelector('[data-cancel-edit]')?.addEventListener('click', () => showNoticeManager());
    bindExportButtons();
  }

  function galleryForm(item = {}) {
    return `<form id="galleryForm" class="admin-form" enctype="multipart/form-data" data-id="${item._id || ''}">
      <h2>${item._id ? 'Edit gallery record' : 'Upload gallery images'}</h2>
      <label>Event name<input name="eventName" required value="${escapeHtml(item.eventName || '')}" /></label>
      <label>Event description<textarea name="eventDescription">${escapeHtml(item.eventDescription || '')}</textarea></label>
      <div class="form-grid"><label>Event date<input name="eventDate" type="date" required value="${dateInput(item.eventDate)}" /></label><label>Category<input name="category" required placeholder="Cricket" value="${escapeHtml(item.category || '')}" /></label></div>
      <label>Images ${item._id ? '<small>(optional; adds images)</small>' : ''}<input name="images" type="file" accept="image/*" multiple ${item._id ? '' : 'required'} /></label>
      <div class="form-actions"><button class="button" type="submit">${item._id ? 'Save changes' : 'Upload images'}</button>${item._id ? '<button class="button" type="button" data-cancel-edit>Cancel</button>' : ''}</div>
    </form>`;
  }
  async function showGalleryManager(editId) {
    const { gallery } = await request('/gallery');
    const editing = gallery.find((item) => item._id === editId);
    viewRoot.innerHTML = `<div class="admin-split">${galleryForm(editing)}<section class="data-panel"><div class="view-toolbar"><h2>Gallery records</h2><button class="tiny-button" data-export="gallery">Export Excel</button></div>${gallery.length ? gallery.map((item) => `<article class="committee-item">${formatImage(item.images[0]?.url, item.eventName)}<div><b>${escapeHtml(item.eventName)}</b><span>${escapeHtml(item.category)} · ${item.images.length} image(s) · ${date(item.eventDate)}</span></div><div class="table-actions"><button class="neutral" data-edit-gallery="${item._id}">Edit</button><button class="danger" data-delete-gallery="${item._id}">Delete</button></div></article>`).join('') : emptyState('No gallery records have been added yet.')}</section></div>`;
    const form = document.querySelector('#galleryForm');
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const id = form.dataset.id;
      try {
        await request(`/gallery${id ? `/${id}` : ''}`, { method: id ? 'PATCH' : 'POST', body: formDataWithoutEmptyFile(form, 'images') });
        showToast(`Gallery record ${id ? 'updated' : 'uploaded'}.`);
        showGalleryManager();
      } catch (error) { showToast(error.message); }
    });
    viewRoot.querySelectorAll('[data-edit-gallery]').forEach((button) => button.addEventListener('click', () => showGalleryManager(button.dataset.editGallery)));
    viewRoot.querySelectorAll('[data-delete-gallery]').forEach((button) => button.addEventListener('click', async () => {
      if (!window.confirm('Delete this gallery record and its images?')) return;
      try { await request(`/gallery/${button.dataset.deleteGallery}`, { method: 'DELETE' }); showToast('Gallery record deleted.'); showGalleryManager(); } catch (error) { showToast(error.message); }
    }));
    form.querySelector('[data-cancel-edit]')?.addEventListener('click', () => showGalleryManager());
    bindExportButtons();
  }

  function achievementForm(item = {}) {
    return `<form id="achievementForm" class="admin-form" enctype="multipart/form-data" data-id="${item._id || ''}">
      <h2>${item._id ? 'Edit achievement' : 'Add club achievement'}</h2>
      <label>Title<input name="title" required value="${escapeHtml(item.title || '')}" /></label>
      <label>Summary<textarea name="summary" required>${escapeHtml(item.summary || '')}</textarea></label>
      <div class="form-grid"><label>Sport<input name="sport" required value="${escapeHtml(item.sport || '')}" placeholder="Football" /></label><label>Award level<input name="awardLevel" required value="${escapeHtml(item.awardLevel || 'Club Achievement')}" /></label><label>Achievement date<input name="achievedOn" type="date" value="${dateInput(item.achievedOn)}" /></label><label>Image <small>(optional)</small><input name="image" type="file" accept="image/*" /></label></div>
      <div class="form-actions"><button class="button" type="submit">${item._id ? 'Save changes' : 'Publish achievement'}</button>${item._id ? '<button class="button" type="button" data-cancel-edit>Cancel</button>' : ''}</div>
    </form>`;
  }
  async function showAchievements(editId) {
    const { achievements } = await request('/achievements');
    const editing = achievements.find((achievement) => achievement._id === editId);
    viewRoot.innerHTML = `<div class="admin-split">${achievementForm(editing)}<section class="data-panel"><div class="view-toolbar"><h2>Published achievements</h2><button class="tiny-button" data-export="achievements">Export Excel</button></div>${achievements.length ? achievements.map((item) => `<article class="committee-item">${formatImage(item.image?.url, item.title)}<div><b>${escapeHtml(item.title)}</b><span>${escapeHtml(item.sport)} · ${escapeHtml(item.awardLevel)} · ${date(item.achievedOn)}</span></div><div class="table-actions"><button class="neutral" data-edit-achievement="${item._id}">Edit</button><button class="danger" data-delete-achievement="${item._id}">Delete</button></div></article>`).join('') : emptyState('No achievements have been published yet.')}</section></div>`;
    const form = document.querySelector('#achievementForm');
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const id = form.dataset.id;
      try {
        await request(`/achievements${id ? `/${id}` : ''}`, { method: id ? 'PATCH' : 'POST', body: formDataWithoutEmptyFile(form, 'image') });
        showToast(`Achievement ${id ? 'updated' : 'published'}.`);
        showAchievements();
      } catch (error) { showToast(error.message); }
    });
    viewRoot.querySelectorAll('[data-edit-achievement]').forEach((button) => button.addEventListener('click', () => showAchievements(button.dataset.editAchievement)));
    viewRoot.querySelectorAll('[data-delete-achievement]').forEach((button) => button.addEventListener('click', async () => {
      if (!window.confirm('Delete this achievement?')) return;
      try { await request(`/achievements/${button.dataset.deleteAchievement}`, { method: 'DELETE' }); showToast('Achievement deleted.'); showAchievements(); } catch (error) { showToast(error.message); }
    }));
    form.querySelector('[data-cancel-edit]')?.addEventListener('click', () => showAchievements());
    bindExportButtons();
  }

  async function showSimpleData(view) {
    const data = await request(view === 'logins' ? '/admin/login-history' : '/admin/activity-logs');
    const list = view === 'logins' ? data.logins : data.logs;
    const itemSummary = (item) => view === 'logins'
      ? `<b>${escapeHtml(item.userName)} · ${escapeHtml(item.studentId)}</b><span>${date(item.loginTime)} · ${escapeHtml(item.browser)} · ${escapeHtml(item.operatingSystem)} · ${escapeHtml(item.ipAddress)}</span>`
      : `<b>${escapeHtml(item.action)}${item.actor?.name ? ` · ${escapeHtml(item.actor.name)}` : ''}</b><span>${escapeHtml(item.details || item.entityType)} · ${date(item.createdAt)}</span>`;
    viewRoot.innerHTML = `<section class="data-panel"><div class="view-toolbar"><h2>${viewTitles[view]}</h2>${view === 'logins' ? '<button class="tiny-button" data-export="logins">Export Excel</button>' : ''}</div>${list.length ? list.map((item) => `<article class="activity-item">${itemSummary(item)}</article>`).join('') : emptyState('No records yet.')}</section>`;
    bindExportButtons();
  }
  function showExports() {
    const exports = [['Users', 'users'], ['Members', 'members'], ['Event Registrations', 'registrations'], ['Login History', 'logins'], ['Executive Committee', 'committee'], ['Events', 'events'], ['Notices', 'notices'], ['Gallery', 'gallery'], ['Achievements', 'achievements']];
    viewRoot.innerHTML = `<section class="data-panel"><div class="view-toolbar"><h2>Excel exports</h2><p class="muted-copy">Download current records as Excel workbooks.</p></div><div class="export-grid">${exports.map(([label, type]) => `<article class="export-card"><b>${label}</b><button class="tiny-button" data-export="${type}">Download .xlsx</button></article>`).join('')}</div></section>`;
    bindExportButtons();
  }
  function bindExportButtons() {
    viewRoot.querySelectorAll('[data-export]').forEach((button) => button.addEventListener('click', () => downloadExport(button.dataset.export)));
  }
  async function downloadExport(type) {
    try {
      const response = await fetch(`/api/admin/exports/${type}`, { headers: { Authorization: `Bearer ${session.token}` } });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Export failed.');
      }
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement('a');
      link.href = url;
      link.download = `sportsync-${type}.xlsx`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) { showToast(error.message); }
  }
  async function changeView(view) {
    titleRoot.textContent = viewTitles[view];
    viewRoot.innerHTML = '<div class="dashboard-skeleton"><span></span><span></span><span></span></div>';
    try {
      if (view === 'dashboard') await showDashboard();
      else if (view === 'members') await showMembers();
      else if (view === 'registrations') await showRegistrations();
      else if (view === 'committee') await showCommittee();
      else if (view === 'events') await showEventManager();
      else if (view === 'notices') await showNoticeManager();
      else if (view === 'gallery') await showGalleryManager();
      else if (view === 'achievements') await showAchievements();
      else if (view === 'exports') showExports();
      else await showSimpleData(view);
    } catch (error) {
      viewRoot.innerHTML = `<section class="data-panel"><h2>Unable to load this view</h2><p class="muted-copy">${escapeHtml(error.message)}</p></section>`;
    }
  }

  if (!session?.token || !['admin', 'teacher'].includes(session.user?.role)) { window.location.replace('index.html'); return; }
  const isTeacher = session.user.role === 'teacher';
  if (isTeacher) {
    document.querySelector('#dashboardRole').textContent = 'TEACHER / ORGANIZER';
    document.querySelectorAll('#adminNav button').forEach((button) => {
      button.hidden = !['events', 'registrations'].includes(button.dataset.view);
    });
  }
  nameRoot.textContent = session.user.name;
  document.querySelector('#adminLogout').addEventListener('click', () => {
    localStorage.removeItem(sessionKey);
    window.location.replace('index.html');
  });
  document.querySelectorAll('#adminNav button').forEach((button) => button.addEventListener('click', () => {
    document.querySelectorAll('#adminNav button').forEach((item) => item.classList.toggle('is-active', item === button));
    changeView(button.dataset.view);
  }));
  request('/auth/me').then(({ user }) => {
    if (!['admin', 'teacher'].includes(user.role)) throw new Error('Administrator or teacher access is required.');
    nameRoot.textContent = user.name;
    changeView(isTeacher ? 'events' : 'dashboard');
  }).catch(() => {
    localStorage.removeItem(sessionKey);
    window.location.replace('index.html');
  });
})();
