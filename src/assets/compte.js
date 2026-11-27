// Comptes à rebours (aucune donnée envoyée nulle part)
(function () {
  var els = document.querySelectorAll("[data-compte]");
  if (!els.length) return;
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function maj() {
    var now = Date.now();
    els.forEach(function (el) {
      var cible = Date.parse(el.getAttribute("data-compte"));
      var d = cible - now;
      var fmt = el.getAttribute("data-format");
      if (isNaN(cible)) return;
      if (d <= 0) { el.textContent = "échéance atteinte"; return; }
      var j = Math.floor(d / 864e5), h = Math.floor(d / 36e5) % 24, m = Math.floor(d / 6e4) % 60, s = Math.floor(d / 1e3) % 60;
      if (fmt === "court") el.textContent = j > 0 ? j + " j " + pad(h) + " h" : pad(h) + " h " + pad(m) + " min";
      else el.textContent = j + " j " + pad(h) + ":" + pad(m) + ":" + pad(s);
    });
  }
  maj();
  setInterval(maj, 1000);
})();
