/* ==========================================================================
   EVENT DETAILS & REGISTRATION PAGE
   ========================================================================== */

document.addEventListener('DOMContentLoaded', async () => {
  const { request, escapeHtml, formatDate, getQueryParam } = window.RKCE_API;
  const { renderVisualMedia, renderLoading, showToast } = window.RKCE_UI;

  const container = document.getElementById('eventDetailsContainer');
  const identifier = getQueryParam('slug') || getQueryParam('id');

  if (!identifier) {
    container.innerHTML = `<div class="alert alert-info">No event was specified. <a href="events.html">Browse all club events</a>.</div>`;
    return;
  }

  container.innerHTML = renderLoading('Loading event details...');

  let ev;
  try {
    const res = await request(`/events/${encodeURIComponent(identifier)}`);
    ev = res.data;
  } catch (err) {
    container.innerHTML = `<div class="alert alert-error">Could not load event details: ${escapeHtml(err.message)}. <a href="events.html">Return to Events</a>.</div>`;
    return;
  }

  document.title = `${ev.title} | Rotaract Club of KCE`;

  const canRegister = ev.status === 'upcoming' && ev.registrationOpen;

  container.innerHTML = `
    <div class="detail-layout">
      <div class="detail-panel">
        <div class="card-meta" style="margin-bottom:14px;">
          <span class="badge badge-burgundy">${escapeHtml(ev.status)}</span>
          <span class="badge badge-champagne">${escapeHtml(ev.category)}</span>
          ${ev.isPlaceholder ? '<span class="badge badge-placeholder">Editable Placeholder</span>' : ''}
        </div>
        <h1 style="font-size:clamp(1.85rem,3vw,2.6rem);margin-bottom:14px;">${escapeHtml(ev.title)}</h1>
        ${ev.theme ? `<p style="color:var(--color-muted-rose);font-weight:600;margin-bottom:18px;">Theme: ${escapeHtml(ev.theme)}</p>` : ''}
        <div class="detail-image-frame">
          ${renderVisualMedia(ev.imageUrl, ev.title, ev.title)}
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px;padding:18px;background:var(--surface-paper);border:1px solid var(--border-champagne);border-radius:var(--radius-sm);margin-bottom:24px;">
          <div><strong style="color:var(--color-burgundy);display:block;font-size:0.78rem;text-transform:uppercase;">Date</strong><span>${escapeHtml(ev.displayDate || formatDate(ev.eventDate))}</span></div>
          <div><strong style="color:var(--color-burgundy);display:block;font-size:0.78rem;text-transform:uppercase;">Time</strong><span>${escapeHtml(ev.time || 'To be announced')}</span></div>
          <div><strong style="color:var(--color-burgundy);display:block;font-size:0.78rem;text-transform:uppercase;">Venue</strong><span>${escapeHtml(ev.venue)}</span></div>
          <div><strong style="color:var(--color-burgundy);display:block;font-size:0.78rem;text-transform:uppercase;">Registrations</strong><span>${escapeHtml(ev.registrationCount ?? 0)}${ev.maxParticipants > 0 ? ` / ${escapeHtml(ev.maxParticipants)}` : ''}</span></div>
        </div>
        <h3>About This Event</h3>
        <p style="white-space:pre-line;color:var(--text-secondary);">${escapeHtml(ev.description)}</p>
        <div style="margin-top:24px;">
          <a href="events.html" class="btn btn-secondary btn-sm">&larr; Back to Events</a>
        </div>
      </div>

      <aside class="detail-panel" aria-labelledby="registerHeading">
        <span class="eyebrow">Event Participation</span>
        <h2 id="registerHeading" style="font-size:1.7rem;margin-bottom:10px;">Register for This Event</h2>
        ${
          canRegister
            ? `
          <p style="color:var(--text-secondary);font-size:0.93rem;">Complete the form below to reserve your seat. Confirmation will be displayed immediately and sent via email when SMTP is enabled.</p>
          <div id="registrationStatus"></div>
          <form id="eventRegistrationForm" novalidate>
            <div class="form-group">
              <label class="form-label" for="regFullName">Full Name *</label>
              <input class="form-control" id="regFullName" name="fullName" type="text" required placeholder="e.g., Rtr. / Student Name" />
            </div>
            <div class="form-group">
              <label class="form-label" for="regEmail">Email Address *</label>
              <input class="form-control" id="regEmail" name="email" type="email" required placeholder="name@example.com" />
            </div>
            <div class="form-group">
              <label class="form-label" for="regPhone">Phone Number *</label>
              <input class="form-control" id="regPhone" name="phone" type="tel" required placeholder="+91 9XXXXXXXXX" />
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="regDepartment">Department *</label>
                <input class="form-control" id="regDepartment" name="department" type="text" required placeholder="e.g., CSE, ECE, MECH" />
              </div>
              <div class="form-group">
                <label class="form-label" for="regYear">Year of Study *</label>
                <select class="form-control" id="regYear" name="yearOfStudy" required>
                  <option value="">Select Year</option>
                  <option value="I Year">I Year</option>
                  <option value="II Year">II Year</option>
                  <option value="III Year">III Year</option>
                  <option value="IV Year">IV Year</option>
                  <option value="PG / Other">PG / Other</option>
                </select>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label" for="regNotes">Additional Notes (Optional)</label>
              <textarea class="form-control" id="regNotes" name="notes" rows="3" placeholder="Any questions or accessibility notes"></textarea>
            </div>
            <button type="submit" class="btn btn-primary" id="regSubmitBtn" style="width:100%;">Confirm Registration</button>
          </form>
        `
            : `<div class="alert alert-info">Registration is currently closed for this event.</div>`
        }
      </aside>
    </div>
  `;

  const form = document.getElementById('eventRegistrationForm');
  const statusBox = document.getElementById('registrationStatus');
  const submitBtn = document.getElementById('regSubmitBtn');

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    statusBox.innerHTML = '';

    const data = Object.fromEntries(new FormData(form).entries());
    if (
      !data.fullName.trim() ||
      !data.email.trim() ||
      !data.phone.trim() ||
      !data.department.trim() ||
      !data.yearOfStudy.trim()
    ) {
      statusBox.innerHTML = `<div class="alert alert-error">Please complete all required fields.</div>`;
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting registration...';

    try {
      const res = await request(`/events/${ev._id}/register`, {
        method: 'POST',
        body: JSON.stringify(data),
      });
      statusBox.innerHTML = `
        <div class="alert alert-success">
          <strong>Registration Confirmed!</strong><br />
          ${escapeHtml(res.message)} We look forward to seeing you at <strong>${escapeHtml(ev.title)}</strong>.
        </div>`;
      form.reset();
      showToast('Event registration confirmed!');
    } catch (err) {
      statusBox.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Confirm Registration';
    }
  });
});
