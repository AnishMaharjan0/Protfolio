/* ============================================================
   Anish Maharjan | Semantic SEO Executive
   Interaction layer: nav, scroll progress, reveal, spotlight,
   hero growth chart, count-up numbers, tabs, galleries,
   lightbox, sample audit demo, local clock.
   ============================================================ */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }

  document.addEventListener("DOMContentLoaded", function () {
    var nav = document.getElementById("nav");
    var navLinks = document.getElementById("navLinks");
    var navToggle = document.getElementById("navToggle");
    var scrollBar = document.getElementById("scrollBar");
    var anchors = $$('a[href^="#"]');
    var sections = $$("main section[id]");
    var linkFor = {};

    /* --------------------------------------------------------
       1. Sticky nav state + scroll progress
    -------------------------------------------------------- */
    function onScroll() {
      if (nav) {
        if (window.scrollY > 24) nav.classList.add("is-stuck");
        else nav.classList.remove("is-stuck");
      }
      if (scrollBar) {
        var doc = document.documentElement;
        var max = doc.scrollHeight - window.innerHeight;
        var pct = max > 0 ? (window.scrollY / max) * 100 : 0;
        scrollBar.style.width = clamp(pct, 0, 100).toFixed(2) + "%";
      }
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    /* --------------------------------------------------------
       2. Mobile menu
    -------------------------------------------------------- */
    function closeMenu() {
      if (!navLinks || !navToggle) return;
      navLinks.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    }

    if (navToggle && navLinks) {
      navToggle.addEventListener("click", function () {
        var open = navLinks.classList.toggle("is-open");
        navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }

    document.addEventListener("click", function (e) {
      if (!navLinks || !navLinks.classList.contains("is-open")) return;
      if (navLinks.contains(e.target) || (navToggle && navToggle.contains(e.target))) return;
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
        if (!id || id === "#") return;

        var target = document.querySelector(id);
        if (!target) return;

        e.preventDefault();
        closeMenu();

        var top = target.getBoundingClientRect().top + window.scrollY - 82;
        window.scrollTo({
          top: Math.max(top, 0),
          behavior: reduceMotion ? "auto" : "smooth"
        });

        if (history.replaceState) history.replaceState(null, "", id);
      });
    });

    /* --------------------------------------------------------
       4. Scroll spy for nav links
    -------------------------------------------------------- */
    if (navLinks) {
      $$('a[href^="#"]', navLinks).forEach(function (a) {
        var id = a.getAttribute("href").slice(1);
        if (id) linkFor[id] = a;
      });
    }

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
    var revealEls = $$(".reveal");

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
    var cases = $$(".case");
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
    var galleries = $$("[data-gallery]");

    galleries.forEach(function (gallery) {
      var main = $(".shot-main", gallery);
      var thumbs = $$(".shot-thumb", gallery);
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
      $$(".shot-open").forEach(function (opener) {
        opener.addEventListener("click", function () {
          var img = $(".shot-main", opener);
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
       10. Subtle pointer parallax on the hero card (desktop)
    -------------------------------------------------------- */
    var art = $(".hero-art");
    var growthCard = document.getElementById("growthCard");

    if (art && growthCard && !reduceMotion && window.matchMedia("(min-width: 1041px)").matches) {
      art.addEventListener("mousemove", function (e) {
        var r = art.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        growthCard.style.transform =
          "translate3d(" + (x * 6).toFixed(2) + "px," + (y * 6).toFixed(2) + "px,0)";
      });
      art.addEventListener("mouseleave", function () {
        growthCard.style.transform = "";
      });
    }

    /* --------------------------------------------------------
       11. Pointer spotlight on cards
    -------------------------------------------------------- */
    $$(".spot").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        if (!r.width || !r.height) return;
        el.style.setProperty("--mx", (((e.clientX - r.left) / r.width) * 100).toFixed(1) + "%");
        el.style.setProperty("--my", (((e.clientY - r.top) / r.height) * 100).toFixed(1) + "%");
      });
    });

    /* --------------------------------------------------------
       12. Count-up numbers (hero stats + result metrics)
    -------------------------------------------------------- */
    function formatCount(value, decimals) {
      if (decimals > 0) return value.toFixed(decimals);
      var n = Math.round(value);
      return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    }

    (function initCounters() {
      var counters = $$("[data-count]");
      if (!counters.length) return;

      var targets = counters.map(function (el) {
        return {
          el: el,
          target: parseFloat(el.getAttribute("data-count")) || 0,
          decimals: parseInt(el.getAttribute("data-decimals") || "0", 10),
          suffix: el.getAttribute("data-suffix") || "",
          prefix: el.getAttribute("data-prefix") || ""
        };
      });

      if (reduceMotion || !("requestAnimationFrame" in window) || !("IntersectionObserver" in window)) {
        return;
      }

      targets.forEach(function (item) {
        item.el.textContent = item.prefix + formatCount(0, item.decimals) + item.suffix;
      });

      function runCounter(item) {
        var duration = 1150;
        var start = null;
        function frame(ts) {
          if (start === null) start = ts;
          var p = Math.min(1, (ts - start) / duration);
          var eased = 1 - Math.pow(1 - p, 3);
          var val = item.target * eased;
          item.el.textContent = item.prefix + formatCount(val, item.decimals) + item.suffix;
          if (p < 1) {
            window.requestAnimationFrame(frame);
          } else {
            item.el.textContent = item.prefix + formatCount(item.target, item.decimals) + item.suffix;
          }
        }
        window.requestAnimationFrame(frame);
      }

      var counterObserver = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var item = targets.filter(function (t) { return t.el === entry.target; })[0];
          if (item) runCounter(item);
          obs.unobserve(entry.target);
        });
      }, { threshold: 0.35 });

      targets.forEach(function (item) { counterObserver.observe(item.el); });
    })();

    /* --------------------------------------------------------
       13. Hero: interactive "Search performance" chart
    -------------------------------------------------------- */
    (function initGrowthChart() {
      var panel = document.getElementById("growthCard");
      var svg = document.getElementById("growthSvg");
      var chart = document.getElementById("growthChart");
      if (!panel || !svg || !chart) return;

      var valueEl = document.getElementById("growthValue");
      var unitEl = document.getElementById("growthUnit");
      var deltaTextEl = document.getElementById("growthDeltaText");
      var deltaNoteEl = document.getElementById("growthDeltaNote");
      var noteEl = document.getElementById("growthNote");
      var captionEl = document.getElementById("growthCaption");
      var tipEl = document.getElementById("growthTip");
      var tipValue = document.getElementById("growthTipValue");
      var tipLabel = document.getElementById("growthTipLabel");
      var liveEl = document.getElementById("growthLive");
      var toggles = $$(".growth-toggle", panel);

      var VB_W = 400;
      var VB_H = 190;
      var PAD = { top: 12, right: 12, bottom: 24, left: 36 };
      var PLOT_W = VB_W - PAD.left - PAD.right;
      var PLOT_H = VB_H - PAD.top - PAD.bottom;
      var PLOT_BOTTOM = PAD.top + PLOT_H;

      var METRICS = {
        clicks: {
          accent: "#2563EB",
          soft: "#EFF6FF",
          unit: "clicks",
          total: 348,
          axis: function (v) { return String(v); },
          point: function (v) { return Math.round(v).toLocaleString("en-US") + " clicks"; },
          head: function (v) { return Math.round(v).toLocaleString("en-US"); },
          live: "Clicks: 348 total, up 25% versus week 1.",
          delta: "+25%",
          note: "vs week 1",
          data: [20, 20, 19, 21, 20, 21, 21, 22, 21, 22, 23, 22, 23, 24, 24, 25],
          min: 0, max: 30, ticks: [0, 10, 20, 30], lowIsBetter: false,
          caption: "Non-brand clicks moved up gradually over the 16 weeks.",
          desc: "Sample line chart showing weekly clicks moving from 20 in week 1 to 25 in week 16, a 25 percent increase."
        },
        impressions: {
          accent: "#0369A1",
          soft: "#E0F2FE",
          unit: "impressions",
          total: 10630,
          axis: function (v) { return v >= 1000 ? (v / 1000) + "K" : String(v); },
          point: function (v) { return Math.round(v).toLocaleString("en-US") + " impressions"; },
          head: function (v) { return (v / 1000).toFixed(1) + "K"; },
          live: "Impressions: 10.6K total, up 25% versus week 1.",
          delta: "+25%",
          note: "vs week 1",
          data: [600, 610, 590, 640, 620, 650, 640, 670, 650, 680, 690, 680, 710, 720, 730, 750],
          min: 0, max: 800, ticks: [0, 200, 400, 600, 800], lowIsBetter: false,
          caption: "The site appeared for a wider range of queries over the period.",
          desc: "Sample line chart showing weekly impressions moving from 600 in week 1 to 750 in week 16, a 25 percent increase."
        },
        position: {
          accent: "#4338CA",
          soft: "#EEF2FF",
          unit: "avg. position",
          total: 8.1,
          axis: function (v) { return v.toFixed(1); },
          point: function (v) { return v.toFixed(1) + " avg. position"; },
          head: function (v) { return v.toFixed(1); },
          live: "Average position: 8.1, improved from 8.4 to 7.6.",
          delta: "0.8 spots gained",
          note: "8.4 → 7.6",
          data: [8.4, 8.4, 8.3, 8.4, 8.2, 8.3, 8.2, 8.1, 8.2, 8.0, 8.1, 7.9, 8.0, 7.8, 7.7, 7.6],
          min: 7.4, max: 8.6, ticks: [7.5, 8.0, 8.5], lowIsBetter: true,
          caption: "Average position moved from 8.4 to 7.6 over the 16 weeks.",
          desc: "Sample line chart showing average position improving from 8.4 in week 1 to 7.6 in week 16, where a lower number is better."
        }
      };

      var activeKey = "";
      var current = null;
      var numberAnim = 0;
      var started = false;

      function yFor(value, m) {
        var f = (value - m.min) / (m.max - m.min);
        return m.lowIsBetter ? PAD.top + f * PLOT_H : PLOT_BOTTOM - f * PLOT_H;
      }
      function xFor(i, n) {
        return PAD.left + (n === 1 ? 0 : (i / (n - 1)) * PLOT_W);
      }
      function smoothPath(pts) {
        if (!pts.length) return "";
        var t = 0.16;
        var d = "M" + pts[0].x.toFixed(2) + " " + pts[0].y.toFixed(2);
        for (var i = 0; i < pts.length - 1; i++) {
          var p0 = pts[i - 1] || pts[i];
          var p1 = pts[i];
          var p2 = pts[i + 1];
          var p3 = pts[i + 2] || p2;
          var c1x = p1.x + (p2.x - p0.x) * t;
          var c1y = p1.y + (p2.y - p0.y) * t;
          var c2x = p2.x - (p3.x - p1.x) * t;
          var c2y = p2.y - (p3.y - p1.y) * t;
          d += " C" + c1x.toFixed(2) + " " + c1y.toFixed(2) + ", " +
               c2x.toFixed(2) + " " + c2y.toFixed(2) + ", " +
               p2.x.toFixed(2) + " " + p2.y.toFixed(2);
        }
        return d;
      }

      function drawChart(m) {
        var n = m.data.length;
        var pts = m.data.map(function (v, i) {
          return { v: v, x: xFor(i, n), y: yFor(v, m) };
        });
        var lineD = smoothPath(pts);
        var areaD = lineD + " L" + pts[n - 1].x.toFixed(2) + " " + PLOT_BOTTOM +
          " L" + pts[0].x.toFixed(2) + " " + PLOT_BOTTOM + " Z";

        var out = "<title id=\"growthSvgTitle\">Search performance, " + m.unit + " by week</title>" +
          "<desc id=\"growthSvgDesc\">" + m.desc + "</desc>" +
          "<defs><linearGradient id=\"growthFill\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\">" +
          "<stop class=\"gl-fill-top\" offset=\"0\"></stop><stop class=\"gl-fill-bot\" offset=\"1\"></stop>" +
          "</linearGradient></defs>";

        m.ticks.forEach(function (t) {
          var ty = yFor(t, m).toFixed(2);
          out += "<line class=\"gl-grid\" x1=\"" + PAD.left + "\" y1=\"" + ty + "\" x2=\"" + (VB_W - PAD.right) + "\" y2=\"" + ty + "\"></line>";
          out += "<text class=\"gl-axis\" x=\"" + (PAD.left - 8) + "\" y=\"" + ty + "\" text-anchor=\"end\" dominant-baseline=\"middle\">" + m.axis(t) + "</text>";
        });

        var xIdx = [0, 5, 10, n - 1];
        xIdx.forEach(function (idx, k) {
          var anchor = k === 0 ? "start" : k === xIdx.length - 1 ? "end" : "middle";
          out += "<text class=\"gl-x\" x=\"" + pts[idx].x.toFixed(2) + "\" y=\"" + (PLOT_BOTTOM + 17) + "\" text-anchor=\"" + anchor + "\">Wk " + (idx + 1) + "</text>";
        });

        var last = pts[n - 1];
        out += "<line class=\"gl-base\" x1=\"" + PAD.left + "\" y1=\"" + PLOT_BOTTOM + "\" x2=\"" + (VB_W - PAD.right) + "\" y2=\"" + PLOT_BOTTOM + "\"></line>";
        out += "<line class=\"gl-cross\" id=\"glCross\" x1=\"0\" y1=\"" + PAD.top + "\" x2=\"0\" y2=\"" + PLOT_BOTTOM + "\"></line>";
        out += "<path class=\"gl-area\" d=\"" + areaD + "\"></path>";
        out += "<path class=\"gl-line\" d=\"" + lineD + "\"></path>";
        out += "<circle class=\"gl-pulse\" cx=\"" + last.x.toFixed(2) + "\" cy=\"" + last.y.toFixed(2) + "\" r=\"4\"></circle>";
        out += "<circle class=\"gl-dot-last\" cx=\"" + last.x.toFixed(2) + "\" cy=\"" + last.y.toFixed(2) + "\" r=\"3.6\"></circle>";
        out += "<circle class=\"gl-hover-dot\" id=\"glHoverDot\" cx=\"0\" cy=\"0\" r=\"4.6\"></circle>";

        svg.innerHTML = out;
        current = {
          pts: pts,
          metric: m,
          line: svg.querySelector(".gl-line"),
          area: svg.querySelector(".gl-area"),
          cross: svg.querySelector("#glCross"),
          hoverDot: svg.querySelector("#glHoverDot")
        };
      }

      function replayLine() {
        if (!current || !current.line) return;
        var line = current.line;
        var area = current.area;
        if (reduceMotion) {
          line.style.strokeDasharray = "none";
          line.style.strokeDashoffset = "0";
          if (area) area.style.opacity = "1";
          return;
        }
        var len = 0;
        try { len = line.getTotalLength(); } catch (err) { len = 0; }
        if (!len) return;
        line.style.transition = "none";
        line.style.strokeDasharray = len + " " + len;
        line.style.strokeDashoffset = String(len);
        if (area) { area.style.transition = "none"; area.style.opacity = "0"; }
        void line.getBoundingClientRect();
        line.style.transition = "";
        line.style.strokeDashoffset = "0";
        if (area) { area.style.transition = ""; area.style.opacity = "1"; }
      }

      function animateNumber(m, animate) {
        if (!valueEl) return;
        window.cancelAnimationFrame(numberAnim);
        var target = m.total;
        if (!animate || reduceMotion || !window.requestAnimationFrame) {
          valueEl.textContent = m.head(target);
          return;
        }
        var t0 = 0;
        var dur = 780;
        function step(ts) {
          if (!t0) t0 = ts;
          var p = clamp((ts - t0) / dur, 0, 1);
          var e = 1 - Math.pow(1 - p, 3);
          valueEl.textContent = m.head(target * e);
          if (p < 1) numberAnim = window.requestAnimationFrame(step);
          else valueEl.textContent = m.head(target);
        }
        numberAnim = window.requestAnimationFrame(step);
      }

      function setMetric(key, opts) {
        var m = METRICS[key];
        if (!m) return;
        opts = opts || {};
        var changed = key !== activeKey;
        activeKey = key;
        panel.style.setProperty("--accent", m.accent);
        panel.style.setProperty("--accent-soft", m.soft);
        if (unitEl) unitEl.textContent = m.unit;
        if (deltaTextEl) deltaTextEl.textContent = m.delta;
        if (deltaNoteEl) deltaNoteEl.textContent = m.note;
        if (noteEl) noteEl.textContent = m.caption;
        toggles.forEach(function (btn) {
          var on = btn.getAttribute("data-metric") === key;
          btn.classList.toggle("is-active", on);
          btn.setAttribute("aria-pressed", on ? "true" : "false");
        });
        hideTip();
        drawChart(m);
        if (opts.chartAnim !== false) replayLine();
        if (opts.animateNumber !== false) animateNumber(m, opts.chartAnim !== false);
        else animateNumber(m, false);
        if (changed && opts.live && liveEl) liveEl.textContent = m.live;
        if (changed && captionEl && captionEl.animate && !reduceMotion) {
          captionEl.animate(
            [{ opacity: 0, transform: "translateY(5px)" }, { opacity: 1, transform: "none" }],
            { duration: 320, easing: "cubic-bezier(0.22, 0.8, 0.24, 1)" }
          );
        }
      }

      function showTipAt(clientX) {
        if (!current) return;
        var rect = svg.getBoundingClientRect();
        if (!rect.width) return;
        var vx = ((clientX - rect.left) / rect.width) * VB_W;
        var n = current.pts.length;
        var idx = Math.round(((vx - PAD.left) / PLOT_W) * (n - 1));
        idx = clamp(idx, 0, n - 1);
        var p = current.pts[idx];
        if (current.cross) {
          current.cross.setAttribute("x1", p.x);
          current.cross.setAttribute("x2", p.x);
          current.cross.style.opacity = "1";
        }
        if (current.hoverDot) {
          current.hoverDot.setAttribute("cx", p.x);
          current.hoverDot.setAttribute("cy", p.y);
          current.hoverDot.style.opacity = "1";
        }
        if (tipEl) {
          if (tipValue) tipValue.textContent = current.metric.point(p.v);
          if (tipLabel) tipLabel.textContent = "Week " + (idx + 1);
          tipEl.classList.add("is-on");
          var half = tipEl.offsetWidth / 2;
          var leftPx = clamp((p.x / VB_W) * rect.width, half + 2, rect.width - half - 2);
          tipEl.style.left = leftPx + "px";
          tipEl.style.top = ((p.y / VB_H) * rect.height) + "px";
        }
      }

      function hideTip() {
        if (tipEl) tipEl.classList.remove("is-on");
        if (current) {
          if (current.cross) current.cross.style.opacity = "0";
          if (current.hoverDot) current.hoverDot.style.opacity = "0";
        }
      }

      chart.addEventListener("pointermove", function (e) {
        if (e.pointerType === "touch") return;
        showTipAt(e.clientX);
      });
      chart.addEventListener("pointerdown", function (e) {
        if (e.pointerType === "touch") showTipAt(e.clientX);
      });
      chart.addEventListener("pointerleave", hideTip);
      chart.addEventListener("pointercancel", hideTip);
      window.addEventListener("resize", hideTip);

      function start() {
        if (started) return;
        started = true;
        var m = METRICS[activeKey];
        if (!m) return;
        replayLine();
        animateNumber(m, true);
      }

      toggles.forEach(function (btn) {
        btn.addEventListener("click", function () {
          var key = btn.getAttribute("data-metric");
          if (!key || key === activeKey) return;
          if (!started) started = true;
          setMetric(key, { live: true });
        });
      });

      setMetric("clicks", { chartAnim: false, animateNumber: false });

      if ("IntersectionObserver" in window) {
        var io = new IntersectionObserver(function (entries) {
          if (entries[0].isIntersecting) {
            start();
            io.disconnect();
          }
        }, { threshold: 0.3 });
        io.observe(panel);
      } else {
        start();
      }
    })();

    /* --------------------------------------------------------
       14. Sample audit demo in the extension panel
    -------------------------------------------------------- */
    (function initAuditDemo() {
      var btn = document.getElementById("runAudit");
      var label = document.getElementById("runAuditLabel");
      var rows = $$("#demoRows .popup-row");
      var scoreEl = document.getElementById("demoScore");
      var statusEl = document.getElementById("auditStatus");
      if (!btn || !label || !rows.length || !scoreEl || !statusEl) return;

      var FINAL = 82;
      var original = rows.map(function (row) {
        return {
          cls: row.className,
          value: $("b", row).textContent
        };
      });
      var timers = [];
      var running = false;

      function clearTimers() {
        timers.forEach(function (t) { window.clearTimeout(t); });
        timers = [];
      }

      function finish() {
        clearTimers();
        running = false;
        scoreEl.textContent = String(FINAL);
        scoreEl.setAttribute("aria-label", "Sample audit score, 82 out of 100");
        statusEl.textContent = "Sample complete. 2 of 6 checks need attention.";
        btn.disabled = false;
        label.textContent = "Run again";
      }

      function restoreRows() {
        rows.forEach(function (row, i) {
          row.className = original[i].cls;
          $("b", row).textContent = original[i].value;
        });
      }

      function run() {
        if (running) return;
        running = true;
        clearTimers();
        btn.disabled = true;
        label.textContent = "Running sample…";
        statusEl.textContent = "Checking six on-page signals on the sample page…";
        scoreEl.textContent = "0";
        scoreEl.setAttribute("aria-label", "Sample audit running");

        rows.forEach(function (row) {
          row.className = "popup-row pending";
          $("b", row).textContent = "…";
        });

        if (reduceMotion) {
          restoreRows();
          finish();
          return;
        }

        var delay = 180;
        rows.forEach(function (row, i) {
          timers.push(window.setTimeout(function () {
            row.className = original[i].cls + " just";
            $("b", row).textContent = original[i].value;
            window.setTimeout(function () { row.classList.remove("just"); }, 480);
          }, delay));
          delay += 260;
        });

        var scoreStart = delay - 120;
        timers.push(window.setTimeout(function () {
          var start = null;
          function step(ts) {
            if (!running) return;
            if (start === null) start = ts;
            var p = Math.min(1, (ts - start) / 520);
            var eased = 1 - Math.pow(1 - p, 3);
            scoreEl.textContent = String(Math.round(FINAL * eased));
            if (p < 1) window.requestAnimationFrame(step);
          }
          window.requestAnimationFrame(step);
        }, scoreStart));

        timers.push(window.setTimeout(finish, scoreStart + 760));
      }

      btn.addEventListener("click", run);
    })();

    /* --------------------------------------------------------
       16. Live Kathmandu (NPT) clock
    -------------------------------------------------------- */
    (function initClock() {
      var el = document.getElementById("nptClock");
      if (!el) return;

      function tick() {
        try {
          var time = new Intl.DateTimeFormat("en-US", {
            timeZone: "Asia/Kathmandu",
            hour: "numeric",
            minute: "2-digit",
            hour12: true
          }).format(new Date());
          el.textContent = time + " NPT";
        } catch (e) {
          el.textContent = "NPT (UTC+5:45)";
        }
      }

      tick();
      window.setInterval(tick, 15000);
    })();
  });
})();
