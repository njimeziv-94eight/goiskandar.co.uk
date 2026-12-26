// One place to change contact details for the whole site.
// WhatsApp: put the business number here (any format, e.g. "07700 900123") and the buttons appear.
window.GOISKANDAR = {
  whatsapp: "",
  email: "stay@goiskandar.co.uk",
  bookingApp: "https://script.google.com/macros/s/AKfycbySowY3s5f_ut-8YdE1_FZcUr0Iawgpfy-uxY1AI_-lGfgVoINCvcoxRaUvY15hvUjW/exec"
};

document.documentElement.classList.add("js"); // lets the CSS collapse the phone menu only when this script runs

(function () {
  var c = window.GOISKANDAR;
  function wa(text) {
    var n = String(c.whatsapp || "").replace(/[^0-9+]/g, "");
    if (!n) return "";
    if (n[0] === "+") n = n.slice(1); else if (n.indexOf("00") === 0) n = n.slice(2); else if (n[0] === "0") n = "44" + n.slice(1);
    return "https://wa.me/" + n + (text ? "?text=" + encodeURIComponent(text) : "");
  }
  // Listing filters on the Stay page: All / each city (shown only when there is more than one city).
  function setupFilters() {
    var bar = document.querySelector(".filters");
    if (!bar) return;
    var cards = [].slice.call(document.querySelectorAll(".listings .card"));
    var buttons = [].slice.call(bar.querySelectorAll(".filter"));
    var empty = document.querySelector(".listings .empty");
    function apply(f) {
      var shown = 0;
      cards.forEach(function (card) {
        var ok = f === "all" || card.getAttribute("data-kind") === f || ("city:" + card.getAttribute("data-city")) === f;
        card.hidden = !ok; if (ok) shown++;
      });
      buttons.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-filter") === f ? "true" : "false"); });
      if (empty) empty.hidden = shown > 0;
    }
    buttons.forEach(function (b) { b.addEventListener("click", function () { apply(b.getAttribute("data-filter")); }); });
    bar.hidden = false;
  }

  // Header: the phone menu, and marking Contact while the contact box is on screen.
  function setupNav() {
    var head = document.querySelector("header.top"), btn = head && head.querySelector(".menu"), nav = document.getElementById("mainnav");
    if (!btn || !nav) return;
    var label = btn.querySelector(".lbl");
    function setOpen(open) {
      head.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      label.textContent = open ? "Close" : "Menu";
    }
    btn.addEventListener("click", function () { setOpen(!head.classList.contains("open")); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && head.classList.contains("open")) { setOpen(false); btn.focus(); } });
    document.addEventListener("click", function (e) { if (head.classList.contains("open") && !head.contains(e.target)) setOpen(false); });
    window.addEventListener("resize", function () { if (window.innerWidth > 640) setOpen(false); });

    // While the contact box is on screen, mark Contact; otherwise the page's own section (set in the HTML) stays marked.
    var contactLink = nav.querySelector('[data-nav="contact"]'), contact = document.getElementById("contact");
    var own = nav.querySelector("a.on:not([data-nav='contact'])");
    if (contactLink && contact && window.IntersectionObserver) {
      new IntersectionObserver(function (es) {
        var on = es[0].isIntersecting;
        contactLink.classList.toggle("on", on);
        if (on) contactLink.setAttribute("aria-current", "true"); else contactLink.removeAttribute("aria-current");
        if (own) { own.classList.toggle("on", !on); if (on) own.removeAttribute("aria-current"); else own.setAttribute("aria-current", "true"); }
      }, { threshold: 0.3 }).observe(contact);
    }
  }

  // Wakes each stay's booking app in the background on the homepage, so its page opens faster.
  // Google's booking app can take several seconds to start when nobody has used it for a while.
  function warmBooking() {
    var urls = [].slice.call(document.querySelectorAll("[data-booking]")).map(function (e) { return e.getAttribute("data-booking"); })
      .concat(document.querySelector('a.choice[href="/stay/"]') ? [c.bookingApp] : [])
      .filter(function (u, i, a) { return u && a.indexOf(u) === i; });
    if (!urls.length || !window.fetch) return;
    var go = function () { urls.forEach(function (u) { fetch(u + "?embed=1", { mode: "no-cors", credentials: "omit" }).catch(function () {}); }); };
    if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 3000 }); else setTimeout(go, 1500);
    // Also fetch the stay page itself as soon as someone shows interest in it.
    [].slice.call(document.querySelectorAll("[data-booking] a[href^='/stays/']")).forEach(function (a) {
      var pre = function () {
        if (a.dataset.pre) return; a.dataset.pre = "1";
        var l = document.createElement("link"); l.rel = "prefetch"; l.href = a.getAttribute("href"); document.head.appendChild(l);
      };
      a.addEventListener("pointerenter", pre); a.addEventListener("touchstart", pre, { passive: true }); a.addEventListener("focus", pre);
    });
  }

  // Hero mark: a gentle 3D tilt that follows the cursor. Mouse only, and off when the visitor prefers less motion.
  function setupTilt() {
    var hero = document.querySelector(".hero"), mark = hero && hero.querySelector(".bg");
    if (!mark || !window.matchMedia || !matchMedia("(hover: hover) and (pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var raf = 0, x = 0, y = 0;
    function draw() {
      raf = 0;
      mark.style.setProperty("--ry", (x * 10).toFixed(2) + "deg");
      mark.style.setProperty("--rx", (-y * 8).toFixed(2) + "deg");
      mark.style.setProperty("--tx", (x * 18).toFixed(1) + "px");
      mark.style.setProperty("--ty", (y * 12).toFixed(1) + "px");
    }
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      x = (e.clientX - r.left) / r.width - .5; y = (e.clientY - r.top) / r.height - .5;
      if (!raf) raf = requestAnimationFrame(draw);
    });
    hero.addEventListener("pointerleave", function () { x = 0; y = 0; if (!raf) raf = requestAnimationFrame(draw); });
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-wa]").forEach(function (a) {
      var link = wa(a.getAttribute("data-wa"));
      if (link) { a.href = link; a.classList.remove("hide"); } else { a.classList.add("hide"); }
    });
    document.querySelectorAll("[data-email]").forEach(function (a) {
      a.href = "mailto:" + c.email + (a.getAttribute("data-email") ? "?subject=" + encodeURIComponent(a.getAttribute("data-email")) : "");
      if (!a.textContent.trim()) a.textContent = c.email;
    });
    var f = document.getElementById("bookframe");
    if (f) {
      if (!f.getAttribute("src")) f.src = (f.getAttribute("data-src") || c.bookingApp) + "?embed=1";
      var ld = document.getElementById("bookloading");
      var done = function () { if (ld) ld.classList.add("gone"); };
      f.addEventListener("load", done);
      setTimeout(function () { var s = document.getElementById("bookslow"); if (s && ld && !ld.classList.contains("gone")) s.hidden = false; }, 8000);
      setTimeout(done, 30000); // never leave the skeleton over a form that has loaded without telling us
    }
    warmBooking();
    setupTilt();
    setupFilters();
    setupNav();
    var y = document.getElementById("year"); if (y) y.textContent = new Date().getFullYear();
  });
})();
