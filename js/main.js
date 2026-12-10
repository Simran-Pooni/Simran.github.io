/* Theme toggle, language switch and current-page nav state.
   Theme, language and like count are stored in localStorage; nothing is sent anywhere (the guestbook lives in js/guestbook.js). */
(function () {
  "use strict";

  var root = document.documentElement;

  function readStore(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function writeStore(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* storage unavailable: ignore */ }
  }

  /* ---- State ---- */
  var lang = readStore("lang");
  if (lang !== "en" && lang !== "de") {
    lang = (navigator.language || "en").toLowerCase().indexOf("de") === 0 ? "de" : "en";
  }
  var theme = root.getAttribute("data-theme") === "dark" ? "dark" : "light";

  function text(key) {
    var dict = window.I18N && window.I18N[lang];
    return dict && typeof dict[key] === "string" ? dict[key] : null;
  }

  /* ---- Language ---- */
  function applyLanguage() {
    root.lang = lang;

    var nodes = document.querySelectorAll("[data-i18n]");
    for (var i = 0; i < nodes.length; i++) {
      var value = text(nodes[i].getAttribute("data-i18n"));
      if (value !== null) nodes[i].textContent = value;
    }

    var labelled = document.querySelectorAll("[data-i18n-label]");
    for (var j = 0; j < labelled.length; j++) {
      var label = text(labelled[j].getAttribute("data-i18n-label"));
      if (label !== null) labelled[j].setAttribute("aria-label", label);
    }

    var buttons = document.querySelectorAll("[data-lang]");
    for (var k = 0; k < buttons.length; k++) {
      buttons[k].setAttribute("aria-pressed", String(buttons[k].getAttribute("data-lang") === lang));
    }

    applyThemeButton();
  }

  /* ---- Theme ---- */
  function applyThemeButton() {
    var button = document.getElementById("theme-toggle");
    if (!button) return;
    var next = theme === "dark" ? "theme.toLight" : "theme.toDark";
    var label = text(next);
    if (label !== null) button.setAttribute("aria-label", label);
    button.textContent = theme === "dark" ? "☀️" : "🌙"; /* sun / moon */
  }

  function setTheme(next) {
    theme = next;
    root.setAttribute("data-theme", theme);
    writeStore("theme", theme);
    applyThemeButton();
  }

  /* ---- Current page in the nav ---- */
  function markCurrentPage() {
    var path = window.location.pathname.split("/").pop() || "index.html";
    var links = document.querySelectorAll(".site-nav a");
    for (var i = 0; i < links.length; i++) {
      var target = links[i].getAttribute("href");
      if (target === path) links[i].setAttribute("aria-current", "page");
      else links[i].removeAttribute("aria-current");
    }
  }

  /* ---- Wire up ---- */
  var langButtons = document.querySelectorAll("[data-lang]");
  for (var n = 0; n < langButtons.length; n++) {
    langButtons[n].addEventListener("click", function (event) {
      lang = event.currentTarget.getAttribute("data-lang");
      writeStore("lang", lang);
      applyLanguage();
    });
  }

  var themeButton = document.getElementById("theme-toggle");
  if (themeButton) {
    themeButton.addEventListener("click", function () {
      setTheme(theme === "dark" ? "light" : "dark");
    });
  }

  /* ---- Like counter (stored only in this browser) ---- */
  var likeButton = document.getElementById("like-button");
  var likeCount = document.getElementById("like-count");
  if (likeButton && likeCount) {
    var likes = parseInt(readStore("likes"), 10);
    if (!(likes >= 0)) likes = 0;
    likeCount.textContent = String(likes);
    likeButton.addEventListener("click", function () {
      likes += 1;
      likeCount.textContent = String(likes);
      writeStore("likes", String(likes));

      /* Little animation: the heart pops and a small heart floats up. */
      likeButton.classList.remove("pop");
      void likeButton.offsetWidth; /* restart the animation */
      likeButton.classList.add("pop");
      var floater = document.createElement("span");
      floater.className = "floater";
      floater.setAttribute("aria-hidden", "true");
      floater.textContent = "♥";
      floater.style.setProperty("--dx", Math.round(Math.random() * 60 - 30) + "px");
      likeButton.parentNode.appendChild(floater);
      setTimeout(function () { floater.remove(); }, 900);
    });
  }

  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  markCurrentPage();
  applyLanguage();
})();
