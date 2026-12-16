/* P.S. Kadka Interior — Projects archive filters and accessible lightbox */
(function () {
  "use strict";

  function init() {
    var dialog = document.getElementById("lightbox");
    var triggers = Array.prototype.slice.call(document.querySelectorAll("[data-project]"));
    if (!dialog || !triggers.length) return;

    var image = document.getElementById("lightboxImage");
    var title = document.getElementById("lightboxTitle");
    var category = document.getElementById("lightboxCategory");
    var caption = document.getElementById("lightboxCaption");
    var count = document.getElementById("lightboxCount");
    var closeButton = dialog.querySelector("[data-lightbox-close]");
    var prevButton = dialog.querySelector("[data-lightbox-prev]");
    var nextButton = dialog.querySelector("[data-lightbox-next]");

    var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var activeList = triggers.slice();
    var activeIndex = 0;
    var lastTrigger = null;

    function pad(number) {
      return number < 10 ? "0" + number : String(number);
    }

    function renderSlide() {
      var trigger = activeList[activeIndex];
      if (!trigger) return;
      var thumb = trigger.querySelector("img");
      if (!thumb) return;

      image.src = thumb.currentSrc || thumb.src;
      image.alt = thumb.alt || "";
      title.textContent = trigger.dataset.title || "Project photograph";
      category.textContent = trigger.dataset.catLabel || trigger.dataset.category || "Project";
      caption.textContent = trigger.dataset.caption || "";
      count.textContent = pad(activeIndex + 1) + " / " + pad(activeList.length);
      dialog.setAttribute("aria-label", (trigger.dataset.title || "Project photograph") + " — image viewer");
    }

    function step(direction) {
      if (activeList.length < 2) return;
      activeIndex = (activeIndex + direction + activeList.length) % activeList.length;
      renderSlide();
    }

    function openLightbox(trigger) {
      activeList = triggers.filter(function (item) {
        return !item.hidden && item.offsetParent !== null;
      });
      activeIndex = Math.max(0, activeList.indexOf(trigger));
      lastTrigger = trigger;
      renderSlide();

      if (typeof dialog.showModal === "function") {
        dialog.showModal();
      } else {
        dialog.setAttribute("open", "");
      }
      document.body.classList.add("lightbox-open");
      if (closeButton) closeButton.focus({ preventScroll: true });
    }

    function closeLightbox() {
      if (typeof dialog.close === "function") {
        dialog.close();
      } else {
        dialog.removeAttribute("open");
        handleClosed();
      }
    }

    function handleClosed() {
      document.body.classList.remove("lightbox-open");
      image.removeAttribute("src");
      image.alt = "";
      if (lastTrigger) {
        lastTrigger.focus({ preventScroll: true });
        lastTrigger = null;
      }
    }

    triggers.forEach(function (trigger) {
      trigger.addEventListener("click", function () {
        openLightbox(trigger);
      });
    });

    if (closeButton) closeButton.addEventListener("click", closeLightbox);
    if (prevButton) prevButton.addEventListener("click", function () { step(-1); });
    if (nextButton) nextButton.addEventListener("click", function () { step(1); });

    dialog.addEventListener("close", handleClosed);

    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) closeLightbox();
    });

    dialog.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        step(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        step(1);
      }
    });

    /* Archive filters */
    var filterBar = document.getElementById("filterBar");
    var filterButtons = Array.prototype.slice.call(document.querySelectorAll("[data-filter]"));
    var filterItems = Array.prototype.slice.call(document.querySelectorAll("[data-filter-item]"));
    var countOutput = document.getElementById("archiveCount");

    if (filterBar && filterButtons.length && filterItems.length) {
      filterBar.hidden = false;

      function applyFilter(filter) {
        var visible = 0;
        filterButtons.forEach(function (button) {
          button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
        });
        filterItems.forEach(function (item) {
          var show = filter === "all" || item.dataset.category === filter;
          item.hidden = !show;
          if (show) visible += 1;
        });
        if (countOutput) {
          countOutput.textContent = visible + (visible === 1 ? " photograph" : " photographs");
        }
      }

      filterButtons.forEach(function (button) {
        button.addEventListener("click", function () {
          var filter = button.dataset.filter || "all";
          if (document.startViewTransition && !reducedMotion) {
            document.startViewTransition(function () {
              applyFilter(filter);
            });
          } else {
            applyFilter(filter);
          }
        });
      });

      applyFilter("all");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
