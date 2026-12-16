/* P.S. Kadka Interior — shared interactions (vanilla, classic script) */
(function () {
  "use strict";

  function initHeader() {
    var header = document.querySelector(".site-header");
    if (!header) return;

    var updateHeader = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 18);
    };

    window.addEventListener("scroll", updateHeader, { passive: true });
    updateHeader();
  }

  function initMenu() {
    var toggle = document.querySelector(".menu-toggle");
    var menu = document.getElementById("mobileMenu");
    if (!toggle || !menu) return;

    var label = toggle.querySelector(".menu-toggle__label");
    var desktop = window.matchMedia("(min-width: 980px)");
    var background = Array.prototype.slice.call(document.querySelectorAll("main, .site-footer"));
    var isOpen = false;

    function setBackgroundInert(state) {
      background.forEach(function (element) {
        if (state) {
          element.setAttribute("inert", "");
        } else {
          element.removeAttribute("inert");
        }
      });
    }

    function menuFocusable() {
      return [toggle].concat(
        Array.prototype.slice.call(menu.querySelectorAll("a[href], button:not([disabled])"))
      );
    }

    function openMenu() {
      isOpen = true;
      document.body.classList.add("menu-open");
      setBackgroundInert(true);
      menu.classList.add("is-open");
      menu.removeAttribute("inert");
      menu.setAttribute("aria-hidden", "false");
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Close menu");
      if (label) label.textContent = "Close";
      var firstLink = menu.querySelector("a[href]");
      if (firstLink) {
        window.requestAnimationFrame(function () {
          firstLink.focus({ preventScroll: true });
        });
      }
    }

    function closeMenu(returnFocus) {
      if (!isOpen) return;
      isOpen = false;
      document.body.classList.remove("menu-open");
      setBackgroundInert(false);
      menu.classList.remove("is-open");
      menu.setAttribute("inert", "");
      menu.setAttribute("aria-hidden", "true");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
      if (label) label.textContent = "Menu";
      if (returnFocus) toggle.focus({ preventScroll: true });
    }

    toggle.addEventListener("click", function () {
      if (isOpen) {
        closeMenu(true);
      } else {
        openMenu();
      }
    });

    menu.querySelectorAll("a[href]").forEach(function (link) {
      link.addEventListener("click", function () {
        closeMenu(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (!isOpen) return;

      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu(true);
        return;
      }

      if (event.key !== "Tab") return;

      var focusable = menuFocusable();
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      var active = document.activeElement;

      if (event.shiftKey) {
        if (active === first || focusable.indexOf(active) === -1) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last) {
        event.preventDefault();
        first.focus();
      }
    });

    function handleDesktopChange(event) {
      if (event.matches) closeMenu(false);
    }

    if (typeof desktop.addEventListener === "function") {
      desktop.addEventListener("change", handleDesktopChange);
    } else if (typeof desktop.addListener === "function") {
      desktop.addListener(handleDesktopChange);
    }
  }

  function initBottomNav() {
    var nav = document.querySelector(".mobile-bottom-nav");
    if (!nav) return;

    var mobile = window.matchMedia("(max-width: 979px)");

    function setInputFocus(state) {
      if (!mobile.matches) {
        document.body.classList.remove("is-input-focused");
        return;
      }
      document.body.classList.toggle("is-input-focused", state);
    }

    var keyboardField = "input:not([type='checkbox']):not([type='radio']), textarea";

    document.addEventListener("focusin", function (event) {
      if (event.target.matches(keyboardField)) setInputFocus(true);
    });

    document.addEventListener("focusout", function () {
      window.setTimeout(function () {
        var active = document.activeElement;
        setInputFocus(Boolean(active && active.matches(keyboardField)));
      }, 120);
    });

    if (typeof mobile.addEventListener === "function") {
      mobile.addEventListener("change", function () {
        if (!mobile.matches) setInputFocus(false);
      });
    } else if (typeof mobile.addListener === "function") {
      mobile.addListener(function () {
        if (!mobile.matches) setInputFocus(false);
      });
    }
  }

  function initGlassCards() {
    var cards = document.querySelectorAll("[data-glass]");
    if (!cards.length) return;

    var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

    cards.forEach(function (card) {
      function moveLight(event) {
        if (!finePointer.matches || event.pointerType === "touch") return;
        var bounds = card.getBoundingClientRect();
        if (!bounds.width || !bounds.height) return;
        var x = ((event.clientX - bounds.left) / bounds.width) * 100;
        var y = ((event.clientY - bounds.top) / bounds.height) * 100;
        card.style.setProperty("--glass-x", x.toFixed(1) + "%");
        card.style.setProperty("--glass-y", y.toFixed(1) + "%");
        card.classList.add("is-lit");
      }

      card.addEventListener("pointerenter", moveLight);
      card.addEventListener("pointermove", moveLight);
      card.addEventListener("pointerleave", function () {
        card.classList.remove("is-lit");
      });
    });
  }

  function initReveal() {
    var elements = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
    if (!elements.length) return;

    var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || !("IntersectionObserver" in window)) return;

    document.documentElement.classList.add("reveal-ready");

    elements.forEach(function (element) {
      var parent = element.parentElement;
      if (!parent) return;
      var siblings = Array.prototype.slice
        .call(parent.children)
        .filter(function (child) {
          return child.hasAttribute("data-reveal");
        });
      var index = siblings.indexOf(element);
      if (index > 0) {
        element.style.setProperty("--reveal-delay", Math.min(index, 4) * 55 + "ms");
      }
    });

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -7% 0px", threshold: 0.08 }
    );

    elements.forEach(function (element) {
      observer.observe(element);
    });
  }

  function initLanguageToggle() {
    var button = document.querySelector("[data-language-toggle]");
    if (!button) return;

    var label = button.querySelector(".language-toggle__label");
    var host = document.getElementById("google_translate_element");
    if (!host) {
      host = document.createElement("div");
      host.id = "google_translate_element";
      host.setAttribute("aria-hidden", "true");
      host.setAttribute("inert", "");
      document.body.append(host);
    }

    var current = "en";
    var pending = "hi";
    var loading = false;

    // Google resets html[lang] to "auto" when it returns to English.
    // Keep the document language accurate for screen readers.
    var langObserver = new MutationObserver(function () {
      if (document.documentElement.lang !== current) {
        document.documentElement.lang = current;
      }
    });
    langObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["lang"]
    });

    function setButton(lang) {
      current = lang;
      var hindi = lang === "hi";
      document.documentElement.lang = hindi ? "hi" : "en";
      button.setAttribute("aria-pressed", String(hindi));
      button.setAttribute("aria-label", hindi ? "Show this page in English - English" : "Translate this page to Hindi - हिंदी");
      if (label) {
        label.textContent = hindi ? "English" : "हिंदी";
        label.setAttribute("lang", hindi ? "en" : "hi");
      }
      try {
        window.localStorage.setItem("pskadka-language", lang);
      } catch (error) {
        /* Storage can be blocked on file:// pages. */
      }
    }

    function isTranslated() {
      return document.documentElement.classList.contains("translated-ltr") ||
        document.documentElement.classList.contains("translated-rtl");
    }

    function ensureTranslation(lang, attempts) {
      attempts = attempts || 0;
      if (current !== lang) return;
      var translated = isTranslated();
      if ((lang === "hi") === translated) return;
      if (attempts > 12) return;
      window.setTimeout(function () {
        if (current !== lang) return;
        var combo = document.querySelector(".goog-te-combo");
        if (combo) {
          combo.value = lang;
          combo.dispatchEvent(new Event("change"));
        }
        ensureTranslation(lang, attempts + 1);
      }, 500);
    }

    function chooseLanguage(lang) {
      var combo = document.querySelector(".goog-te-combo");
      if (!combo) return false;
      combo.value = lang;
      combo.dispatchEvent(new Event("change"));
      setButton(lang);
      ensureTranslation(lang);
      return true;
    }

    function waitForCombo(lang, attempts) {
      attempts = attempts || 0;
      if (chooseLanguage(lang)) return;
      if (attempts > 80) return;
      window.setTimeout(function () {
        waitForCombo(lang, attempts + 1);
      }, 100);
    }

    function initWidget(lang) {
      pending = lang;
      if (window.google && window.google.translate) {
        if (!host.getAttribute("data-ready")) {
          host.setAttribute("data-ready", "true");
          new window.google.translate.TranslateElement({
            pageLanguage: "en",
            includedLanguages: "en,hi",
            autoDisplay: false
          }, "google_translate_element");
        }
        waitForCombo(lang);
        return;
      }
      if (loading) return;
      loading = true;
      window.googleTranslateElementInit = function () {
        loading = false;
        host.setAttribute("data-ready", "true");
        new window.google.translate.TranslateElement({
          pageLanguage: "en",
          includedLanguages: "en,hi",
          autoDisplay: false
        }, "google_translate_element");
        waitForCombo(pending);
      };
      var script = document.createElement("script");
      script.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      script.async = true;
      script.onerror = function () {
        loading = false;
      };
      document.body.append(script);
    }

    button.addEventListener("click", function () {
      var next = current === "hi" ? "en" : "hi";
      if (chooseLanguage(next)) return;
      initWidget(next);
    });

    var saved = "en";
    try {
      saved = window.localStorage.getItem("pskadka-language") || "en";
    } catch (error) {
      saved = "en";
    }
    if (saved === "hi") initWidget("hi");
  }

  function init() {
    initHeader();
    initMenu();
    initBottomNav();
    initLanguageToggle();
    initGlassCards();
    initReveal();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
