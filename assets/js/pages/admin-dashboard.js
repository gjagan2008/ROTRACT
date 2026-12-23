/* ==========================================================================
   PRIVATE ADMIN DASHBOARD CONTROLLER
   ========================================================================== */

document.addEventListener('DOMContentLoaded', async () => {
  const { request, setStoredToken, escapeHtml, formatDate } = window.RKCE_API;
  const { renderLoading, showToast } = window.RKCE_UI;

  const contentArea = document.getElementById('adminContentArea');
  const sectionTitle = document.getElementById('adminSectionTitle');
  const userBadge = document.getElementById('adminUserBadge');
  const topActions = document.getElementById('adminTopActions');
  const navButtons = document.querySelectorAll('.admin-nav-btn');
  const adminUsersNavItem = document.getElementById('adminUsersNavItem');
  const logoutBtn = document.getElementById('adminLogoutBtn');

  const modal = document.getElementById('adminModal');
  const modalTitle = document.getElementById('adminModalTitle');
  const modalBody = document.getElementById('adminModalBody');
  const modalClose = document.getElementById('adminModalClose');

  let currentAdmin = null;
  let activeSection = 'overview';

  const canDeleteContent = () =>
    currentAdmin && ['super_admin', 'admin'].includes(currentAdmin.role);

  const canManageAdmins = () =>
    currentAdmin && ['super_admin', 'admin'].includes(currentAdmin.role);

  const closeModal = () => modal.classList.remove('is-open');
  modalClose?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  // Verify authentication
  try {
    const me = await request('/auth/me');
    currentAdmin = me.data.admin;
  } catch {
    setStoredToken('');
    window.location.href = 'login.html';
    return;
  }

  userBadge.textContent = `Signed in as ${currentAdmin.name} (${currentAdmin.role.replace('_', ' ').toUpperCase()})`;
  if (canManageAdmins() && adminUsersNavItem) {
    adminUsersNavItem.style.display = 'block';
  }

  logoutBtn?.addEventListener('click', async () => {
    try {
      await request('/auth/logout', { method: 'POST' });
    } catch {
      // Ignore logout network error and clear local state
    }
    setStoredToken('');
    window.location.href = 'login.html';
  });

  /* --------------------------------------------------------------------------
     DECLARATIVE CONTENT MODULE DEFINITIONS (DRY CRUD)
     -------------------------------------------------------------------------- */
  const EVENT_ACTION_LABELS = {
    details: 'Internal Event Detail Page',
    poster: 'Full-Size Poster / Image',
    pdf: 'Open Uploaded / Linked PDF',
    external: 'External Website URL',
    custom: 'Custom Destination URL',
  };

  const MODULES = {
    events: {
      title: 'Manage Events',
      listEndpoint: '/events/admin/all',
      saveEndpoint: '/events',
      multipart: true,
      columns: ['Title', 'Date & Venue', 'Category & Redirect', 'Flags'],
      rowHtml: (item) => `
        <td><strong>${escapeHtml(item.title)}</strong><br><small style="color:var(--text-muted);">${escapeHtml(item.shortSummary)}</small></td>
        <td>${escapeHtml(item.displayDate || formatDate(item.eventDate))}<br><small>${escapeHtml(item.venue)}</small></td>
        <td><span class="badge badge-burgundy">${escapeHtml(item.status)}</span> <span class="badge badge-champagne">${escapeHtml(item.category)}</span><br><small style="color:var(--text-muted);">${escapeHtml(EVENT_ACTION_LABELS[item.clickActionType || 'details'] || 'Detail Page')}</small></td>
        <td>${item.isPublished ? 'Published' : 'Draft'}${item.isPlaceholder ? ' • Placeholder' : ''}</td>
      `,
      fields: [
        { name: 'title', label: 'Event Title', type: 'text', required: true },
        { name: 'shortSummary', label: 'Short Summary', type: 'text', required: true },
        { name: 'description', label: 'Full Description', type: 'textarea', required: true },
        { name: 'eventDate', label: 'Event Date', type: 'date', required: true },
        { name: 'displayDate', label: 'Display Date Label (e.g. September 25, 2026)', type: 'text' },
        { name: 'time', label: 'Time', type: 'text', default: '4:00 PM' },
        { name: 'venue', label: 'Venue', type: 'text', required: true },
        { name: 'theme', label: 'Theme (Optional)', type: 'text' },
        {
          name: 'category',
          label: 'Category (Select or Type Custom)',
          type: 'datalist',
          default: 'Club Service',
          options: [
            'Club Activities',
            'Club Service',
            'Community Service',
            'Installation Ceremony',
            'Installation',
            'Workshops',
            'Competitions',
            'Fellowship',
            'Professional Development',
            'International Service',
          ],
        },
        { name: 'status', label: 'Status', type: 'select', options: ['upcoming', 'completed', 'cancelled'] },
        {
          name: 'clickActionType',
          label: 'Card Click Destination',
          type: 'select',
          default: 'details',
          optionEntries: [
            { value: 'details', label: 'Internal Event Detail Page' },
            { value: 'poster', label: 'Full-Size Event Poster / Image' },
            { value: 'external', label: 'External Website URL' },
            { value: 'custom', label: 'Custom Destination URL' },
          ],
        },
        {
          name: 'destinationUrl',
          label: 'Destination URL',
          type: 'text',
          showWhen: { field: 'clickActionType', values: ['external', 'custom'] },
          hint: 'For External URL use https://... ; for Custom destination use an internal page (e.g. projects.html) or https://...',
        },
        { name: 'maxParticipants', label: 'Max Participants (0 = unlimited)', type: 'number', default: 0 },
        { name: 'image', label: 'Upload Event Poster / Photo (JPEG/PNG/WebP)', type: 'file' },
        { name: 'imageUrl', label: 'Or Poster Image URL', type: 'text' },
        { name: 'registrationOpen', label: 'Registration Open', type: 'checkbox', default: true },
        { name: 'isFeatured', label: 'Feature on Home Page', type: 'checkbox', default: false },
        { name: 'isPlaceholder', label: 'Mark as Editable Placeholder', type: 'checkbox', default: false },
        { name: 'isPublished', label: 'Published', type: 'checkbox', default: true },
      ],
    },

    bulletins: {
      title: 'Manage Monthly Bulletins',
      listEndpoint: '/bulletins/admin/all',
      saveEndpoint: '/bulletins',
      multipart: true,
      columns: ['Title', 'Publication Month & Year', 'Click Destination', 'Flags'],
      rowHtml: (item) => `
        <td><strong>${escapeHtml(item.title)}</strong>${item.shortDescription ? `<br><small style="color:var(--text-muted);">${escapeHtml(item.shortDescription)}</small>` : ''}</td>
        <td><span class="badge badge-champagne">${escapeHtml(item.month)} ${escapeHtml(item.year)}</span></td>
        <td><small>${escapeHtml(EVENT_ACTION_LABELS[item.clickActionType || 'poster'] || 'Poster')}</small>${item.destinationUrl ? `<br><small style="color:var(--text-muted);">${escapeHtml(item.destinationUrl)}</small>` : ''}</td>
        <td>${item.isPublished ? 'Published' : 'Draft'}${item.isPlaceholder ? ' • Placeholder' : ''}</td>
      `,
      fields: [
        { name: 'title', label: 'Bulletin Title', type: 'text', required: true },
        {
          name: 'month',
          label: 'Publication Month',
          type: 'select',
          default: 'September',
          options: [
            'January',
            'February',
            'March',
            'April',
            'May',
            'June',
            'July',
            'August',
            'September',
            'October',
            'November',
            'December',
          ],
        },
        { name: 'year', label: 'Publication Year', type: 'number', required: true, default: 2026 },
        {
          name: 'rotaryTerm',
          label: 'Rotaract Term / Year Label (Optional, e.g. 2026–2027)',
          type: 'datalist',
          default: '2026–2027',
          options: ['2026–2027', '2025–2026', '2024–2025'],
        },
        { name: 'shortDescription', label: 'Short Description / Edition Note (Optional)', type: 'text' },
        {
          name: 'clickActionType',
          label: 'Bulletin Click Destination',
          type: 'select',
          default: 'poster',
          optionEntries: [
            { value: 'poster', label: 'Open Full-Size Bulletin Poster' },
            { value: 'pdf', label: 'Open Uploaded / Linked PDF' },
            { value: 'external', label: 'External Website URL' },
            { value: 'custom', label: 'Custom Destination URL' },
          ],
        },
        {
          name: 'destinationUrl',
          label: 'Destination URL',
          type: 'text',
          showWhen: { field: 'clickActionType', values: ['external', 'custom'] },
          hint: 'Enter https:// link (e.g. Google Drive PDF, Canva flipbook, external site) or internal page path.',
        },
        { name: 'image', label: 'Upload Bulletin Poster (JPEG/PNG/WebP)', type: 'file' },
        { name: 'imageUrl', label: 'Or Bulletin Poster URL', type: 'text' },
        { name: 'pdf', label: 'Upload Bulletin PDF (Optional, max 10MB)', type: 'file', accept: 'application/pdf' },
        { name: 'pdfUrl', label: 'Or Bulletin PDF URL (Optional)', type: 'text' },
        { name: 'isPlaceholder', label: 'Mark as Editable Placeholder', type: 'checkbox', default: false },
        { name: 'isPublished', label: 'Published', type: 'checkbox', default: true },
      ],
    },

    projects: {
      title: 'Manage Projects',
      listEndpoint: '/projects/admin/all',
      saveEndpoint: '/projects',
      multipart: true,
      columns: ['Title', 'Category & Status', 'Timeline', 'Flags'],
      rowHtml: (item) => `
        <td><strong>${escapeHtml(item.title)}</strong><br><small style="color:var(--text-muted);">${escapeHtml(item.shortDescription)}</small></td>
        <td><span class="badge badge-champagne">${escapeHtml(item.category)}</span> <span class="badge badge-burgundy">${escapeHtml(item.status)}</span></td>
        <td>${escapeHtml(item.timeline || '—')}</td>
        <td>${item.isPublished ? 'Published' : 'Draft'}${item.isPlaceholder ? ' • Placeholder' : ''}</td>
      `,
      fields: [
        { name: 'title', label: 'Project Title', type: 'text', required: true },
        {
          name: 'category',
          label: 'Category',
          type: 'select',
          options: ['Community Service', 'Education & Literacy', 'Environment', 'Health & Wellness', 'Leadership & Youth'],
        },
        { name: 'status', label: 'Status', type: 'select', options: ['planned', 'ongoing', 'completed'] },
        { name: 'timeline', label: 'Timeline', type: 'text', default: '2026–2027 Term' },
        { name: 'shortDescription', label: 'Short Description', type: 'text', required: true },
        { name: 'description', label: 'Full Description', type: 'textarea', required: true },
        { name: 'objectives', label: 'Objectives (one per line)', type: 'textarea', isList: true },
        { name: 'activities', label: 'Activities (one per line)', type: 'textarea', isList: true },
        { name: 'impactSummary', label: 'Impact Summary', type: 'textarea' },
        { name: 'image', label: 'Upload Project Photo', type: 'file' },
        { name: 'imageUrl', label: 'Or Image URL', type: 'text' },
        { name: 'isFeatured', label: 'Feature on Home Page', type: 'checkbox', default: false },
        { name: 'isPlaceholder', label: 'Mark as Editable Placeholder', type: 'checkbox', default: false },
        { name: 'isPublished', label: 'Published', type: 'checkbox', default: true },
      ],
    },

    team: {
      title: 'Manage Team Members',
      listEndpoint: '/team/admin/all',
      saveEndpoint: '/team',
      multipart: true,
      columns: ['Name', 'Role', 'Category', 'Order & Status'],
      rowHtml: (item) => `
        <td><strong>${escapeHtml(item.name)}</strong></td>
        <td>${escapeHtml(item.role)}</td>
        <td><span class="badge badge-champagne">${escapeHtml(item.category)}</span></td>
        <td>Order ${escapeHtml(item.displayOrder)} • ${item.isPublished ? 'Published' : 'Hidden'}</td>
      `,
      fields: [
        { name: 'name', label: 'Full Name (e.g. Rtr. Name)', type: 'text', required: true },
        { name: 'role', label: 'Role / Designation', type: 'text', required: true },
        { name: 'category', label: 'Category', type: 'select', options: ['office_bearer', 'board_member', 'district_leader'] },
        { name: 'bio', label: 'Bio / Description', type: 'textarea' },
        { name: 'email', label: 'Email (Optional)', type: 'email' },
        { name: 'linkedinUrl', label: 'LinkedIn URL (Optional)', type: 'text' },
        { name: 'displayOrder', label: 'Display Order', type: 'number', default: 0 },
        { name: 'image', label: 'Upload Profile Photo', type: 'file' },
        { name: 'imageUrl', label: 'Or Photo URL', type: 'text', readFrom: 'photoUrl' },
        { name: 'isPlaceholder', label: 'Mark as Editable Placeholder', type: 'checkbox', default: false },
        { name: 'isPublished', label: 'Published', type: 'checkbox', default: true },
      ],
    },

    gallery: {
      title: 'Manage Gallery Images',
      listEndpoint: '/gallery/admin/all',
      saveEndpoint: '/gallery',
      multipart: true,
      columns: ['Title', 'Category', 'Event Date', 'Flags'],
      rowHtml: (item) => `
        <td><strong>${escapeHtml(item.title)}</strong><br><small style="color:var(--text-muted);">${escapeHtml(item.caption)}</small></td>
        <td><span class="badge badge-rose">${escapeHtml(item.category)}</span></td>
        <td>${escapeHtml(item.eventDate || '—')}</td>
        <td>${item.isPublished ? 'Published' : 'Draft'}${item.isPlaceholder ? ' • Placeholder' : ''}</td>
      `,
      fields: [
        { name: 'title', label: 'Photo Title', type: 'text', required: true },
        {
          name: 'category',
          label: 'Category',
          type: 'select',
          options: ['Installation', 'Community Service', 'Club Meetings', 'Fellowship', 'Leadership'],
        },
        { name: 'eventDate', label: 'Event / Date Label', type: 'text' },
        { name: 'caption', label: 'Caption', type: 'textarea' },
        { name: 'image', label: 'Upload Photograph (Cloudinary)', type: 'file' },
        { name: 'imageUrl', label: 'Or Image URL', type: 'text' },
        { name: 'isFeatured', label: 'Feature on Home Page', type: 'checkbox', default: false },
        { name: 'isPlaceholder', label: 'Mark as Editable Placeholder', type: 'checkbox', default: false },
        { name: 'isPublished', label: 'Published', type: 'checkbox', default: true },
      ],
    },

    achievements: {
      title: 'Manage Achievements',
      listEndpoint: '/achievements/admin/all',
      saveEndpoint: '/achievements',
      multipart: true,
      columns: ['Title', 'Category & Year', 'Issued By', 'Flags'],
      rowHtml: (item) => `
        <td><strong>${escapeHtml(item.title)}</strong></td>
        <td><span class="badge badge-burgundy">${escapeHtml(item.year)}</span> <span class="badge badge-champagne">${escapeHtml(item.category)}</span></td>
        <td>${escapeHtml(item.awardedBy || '—')}</td>
        <td>${item.isPublished ? 'Published' : 'Draft'}${item.isPlaceholder ? ' • Placeholder' : ''}</td>
      `,
      fields: [
        { name: 'title', label: 'Achievement Title', type: 'text', required: true },
        {
          name: 'category',
          label: 'Category',
          type: 'select',
          options: ['Club Milestone', 'District Recognition', 'Rotary Citation', 'Community Impact'],
        },
        { name: 'year', label: 'Year / Term', type: 'text', default: '2026–2027' },
        { name: 'awardedBy', label: 'Awarded / Issued By', type: 'text' },
        { name: 'description', label: 'Description', type: 'textarea', required: true },
        { name: 'image', label: 'Upload Certificate / Photo (Optional)', type: 'file' },
        { name: 'imageUrl', label: 'Or Image URL', type: 'text' },
        { name: 'isFeatured', label: 'Feature on Home Page', type: 'checkbox', default: false },
        { name: 'isPlaceholder', label: 'Mark as Editable Placeholder', type: 'checkbox', default: false },
        { name: 'isPublished', label: 'Published', type: 'checkbox', default: true },
      ],
    },

    announcements: {
      title: 'Manage Announcements',
      listEndpoint: '/announcements/admin/all',
      saveEndpoint: '/announcements',
      multipart: false,
      columns: ['Title', 'Category', 'Published Date', 'Flags'],
      rowHtml: (item) => `
        <td><strong>${escapeHtml(item.title)}</strong><br><small style="color:var(--text-muted);">${escapeHtml(item.summary)}</small></td>
        <td><span class="badge badge-champagne">${escapeHtml(item.category)}</span></td>
        <td>${escapeHtml(formatDate(item.publishedAt))}</td>
        <td>${item.isPinned ? 'Pinned • ' : ''}${item.isPublished ? 'Published' : 'Draft'}</td>
      `,
      fields: [
        { name: 'title', label: 'Announcement Title', type: 'text', required: true },
        {
          name: 'category',
          label: 'Category',
          type: 'select',
          options: ['Official Notice', 'Installation', 'Meeting Update', 'Recruitment', 'General'],
        },
        { name: 'summary', label: 'Summary', type: 'text', required: true },
        { name: 'content', label: 'Full Announcement Content', type: 'textarea', required: true },
        { name: 'publishedAt', label: 'Publish Date', type: 'date' },
        { name: 'isPinned', label: 'Pin to Top', type: 'checkbox', default: false },
        { name: 'isPlaceholder', label: 'Mark as Editable Placeholder', type: 'checkbox', default: false },
        { name: 'isPublished', label: 'Published', type: 'checkbox', default: true },
      ],
    },
  };

  /* --------------------------------------------------------------------------
     MODAL FORM BUILDER FOR CONTENT MODULES
     -------------------------------------------------------------------------- */
  const openEditorModal = (moduleKey, existingItem = null) => {
    const mod = MODULES[moduleKey];
    modalTitle.textContent = existingItem
      ? `Edit ${mod.title.replace('Manage ', '')}`
      : `Add ${mod.title.replace('Manage ', '')}`;

    const fieldsHtml = mod.fields
      .map((field) => {
        const rawVal = existingItem
          ? field.readFrom
            ? existingItem[field.readFrom]
            : existingItem[field.name]
          : field.default;

        if (field.type === 'checkbox') {
          const checked = Boolean(rawVal);
          return `
            <div class="form-group" style="display:flex;align-items:center;gap:10px;">
              <input type="checkbox" id="field_${field.name}" name="${field.name}" ${checked ? 'checked' : ''} />
              <label for="field_${field.name}" style="margin:0;font-weight:600;color:var(--color-burgundy);">${escapeHtml(field.label)}</label>
            </div>`;
        }

        if (field.type === 'select') {
          const opts = field.optionEntries
            ? field.optionEntries
            : (field.options || []).map((o) => ({ value: o, label: o }));
          const currentVal = rawVal !== undefined && rawVal !== '' ? rawVal : opts[0]?.value;
          return `
            <div class="form-group">
              <label class="form-label" for="field_${field.name}">${escapeHtml(field.label)}</label>
              <select class="form-control" id="field_${field.name}" name="${field.name}">
                ${opts
                  .map(
                    (opt) =>
                      `<option value="${escapeHtml(opt.value)}" ${String(currentVal) === String(opt.value) ? 'selected' : ''}>${escapeHtml(opt.label)}</option>`
                  )
                  .join('')}
              </select>
            </div>`;
        }

        if (field.type === 'datalist') {
          const val = rawVal ?? '';
          return `
            <div class="form-group">
              <label class="form-label" for="field_${field.name}">${escapeHtml(field.label)}${field.required ? ' *' : ''}</label>
              <input class="form-control" type="text" id="field_${field.name}" name="${field.name}" list="dl_${field.name}" value="${escapeHtml(val)}" ${field.required ? 'required' : ''} />
              <datalist id="dl_${field.name}">
                ${(field.options || []).map((opt) => `<option value="${escapeHtml(opt)}"></option>`).join('')}
              </datalist>
            </div>`;
        }

        if (field.type === 'textarea') {
          const val =
            field.isList && Array.isArray(rawVal)
              ? rawVal.join('\n')
              : rawVal || '';
          return `
            <div class="form-group">
              <label class="form-label" for="field_${field.name}">${escapeHtml(field.label)}${field.required ? ' *' : ''}</label>
              <textarea class="form-control" id="field_${field.name}" name="${field.name}" ${field.required ? 'required' : ''}>${escapeHtml(val)}</textarea>
            </div>`;
        }

        if (field.type === 'file') {
          return `
            <div class="form-group">
              <label class="form-label" for="field_${field.name}">${escapeHtml(field.label)}</label>
              <input class="form-control" type="file" id="field_${field.name}" name="${field.name}" accept="${escapeHtml(field.accept || 'image/jpeg,image/png,image/webp')}" />
            </div>`;
        }

        let inputValue = rawVal ?? '';
        if (field.type === 'date' && inputValue) {
          const d = new Date(inputValue);
          if (!Number.isNaN(d.getTime())) {
            inputValue = d.toISOString().split('T')[0];
          }
        }

        const showWhenAttr = field.showWhen
          ? `data-show-when-field="${escapeHtml(field.showWhen.field)}" data-show-when-values="${escapeHtml(field.showWhen.values.join(','))}"`
          : '';

        return `
          <div class="form-group" ${showWhenAttr}>
            <label class="form-label" for="field_${field.name}">${escapeHtml(field.label)}${field.required ? ' *' : ''}</label>
            <input class="form-control" type="${field.type}" id="field_${field.name}" name="${field.name}" value="${escapeHtml(inputValue)}" ${field.required ? 'required' : ''} />
            ${field.hint ? `<p class="form-hint">${escapeHtml(field.hint)}</p>` : ''}
          </div>`;
      })
      .join('');

    modalBody.innerHTML = `
      <div id="modalFormStatus"></div>
      <form id="moduleEditorForm">
        ${fieldsHtml}
        <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:18px;">
          <button type="button" class="btn btn-secondary btn-sm" id="cancelModalBtn">Cancel</button>
          <button type="submit" class="btn btn-primary btn-sm" id="saveModalBtn">${existingItem ? 'Save Changes' : 'Create Entry'}</button>
        </div>
      </form>
    `;

    document
      .getElementById('cancelModalBtn')
      ?.addEventListener('click', closeModal);

    const form = document.getElementById('moduleEditorForm');
    const statusBox = document.getElementById('modalFormStatus');
    const saveBtn = document.getElementById('saveModalBtn');

    const syncConditionalFields = () => {
      form.querySelectorAll('[data-show-when-field]').forEach((group) => {
        const controllerName = group.dataset.showWhenField;
        const allowed = (group.dataset.showWhenValues || '').split(',');
        const ctrl = form.elements[controllerName];
        const visible = ctrl ? allowed.includes(ctrl.value) : true;
        group.style.display = visible ? '' : 'none';
      });
    };
    syncConditionalFields();
    form.querySelectorAll('select').forEach((sel) => {
      sel.addEventListener('change', syncConditionalFields);
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      statusBox.innerHTML = '';
      saveBtn.disabled = true;
      saveBtn.textContent = 'Saving...';

      try {
        const endpoint = existingItem
          ? `${mod.saveEndpoint}/${existingItem._id}`
          : mod.saveEndpoint;
        const method = existingItem ? 'PUT' : 'POST';

        if (mod.multipart) {
          const fd = new FormData();
          mod.fields.forEach((field) => {
            const el = form.elements[field.name];
            if (!el) return;
            if (field.type === 'checkbox') {
              fd.append(field.name, el.checked ? 'true' : 'false');
            } else if (field.type === 'file') {
              if (el.files && el.files[0]) {
                fd.append(field.name === 'pdf' ? 'pdf' : 'image', el.files[0]);
              }
            } else {
              fd.append(field.name, el.value);
            }
          });
          await request(endpoint, { method, body: fd });
        } else {
          const payload = {};
          mod.fields.forEach((field) => {
            const el = form.elements[field.name];
            if (!el) return;
            payload[field.name] =
              field.type === 'checkbox' ? el.checked : el.value;
          });
          await request(endpoint, { method, body: JSON.stringify(payload) });
        }

        closeModal();
        showToast(existingItem ? 'Record updated!' : 'Record created!');
        await loadSection(moduleKey);
      } catch (err) {
        statusBox.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
      } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = existingItem ? 'Save Changes' : 'Create Entry';
      }
    });

    modal.classList.add('is-open');
  };

  /* --------------------------------------------------------------------------
     SECTION RENDERERS
     -------------------------------------------------------------------------- */
  const renderOverview = async () => {
    sectionTitle.textContent = 'Dashboard Overview';
    topActions.innerHTML = '';
    contentArea.innerHTML = renderLoading('Loading overview...');

    const res = await request('/admin/overview');
    const { counts, recent } = res.data;

    contentArea.innerHTML = `
      <div class="stat-grid">
        <div class="stat-card"><div class="stat-card-label">Homepage Highlights</div><div class="stat-card-value">${counts.highlights ?? 0}</div></div>
        <div class="stat-card"><div class="stat-card-label">Total Events</div><div class="stat-card-value">${counts.events}</div></div>
        <div class="stat-card"><div class="stat-card-label">Monthly Bulletins</div><div class="stat-card-value">${counts.bulletins ?? 0}</div></div>
        <div class="stat-card"><div class="stat-card-label">Service Stories</div><div class="stat-card-value">${counts.stories ?? 0}</div></div>
        <div class="stat-card"><div class="stat-card-label">Event Registrations</div><div class="stat-card-value">${counts.registrations}</div></div>
        <div class="stat-card"><div class="stat-card-label">Pending Membership</div><div class="stat-card-value">${counts.pendingMembershipEnquiries}</div></div>
        <div class="stat-card"><div class="stat-card-label">Unread Contacts</div><div class="stat-card-value">${counts.unreadContacts}</div></div>
        <div class="stat-card"><div class="stat-card-label">Projects</div><div class="stat-card-value">${counts.projects}</div></div>
        <div class="stat-card"><div class="stat-card-label">Team Members</div><div class="stat-card-value">${counts.teamMembers}</div></div>
        <div class="stat-card"><div class="stat-card-label">Gallery Items</div><div class="stat-card-value">${counts.galleryItems}</div></div>
      </div>

      <div class="grid grid-2">
        <div class="admin-panel">
          <h2 style="font-size:1.45rem;margin-bottom:14px;">Recent Event Registrations</h2>
          ${
            recent.registrations.length
              ? `<ul style="list-style:none;padding:0;margin:0;display:grid;gap:10px;">${recent.registrations
                  .map(
                    (r) =>
                      `<li style="padding-bottom:8px;border-bottom:1px solid var(--border-champagne);"><strong>${escapeHtml(r.fullName)}</strong> (${escapeHtml(r.department)})<br><small style="color:var(--text-muted);">${escapeHtml(r.event?.title || 'Event')} • ${escapeHtml(r.status)}</small></li>`
                  )
                  .join('')}</ul>`
              : '<p style="color:var(--text-muted);margin:0;">No registrations submitted yet.</p>'
          }
        </div>
        <div class="admin-panel">
          <h2 style="font-size:1.45rem;margin-bottom:14px;">Recent Membership &amp; Contact Enquiries</h2>
          ${
            recent.members.length || recent.contacts.length
              ? `<ul style="list-style:none;padding:0;margin:0;display:grid;gap:10px;">
                  ${recent.members
                    .map(
                      (m) =>
                        `<li style="padding-bottom:8px;border-bottom:1px solid var(--border-champagne);"><span class="badge badge-champagne">Join</span> <strong>${escapeHtml(m.fullName)}</strong> — ${escapeHtml(m.department)} (${escapeHtml(m.yearOfStudy)})</li>`
                    )
                    .join('')}
                  ${recent.contacts
                    .map(
                      (c) =>
                        `<li style="padding-bottom:8px;border-bottom:1px solid var(--border-champagne);"><span class="badge badge-rose">Contact</span> <strong>${escapeHtml(c.fullName)}</strong> — ${escapeHtml(c.subject)}</li>`
                    )
                    .join('')}
                </ul>`
              : '<p style="color:var(--text-muted);margin:0;">No enquiries received yet.</p>'
          }
        </div>
      </div>
    `;
  };

  const openDistrictPortalModal = async () => {
    modalTitle.textContent = 'District 3206 Portal Button Settings';
    modalBody.innerHTML = renderLoading('Loading portal settings...');
    modal.classList.add('is-open');

    let currentSettings = {
      districtPortalUrl: '',
      districtPortalLabel: 'VISIT DISTRICT 3206 PORTAL',
    };
    try {
      const res = await request('/settings');
      if (res?.data) currentSettings = res.data;
    } catch {
      // Use defaults if not yet saved
    }

    modalBody.innerHTML = `
      <div id="portalSettingsStatus"></div>
      <form id="portalSettingsForm">
        <div class="form-group">
          <label class="form-label" for="psUrl">District 3206 Portal URL</label>
          <input class="form-control" id="psUrl" name="districtPortalUrl" type="url" value="${escapeHtml(currentSettings.districtPortalUrl || '')}" placeholder="https://..." />
          <p class="form-hint">Destination opened when visitors click the District 3206 Portal button on the homepage.</p>
        </div>
        <div class="form-group">
          <label class="form-label" for="psLabel">Button Label</label>
          <input class="form-control" id="psLabel" name="districtPortalLabel" type="text" required value="${escapeHtml(currentSettings.districtPortalLabel || 'VISIT DISTRICT 3206 PORTAL')}" />
        </div>
        <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:18px;">
          <button type="button" class="btn btn-secondary btn-sm" id="cancelPortalSettingsBtn">Cancel</button>
          <button type="submit" class="btn btn-primary btn-sm" id="savePortalSettingsBtn">Save Settings</button>
        </div>
      </form>
    `;

    document
      .getElementById('cancelPortalSettingsBtn')
      ?.addEventListener('click', closeModal);

    const form = document.getElementById('portalSettingsForm');
    const statusBox = document.getElementById('portalSettingsStatus');
    const saveBtn = document.getElementById('savePortalSettingsBtn');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      statusBox.innerHTML = '';
      saveBtn.disabled = true;
      saveBtn.textContent = 'Saving...';
      try {
        await request('/settings', {
          method: 'PUT',
          body: JSON.stringify({
            districtPortalUrl: form.elements.districtPortalUrl.value.trim(),
            districtPortalLabel: form.elements.districtPortalLabel.value.trim(),
          }),
        });
        closeModal();
        showToast('District 3206 Portal settings saved!');
      } catch (err) {
        statusBox.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
      } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = 'Save Settings';
      }
    });
  };

  const renderContentModule = async (moduleKey) => {
    const mod = MODULES[moduleKey];
    sectionTitle.textContent = mod.title;
    topActions.innerHTML =
      moduleKey === 'team'
        ? `<div style="display:flex;gap:10px;flex-wrap:wrap;">
             <button type="button" class="btn btn-secondary btn-sm" id="districtPortalBtn">District 3206 Portal URL</button>
             <button type="button" class="btn btn-primary btn-sm" id="addModuleBtn">+ Add New</button>
           </div>`
        : `<button type="button" class="btn btn-primary btn-sm" id="addModuleBtn">+ Add New</button>`;
    contentArea.innerHTML = renderLoading(`Loading ${mod.title.toLowerCase()}...`);

    document
      .getElementById('districtPortalBtn')
      ?.addEventListener('click', openDistrictPortalModal);
    document
      .getElementById('addModuleBtn')
      ?.addEventListener('click', () => openEditorModal(moduleKey, null));

    const res = await request(mod.listEndpoint);
    const items = res.data || [];

    if (!items.length) {
      contentArea.innerHTML = `<div class="empty-state"><h3>No entries yet</h3><p>Click "+ Add New" above to publish content.</p></div>`;
      return;
    }

    contentArea.innerHTML = `
      <div class="admin-panel">
        <div class="table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                ${mod.columns.map((c) => `<th>${escapeHtml(c)}</th>`).join('')}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${items
                .map(
                  (item, idx) => `
                  <tr>
                    ${mod.rowHtml(item)}
                    <td style="white-space:nowrap;">
                      <button type="button" class="btn btn-secondary btn-sm" data-edit-idx="${idx}">Edit</button>
                      ${
                        canDeleteContent()
                          ? `<button type="button" class="btn btn-danger btn-sm" data-delete-id="${item._id}">Delete</button>`
                          : ''
                      }
                    </td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    contentArea.querySelectorAll('[data-edit-idx]').forEach((btn) => {
      btn.addEventListener('click', () =>
        openEditorModal(moduleKey, items[Number(btn.dataset.editIdx)])
      );
    });

    contentArea.querySelectorAll('[data-delete-id]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!window.confirm('Are you sure you want to delete this record?')) {
          return;
        }
        try {
          await request(`${mod.saveEndpoint}/${btn.dataset.deleteId}`, {
            method: 'DELETE',
          });
          showToast('Record deleted.');
          await loadSection(moduleKey);
        } catch (err) {
          showToast(err.message);
        }
      });
    });
  };

  const renderRegistrations = async () => {
    sectionTitle.textContent = 'Event Registrations';
    topActions.innerHTML = '';
    contentArea.innerHTML = renderLoading('Loading event registrations...');

    const res = await request('/events/admin/registrations');
    const items = res.data || [];

    if (!items.length) {
      contentArea.innerHTML = `<div class="empty-state"><h3>No event registrations yet</h3><p>Visitor registrations from Event Details pages will appear here.</p></div>`;
      return;
    }

    contentArea.innerHTML = `
      <div class="admin-panel">
        <div class="table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Participant</th>
                <th>Event</th>
                <th>Academic Info</th>
                <th>Status</th>
                ${canDeleteContent() ? '<th>Actions</th>' : ''}
              </tr>
            </thead>
            <tbody>
              ${items
                .map(
                  (r) => `
                <tr>
                  <td><strong>${escapeHtml(r.fullName)}</strong><br><small>${escapeHtml(r.email)} • ${escapeHtml(r.phone)}</small></td>
                  <td>${escapeHtml(r.event?.title || 'Deleted Event')}</td>
                  <td>${escapeHtml(r.department)} (${escapeHtml(r.yearOfStudy)})</td>
                  <td>
                    ${
                      canDeleteContent()
                        ? `<select class="form-control" style="padding:6px 10px;min-width:130px;" data-reg-status="${r._id}">
                            ${['confirmed', 'pending', 'cancelled']
                              .map(
                                (s) =>
                                  `<option value="${s}" ${r.status === s ? 'selected' : ''}>${s}</option>`
                              )
                              .join('')}
                          </select>`
                        : `<span class="badge badge-champagne">${escapeHtml(r.status)}</span>`
                    }
                  </td>
                  ${
                    canDeleteContent()
                      ? `<td><button type="button" class="btn btn-danger btn-sm" data-reg-del="${r._id}">Delete</button></td>`
                      : ''
                  }
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    contentArea.querySelectorAll('[data-reg-status]').forEach((sel) => {
      sel.addEventListener('change', async () => {
        try {
          await request(
            `/events/admin/registrations/${sel.dataset.regStatus}`,
            {
              method: 'PATCH',
              body: JSON.stringify({ status: sel.value }),
            }
          );
          showToast('Registration status updated.');
        } catch (err) {
          showToast(err.message);
        }
      });
    });

    contentArea.querySelectorAll('[data-reg-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!window.confirm('Delete this event registration?')) return;
        await request(`/events/admin/registrations/${btn.dataset.regDel}`, {
          method: 'DELETE',
        });
        showToast('Registration deleted.');
        await renderRegistrations();
      });
    });
  };

  const renderEnquiries = async (type) => {
    const isMembers = type === 'members';
    sectionTitle.textContent = isMembers
      ? 'Membership Enquiries (Join Rotaract)'
      : 'Contact Messages';
    topActions.innerHTML = '';
    contentArea.innerHTML = renderLoading('Loading enquiries...');

    const endpoint = isMembers ? '/members' : '/contacts';
    const statuses = isMembers
      ? ['pending', 'reviewed', 'accepted', 'archived']
      : ['unread', 'read', 'replied', 'archived'];

    const res = await request(endpoint);
    const items = res.data || [];

    if (!items.length) {
      contentArea.innerHTML = `<div class="empty-state"><h3>No submissions yet</h3><p>Visitor submissions will appear here in real time.</p></div>`;
      return;
    }

    contentArea.innerHTML = `
      <div class="admin-panel">
        <div class="table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Sender</th>
                <th>${isMembers ? 'Department & Year' : 'Subject'}</th>
                <th>Message</th>
                <th>Status</th>
                ${canDeleteContent() ? '<th>Actions</th>' : ''}
              </tr>
            </thead>
            <tbody>
              ${items
                .map(
                  (item) => `
                <tr>
                  <td><strong>${escapeHtml(item.fullName)}</strong><br><small>${escapeHtml(item.email)}${item.phone ? ` • ${escapeHtml(item.phone)}` : ''}</small></td>
                  <td>${isMembers ? `${escapeHtml(item.department)} (${escapeHtml(item.yearOfStudy)})` : escapeHtml(item.subject)}</td>
                  <td style="max-width:300px;">${escapeHtml(item.message || '—')}</td>
                  <td>
                    ${
                      canDeleteContent()
                        ? `<select class="form-control" style="padding:6px 10px;min-width:125px;" data-enq-status="${item._id}">
                            ${statuses
                              .map(
                                (s) =>
                                  `<option value="${s}" ${item.status === s ? 'selected' : ''}>${s}</option>`
                              )
                              .join('')}
                          </select>`
                        : `<span class="badge badge-champagne">${escapeHtml(item.status)}</span>`
                    }
                  </td>
                  ${
                    canDeleteContent()
                      ? `<td><button type="button" class="btn btn-danger btn-sm" data-enq-del="${item._id}">Delete</button></td>`
                      : ''
                  }
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    contentArea.querySelectorAll('[data-enq-status]').forEach((sel) => {
      sel.addEventListener('change', async () => {
        try {
          await request(`${endpoint}/${sel.dataset.enqStatus}`, {
            method: 'PATCH',
            body: JSON.stringify({ status: sel.value }),
          });
          showToast('Status updated.');
        } catch (err) {
          showToast(err.message);
        }
      });
    });

    contentArea.querySelectorAll('[data-enq-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!window.confirm('Delete this submission?')) return;
        await request(`${endpoint}/${btn.dataset.enqDel}`, {
          method: 'DELETE',
        });
        showToast('Submission deleted.');
        await renderEnquiries(type);
      });
    });
  };

  const renderAdminUsers = async () => {
    sectionTitle.textContent = 'Admin Accounts & Roles';
    topActions.innerHTML = `<button type="button" class="btn btn-primary btn-sm" id="addAdminUserBtn">+ Create Admin / Editor</button>`;
    contentArea.innerHTML = renderLoading('Loading admin accounts...');

    document
      .getElementById('addAdminUserBtn')
      ?.addEventListener('click', () => openAdminUserModal());

    const res = await request('/admin/users');
    const users = res.data || [];

    contentArea.innerHTML = `
      <div class="admin-panel">
        <div class="table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${users
                .map(
                  (u, idx) => `
                <tr>
                  <td><strong>${escapeHtml(u.name)}</strong></td>
                  <td>${escapeHtml(u.email)}</td>
                  <td><span class="badge badge-burgundy">${escapeHtml(u.role)}</span></td>
                  <td>${u.isActive ? 'Active' : 'Inactive'}</td>
                  <td style="white-space:nowrap;">
                    <button type="button" class="btn btn-secondary btn-sm" data-admin-edit="${idx}">Edit</button>
                    ${
                      currentAdmin.role === 'super_admin' &&
                      u._id !== currentAdmin._id
                        ? `<button type="button" class="btn btn-danger btn-sm" data-admin-del="${u._id}">Delete</button>`
                        : ''
                    }
                  </td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    contentArea.querySelectorAll('[data-admin-edit]').forEach((btn) => {
      btn.addEventListener('click', () =>
        openAdminUserModal(users[Number(btn.dataset.adminEdit)])
      );
    });

    contentArea.querySelectorAll('[data-admin-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!window.confirm('Delete this administrator account?')) return;
        try {
          await request(`/admin/users/${btn.dataset.adminDel}`, {
            method: 'DELETE',
          });
          showToast('Admin account deleted.');
          await renderAdminUsers();
        } catch (err) {
          showToast(err.message);
        }
      });
    });
  };

  const openAdminUserModal = (user = null) => {
    modalTitle.textContent = user ? 'Edit Admin Account' : 'Create Admin Account';
    const roleOptions =
      currentAdmin.role === 'super_admin'
        ? ['super_admin', 'admin', 'editor']
        : ['admin', 'editor'];

    modalBody.innerHTML = `
      <div id="adminUserModalStatus"></div>
      <form id="adminUserForm">
        <div class="form-group">
          <label class="form-label" for="auName">Full Name *</label>
          <input class="form-control" id="auName" name="name" type="text" required value="${escapeHtml(user?.name || '')}" />
        </div>
        ${
          !user
            ? `<div class="form-group">
                <label class="form-label" for="auEmail">Email *</label>
                <input class="form-control" id="auEmail" name="email" type="email" required />
              </div>`
            : ''
        }
        <div class="form-group">
          <label class="form-label" for="auPassword">${user ? 'New Password (leave blank to keep current)' : 'Password (min 8 chars) *'}</label>
          <input class="form-control" id="auPassword" name="password" type="password" ${user ? '' : 'required'} minlength="8" />
        </div>
        <div class="form-group">
          <label class="form-label" for="auRole">Role</label>
          <select class="form-control" id="auRole" name="role">
            ${roleOptions
              .map(
                (r) =>
                  `<option value="${r}" ${user?.role === r ? 'selected' : ''}>${r}</option>`
              )
              .join('')}
          </select>
        </div>
        ${
          user
            ? `<div class="form-group" style="display:flex;align-items:center;gap:10px;">
                <input type="checkbox" id="auActive" name="isActive" ${user.isActive ? 'checked' : ''} />
                <label for="auActive" style="margin:0;font-weight:600;color:var(--color-burgundy);">Account Active</label>
              </div>`
            : ''
        }
        <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:18px;">
          <button type="button" class="btn btn-secondary btn-sm" id="cancelAdminUserBtn">Cancel</button>
          <button type="submit" class="btn btn-primary btn-sm">Save Account</button>
        </div>
      </form>
    `;

    document
      .getElementById('cancelAdminUserBtn')
      ?.addEventListener('click', closeModal);

    const form = document.getElementById('adminUserForm');
    const statusBox = document.getElementById('adminUserModalStatus');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      statusBox.innerHTML = '';

      const payload = {
        name: form.elements.name.value.trim(),
        role: form.elements.role.value,
      };
      if (!user) payload.email = form.elements.email.value.trim();
      if (form.elements.password.value) {
        payload.password = form.elements.password.value;
      }
      if (user && form.elements.isActive) {
        payload.isActive = form.elements.isActive.checked;
      }

      try {
        await request(user ? `/admin/users/${user._id}` : '/admin/users', {
          method: user ? 'PATCH' : 'POST',
          body: JSON.stringify(payload),
        });
        closeModal();
        showToast(user ? 'Admin account updated.' : 'Admin account created.');
        await renderAdminUsers();
      } catch (err) {
        statusBox.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
      }
    });

    modal.classList.add('is-open');
  };

  /* --------------------------------------------------------------------------
     MANAGE HOMEPAGE HIGHLIGHTS / EVENTS (CUSTOM CLICK ACTIONS & ORDERING)
     -------------------------------------------------------------------------- */
  const ACTION_LABELS = {
    gallery: 'Open Image / Gallery',
    internal: 'Open Internal Page',
    external: 'Open External Website',
    none: 'No Redirect',
  };

  const INTERNAL_PAGES = [
    { value: 'events.html', label: 'Events Page (events.html)' },
    { value: 'projects.html', label: 'Projects Page (projects.html)' },
    { value: 'about.html', label: 'About Us (about.html)' },
    { value: 'team.html', label: 'Our Team (team.html)' },
    { value: 'gallery.html', label: 'Gallery (gallery.html)' },
    { value: 'achievements.html', label: 'Achievements (achievements.html)' },
    { value: 'news.html', label: 'News & Updates (news.html)' },
    { value: 'join.html', label: 'Join Rotaract (join.html)' },
    { value: 'contact.html', label: 'Contact Us (contact.html)' },
    { value: 'faq.html', label: 'FAQ (faq.html)' },
  ];

  const resolvePreviewImageSrc = (url) => {
    if (!url) return '';
    if (/^https?:\/\//i.test(url)) return url;
    return `../${url.replace(/^\/+/, '')}`;
  };

  const renderHighlightPreviewBox = (data) => {
    const imgSrc = resolvePreviewImageSrc(data.coverImageUrl);
    const actionText = ACTION_LABELS[data.clickActionType] || 'No Redirect';
    return `
      <div style="background:linear-gradient(160deg,#2B0014 0%,#1A000B 100%);border:1.5px solid #C6B598;border-radius:14px;padding:18px;color:#F8F0E0;margin-top:14px;">
        <div style="display:grid;grid-template-columns:160px 1fr;gap:16px;align-items:center;">
          <div style="height:170px;background:#F7E8D3;border:1px solid #C6B598;border-radius:10px;display:flex;align-items:center;justify-content:center;overflow:hidden;padding:6px;">
            ${
              imgSrc
                ? `<img src="${escapeHtml(imgSrc)}" alt="Preview" style="width:100%;height:100%;object-fit:contain;" />`
                : `<span style="color:#2B0014;font-size:0.78rem;font-weight:700;text-align:center;">CSS Editorial Visual<br>(No Cover Uploaded)</span>`
            }
          </div>
          <div>
            <span class="badge badge-champagne" style="margin-bottom:8px;">${escapeHtml(data.badgeLabel || 'Club Highlight')}</span>
            <h3 style="color:#F7E8D3;margin-bottom:4px;font-size:1.35rem;">${escapeHtml(data.title || 'Untitled Highlight')}</h3>
            <p style="color:#C6B598;font-size:0.84rem;font-weight:600;margin-bottom:8px;">${escapeHtml(data.eventDate || 'Date TBD')}</p>
            <p style="color:rgba(247,232,211,0.9);font-size:0.88rem;margin-bottom:10px;">${escapeHtml(data.shortDescription || 'Short description preview...')}</p>
            <div style="font-size:0.78rem;color:#C6B598;">
              <strong>Click Action:</strong> ${escapeHtml(actionText)}
              ${data.destination ? ` &rarr; ${escapeHtml(data.destination)}` : ''}
            </div>
          </div>
        </div>
      </div>
    `;
  };

  const openHighlightModal = (existing = null) => {
    modalTitle.textContent = existing
      ? 'Edit Homepage Highlight Event'
      : 'Add Homepage Highlight Event';

    const actionType = existing?.clickActionType || 'internal';
    const existingDest = existing?.destination || '';
    const isPresetInternal = INTERNAL_PAGES.some((p) => p.value === existingDest);
    const existingGallery = existing?.galleryImages || [];

    modalBody.innerHTML = `
      <div id="highlightFormStatus"></div>
      <form id="highlightEditorForm">
        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="hlTitle">Event Title *</label>
            <input class="form-control" id="hlTitle" name="title" type="text" required value="${escapeHtml(existing?.title || '')}" placeholder="e.g., 5th Installation Ceremony" />
          </div>
          <div class="form-group">
            <label class="form-label" for="hlDate">Event Date *</label>
            <input class="form-control" id="hlDate" name="eventDate" type="text" required value="${escapeHtml(existing?.eventDate || '')}" placeholder="e.g., September 25, 2026" />
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="hlBadge">Category / Badge Label</label>
            <input class="form-control" id="hlBadge" name="badgeLabel" type="text" value="${escapeHtml(existing?.badgeLabel || 'Club Highlight')}" placeholder="e.g., Annual Theme, Installation" />
          </div>
          <div class="form-group">
            <label class="form-label" for="hlOrder">Display Order</label>
            <input class="form-control" id="hlOrder" name="displayOrder" type="number" value="${escapeHtml(existing?.displayOrder ?? 0)}" />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="hlDesc">Short Description *</label>
          <textarea class="form-control" id="hlDesc" name="shortDescription" rows="3" required placeholder="Brief summary displayed in the horizontal accordion">${escapeHtml(existing?.shortDescription || '')}</textarea>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="hlCoverFile">Upload Cover Image (JPEG/PNG/WebP)</label>
            <input class="form-control" id="hlCoverFile" name="coverImage" type="file" accept="image/jpeg,image/png,image/webp" />
          </div>
          <div class="form-group">
            <label class="form-label" for="hlCoverUrl">Or Cover Image URL / Asset Path</label>
            <input class="form-control" id="hlCoverUrl" name="coverImageUrl" type="text" value="${escapeHtml(existing?.coverImageUrl || '')}" placeholder="https://... or assets/images/..." />
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="hlActionType">Click Action / Redirect Destination *</label>
            <select class="form-control" id="hlActionType" name="clickActionType">
              <option value="gallery" ${actionType === 'gallery' ? 'selected' : ''}>Option A — Open Image / Gallery</option>
              <option value="internal" ${actionType === 'internal' ? 'selected' : ''}>Option B — Open Internal Website Page</option>
              <option value="external" ${actionType === 'external' ? 'selected' : ''}>Option C — Open External Website</option>
              <option value="none" ${actionType === 'none' ? 'selected' : ''}>Option D — No Redirect</option>
            </select>
          </div>
          <div class="form-group" id="hlCtaGroup">
            <label class="form-label" for="hlCtaLabel">Button Label</label>
            <input class="form-control" id="hlCtaLabel" name="ctaLabel" type="text" value="${escapeHtml(existing?.ctaLabel || 'Explore')}" placeholder="e.g., View Gallery, Register Now" />
          </div>
        </div>

        <!-- Option A: Gallery Destination Fields -->
        <div id="destSectionGallery" class="admin-panel" style="padding:14px;background:var(--surface-paper);display:none;">
          <p style="font-weight:700;color:var(--color-burgundy);margin-bottom:8px;">Gallery / Lightbox Configuration</p>
          <div class="form-group">
            <label class="form-label" for="hlGalleryFiles">Upload Additional Gallery Images (multiple supported)</label>
            <input class="form-control" id="hlGalleryFiles" name="galleryFiles" type="file" multiple accept="image/jpeg,image/png,image/webp" />
          </div>
          <div class="form-group">
            <label class="form-label" for="hlGalleryUrls">Additional Gallery Image URLs (one per line)</label>
            <textarea class="form-control" id="hlGalleryUrls" name="galleryUrls" rows="2" placeholder="https://res.cloudinary.com/..."></textarea>
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" for="hlGalleryDestUrl">Or Single Destination Image URL (optional)</label>
            <input class="form-control" id="hlGalleryDestUrl" type="text" value="${actionType === 'gallery' ? escapeHtml(existingDest) : ''}" placeholder="Uses cover & gallery images automatically if blank" />
          </div>
          ${
            existingGallery.length
              ? `<div style="margin-top:12px;">
                  <strong style="font-size:0.82rem;color:var(--color-burgundy);">Existing Gallery Images (check to remove):</strong>
                  <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:8px;">
                    ${existingGallery
                      .map(
                        (g, idx) => `
                        <label style="display:flex;flex-direction:column;align-items:center;gap:4px;font-size:0.75rem;border:1px solid var(--border-champagne);padding:6px;border-radius:6px;background:#fff;">
                          <img src="${escapeHtml(resolvePreviewImageSrc(g.url))}" alt="Gallery ${idx + 1}" style="width:64px;height:64px;object-fit:cover;border-radius:4px;" />
                          <span><input type="checkbox" name="removeGalleryUrl" value="${escapeHtml(g.url)}" /> Remove</span>
                        </label>`
                      )
                      .join('')}
                  </div>
                </div>`
              : ''
          }
        </div>

        <!-- Option B: Internal Page Fields -->
        <div id="destSectionInternal" class="admin-panel" style="padding:14px;background:var(--surface-paper);display:none;">
          <div class="form-group">
            <label class="form-label" for="hlInternalSelect">Select Website Page *</label>
            <select class="form-control" id="hlInternalSelect">
              ${INTERNAL_PAGES.map(
                (p) =>
                  `<option value="${escapeHtml(p.value)}" ${existingDest === p.value ? 'selected' : ''}>${escapeHtml(p.label)}</option>`
              ).join('')}
              <option value="__custom__" ${actionType === 'internal' && existingDest && !isPresetInternal ? 'selected' : ''}>Custom Internal Path (e.g., event-details.html?slug=...)</option>
            </select>
          </div>
          <div class="form-group" id="hlCustomInternalWrap" style="display:${actionType === 'internal' && existingDest && !isPresetInternal ? 'block' : 'none'};margin-bottom:0;">
            <label class="form-label" for="hlCustomInternalInput">Custom Internal Path</label>
            <input class="form-control" id="hlCustomInternalInput" type="text" value="${actionType === 'internal' && !isPresetInternal ? escapeHtml(existingDest) : ''}" placeholder="event-details.html?slug=5th-installation-ceremony-the-big-bang-theory" />
          </div>
        </div>

        <!-- Option C: External URL Fields -->
        <div id="destSectionExternal" class="admin-panel" style="padding:14px;background:var(--surface-paper);display:none;">
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" for="hlExternalUrl">External Website URL (opens in new tab) *</label>
            <input class="form-control" id="hlExternalUrl" type="url" value="${actionType === 'external' ? escapeHtml(existingDest) : ''}" placeholder="https://forms.gle/..." />
          </div>
        </div>

        <!-- Option D: No Redirect -->
        <div id="destSectionNone" class="alert alert-info" style="display:none;">
          <strong>No Redirect:</strong> Visitors can expand and read this highlight card without navigating away.
        </div>

        <div class="form-group" style="display:flex;align-items:center;gap:10px;margin-top:12px;">
          <input type="checkbox" id="hlPublished" name="isPublished" ${existing ? (existing.isPublished ? 'checked' : '') : 'checked'} />
          <label for="hlPublished" style="margin:0;font-weight:600;color:var(--color-burgundy);">Publish on Homepage Immediately</label>
        </div>

        <div id="highlightLivePreviewWrap"></div>

        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-top:18px;">
          <button type="button" class="btn btn-champagne btn-sm" id="previewHighlightBtn">Preview Card</button>
          <div style="display:flex;gap:10px;">
            <button type="button" class="btn btn-secondary btn-sm" id="cancelHighlightModalBtn">Cancel</button>
            <button type="submit" class="btn btn-primary btn-sm" id="saveHighlightBtn">${existing ? 'Save Changes' : 'Save Highlight'}</button>
          </div>
        </div>
      </form>
    `;

    const form = document.getElementById('highlightEditorForm');
    const actionSelect = document.getElementById('hlActionType');
    const internalSelect = document.getElementById('hlInternalSelect');
    const customInternalWrap = document.getElementById('hlCustomInternalWrap');
    const customInternalInput = document.getElementById('hlCustomInternalInput');
    const externalUrlInput = document.getElementById('hlExternalUrl');
    const galleryDestInput = document.getElementById('hlGalleryDestUrl');
    const previewWrap = document.getElementById('highlightLivePreviewWrap');
    const statusBox = document.getElementById('highlightFormStatus');
    const saveBtn = document.getElementById('saveHighlightBtn');

    const syncDestinationVisibility = () => {
      const val = actionSelect.value;
      document.getElementById('destSectionGallery').style.display =
        val === 'gallery' ? 'block' : 'none';
      document.getElementById('destSectionInternal').style.display =
        val === 'internal' ? 'block' : 'none';
      document.getElementById('destSectionExternal').style.display =
        val === 'external' ? 'block' : 'none';
      document.getElementById('destSectionNone').style.display =
        val === 'none' ? 'block' : 'none';
      document.getElementById('hlCtaGroup').style.display =
        val === 'none' ? 'none' : 'block';
    };

    const getResolvedDestination = () => {
      const type = actionSelect.value;
      if (type === 'internal') {
        return internalSelect.value === '__custom__'
          ? customInternalInput.value.trim()
          : internalSelect.value;
      }
      if (type === 'external') return externalUrlInput.value.trim();
      if (type === 'gallery') return galleryDestInput.value.trim();
      return '';
    };

    actionSelect.addEventListener('change', syncDestinationVisibility);
    internalSelect.addEventListener('change', () => {
      customInternalWrap.style.display =
        internalSelect.value === '__custom__' ? 'block' : 'none';
    });
    syncDestinationVisibility();

    document
      .getElementById('cancelHighlightModalBtn')
      ?.addEventListener('click', closeModal);

    document
      .getElementById('previewHighlightBtn')
      ?.addEventListener('click', () => {
        const coverFile = document.getElementById('hlCoverFile').files?.[0];
        const previewUrl = coverFile
          ? URL.createObjectURL(coverFile)
          : document.getElementById('hlCoverUrl').value.trim();
        previewWrap.innerHTML = renderHighlightPreviewBox({
          title: form.elements.title.value.trim(),
          badgeLabel: form.elements.badgeLabel.value.trim(),
          eventDate: form.elements.eventDate.value.trim(),
          shortDescription: form.elements.shortDescription.value.trim(),
          coverImageUrl: previewUrl,
          clickActionType: actionSelect.value,
          destination: getResolvedDestination(),
        });
      });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      statusBox.innerHTML = '';

      const actionVal = actionSelect.value;
      const destVal = getResolvedDestination();
      if (actionVal === 'external' && !/^https?:\/\/.+/i.test(destVal)) {
        statusBox.innerHTML = `<div class="alert alert-error">Please enter a valid external URL starting with http:// or https://.</div>`;
        return;
      }
      if (actionVal === 'internal' && !destVal) {
        statusBox.innerHTML = `<div class="alert alert-error">Please select or enter an internal website page.</div>`;
        return;
      }

      saveBtn.disabled = true;
      saveBtn.textContent = 'Saving...';

      try {
        const fd = new FormData();
        fd.append('title', form.elements.title.value.trim());
        fd.append('eventDate', form.elements.eventDate.value.trim());
        fd.append('badgeLabel', form.elements.badgeLabel.value.trim());
        fd.append('shortDescription', form.elements.shortDescription.value.trim());
        fd.append('displayOrder', form.elements.displayOrder.value || '0');
        fd.append('clickActionType', actionVal);
        fd.append('destination', destVal);
        fd.append('ctaLabel', form.elements.ctaLabel.value.trim() || 'Explore');
        fd.append('isPublished', form.elements.isPublished.checked ? 'true' : 'false');
        fd.append('coverImageUrl', form.elements.coverImageUrl.value.trim());

        const coverFile = document.getElementById('hlCoverFile').files?.[0];
        if (coverFile) fd.append('coverImage', coverFile);

        const galleryFiles = document.getElementById('hlGalleryFiles')?.files || [];
        for (const gf of galleryFiles) {
          fd.append('galleryFiles', gf);
        }

        const galleryUrls = document.getElementById('hlGalleryUrls')?.value.trim();
        if (galleryUrls) fd.append('galleryUrls', galleryUrls);

        const removeChecked = Array.from(
          form.querySelectorAll('input[name="removeGalleryUrl"]:checked')
        ).map((el) => el.value);
        if (removeChecked.length) {
          fd.append('removeGalleryUrls', JSON.stringify(removeChecked));
        }

        await request(
          existing ? `/highlights/${existing._id}` : '/highlights',
          { method: existing ? 'PUT' : 'POST', body: fd }
        );

        closeModal();
        showToast(existing ? 'Highlight updated!' : 'Highlight created!');
        await renderHighlightsManager();
      } catch (err) {
        statusBox.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
      } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = existing ? 'Save Changes' : 'Save Highlight';
      }
    });

    modal.classList.add('is-open');
  };

  const renderHighlightsManager = async () => {
    sectionTitle.textContent = 'Manage Homepage Highlights / Events';
    topActions.innerHTML = `<button type="button" class="btn btn-primary btn-sm" id="addHighlightBtn">+ Add Highlight Event</button>`;
    contentArea.innerHTML = renderLoading('Loading homepage highlights...');

    document
      .getElementById('addHighlightBtn')
      ?.addEventListener('click', () => openHighlightModal(null));

    const res = await request('/highlights/admin/all');
    const items = res.data || [];

    if (!items.length) {
      contentArea.innerHTML = `<div class="empty-state"><h3>No homepage highlights yet</h3><p>Click "+ Add Highlight Event" to add an event to the homepage horizontal accordion.</p></div>`;
      return;
    }

    contentArea.innerHTML = `
      <div class="admin-panel">
        <p style="font-size:0.88rem;color:var(--text-secondary);margin-bottom:16px;">
          Published items appear automatically in the homepage horizontal accordion ordered by <strong>Order</strong>.
        </p>
        <div class="table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Event &amp; Date</th>
                <th>Click Action / Destination</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${items
                .map(
                  (item, idx) => `
                  <tr>
                    <td style="white-space:nowrap;">
                      <strong>#${escapeHtml(item.displayOrder)}</strong>
                      <div style="display:flex;gap:4px;margin-top:4px;">
                        <button type="button" class="btn btn-secondary btn-sm" style="padding:2px 8px;" data-hl-move="-1" data-hl-idx="${idx}" ${idx === 0 ? 'disabled' : ''} title="Move Up">&uarr;</button>
                        <button type="button" class="btn btn-secondary btn-sm" style="padding:2px 8px;" data-hl-move="1" data-hl-idx="${idx}" ${idx === items.length - 1 ? 'disabled' : ''} title="Move Down">&darr;</button>
                      </div>
                    </td>
                    <td>
                      <strong>${escapeHtml(item.title)}</strong><br>
                      <small style="color:var(--text-muted);">${escapeHtml(item.eventDate)} • ${escapeHtml(item.badgeLabel || 'Club Highlight')}</small>
                    </td>
                    <td>
                      <span class="badge badge-champagne">${escapeHtml(ACTION_LABELS[item.clickActionType] || item.clickActionType)}</span>
                      ${item.destination ? `<br><small style="color:var(--text-muted);">${escapeHtml(item.destination)}</small>` : ''}
                      ${item.clickActionType === 'gallery' ? `<br><small style="color:var(--text-muted);">${(item.galleryImages?.length || 0) + (item.coverImageUrl ? 1 : 0)} image(s)</small>` : ''}
                    </td>
                    <td>
                      <button type="button" class="btn btn-sm ${item.isPublished ? 'btn-primary' : 'btn-secondary'}" data-hl-toggle="${item._id}" data-hl-pub="${item.isPublished ? 'true' : 'false'}">
                        ${item.isPublished ? 'Published' : 'Hidden'}
                      </button>
                    </td>
                    <td style="white-space:nowrap;">
                      <button type="button" class="btn btn-champagne btn-sm" data-hl-preview="${idx}">Preview</button>
                      <button type="button" class="btn btn-secondary btn-sm" data-hl-edit="${idx}">Edit</button>
                      ${
                        canDeleteContent()
                          ? `<button type="button" class="btn btn-danger btn-sm" data-hl-del="${item._id}">Delete</button>`
                          : ''
                      }
                    </td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    contentArea.querySelectorAll('[data-hl-preview]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = items[Number(btn.dataset.hlPreview)];
        modalTitle.textContent = `Preview: ${item.title}`;
        modalBody.innerHTML = renderHighlightPreviewBox(item);
        modal.classList.add('is-open');
      });
    });

    contentArea.querySelectorAll('[data-hl-edit]').forEach((btn) => {
      btn.addEventListener('click', () =>
        openHighlightModal(items[Number(btn.dataset.hlEdit)])
      );
    });

    contentArea.querySelectorAll('[data-hl-toggle]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const nextPub = btn.dataset.hlPub !== 'true';
        const fd = new FormData();
        fd.append('isPublished', String(nextPub));
        await request(`/highlights/${btn.dataset.hlToggle}`, {
          method: 'PUT',
          body: fd,
        });
        showToast(nextPub ? 'Highlight published!' : 'Highlight hidden from homepage.');
        await renderHighlightsManager();
      });
    });

    contentArea.querySelectorAll('[data-hl-move]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const idx = Number(btn.dataset.hlIdx);
        const dir = Number(btn.dataset.hlMove);
        const targetIdx = idx + dir;
        if (targetIdx < 0 || targetIdx >= items.length) return;
        const reordered = [...items];
        const [moved] = reordered.splice(idx, 1);
        reordered.splice(targetIdx, 0, moved);
        await request('/highlights/reorder', {
          method: 'PATCH',
          body: JSON.stringify({
            items: reordered.map((it, i) => ({ id: it._id, displayOrder: i + 1 })),
          }),
        });
        showToast('Display order updated.');
        await renderHighlightsManager();
      });
    });

    contentArea.querySelectorAll('[data-hl-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!window.confirm('Delete this homepage highlight event?')) return;
        await request(`/highlights/${btn.dataset.hlDel}`, { method: 'DELETE' });
        showToast('Highlight deleted.');
        await renderHighlightsManager();
      });
    });
  };

  /* --------------------------------------------------------------------------
     MANAGE SERVICE STORIES ("MOMENTS THAT MATTER")
     -------------------------------------------------------------------------- */
  const openStoryModal = (existing = null) => {
    modalTitle.textContent = existing ? 'Edit Service Story' : 'Add Service Story';
    const existingGalleryUrls = (existing?.galleryImages || []).map((g) => g.url);

    modalBody.innerHTML = `
      <div id="storyModalStatus"></div>
      <form id="storyEditorForm">
        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="stTitle">Story Title *</label>
            <input class="form-control" id="stTitle" name="title" type="text" required value="${escapeHtml(existing?.title || '')}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="stDate">Activity Date *</label>
            <input class="form-control" id="stDate" name="storyDate" type="text" required value="${escapeHtml(existing?.storyDate || '')}" placeholder="e.g., September 25, 2026" />
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="stCategory">Category</label>
            <input class="form-control" id="stCategory" name="category" type="text" list="stCategoryOptions" value="${escapeHtml(existing?.category || 'Community Service')}" />
            <datalist id="stCategoryOptions">
              <option value="Community Service"></option>
              <option value="Leadership &amp; Fellowship"></option>
              <option value="Fellowship"></option>
              <option value="Education &amp; Literacy"></option>
              <option value="Environment"></option>
              <option value="Health &amp; Wellness"></option>
              <option value="Installation Ceremony"></option>
            </datalist>
          </div>
          <div class="form-group">
            <label class="form-label" for="stOrder">Display Order</label>
            <input class="form-control" id="stOrder" name="displayOrder" type="number" value="${escapeHtml(existing?.displayOrder ?? 0)}" />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="stShortDesc">Short Summary / Story Excerpt *</label>
          <textarea class="form-control" id="stShortDesc" name="shortDescription" required style="min-height:76px;">${escapeHtml(existing?.shortDescription || '')}</textarea>
        </div>

        <div class="form-group">
          <label class="form-label" for="stFullDesc">Detailed Story Narrative *</label>
          <textarea class="form-control" id="stFullDesc" name="description" required style="min-height:130px;">${escapeHtml(existing?.description || '')}</textarea>
        </div>

        <div class="form-group">
          <label class="form-label" for="stImpact">Verified Impact Details (Optional)</label>
          <textarea class="form-control" id="stImpact" name="impactDetails" style="min-height:72px;" placeholder="Enter verified outcomes only if available...">${escapeHtml(existing?.impactDetails || '')}</textarea>
          <p class="form-hint">Shown only when filled with verified activity impact details.</p>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="stCoverFile">Upload Cover Photograph</label>
            <input class="form-control" id="stCoverFile" name="coverImage" type="file" accept="image/jpeg,image/png,image/webp" />
          </div>
          <div class="form-group">
            <label class="form-label" for="stCoverUrl">Or Cover Image URL</label>
            <input class="form-control" id="stCoverUrl" name="coverImageUrl" type="text" value="${escapeHtml(existing?.coverImageUrl || '')}" placeholder="https://..." />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="stGalleryFiles">Upload Additional Activity Photographs (Multiple)</label>
          <input class="form-control" id="stGalleryFiles" name="galleryFiles" type="file" multiple accept="image/jpeg,image/png,image/webp" />
          <p class="form-hint">Upload up to 8 photographs to appear in the full story view.</p>
        </div>

        <div class="form-group">
          <label class="form-label" for="stGalleryUrls">Additional Photo URLs (One per line, optional)</label>
          <textarea class="form-control" id="stGalleryUrls" name="galleryUrls" style="min-height:72px;">${escapeHtml(existingGalleryUrls.join('\n'))}</textarea>
        </div>

        <div class="form-group">
          <label class="form-label" for="stDest">Custom Destination URL (Optional)</label>
          <input class="form-control" id="stDest" name="destinationUrl" type="text" value="${escapeHtml(existing?.destinationUrl || '')}" placeholder="Leave blank for Full Story View (story-details.html)" />
          <p class="form-hint">Optional external URL (https://...) or internal page path. Leave blank to open the dedicated story detail page.</p>
        </div>

        <div style="display:flex;gap:18px;flex-wrap:wrap;margin:10px 0 18px;">
          <label style="display:flex;align-items:center;gap:8px;font-weight:600;color:var(--color-burgundy);cursor:pointer;">
            <input type="checkbox" name="isFeatured" ${existing?.isFeatured ? 'checked' : ''} />
            Feature as Main Story
          </label>
          <label style="display:flex;align-items:center;gap:8px;font-weight:600;color:var(--color-burgundy);cursor:pointer;">
            <input type="checkbox" name="isPublished" ${existing ? (existing.isPublished ? 'checked' : '') : 'checked'} />
            Published
          </label>
          <label style="display:flex;align-items:center;gap:8px;font-weight:600;color:var(--color-burgundy);cursor:pointer;">
            <input type="checkbox" name="isPlaceholder" ${existing?.isPlaceholder ? 'checked' : ''} />
            Editable Placeholder
          </label>
        </div>

        <div style="display:flex;justify-content:flex-end;gap:10px;">
          <button type="button" class="btn btn-secondary btn-sm" id="stCancelBtn">Cancel</button>
          <button type="submit" class="btn btn-primary btn-sm" id="stSaveBtn">${existing ? 'Save Story' : 'Publish Story'}</button>
        </div>
      </form>
    `;

    document.getElementById('stCancelBtn')?.addEventListener('click', closeModal);
    const form = document.getElementById('storyEditorForm');
    const statusBox = document.getElementById('storyModalStatus');
    const saveBtn = document.getElementById('stSaveBtn');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      statusBox.innerHTML = '';
      saveBtn.disabled = true;
      saveBtn.textContent = 'Saving...';

      try {
        const fd = new FormData();
        fd.append('title', form.elements.title.value.trim());
        fd.append('storyDate', form.elements.storyDate.value.trim());
        fd.append('category', form.elements.category.value.trim());
        fd.append('displayOrder', form.elements.displayOrder.value || '0');
        fd.append('shortDescription', form.elements.shortDescription.value.trim());
        fd.append('description', form.elements.description.value.trim());
        fd.append('impactDetails', form.elements.impactDetails.value.trim());
        fd.append('coverImageUrl', form.elements.coverImageUrl.value.trim());
        fd.append('galleryUrls', form.elements.galleryUrls.value.trim());
        fd.append('destinationUrl', form.elements.destinationUrl.value.trim());
        fd.append('isFeatured', form.elements.isFeatured.checked ? 'true' : 'false');
        fd.append('isPublished', form.elements.isPublished.checked ? 'true' : 'false');
        fd.append('isPlaceholder', form.elements.isPlaceholder.checked ? 'true' : 'false');

        const coverFiles = form.elements.coverImage?.files;
        if (coverFiles && coverFiles[0]) {
          fd.append('coverImage', coverFiles[0]);
        }
        const extraFiles = form.elements.galleryFiles?.files;
        if (extraFiles && extraFiles.length) {
          Array.from(extraFiles).forEach((f) => fd.append('galleryFiles', f));
        }

        const endpoint = existing ? `/stories/${existing._id}` : '/stories';
        await request(endpoint, { method: existing ? 'PUT' : 'POST', body: fd });
        closeModal();
        showToast(existing ? 'Service story updated!' : 'Service story published!');
        await renderStoriesManager();
      } catch (err) {
        statusBox.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
      } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = existing ? 'Save Story' : 'Publish Story';
      }
    });

    modal.classList.add('is-open');
  };

  const renderStoriesManager = async () => {
    sectionTitle.textContent = 'Manage Service Stories (Moments That Matter)';
    topActions.innerHTML = `<button type="button" class="btn btn-primary btn-sm" id="addStoryBtn">+ Add Service Story</button>`;
    contentArea.innerHTML = renderLoading('Loading service stories...');

    document
      .getElementById('addStoryBtn')
      ?.addEventListener('click', () => openStoryModal(null));

    const res = await request('/stories/admin/all');
    const items = res.data || [];

    if (!items.length) {
      contentArea.innerHTML = `
        <div class="empty-state">
          <h3>No service stories yet</h3>
          <p>Create your first featured story or activity narrative for "Moments That Matter" on the homepage.</p>
        </div>
      `;
      return;
    }

    contentArea.innerHTML = `
      <div class="admin-panel">
        <div class="table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Story Title</th>
                <th>Category &amp; Date</th>
                <th>Photos &amp; Impact</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${items
                .map((item, idx) => {
                  const thumbUrl = resolvePreviewImageSrc(item.coverImageUrl);
                  return `
                  <tr>
                    <td>
                      <div style="display:flex;align-items:center;gap:12px;">
                        <div style="width:52px;height:42px;border-radius:6px;overflow:hidden;border:1px solid var(--border-champagne);background:var(--surface-parchment);flex-shrink:0;display:flex;align-items:center;justify-content:center;">
                          ${
                            thumbUrl
                              ? `<img src="${escapeHtml(thumbUrl)}" alt="" style="width:100%;height:100%;object-fit:cover;" />`
                              : `<span style="font-size:0.65rem;color:var(--text-muted);">Story</span>`
                          }
                        </div>
                        <div>
                          <strong>${escapeHtml(item.title)}</strong>
                          ${item.isFeatured ? '<span class="badge badge-burgundy" style="margin-left:6px;">Featured</span>' : ''}
                          <br><small style="color:var(--text-muted);">${escapeHtml(item.shortDescription)}</small>
                        </div>
                      </div>
                    </td>
                    <td><span class="badge badge-champagne">${escapeHtml(item.category)}</span><br><small>${escapeHtml(item.storyDate)}</small></td>
                    <td><small>${1 + (item.galleryImages?.length || 0)} photo slot(s)${item.impactDetails ? ' • Verified Impact' : ''}</small></td>
                    <td><span class="badge ${item.isPublished ? 'badge-champagne' : 'badge-placeholder'}">${item.isPublished ? 'Published' : 'Draft'}</span></td>
                    <td style="white-space:nowrap;">
                      <button type="button" class="btn btn-secondary btn-sm" data-st-edit="${idx}">Edit</button>
                      <button type="button" class="btn btn-secondary btn-sm" data-st-toggle="${item._id}" data-st-pub="${item.isPublished}">${item.isPublished ? 'Unpublish' : 'Publish'}</button>
                      ${
                        canDeleteContent()
                          ? `<button type="button" class="btn btn-danger btn-sm" data-st-del="${item._id}">Delete</button>`
                          : ''
                      }
                    </td>
                  </tr>`;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    contentArea.querySelectorAll('[data-st-edit]').forEach((btn) => {
      btn.addEventListener('click', () =>
        openStoryModal(items[Number(btn.dataset.stEdit)])
      );
    });

    contentArea.querySelectorAll('[data-st-toggle]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const nextPub = btn.dataset.stPub !== 'true';
        const fd = new FormData();
        fd.append('isPublished', String(nextPub));
        await request(`/stories/${btn.dataset.stToggle}`, {
          method: 'PUT',
          body: fd,
        });
        showToast(nextPub ? 'Story published!' : 'Story unpublished.');
        await renderStoriesManager();
      });
    });

    contentArea.querySelectorAll('[data-st-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!window.confirm('Delete this service story?')) return;
        await request(`/stories/${btn.dataset.stDel}`, { method: 'DELETE' });
        showToast('Service story deleted.');
        await renderStoriesManager();
      });
    });
  };

  /* --------------------------------------------------------------------------
     SECTION ROUTER
     -------------------------------------------------------------------------- */
  async function loadSection(section) {
    activeSection = section;
    navButtons.forEach((b) =>
      b.classList.toggle('is-active', b.dataset.section === section)
    );

    try {
      if (section === 'overview') return await renderOverview();
      if (section === 'highlights') return await renderHighlightsManager();
      if (section === 'stories') return await renderStoriesManager();
      if (MODULES[section]) return await renderContentModule(section);
      if (section === 'registrations') return await renderRegistrations();
      if (section === 'members') return await renderEnquiries('members');
      if (section === 'contacts') return await renderEnquiries('contacts');
      if (section === 'admins') return await renderAdminUsers();
    } catch (err) {
      contentArea.innerHTML = `<div class="alert alert-error">Failed to load section: ${escapeHtml(err.message)}</div>`;
    }
  }

  navButtons.forEach((btn) => {
    btn.addEventListener('click', () => loadSection(btn.dataset.section));
  });

  await loadSection('overview');
});
