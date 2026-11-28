// Deadline calculator on the lawyer site (NL only). Terms come from Ulke.countries.NL so the page and the tested rules
// cannot drift; every sentence is read from the translated #tm-msg list, so this file carries no language.
(function () {
  var form = document.getElementById("tm");
  if (!form || !window.Ulke || !window.Deadline) return;
  var D = window.Deadline, NL = window.Ulke.countries.NL;
  var kind = document.getElementById("tm-k"), date = document.getElementById("tm-d");
  var box = document.getElementById("tm-x"), num = document.getElementById("tm-n"), unit = document.getElementById("tm-u");
  var out = document.getElementById("tm-o");
  var msg = {};
  Array.prototype.forEach.call(document.querySelectorAll("#tm-msg li[data-k]"), function (li) { msg[li.getAttribute("data-k")] = li.textContent.trim(); });

  // A page option pointing at the wrong rule would silently compute the wrong term: refuse to run instead.
  Array.prototype.forEach.call(kind.options, function (o) {
    if (o.value === "x") return;
    var t = NL.t[+o.value];
    if (!t || t[0] !== o.getAttribute("data-k")) throw new Error("termijn: option " + o.value + " does not match Ulke NL " + (t && t[0]));
  });

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function todayISO() { var d = new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function longDate(iso) {
    return D.parseISODate(iso).toLocaleDateString(document.documentElement.lang || "nl",
      { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function show(nodes) {
    while (out.firstChild) out.removeChild(out.firstChild);
    nodes.forEach(function (n) { out.appendChild(n); });
    out.hidden = false;
  }
  function fail(k) { show([el("p", "err", msg[k])]); }

  function sync() { box.hidden = kind.value !== "x"; }
  kind.addEventListener("change", sync);
  sync();

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var start = date.value, today = todayISO();
    if (!D.parseISODate(start)) return fail("need_date");
    if (start > today) return fail("future");
    var end, top = [], notes = [];
    if (kind.value === "x") {
      var n = parseInt(num.value, 10);
      if (!(n > 0 && n < 1000)) return fail("need_n");
      var u = unit.value;
      end = D.computeLastDay(start, { amount: u === "w" ? n * 7 : n, unit: u === "m" ? "month" : "day", shift: true, holidays: D.holidaysNL });
      notes.push("shift", "custom");
    } else {
      var v = window.Ulke.verdict(D, "NL", NL.t[+kind.value], start, today);
      if (v.error) return fail(v.error === "dl_future" ? "future" : "need_date");
      end = v.end;
      v.top.forEach(function (x) {
        var k = x[1];
        if (k === "dl_from_decision") top.push("from_k");
        else if (k.indexOf("dl_pre_new") === 0) top.push("post");
        else if (k.indexOf("dl_pre_old") === 0) top.push("pre");
      });
      notes.push("shift");
    }
    if (!end) return fail("need_date");
    var left = D.daysBetween(today, end);
    var nodes = [];
    if (top.length) { var t = el("ul"); top.forEach(function (k) { t.appendChild(el("li", "w8", msg[k])); }); nodes.push(t); }
    nodes.push(el("p", "lbl", msg.res), el("p", "end-d", longDate(end)));
    if (left > 0) nodes.push(el("p", "lft" + (left <= 3 ? " bad" : ""), msg.left + " " + left));
    else nodes.push(el("p", "lft bad", left === 0 ? msg.today : msg.expired));
    var u2 = el("ul"); notes.forEach(function (k) { u2.appendChild(el("li", null, msg[k])); }); nodes.push(u2);
    show(nodes);
  });
})();
