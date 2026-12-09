"use strict";

(() => {
  const root = document.documentElement;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const save = (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} };

  const TITLES = {
    en: "Dawahik. | Ibrahim Al-Dawahik, web developer",
    ar: "Dawahik. | إبراهيم الدواهيك، مطوّر مواقع",
  };

  function withTransition(update) {
    if (document.startViewTransition && !reduced.matches) document.startViewTransition(update);
    else update();
  }

  /* ---------- Language ---------- */
  function setLang(lang) {
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = TITLES[lang];
    save("lang", lang);
  }
  document.querySelector(".lang-btn")?.addEventListener("click", () => {
    const next = root.lang === "ar" ? "en" : "ar";
    root.classList.toggle("to-ar", next === "ar");
    withTransition(() => setLang(next));
  });
  document.title = TITLES[root.lang === "ar" ? "ar" : "en"];

  /* ---------- Theme ---------- */
  document.querySelector(".theme-btn")?.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    save("theme", next);
  });

  /* ---------- Mobile menu ---------- */
  const menu = document.getElementById("menu");
  const menuBtn = document.querySelector(".menu-btn");
  const setMenu = (open) => {
    if (!menu || !menuBtn) return;
    menu.hidden = !open;
    menuBtn.setAttribute("aria-expanded", String(open));
  };
  menuBtn?.addEventListener("click", () => setMenu(menu.hidden));
  menu?.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu && !menu.hidden) { setMenu(false); menuBtn.focus(); }
  });
  window.matchMedia("(min-width: 920px)").addEventListener("change", (e) => { if (e.matches) setMenu(false); });

  /* ---------- Nav border once scrolled ---------- */
  const nav = document.querySelector(".nav");
  const onScroll = () => nav?.classList.toggle("scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();
