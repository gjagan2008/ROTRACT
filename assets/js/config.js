/* ==========================================================================
   ROTARACT CLUB OF KCE — FRONTEND CONFIGURATION & VERIFIED CLUB CONSTANTS
   ========================================================================== */

(function attachConfig(global) {
  const metaApiUrl = document
    .querySelector('meta[name="rkce-api-url"]')
    ?.getAttribute('content')
    ?.trim();

  const isLocalHost =
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1';

  // Update the production Render URL below once your backend is deployed on Render.
  const PRODUCTION_API_URL = 'https://rotaract-kce-api.onrender.com/api/v1';
  const LOCAL_API_URL = 'http://localhost:5000/api/v1';

  const API_BASE_URL =
    window.__RKCE_API_URL__ ||
    (metaApiUrl && metaApiUrl.length > 0 ? metaApiUrl : '') ||
    (isLocalHost ? LOCAL_API_URL : PRODUCTION_API_URL);

  const OFFICIAL_CLUB = {
    name: 'Rotaract Club of Karpagam College of Engineering',
    shortWordmark: 'ROTARACT KCE',
    location: 'Coimbatore, Tamil Nadu, India',
    partnerClub: 'Rotary Club of Coimbatore Spectrum',
    theme2026: 'Multiverse of Stardom',
    installationDate: 'September 25, 2026',
    installationTitle: '5th Installation Ceremony',
    installationTheme: 'The Big Bang Theory',
    meetings: 'Every Wednesday at 4:00 PM on campus',
    email: 'rotaractclubofkce@gmail.com',
    instagram: 'https://www.instagram.com/rotaractkarpagam/',
    linkedin:
      'https://www.linkedin.com/company/rotaract-club-of-karpagam-college-of-engineering',
    officeBearers: [
      {
        name: 'Rtr. Shivani M.C.',
        role: 'President',
        bio: 'Editable placeholder: Update President bio and portrait from the Admin Dashboard.',
      },
      {
        name: 'Rtr. Sham Roshan P.',
        role: 'Vice President',
        bio: 'Editable placeholder: Update Vice President bio and portrait from the Admin Dashboard.',
      },
      {
        name: 'Rtr. Sri Balan G.',
        role: 'Secretary Administration',
        bio: 'Editable placeholder: Update Secretary Administration bio and portrait from the Admin Dashboard.',
      },
      {
        name: 'Rtr. Nithesh M.',
        role: 'Secretary Communication',
        bio: 'Editable placeholder: Update Secretary Communication bio and portrait from the Admin Dashboard.',
      },
      {
        name: 'Rtr. JPP. KavinkumarN',
        role: 'Club Advisor',
        bio: 'Editable placeholder: Update Club Advisor bio and portrait from the Admin Dashboard.',
      },
      {
        name: 'Dr. D. Prabakar',
        role: 'Staff Coordinator',
        bio: 'Editable placeholder: Update Staff Coordinator bio and portrait from the Admin Dashboard.',
      },
    ],
    prayer: {
      eyebrow: 'Rotaract Club of Karpagam College of Engineering',
      heading: 'THE ROTARACT PRAYER',
      opening: 'Oh God, our Almighty Father and Ruler of the Universe,',
      paragraphs: [
        'We thank Thee for the inspiration Thou hast given us for the Rotaract movement, based upon Fellowship through Service.',
        'We humbly beg Thee to continue Thy grace, to enable us to do our service —',
        'To ourselves, to our neighbours, and to the honour and glory of Thy holy name.',
      ],
      ending: 'Amen.',
    },
  };

  global.RKCE_CONFIG = {
    API_BASE_URL,
    OFFICIAL_CLUB,
  };
})(window);
