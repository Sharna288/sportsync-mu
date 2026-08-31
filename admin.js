(function initializeAdminDashboard() {
  const sessionKey = 'sportsync-session';
  const viewRoot = document.querySelector('#adminView');
  const titleRoot = document.querySelector('#adminTitle');
  const nameRoot = document.querySelector('#adminName');
  const session = (() => { try { return JSON.parse(localStorage.getItem(sessionKey)); } catch (_error) { return null; } })();
  const viewTitles = { dashboard: 'Dashboard overview', members: 'Member approvals', registrations: 'Event registrations', committee: 'Executive committee', events: 'Events', notices: 'Notices', gallery: 'Gallery management', logins: 'Login history', activity: 'Activity logs', exports: 'Excel exports' };

  function escapeHtml(value = '') {
    return String(value).replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[character]);
  }
  function showToast(message) {
    const toast = document.querySelector('.toast');
    toast.textContent = message; toast.classList.add('show'); clearTimeout(showToast.timer); showToast.timer = setTimeout(() => toast.classList.remove('show'), 4000);
  }
  async function request(path, options = {}) {
    const response = await fetch(`/api${path}`, { ...options, headers: { Authorization: `Bearer ${session.token}`, ...(options.headers || {}) } });
    const data = response.headers.get('content-type')?.includes('application/json') ? await response.json() : null;
    if (!response.ok) throw new Error(data?.message || 'Request failed.');
    return data;
  }
  function statusPill(status) { return `<span class="status-pill ${escapeHtml(status).toLowerCase()}">${escapeHtml(status)}</span>`; }
  function date(value) { return value ? new Date(value).toLocaleString() : '—'; }
  function formatImage(url, label) { return url ? `<img class="committee-thumb" src="${escapeHtml(url)}" alt="${escapeHtml(label)}" />` : `<span class="committee-thumb"></span>`; }

  function renderChart(id, type, data, color = '#0d6efd') {
    const root = document.querySelector(`#${id}`);
    if (!root) return;
    if (!window.React || !window.ReactDOM || !window.Recharts) { root.innerHTML = '<p class="empty-chart">Chart library is unavailable.</p>'; return; }
    if (!data.length) { root.innerHTML = '<p class="empty-chart">No data available yet.</p>'; return; }
    const h = React.createElement;
    const { ResponsiveContainer, LineChart, BarChart, Line, Bar, CartesianGrid, XAxis, YAxis, Tooltip } = Recharts;
    const chart = type === 'line'
      ? h(LineChart, { data, margin: { top: 5, right: 8, bottom: 5, left: -22 } }, h(CartesianGrid, { stroke: '#edf0f5', strokeDasharray: '3 3' }), h(XAxis, { dataKey: 'name', fontSize: 10, tickLine: false, axisLine: false }), h(YAxis, { allowDecimals: false, fontSize: 10, tickLine: false, axisLine: false }), h(Tooltip, null), h(Line, { type: 'monotone', dataKey: 'value', stroke: color, strokeWidth: 3, dot: false }))
      : h(BarChart, { data, margin: { top: 5, right: 8, bottom: 5, left: -22 } }, h(CartesianGrid, { stroke: '#edf0f5', strokeDasharray: '3 3' }), h(XAxis, { dataKey: 'name', fontSize: 10, tickLine: false, axisLine: false, interval: 0 }), h(YAxis, { allowDecimals: false, fontSize: 10, tickLine: false, axisLine: false }), h(Tooltip, null), h(Bar, { dataKey: 'value', fill: color, radius: [4, 4, 0, 0] }));
    ReactDOM.createRoot(root).render(h(ResponsiveContainer, { width: '100%', height: '100%' }, chart));
  }

  async function showDashboard() {
    const data = await request('/admin/dashboard');
    const cards = [['Total Members', data.statistics.totalMembers], ['Pending Members', data.statistics.pendingMembers], ['Approved Members', data.statistics.approvedMembers], ['Total Events', data.statistics.totalEvents], ['Total Registrations', data.statistics.totalRegistrations], ['Gallery Images', data.statistics.galleryImages], ['Executive Members', data.statistics.executiveMembers], ["Today's Logins", data.statistics.todayLogins], ['Total Logins', data.statistics.totalLogins]];
    viewRoot.innerHTML = `<div class="statistics-grid">${cards.map(([label, value]) => `<article class="stat-card"><span>${label}</span><b>${value}</b></article>`).join('')}</div><div class="chart-grid"><article class="chart-card"><h2>Monthly registrations</h2><div class="chart-box" id="registrationsChart"></div></article><article class="chart-card"><h2>Monthly logins</h2><div class="chart-box" id="loginsChart"></div></article><article class="chart-card"><h2>Department-wise members</h2><div class="chart-box" id="departmentsChart"></div></article><article class="chart-card"><h2>Event-wise participation</h2><div class="chart-box" id="participationChart"></div></article></div>`;
    renderChart('registrationsChart', 'line', data.charts.monthlyRegistrations); renderChart('loginsChart', 'line', data.charts.monthlyLogins, '#17345f'); renderChart('departmentsChart', 'bar', data.charts.departmentMembers, '#0d6efd'); renderChart('participationChart', 'bar', data.charts.eventParticipation, '#17345f');
  }

  async function showMembers() {
    const { users } = await request('/admin/users');
    viewRoot.innerHTML = `<section class="data-panel"><div class="view-toolbar"><h2>Member accounts</h2><input id="memberSearch" type="search" placeholder="Search name, ID, or department" /></div><div class="table-wrap"><table class="admin-table"><thead><tr><th>Name</th><th>Student ID</th><th>Department</th><th>Contact</th><th>Registered</th><th>Status</th><th>Action</th></tr></thead><tbody id="membersTable">${users.map(memberRow).join('')}</tbody></table></div></section>`;
    document.querySelector('#memberSearch').addEventListener('input', (event) => {
      const query = event.target.value.toLowerCase(); document.querySelectorAll('#membersTable tr').forEach((row) => row.hidden = !row.textContent.toLowerCase().includes(query));
    });
    viewRoot.querySelectorAll('[data-member-status]').forEach((button) => button.addEventListener('click', async () => {
      try { await request(`/admin/users/${button.dataset.memberId}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: button.dataset.memberStatus }) }); showToast('Member status updated.'); showMembers(); } catch (error) { showToast(error.message); }
    }));
  }
  function memberRow(user) { return `<tr><td>${escapeHtml(user.name)}<br /><small>${escapeHtml(user.email)}</small></td><td>${escapeHtml(user.studentId)}</td><td>${escapeHtml(user.department)}</td><td>${escapeHtml(user.phone)}</td><td>${date(user.joinedAt)}</td><td>${statusPill(user.status)}</td><td><div class="table-actions">${user.status !== 'Approved' ? `<button data-member-id="${user._id}" data-member-status="Approved">Approve</button>` : ''}${user.status !== 'Rejected' ? `<button class="danger" data-member-id="${user._id}" data-member-status="Rejected">Reject</button>` : ''}</div></td></tr>`; }

  async function showRegistrations() {
    const { registrations } = await request('/registrations?limit=100');
    viewRoot.innerHTML = `<section class="data-panel"><div class="view-toolbar"><h2>Event registrations</h2><button class="tiny-button" data-export="registrations">Export Excel</button></div><div class="table-wrap"><table class="admin-table"><thead><tr><th>Student</th><th>Student ID</th><th>Department</th><th>Phone</th><th>Event</th><th>Registered</th><th>Registration</th><th>Participation</th></tr></thead><tbody>${registrations.map((item) => `<tr><td>${escapeHtml(item.studentName)}</td><td>${escapeHtml(item.studentId)}</td><td>${escapeHtml(item.department)}</td><td>${escapeHtml(item.phone)}</td><td>${escapeHtml(item.eventName)}</td><td>${date(item.registrationDate)}</td><td>${statusPill(item.registrationStatus)}</td><td>${escapeHtml(item.participationStatus)}</td></tr>`).join('')}</tbody></table></div></section>`;
    bindExportButtons();
  }

  function committeeForm(member = {}) {
    const categories = ['Patrons', 'Advisors', 'Executive Committee'];
    const selectedCategory = member.category || 'Executive Committee';
    return `<form id="committeeForm" class="admin-form" enctype="multipart/form-data" data-id="${member._id || ''}"><h2>${member._id ? 'Edit member' : 'Add executive member'}</h2><label>Photo<input name="photo" type="file" accept="image/*" ${member._id ? '' : 'required'} /></label><label>Category<select name="category" required>${categories.map((category) => `<option value="${category}" ${selectedCategory === category ? 'selected' : ''}>${category}</option>`).join('')}</select></label><label>Full name<input name="fullName" required value="${escapeHtml(member.fullName || '')}" /></label><label>Position<input name="position" required value="${escapeHtml(member.position || '')}" /></label><div class="form-grid"><label>Department<input name="department" required value="${escapeHtml(member.department || '')}" /></label><label>Student ID<input name="studentId" required value="${escapeHtml(member.studentId || '')}" /></label><label>Phone number<input name="phoneNumber" required value="${escapeHtml(member.phoneNumber || '')}" /></label><label>Email<input name="email" type="email" required value="${escapeHtml(member.email || '')}" /></label></div><label>Facebook link<input name="facebookLink" type="url" value="${escapeHtml(member.facebookLink || '')}" /></label><label>LinkedIn link<input name="linkedInLink" type="url" value="${escapeHtml(member.linkedInLink || '')}" /></label><label>Short bio<textarea name="shortBio">${escapeHtml(member.shortBio || '')}</textarea></label><label>Sort order<input name="sortOrder" type="number" value="${escapeHtml(member.sortOrder ?? 0)}" /></label><div class="form-actions"><button class="button" type="submit">${member._id ? 'Save changes' : 'Add member'}</button>${member._id ? '<button class="button" type="reset" id="cancelCommitteeEdit">Cancel</button>' : ''}</div></form>`;
  }
  async function showCommittee(editId) {
    const { members } = await request('/committee'); const editing = members.find((member) => member._id === editId);
    viewRoot.innerHTML = `<div class="admin-split">${committeeForm(editing)}<section class="data-panel"><div class="view-toolbar"><h2>Executive members</h2><button class="tiny-button" data-export="committee">Export Excel</button></div>${members.map((member) => `<article class="committee-item">${formatImage(member.photo?.url, member.fullName)}<div><b>${escapeHtml(member.fullName)}</b><span>${escapeHtml(member.position)} · ${escapeHtml(member.department)}</span></div><div class="table-actions"><button class="neutral" data-edit-committee="${member._id}">Edit</button><button class="danger" data-delete-committee="${member._id}">Delete</button></div></article>`).join('')}</section></div>`;
    document.querySelector('#committeeForm').addEventListener('submit', async (event) => { event.preventDefault(); const form = event.currentTarget; const id = form.dataset.id; try { await request(`/committee${id ? `/${id}` : ''}`, { method: id ? 'PATCH' : 'POST', body: new FormData(form) }); showToast(`Committee member ${id ? 'updated' : 'created'}.`); showCommittee(); } catch (error) { showToast(error.message); } });
    document.querySelectorAll('[data-edit-committee]').forEach((button) => button.addEventListener('click', () => showCommittee(button.dataset.editCommittee)));
    document.querySelectorAll('[data-delete-committee]').forEach((button) => button.addEventListener('click', async () => { if (!confirm('Delete this committee member?')) return; try { await request(`/committee/${button.dataset.deleteCommittee}`, { method: 'DELETE' }); showToast('Committee member deleted.'); showCommittee(); } catch (error) { showToast(error.message); } }));
    document.querySelector('#cancelCommitteeEdit')?.addEventListener('click', () => showCommittee()); bindExportButtons();
  }

  async function showEventManager() {
    const { events } = await request('/events');
    viewRoot.innerHTML = `<div class="admin-split"><form id="eventForm" class="admin-form" enctype="multipart/form-data"><h2>Create event</h2><label>Event name<input name="name" required /></label><label>Description<textarea name="description" required></textarea></label><div class="form-grid"><label>Date<input name="date" type="date" required /></label><label>End date<input name="endDate" type="date" /></label><label>Category<input name="category" required placeholder="Football" /></label><label>Capacity<input name="capacity" type="number" min="1" value="100" /></label><label>Location<input name="location" /></label><label>Status<select name="status"><option>Open</option><option>Draft</option><option>Closed</option><option>Completed</option></select></label></div><label>Cover image<input name="coverImage" type="file" accept="image/*" /></label><button class="button" type="submit">Create event</button></form><section class="data-panel"><div class="view-toolbar"><h2>Events</h2><button class="tiny-button" data-export="events">Export Excel</button></div>${events.map((item) => `<article class="committee-item"><span class="committee-thumb"></span><div><b>${escapeHtml(item.name)}</b><span>${escapeHtml(item.category)} · ${date(item.date)} · ${escapeHtml(item.status)}</span></div><div class="table-actions"><button class="danger" data-delete-event="${item._id}">Delete</button></div></article>`).join('')}</section></div>`;
    document.querySelector('#eventForm').addEventListener('submit', async (event) => { event.preventDefault(); try { await request('/events', { method: 'POST', body: new FormData(event.currentTarget) }); showToast('Event created.'); showEventManager(); } catch (error) { showToast(error.message); } });
    document.querySelectorAll('[data-delete-event]').forEach((button) => button.addEventListener('click', async () => { if (!confirm('Delete this event?')) return; try { await request(`/events/${button.dataset.deleteEvent}`, { method: 'DELETE' }); showToast('Event deleted.'); showEventManager(); } catch (error) { showToast(error.message); } })); bindExportButtons();
  }

  async function showNoticeManager() {
    const { notices } = await request('/notices');
    viewRoot.innerHTML = `<div class="admin-split"><form id="noticeForm" class="admin-form"><h2>Create notice</h2><label>Title<input name="title" required /></label><label>Category<input name="category" value="Club Update" required /></label><label>Notice text<textarea name="text" required></textarea></label><label>Published date<input name="publishedDate" type="date" /></label><button class="button" type="submit">Publish notice</button></form><section class="data-panel"><div class="view-toolbar"><h2>Notices</h2><button class="tiny-button" data-export="notices">Export Excel</button></div>${notices.map((item) => `<article class="committee-item"><span class="committee-thumb"></span><div><b>${escapeHtml(item.title)}</b><span>${escapeHtml(item.category)} · ${date(item.publishedDate)}</span></div><div class="table-actions"><button class="danger" data-delete-notice="${item._id}">Delete</button></div></article>`).join('')}</section></div>`;
    document.querySelector('#noticeForm').addEventListener('submit', async (event) => { event.preventDefault(); const form = event.currentTarget; const payload = Object.fromEntries(new FormData(form)); if (!payload.publishedDate) delete payload.publishedDate; try { await request('/notices', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }); showToast('Notice published.'); showNoticeManager(); } catch (error) { showToast(error.message); } });
    document.querySelectorAll('[data-delete-notice]').forEach((button) => button.addEventListener('click', async () => { if (!confirm('Delete this notice?')) return; try { await request(`/notices/${button.dataset.deleteNotice}`, { method: 'DELETE' }); showToast('Notice deleted.'); showNoticeManager(); } catch (error) { showToast(error.message); } })); bindExportButtons();
  }

  async function showGalleryManager() {
    const { gallery } = await request('/gallery');
    viewRoot.innerHTML = `<div class="admin-split"><form id="galleryForm" class="admin-form" enctype="multipart/form-data"><h2>Upload gallery images</h2><label>Event name<input name="eventName" required /></label><label>Event description<textarea name="eventDescription"></textarea></label><div class="form-grid"><label>Event date<input name="eventDate" type="date" required /></label><label>Category<input name="category" required placeholder="Cricket" /></label></div><label>Images<input name="images" type="file" accept="image/*" multiple required /></label><button class="button" type="submit">Upload images</button></form><section class="data-panel"><div class="view-toolbar"><h2>Gallery records</h2><button class="tiny-button" data-export="gallery">Export Excel</button></div>${gallery.map((item) => `<article class="committee-item">${formatImage(item.images[0]?.url, item.eventName)}<div><b>${escapeHtml(item.eventName)}</b><span>${escapeHtml(item.category)} · ${item.images.length} image(s) · ${date(item.eventDate)}</span></div><div class="table-actions"><button class="danger" data-delete-gallery="${item._id}">Delete</button></div></article>`).join('')}</section></div>`;
    document.querySelector('#galleryForm').addEventListener('submit', async (event) => { event.preventDefault(); try { await request('/gallery', { method: 'POST', body: new FormData(event.currentTarget) }); showToast('Gallery images uploaded.'); showGalleryManager(); } catch (error) { showToast(error.message); } });
    document.querySelectorAll('[data-delete-gallery]').forEach((button) => button.addEventListener('click', async () => { if (!confirm('Delete this gallery record?')) return; try { await request(`/gallery/${button.dataset.deleteGallery}`, { method: 'DELETE' }); showToast('Gallery record deleted.'); showGalleryManager(); } catch (error) { showToast(error.message); } })); bindExportButtons();
  }

  async function showSimpleData(view) {
    const routes = { events: '/events', notices: '/notices', gallery: '/gallery', logins: '/admin/login-history', activity: '/admin/activity-logs' };
    const data = await request(routes[view]); const list = data[view] || (view === 'logins' ? data.logins : view === 'activity' ? data.logs : view === 'gallery' ? data.gallery : []);
    const title = viewTitles[view];
    const itemSummary = (item) => {
      if (view === 'events') return `<b>${escapeHtml(item.name)}</b><span>${escapeHtml(item.category)} · ${date(item.date)} · ${escapeHtml(item.status)}</span>`;
      if (view === 'notices') return `<b>${escapeHtml(item.title)}</b><span>${escapeHtml(item.text)}</span>`;
      if (view === 'gallery') return `<b>${escapeHtml(item.eventName)}</b><span>${escapeHtml(item.category)} · ${item.images.length} image(s) · ${date(item.eventDate)}</span>`;
      if (view === 'logins') return `<b>${escapeHtml(item.userName)} · ${escapeHtml(item.studentId)}</b><span>${date(item.loginTime)} · ${escapeHtml(item.browser)} · ${escapeHtml(item.operatingSystem)} · ${escapeHtml(item.ipAddress)}</span>`;
      return `<b>${escapeHtml(item.action)}${item.actor?.name ? ` · ${escapeHtml(item.actor.name)}` : ''}</b><span>${escapeHtml(item.details || item.entityType)} · ${date(item.createdAt)}</span>`;
    };
    const exportMap = { events: 'events', notices: 'notices', gallery: 'gallery', logins: 'logins' };
    viewRoot.innerHTML = `<section class="data-panel"><div class="view-toolbar"><h2>${title}</h2>${exportMap[view] ? `<button class="tiny-button" data-export="${exportMap[view]}">Export Excel</button>` : ''}</div>${list.length ? list.map((item) => `<article class="activity-item">${itemSummary(item)}</article>`).join('') : '<p class="muted-copy">No records yet.</p>'}</section>`; bindExportButtons();
  }

  function showExports() {
    const exports = [['Users', 'users'], ['Members', 'members'], ['Event Registrations', 'registrations'], ['Login History', 'logins'], ['Executive Committee', 'committee'], ['Events', 'events'], ['Notices', 'notices'], ['Gallery', 'gallery']];
    viewRoot.innerHTML = `<section class="data-panel"><div class="view-toolbar"><h2>Excel exports</h2><p class="muted-copy">Download current records as Excel workbooks.</p></div><div class="export-grid">${exports.map(([label, type]) => `<article class="export-card"><b>${label}</b><button class="tiny-button" data-export="${type}">Download .xlsx</button></article>`).join('')}</div></section>`; bindExportButtons();
  }
  function bindExportButtons() { document.querySelectorAll('[data-export]').forEach((button) => button.addEventListener('click', () => downloadExport(button.dataset.export))); }
  async function downloadExport(type) { try { const response = await fetch(`/api/admin/exports/${type}`, { headers: { Authorization: `Bearer ${session.token}` } }); if (!response.ok) { const data = await response.json(); throw new Error(data.message); } const blob = await response.blob(); const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = `sportsync-${type}.xlsx`; link.click(); URL.revokeObjectURL(url); } catch (error) { showToast(error.message); } }

  async function changeView(view) {
    titleRoot.textContent = viewTitles[view];
    viewRoot.innerHTML = '<div class="dashboard-skeleton"><span></span><span></span><span></span></div>';
    try {
      if (view === 'dashboard') await showDashboard(); else if (view === 'members') await showMembers(); else if (view === 'registrations') await showRegistrations(); else if (view === 'committee') await showCommittee(); else if (view === 'events') await showEventManager(); else if (view === 'notices') await showNoticeManager(); else if (view === 'gallery') await showGalleryManager(); else if (view === 'exports') showExports(); else await showSimpleData(view);
    } catch (error) { viewRoot.innerHTML = `<section class="data-panel"><h2>Unable to load this view</h2><p class="muted-copy">${escapeHtml(error.message)}</p></section>`; }
  }

  if (!session?.token || session.user?.role !== 'admin') { window.location.replace('index.html'); return; }
  nameRoot.textContent = session.user.name;
  document.querySelector('#adminLogout').addEventListener('click', () => { localStorage.removeItem(sessionKey); window.location.replace('index.html'); });
  document.querySelectorAll('#adminNav button').forEach((button) => button.addEventListener('click', () => { document.querySelectorAll('#adminNav button').forEach((item) => item.classList.toggle('is-active', item === button)); changeView(button.dataset.view); }));
  request('/auth/me').then(({ user }) => { if (user.role !== 'admin') throw new Error(); nameRoot.textContent = user.name; changeView('dashboard'); }).catch(() => { localStorage.removeItem(sessionKey); window.location.replace('index.html'); });
})();
