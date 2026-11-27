// Carte des relations — SVG pur, aucune bibliothèque externe
(function () {
  var svg = document.getElementById("graphe");
  var data = document.getElementById("donnees-graphe");
  var panneau = document.getElementById("panneau");
  if (!svg || !data) return;
  var D = JSON.parse(data.textContent);
  var NS = "http://www.w3.org/2000/svg";
  var base = (document.querySelector('link[rel="stylesheet"]').getAttribute("href") || "").replace(/assets\/style\.css$/, "");

  // Axe horizontal : Flandre à gauche, francophones à droite. Vertical : pouvoir en haut, opposition en bas.
  var pos = {
    "roi": [500, 70], "ue-marches": [860, 80], "syndicats": [130, 90], "patronat": [880, 470],
    "van-peel": [250, 200], "de-wever": [400, 250], "vandenbroucke": [170, 340], "rousseau": [320, 400], "mahdi": [470, 430],
    "bouchez": [640, 260], "prevot": [780, 200], "clarinval": [800, 350], "verougstraete": [660, 440],
    "van-grieken": [120, 580], "de-gucht": [330, 600], "hedebouw": [500, 625], "magnette": [690, 600], "de-smet": [870, 600]
  };
  var zones = [[60, 30, "Flandre"], [900, 30, "Francophones"], [60, 690, "Opposition"]];
  zones.forEach(function (z) {
    var t = el("text", { x: z[0], y: z[1], class: "zone", "text-anchor": z[0] > 500 ? "end" : "start" });
    t.textContent = z[2]; svg.appendChild(t);
  });
  var sep = el("line", { x1: 500, y1: 120, x2: 500, y2: 520, stroke: "currentColor", "stroke-opacity": .12, "stroke-dasharray": "4 6" });
  svg.appendChild(sep);

  function el(n, attrs) { var e = document.createElementNS(NS, n); for (var k in attrs) e.setAttribute(k, attrs[k]); return e; }
  function acteur(id) { return D.acteurs.find(function (a) { return a.id === id; }); }
  function couleur(a) {
    if (!a.parti) return a.groupe === "social" ? "#6d6457" : "#3c3a35";
    var p = D.partis.find(function (x) { return x.slug === a.parti; });
    return p ? p.couleur : "#555";
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  var gL = el("g", {}), gN = el("g", {});
  svg.appendChild(gL); svg.appendChild(gN);

  var liens = D.relations.filter(function (r) { return pos[r.a] && pos[r.b]; }).map(function (r, i) {
    var a = pos[r.a], b = pos[r.b];
    var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.sqrt(dx * dx + dy * dy) || 1;
    var bend = 0.12 * len * (i % 2 ? 1 : -1);
    var cx = mx - (dy / len) * bend, cy = my + (dx / len) * bend;
    var p = el("path", { d: "M" + a[0] + "," + a[1] + " Q" + cx + "," + cy + " " + b[0] + "," + b[1], class: "lien " + r.type, "stroke-width": 1.5 + r.force * 1.6, tabindex: 0, role: "button" });
    var t = el("title", {}); t.textContent = r.label; p.appendChild(t);
    p.addEventListener("click", function () { montrerLien(r); });
    p.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); montrerLien(r); } });
    gL.appendChild(p);
    return { r: r, el: p };
  });

  var noeuds = Object.keys(pos).map(function (id) {
    var a = acteur(id); if (!a) return null;
    var g = el("g", { class: "noeud", transform: "translate(" + pos[id][0] + "," + pos[id][1] + ")", tabindex: 0, role: "button", "aria-label": a.nom });
    var deg = D.relations.filter(function (r) { return r.a === id || r.b === id; }).length;
    g.appendChild(el("circle", { r: 12 + Math.min(deg, 8) * 1.6, fill: couleur(a) }));
    var t = el("text", { y: 34 + Math.min(deg, 8) * 1.6, "text-anchor": "middle" });
    t.textContent = a.nom.replace(/^Le roi /, "Roi ").replace("Organisations patronales", "Patronat").replace("Front commun syndical", "Syndicats").replace("UE, BNB et agences de notation", "UE & marchés");
    g.appendChild(t);
    g.addEventListener("click", function () { selection(id); });
    g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selection(id); } });
    gN.appendChild(g);
    return { id: id, el: g };
  }).filter(Boolean);

  var actif = null;
  function selection(id) {
    if (actif === id) { actif = null; reset(); return; }
    actif = id;
    var voisins = {}; voisins[id] = 1;
    liens.forEach(function (l) {
      var on = l.r.a === id || l.r.b === id;
      l.el.classList.toggle("attenue", !on);
      if (on) { voisins[l.r.a] = 1; voisins[l.r.b] = 1; }
    });
    noeuds.forEach(function (n) { n.el.classList.toggle("attenue", !voisins[n.id]); });
    var a = acteur(id);
    var rels = D.relations.filter(function (r) { return r.a === id || r.b === id; });
    panneau.innerHTML = "<h3>" + esc(a.nom) + "</h3><p class='petit'>" + esc(a.role) + "</p><ul class='liste-rel'>" +
      rels.map(function (r) {
        var o = acteur(r.a === id ? r.b : r.a);
        return "<li><span class='type " + r.type + "'>" + r.type + "</span> <strong>" + esc(o.nom) + "</strong> · " + esc(r.label) + "<br>" + esc(r.detail) + "</li>";
      }).join("") + "</ul><p class='petit'><a href='" + base + "acteurs/" + id + "/'>Fiche complète →</a></p>";
  }
  function montrerLien(r) {
    var A = acteur(r.a), B = acteur(r.b);
    liens.forEach(function (l) { l.el.classList.toggle("attenue", l.r !== r); });
    noeuds.forEach(function (n) { n.el.classList.toggle("attenue", n.id !== r.a && n.id !== r.b); });
    actif = null;
    panneau.innerHTML = "<h3>" + esc(A.nom) + " ↔ " + esc(B.nom) + "</h3><p><span class='type " + r.type + "' style='font:700 .66rem/1 var(--sans);text-transform:uppercase;padding:.2rem .4rem;color:#fff;border-radius:2px'>" + r.type + "</span> <strong>" + esc(r.label) + "</strong></p><p>" + esc(r.detail) + "</p>";
  }
  function reset() {
    liens.forEach(function (l) { l.el.classList.remove("attenue"); });
    noeuds.forEach(function (n) { n.el.classList.remove("attenue"); });
  }
  svg.addEventListener("click", function (e) { if (e.target === svg) { actif = null; reset(); } });
})();
