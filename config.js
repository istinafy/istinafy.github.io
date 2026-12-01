// Contact lines are filled in by the owner; empty means "coming soon" is shown instead of a link.
window.SITE_CONFIG = {
  whatsapp: "31643705418",          // international format without + or spaces, e.g. "31612345678"
  email: "istinafy@gmail.com",             // e.g. "info@example.com"
  waChannel: "",                    // WhatsApp channel address, e.g. "https://whatsapp.com/channel/0029Va..."; empty hides the link
  social: [
    { id: "instagram", name: "Instagram", url: "https://www.instagram.com/istinafy/" },
    { id: "tiktok", name: "TikTok", url: "https://www.tiktok.com/@istinafyy" },
    { id: "youtube", name: "YouTube", url: "https://www.youtube.com/@istinafy" },
    { id: "facebook", name: "Facebook", url: "https://www.facebook.com/istinafyy" }
  ],
  // The footer prints only the filled fields; with all of them empty the legal line is not printed at all.
  legal: { kvk: "", btw: "", address: "", termsUrl: "", privacyUrl: "" },
  // Lawyer portal sign-in address; empty sends "Giriş" to an e-mail asking for portal access.
  portalUrl: "https://portal.istinafy.com",
  // Which doors site-uret.js builds. public: false (lawyer pilot, 28.11.2026) turns every page for individuals and
  // companies into a redirect to the lawyer site and keeps it out of the sitemap; true brings those pages back unchanged.
  doors: { lawyer: true, public: false },
  // Countries whose rules the lawyer tools serve; "active" means in the pilot.
  countries: { NL: "active" },
  defaultLang: "tr",
  languages: [
    { code: "tr", name: "Türkçe", dir: "ltr" },
    { code: "ku", name: "Kurdî", dir: "ltr" },
    { code: "ar", name: "العربية", dir: "rtl" },
    { code: "es", name: "Español", dir: "ltr" },
    { code: "fr", name: "Français", dir: "ltr" },
    { code: "en", name: "English", dir: "ltr" },
    { code: "nl", name: "Nederlands", dir: "ltr" }
  ]
};
