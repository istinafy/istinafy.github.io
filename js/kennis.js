// Kenniscentrum list: search, area, source type, court and event-date filters over the server-rendered cards.
// Without scripts every card stays visible; nothing here builds content, it only hides cards.
(function () {
  var form = document.getElementById("kcf"), list = document.getElementById("kc-l");
  if (!form || !list) return;
  var f = function (id) { return document.getElementById(id); };
  var q = f("kc-q"), area = f("kc-a"), type = f("kc-t"), court = f("kc-c"), from = f("kc-f"), to = f("kc-u");
  var count = f("kc-n"), none = f("kc-0");
  var cards = Array.prototype.slice.call(list.children);

  function apply() {
    var words = q.value.toLowerCase().split(/\s+/).filter(Boolean), shown = 0;
    cards.forEach(function (li) {
      var d = li.dataset, text = d.text || "";
      var ok = words.every(function (w) { return text.indexOf(w) >= 0; })
        && (!area.value || (d.area || "").split("|").indexOf(area.value) >= 0)
        && (!type.value || d.type === type.value)
        && (!court.value || d.court === court.value)
        && (!from.value || d.date >= from.value)
        && (!to.value || d.date <= to.value);
      li.hidden = !ok;
      if (ok) shown++;
    });
    count.textContent = shown;
    none.hidden = shown > 0;
  }
  form.addEventListener("input", apply);
  form.addEventListener("change", apply);
  form.addEventListener("submit", function (e) { e.preventDefault(); apply(); });
  // reset fires before the fields are cleared.
  form.addEventListener("reset", function () { setTimeout(apply, 0); });
})();
