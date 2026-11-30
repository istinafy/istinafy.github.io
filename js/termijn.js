// Deadline calculator on the lawyer site (NL only). Immigration terms come from Ulke.countries.NL (the rules the old site
// was tested on); the other branches are in LAW below. Every sentence is read from the translated #tm-msg list, so this
// file carries no language. Node: module.exports = { LAW, lastDay, custom, holidays } for test/yeni-site.test.js.
(function (root) {
  // Page option value (= its data-k) -> term. Read on wetten.overheid.nl on 30.11.2026, version in brackets.
  // "month" ends on the same date number ("te rekenen van de dag van de uitspraak"); "day" counts from the next day.
  // All are at most three months, so the Algemene termijnenwet applies to every one of them (Atw art. 4 onder a).
  var LAW = {
    hb: { amount: 3, unit: "month" },     // art. 339 lid 1 Rv (14-07-2026)
    hb_kg: { amount: 28, unit: "day" },   // art. 339 lid 2 Rv: vier weken
    hb_vz: { amount: 3, unit: "month" },  // art. 358 lid 2 Rv
    cas: { amount: 3, unit: "month" },    // art. 402 lid 1 Rv
    cas_kg: { amount: 56, unit: "day" },  // art. 402 lid 2 jo. 339 lid 2 Rv: het dubbele van vier weken
    cas_vz: { amount: 3, unit: "month" }, // art. 426 lid 1 Rv
    ontslag: { amount: 2, unit: "month" },// art. 7:686a lid 4 onder a BW (08-10-2026), from the day the contract ended
    awb: { amount: 42, unit: "day" },     // art. 6:7 + 6:8 lid 1 Awb: zes weken, from the day after notification
    sv_hb: { amount: 14, unit: "day" },   // art. 408 lid 1 Sv (01-07-2026)
    sv_cas: { amount: 14, unit: "day" },  // art. 432 lid 1 Sv
    fw_hb: { amount: 8, unit: "day" }     // art. 8 lid 1 Fw (01-09-2026)
  };

  // Atw art. 3 lid 2 puts Goede Vrijdag on the holiday list; deadline.js (shared with the old site, kept byte-identical)
  // does not have it, so the lawyer calculator adds it here.
  function holidays(D) {
    return function (y) {
      var s = D.holidaysNL(y);
      s[new Date(D.easterSunday(y).getTime() - 2 * 86400000).toISOString().slice(0, 10)] = true;
      return s;
    };
  }

  // Atw art. 2: a term of three days or more holds at least two days that are not a Saturday, Sunday or holiday.
  // Seven days always do, so in practice this only moves a short term typed in by hand.
  function art2(D, hol, startISO, endISO, days) {
    if (days < 3 || !endISO) return endISO;
    var next = function (iso) { return new Date(D.parseISODate(iso).getTime() + 86400000).toISOString().slice(0, 10); };
    var off = function (iso) { var d = D.parseISODate(iso), w = d.getUTCDay(); return w === 0 || w === 6 || !!hol(d.getUTCFullYear())[iso]; };
    for (;;) {
      var n = 0;
      for (var d = next(startISO); d <= endISO; d = next(d)) if (!off(d)) n++;
      if (n >= 2) return endISO;
      endISO = next(endISO);
    }
  }

  function lastDay(D, k, startISO) {
    var r = LAW[k], hol = holidays(D);
    if (!r) return null;
    var end = D.computeLastDay(startISO, { amount: r.amount, unit: r.unit, shift: true, holidays: hol });
    return r.unit === "day" ? art2(D, hol, startISO, end, r.amount) : end;
  }

  // A term typed in by hand: u = "d" | "w" | "m". Atw art. 4 onder a: no shift for more than 90 days, twelve weeks or
  // three months. Returns { end, atw }.
  function custom(D, n, u, startISO) {
    var days = u === "w" ? n * 7 : n, hol = holidays(D);
    var atw = !(u === "d" && n > 90 || u === "w" && n > 12 || u === "m" && n > 3);
    var end = D.computeLastDay(startISO, { amount: u === "m" ? n : days, unit: u === "m" ? "month" : "day", shift: atw, holidays: hol });
    if (atw && u !== "m") end = art2(D, hol, startISO, end, days);
    return { end: end, atw: atw };
  }

  var api = { LAW: LAW, lastDay: lastDay, custom: custom, holidays: holidays };
  if (typeof module === "object" && module.exports) { module.exports = api; return; }

  var form = document.getElementById("tm");
  if (!form || !root.Ulke || !root.Deadline) return;
  var D = root.Deadline, NL = root.Ulke.countries.NL;
  // Ulke.verdict reads D.holidaysNL: hand it the list with Goede Vrijdag.
  var DD = Object.create(D);
  DD.holidaysNL = holidays(D);
  var kind = document.getElementById("tm-k"), date = document.getElementById("tm-d");
  var box = document.getElementById("tm-x"), num = document.getElementById("tm-n"), unit = document.getElementById("tm-u");
  var out = document.getElementById("tm-o"), cta = document.getElementById("tm-go");
  var msg = {};
  Array.prototype.forEach.call(document.querySelectorAll("#tm-msg li[data-k]"), function (li) { msg[li.getAttribute("data-k")] = li.textContent.trim(); });

  // A page option pointing at the wrong rule would silently compute the wrong term: refuse to run instead.
  Array.prototype.forEach.call(kind.options, function (o) {
    var v = o.value, k = o.getAttribute("data-k");
    if (v === "x") return;
    if (/^\d+$/.test(v)) {
      var t = NL.t[+v];
      if (!t || t[0] !== k) throw new Error("termijn: option " + v + " does not match Ulke NL " + (t && t[0]));
    } else if (!LAW[v] || k !== v || !msg["b_" + v]) throw new Error("termijn: option " + v + " has no rule or no basis line");
  });

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function todayISO() { var d = new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function longDate(iso) {
    return D.parseISODate(iso).toLocaleDateString(document.documentElement.lang || "nl",
      { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  // The request link sits under the form without a result; with a date it moves into the result box.
  function show(nodes, withCta) {
    while (out.firstChild) out.removeChild(out.firstChild);
    nodes.forEach(function (n) { out.appendChild(n); });
    if (cta) { if (withCta) out.appendChild(cta); else out.parentNode.insertBefore(cta, out.nextSibling); }
    out.hidden = false;
  }
  function fail(k) { show([el("p", "err", msg[k])], false); }

  function sync() { box.hidden = kind.value !== "x"; }
  kind.addEventListener("change", sync);
  sync();

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var start = date.value, today = todayISO(), v = kind.value;
    if (!D.parseISODate(start)) return fail("need_date");
    if (start > today) return fail("future");
    var end, top = [], notes = [];
    if (v === "x") {
      var n = parseInt(num.value, 10);
      if (!(n > 0 && n < 1000)) return fail("need_n");
      var c = custom(D, n, unit.value, start);
      end = c.end;
      notes.push(c.atw ? "shift" : "noatw", "custom");
    } else if (LAW[v]) {
      end = lastDay(D, v, start);
      notes.push("b_" + v, "shift");
    } else {
      var r = root.Ulke.verdict(DD, "NL", NL.t[+v], start, today);
      if (r.error) return fail(r.error === "dl_future" ? "future" : "need_date");
      end = r.end;
      r.top.forEach(function (x) {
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
    show(nodes, true);
  });
})(this);
