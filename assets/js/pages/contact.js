/* ==========================================================================
   CONTACT US FORM
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const { request, escapeHtml } = window.RKCE_API;
  const { showToast } = window.RKCE_UI;

  const form = document.getElementById('contactForm');
  const statusBox = document.getElementById('contactFormStatus');
  const submitBtn = document.getElementById('contactSubmitBtn');

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    statusBox.innerHTML = '';

    const data = Object.fromEntries(new FormData(form).entries());
    if (
      !data.fullName.trim() ||
      !data.email.trim() ||
      !data.subject.trim() ||
      !data.message.trim()
    ) {
      statusBox.innerHTML = `<div class="alert alert-error">Please complete all required fields.</div>`;
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending Message...';

    try {
      const res = await request('/contacts', {
        method: 'POST',
        body: JSON.stringify(data),
      });

      statusBox.innerHTML = `
        <div class="alert alert-success">
          <strong>Message Sent!</strong><br />
          ${escapeHtml(res.message)}
        </div>`;
      form.reset();
      showToast('Contact message delivered!');
    } catch (err) {
      statusBox.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Message';
    }
  });
});
