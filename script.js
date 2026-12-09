/* ============================================================
   Anish Maharjan | SEO Portfolio
   Interaction layer: nav, scroll spy, reveals, accordions, galleries
   ============================================================ */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.addEventListener("DOMContentLoaded", function () {
    var nav = document.getElementById("nav");
    var navLinks = document.getElementById("navLinks");
    var navToggle = document.getElementById("navToggle");
    var anchors = Array.prototype.slice.call(document.querySelectorAll('a[href^="#"]'));
    var sections = Array.prototype.slice.call(document.querySelectorAll("main section[id]"));
    var linkFor = {};

    /* --------------------------------------------------------
       1. Sticky nav state
    -------------------------------------------------------- */
    function onScroll() {
      if (window.scrollY > 24) {
        nav.classList.add("is-stuck");
      } else {
        nav.classList.remove("is-stuck");
      }
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    /* --------------------------------------------------------
       2. Mobile menu
    -------------------------------------------------------- */
    function closeMenu() {
      navLinks.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    }

    if (navToggle) {
      navToggle.addEventListener("click", function () {
        var open = navLinks.classList.toggle("is-open");
        navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }

    document.addEventListener("click", function (e) {
      if (!navLinks.classList.contains("is-open")) return;
      if (navLinks.contains(e.target) || navToggle.contains(e.target)) return;
      closeMenu();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });

    /* --------------------------------------------------------
       3. Smooth scrolling with fixed-header offset
    -------------------------------------------------------- */
    anchors.forEach(function (link) {
      link.addEventListener("click", function (e) {
        var id = link.getAttribute("href");
        if (!id || id === "#") {
          if (link.dataset.placeholder) {
            e.preventDefault();
            showNote(link, "Add your resume PDF and point this link at it.");
          }
          return;
        }

        var target = document.querySelector(id);
        if (!target) return;

        e.preventDefault();
        closeMenu();

        var top = target.getBoundingClientRect().top + window.scrollY - 82;
        window.scrollTo({
          top: Math.max(top, 0),
          behavior: reduceMotion ? "auto" : "smooth"
        });

        // keep the address bar honest without a second jump
        if (history.replaceState) history.replaceState(null, "", id);
      });
    });

    /* Small inline note for placeholder links */
    function showNote(link, message) {
      var existing = link.parentNode.querySelector(".inline-note");
      if (existing) existing.remove();

      var note = document.createElement("span");
      note.className = "inline-note";
      note.textContent = message;
      note.style.cssText =
        "display:block;margin-top:6px;font-size:0.72rem;color:#B27400;line-height:1.4;";
      link.parentNode.appendChild(note);

      window.setTimeout(function () { note.remove(); }, 4000);
    }

    /* --------------------------------------------------------
       4. Scroll spy for nav links
    -------------------------------------------------------- */
    Array.prototype.forEach.call(navLinks.querySelectorAll('a[href^="#"]'), function (a) {
      var id = a.getAttribute("href").slice(1);
      if (id) linkFor[id] = a;
    });

    if ("IntersectionObserver" in window) {
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          var a = linkFor[entry.target.id];
          if (!a) return;
          if (entry.isIntersecting) {
            Object.keys(linkFor).forEach(function (id) {
              linkFor[id].classList.remove("is-current");
            });
            a.classList.add("is-current");
          }
        });
      }, { rootMargin: "-45% 0px -48% 0px", threshold: 0 });

      sections.forEach(function (s) { spy.observe(s); });
    }

    /* --------------------------------------------------------
       5. Scroll reveal (with light stagger inside groups)
    -------------------------------------------------------- */
    var revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

    if (reduceMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach(function (el) { el.classList.add("is-in"); });
    } else {
      var revealObserver = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          var siblings = el.parentElement
            ? Array.prototype.filter.call(el.parentElement.children, function (c) {
                return c.classList.contains("reveal");
              })
            : [];
          var index = siblings.indexOf(el);
          var delay = index > 0 ? Math.min(index * 70, 280) : 0;

          window.setTimeout(function () { el.classList.add("is-in"); }, delay);
          obs.unobserve(el);
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

      revealEls.forEach(function (el) { revealObserver.observe(el); });
    }

    /* --------------------------------------------------------
       6. Accordion behaviour: one open card at a time
    -------------------------------------------------------- */
    var cases = Array.prototype.slice.call(document.querySelectorAll(".case"));
    cases.forEach(function (item) {
      item.addEventListener("toggle", function () {
        if (!item.open) return;
        cases.forEach(function (other) {
          if (other !== item) other.open = false;
        });
      });
    });

    /* --------------------------------------------------------
       7. Screenshot galleries on the results cards
    -------------------------------------------------------- */
    var galleries = Array.prototype.slice.call(document.querySelectorAll("[data-gallery]"));

    galleries.forEach(function (gallery) {
      var main = gallery.querySelector(".shot-main");
      var thumbs = Array.prototype.slice.call(gallery.querySelectorAll(".shot-thumb"));
      if (!main || !thumbs.length) return;

      thumbs.forEach(function (thumb) {
        thumb.addEventListener("click", function () {
          if (thumb.classList.contains("is-active")) return;

          main.src = thumb.getAttribute("data-src");
          main.alt = thumb.getAttribute("data-alt") || "";

          thumbs.forEach(function (other) {
            other.classList.remove("is-active");
            other.setAttribute("aria-pressed", "false");
          });

          thumb.classList.add("is-active");
          thumb.setAttribute("aria-pressed", "true");
        });
      });
    });

    /* --------------------------------------------------------
       8. Full-size lightbox for the result screenshots
    -------------------------------------------------------- */
    var lightbox = document.getElementById("lightbox");
    var lightboxImg = lightbox ? lightbox.querySelector("img") : null;

    if (lightbox && lightboxImg) {
      Array.prototype.forEach.call(document.querySelectorAll(".shot-open"), function (opener) {
        opener.addEventListener("click", function () {
          var img = opener.querySelector(".shot-main");
          if (!img) return;
          lightboxImg.src = img.getAttribute("src");
          lightboxImg.alt = img.getAttribute("alt") || "";
          lightbox.showModal();
        });
      });

      lightbox.addEventListener("click", function (e) {
        if (e.target === lightbox) lightbox.close();
      });
    }

    /* --------------------------------------------------------
       9. Footer year
    -------------------------------------------------------- */
    var yearEl = document.getElementById("year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    /* --------------------------------------------------------
       9. Subtle pointer parallax on the hero art (desktop only)
    -------------------------------------------------------- */
    var art = document.querySelector(".hero-art");
    var card = document.querySelector(".art-card");

    if (art && card && !reduceMotion && window.matchMedia("(min-width: 1041px)").matches) {
      art.addEventListener("mousemove", function (e) {
        var r = art.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform =
          "rotate(-1.4deg) translate3d(" + (x * 8).toFixed(2) + "px," + (y * 8).toFixed(2) + "px,0)";
      });
      art.addEventListener("mouseleave", function () {
        card.style.transform = "";
      });
    }
  });
})();
