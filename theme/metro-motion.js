/*
 * MetroVPS motion layer. Decoration only: it never binds to forms or buttons,
 * never calls preventDefault, and never moves or removes existing elements.
 * If it fails to load, every page still works and shows everything.
 */
(function () {
  "use strict";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  function progressBar() {
    var bar = document.createElement("div");
    bar.id = "m-progress";
    bar.addEventListener("animationend", function () { bar.remove(); });
    document.body.appendChild(bar);
  }

  // Cards slide up one after another as they come into view.
  function reveal() {
    var items = document.querySelectorAll(".content-body .card, .content-header");
    if (!("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      var order = 0;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        io.unobserve(el);
        if (el.closest(".auth-wrapper") || el.querySelector(".modal")) return;
        el.style.setProperty("--m-delay", Math.min(order++ * 0.07, 0.5) + "s");
        el.classList.add("m-reveal");
        // Remove the class afterwards so no animation state lingers on the card.
        el.addEventListener("animationend", function done(e) {
          if (e.target !== el) return;
          el.classList.remove("m-reveal");
          el.removeEventListener("animationend", done);
        });
      });
    }, { threshold: 0.05 });
    items.forEach(function (el) { io.observe(el); });
  }

  // Soft light that follows the pointer across a card.
  function spotlight() {
    document.addEventListener("pointermove", function (e) {
      var card = e.target.closest && e.target.closest(".content-body .card");
      if (!card || card.closest(".auth-wrapper") || /\bbg-/.test(card.className)) return;
      var box = card.getBoundingClientRect();
      card.style.setProperty("--mx", e.clientX - box.left + "px");
      card.style.setProperty("--my", e.clientY - box.top + "px");
      card.classList.add("m-spot");
    }, { passive: true });
  }

  // Whole-number stats count up once. Stops if the page updates the value itself.
  function countUp() {
    var selector = ".content-body .card h2.font-weight-bolder, .content-body .card h3.font-weight-bolder, [data-m-count]";
    document.querySelectorAll(selector).forEach(function (el) {
      var text = el.textContent.trim();
      if (el.children.length || !/^\d{1,9}$/.test(text)) return;
      var end = Number(text), start = null, last = text;
      function step(now) {
        if (el.textContent !== last) return;
        if (start === null) start = now;
        var t = Math.min((now - start) / 1100, 1);
        last = t === 1 ? text : String(Math.round(end * (1 - Math.pow(1 - t, 3))));
        el.textContent = last;
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  function init() { progressBar(); reveal(); spotlight(); countUp(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
