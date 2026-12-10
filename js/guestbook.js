/* Guestbook: reads and writes the `guestbook` table in Supabase through its REST API.
   The anon key below is meant to be public; what visitors may do is limited by the
   Row Level Security policies on the table (read all, insert with length checks).
   Never put the service_role key here. */
(function () {
  "use strict";

  var SUPABASE_URL = "https://ajbimpamleroykggcgxz.supabase.co";
  var SUPABASE_KEY = "sb_publishable_ledyzRZGBIMROsApaBfnWw_rO10gwm5"; /* public publishable key */
  var TABLE = SUPABASE_URL + "/rest/v1/guestbook";
  var COOLDOWN_MS = 30000;

  var form = document.getElementById("guestbook-form");
  var list = document.getElementById("gb-list");
  var empty = document.getElementById("gb-empty");
  var status = document.getElementById("gb-status");
  var submit = document.getElementById("gb-submit");
  if (!form || !list) return;

  var entries = [];
  var statusKey = null;

  function t(key) {
    var dict = window.I18N && window.I18N[document.documentElement.lang];
    return dict && typeof dict[key] === "string" ? dict[key] : key;
  }

  function setStatus(key) {
    statusKey = key;
    status.textContent = key ? t(key) : "";
  }

  function headers(extra) {
    var h = { apikey: SUPABASE_KEY };
    for (var k in extra) h[k] = extra[k];
    return h;
  }

  function formatDate(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "";
    try {
      return d.toLocaleDateString(document.documentElement.lang, { year: "numeric", month: "long", day: "numeric" });
    } catch (e) {
      return d.toISOString().slice(0, 10);
    }
  }

  /* Entries are written with textContent only, so visitors can't inject HTML. */
  function render() {
    list.textContent = "";
    for (var i = 0; i < entries.length; i++) {
      var item = document.createElement("li");
      item.className = "gb-entry";

      var head = document.createElement("div");
      head.className = "gb-entry-head";
      var name = document.createElement("strong");
      name.textContent = entries[i].name;
      var date = document.createElement("time");
      date.dateTime = entries[i].created_at;
      date.textContent = formatDate(entries[i].created_at);
      head.appendChild(name);
      head.appendChild(date);

      var message = document.createElement("p");
      message.textContent = entries[i].message;

      item.appendChild(head);
      item.appendChild(message);
      list.appendChild(item);
    }
    empty.hidden = entries.length > 0 || statusKey === "guestbook.loading" || statusKey === "guestbook.loadError" || statusKey === "guestbook.notConnected";
  }

  function load() {
    if (!SUPABASE_KEY) {
      setStatus("guestbook.notConnected");
      render();
      return;
    }
    setStatus("guestbook.loading");
    fetch(TABLE + "?select=id,name,message,created_at&order=created_at.desc&limit=100", { headers: headers() })
      .then(function (res) {
        if (!res.ok) throw new Error("load failed");
        return res.json();
      })
      .then(function (rows) {
        entries = Array.isArray(rows) ? rows : [];
        setStatus(null);
        render();
      })
      .catch(function () {
        setStatus("guestbook.loadError");
        render();
      });
  }

  function lastSent() {
    try { return parseInt(localStorage.getItem("gbLast"), 10) || 0; } catch (e) { return 0; }
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!SUPABASE_KEY) { setStatus("guestbook.notConnected"); return; }
    if (form.elements.website.value) return; /* honeypot filled: a bot */

    var name = form.elements.name.value.trim();
    var message = form.elements.message.value.trim();
    if (!name || !message) { setStatus("guestbook.fill"); return; }
    if (Date.now() - lastSent() < COOLDOWN_MS) { setStatus("guestbook.wait"); return; }

    submit.disabled = true;
    setStatus("guestbook.sending");
    fetch(TABLE, {
      method: "POST",
      headers: headers({ "Content-Type": "application/json", Prefer: "return=minimal" }),
      body: JSON.stringify({ name: name, message: message })
    })
      .then(function (res) {
        if (!res.ok) throw new Error("insert failed");
        try { localStorage.setItem("gbLast", String(Date.now())); } catch (e) { /* ignore */ }
        form.reset();
        load();
        setStatus("guestbook.thanks");
      })
      .catch(function () { setStatus("guestbook.sendError"); })
      .then(function () { submit.disabled = false; });
  });

  /* Re-render dates and the status text when the language switch changes <html lang>. */
  new MutationObserver(function () {
    if (statusKey) status.textContent = t(statusKey);
    render();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  load();
})();
