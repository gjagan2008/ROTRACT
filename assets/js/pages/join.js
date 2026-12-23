/* ==========================================================================
   JOIN ROTARACT MEMBERSHIP INTEREST FORM
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const { request, escapeHtml } = window.RKCE_API;
  const { showToast } = window.RKCE_UI;

  const form = document.getElementById('joinRotaractForm');
  const statusBox = document.getElementById('joinFormStatus');
  const submitBtn = document.getElementById('joinSubmitBtn');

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
      statusBox.innerHTML = `<div class="alert alert-error">Please fill in all required fields before submitting.</div>`;
      return;
    }

    const emailRegex = /^\S+@\S+\.\S+$/;
    if (!emailRegex.test(data.email.trim())) {
      statusBox.innerHTML = `<div class="alert alert-error">Please enter a valid email address.</div>`;
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting Application...';

    try {
      const res = await request('/members', {
        method: 'POST',
        body: JSON.stringify(data),
      });

      statusBox.innerHTML = `
        <div class="alert alert-success">
          <strong>Submission Received!</strong><br />
          ${escapeHtml(res.message)} You are also welcome to join our weekly meetings every Wednesday at 4:00 PM on campus.
        </div>`;
      form.reset();
      showToast('Membership interest submitted!');
    } catch (err) {
      statusBox.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Membership Interest';
    }
  });
});
