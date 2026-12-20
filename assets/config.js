// One place to change contact details for the whole site.
// WhatsApp: put the business number here (any format, e.g. "07700 900123") and the buttons appear.
window.GOISKANDAR = {
  whatsapp: "",
  email: "stay@goiskandar.co.uk",
  bookingApp: "https://script.google.com/macros/s/AKfycbySowY3s5f_ut-8YdE1_FZcUr0Iawgpfy-uxY1AI_-lGfgVoINCvcoxRaUvY15hvUjW/exec"
};

(function () {
  var c = window.GOISKANDAR;
  function wa(text) {
    var n = String(c.whatsapp || "").replace(/[^0-9+]/g, "");
    if (!n) return "";
    if (n[0] === "+") n = n.slice(1); else if (n.indexOf("00") === 0) n = n.slice(2); else if (n[0] === "0") n = "44" + n.slice(1);
    return "https://wa.me/" + n + (text ? "?text=" + encodeURIComponent(text) : "");
  }
  // Listing filters on the homepage: All / Stays / Cars / each city.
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
    function fromHash() {
      if (location.hash === "#stays") apply("stay");
      else if (location.hash === "#cars") apply("car");
    }
    window.addEventListener("hashchange", fromHash);
    bar.hidden = false;
    fromHash();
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
    if (f) f.src = (f.getAttribute("data-src") || c.bookingApp) + "?embed=1";
    setupFilters();
    var y = document.getElementById("year"); if (y) y.textContent = new Date().getFullYear();
  });
})();
