// Root (/) while door 2 is closed: opens the lawyer home in the language chosen before on this site (the selector in
// ust.js saves it) or else the first nl/en/tr language of the device (owner rule D3, audit WEB-01). Visitors without
// JavaScript, and every other language, follow the page's refresh to the Dutch home. Only the root does this: content
// pages never switch language on their own.
(function () {
  var HOME = { nl: "/nl/advocaten/", en: "/en/lawyers/", tr: "/tr/avukatlar/" };
  function own(c) { return typeof c === "string" && Object.prototype.hasOwnProperty.call(HOME, c); }
  function pick() {
    try {
      var saved = localStorage.getItem("lang");
      if (own(saved)) return saved;
    } catch (e) { /* storage blocked: the device language decides */ }
    var prefs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
    for (var i = 0; i < prefs.length; i++) {
      var code = String(prefs[i]).toLowerCase().slice(0, 2);
      if (own(code)) return code;
    }
    return "nl";
  }
  // replace, not assign: the back button must not land on the root and bounce forward again.
  location.replace(HOME[pick()] + location.search + location.hash);
})();
