// Request page (avukat-uret.js, key "aanvragen"): "copy address" button for lawyers whose mail runs in a webmail tab,
// where the mailto button opens nothing. The button stays hidden without JavaScript or the Clipboard API.
(function () {
  if (!navigator.clipboard || !window.isSecureContext) return;
  Array.prototype.forEach.call(document.querySelectorAll("button[data-kopyala]"), function (b) {
    // The address is the bold text in the same line, filled from config.js at build time.
    var addr = b.parentNode.querySelector("b"), idle = b.querySelector(".k0"), done = b.querySelector(".k1"), timer;
    if (!addr || !idle || !done) return;
    b.hidden = false;
    b.addEventListener("click", function () {
      navigator.clipboard.writeText(addr.textContent.trim()).then(function () {
        idle.hidden = true; done.hidden = false;
        clearTimeout(timer);
        timer = setTimeout(function () { idle.hidden = false; done.hidden = true; }, 2500);
      }, function (e) {
        // Refused (no focus, browser policy): select the address so Ctrl+C still works, and keep the error visible.
        var r = document.createRange();
        r.selectNodeContents(addr);
        window.getSelection().removeAllRanges();
        window.getSelection().addRange(r);
        throw e;
      });
    });
  });
})();
