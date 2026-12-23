/* ==========================================================================
   EVENTS & MONTHLY BULLETINS PAGE (UNIFIED PORTAL MOUNT)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', async () => {
  const { request } = window.RKCE_API;
  const portalMount = document.getElementById('recentEventsPortal');
  if (!portalMount || !window.RKCE_EVENTS_PORTAL) return;

  const [eventsRes, bulletinsRes] = await Promise.allSettled([
    request('/events'),
    request('/bulletins'),
  ]);

  const eventsData = eventsRes.status === 'fulfilled' ? eventsRes.value.data || [] : [];
  const bulletinsData =
    bulletinsRes.status === 'fulfilled' ? bulletinsRes.value.data || [] : [];

  window.RKCE_EVENTS_PORTAL.mount(portalMount, {
    events: eventsData,
    bulletins: bulletinsData,
    offlineFallback: eventsRes.status !== 'fulfilled',
  });
});
