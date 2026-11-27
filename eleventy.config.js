import { EleventyHtmlBasePlugin } from "@11ty/eleventy";

export default function (eleventyConfig) {
  eleventyConfig.addPlugin(EleventyHtmlBasePlugin);
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/assets/favicon.svg": "favicon.svg" });

  // Renvoie l'objet source à partir de son identifiant
  eleventyConfig.addFilter("src", (id, sources) => sources.find((s) => s.id === id));

  // Date lisible en français
  eleventyConfig.addFilter("dateFr", (iso) => {
    if (!iso) return "";
    const d = new Date(iso + "T12:00:00");
    return d.toLocaleDateString("fr-BE", { day: "numeric", month: "long", year: "numeric" });
  });

  eleventyConfig.addFilter("byParti", (arr, slug) => arr.filter((x) => x.parti === slug));
  eleventyConfig.addFilter("involving", (arr, id) => arr.filter((r) => r.a === id || r.b === id));
  eleventyConfig.addFilter("filterBy", (arr, key, val) => arr.filter((x) => x[key] === val));
  eleventyConfig.addFilter("sortByDate", (arr) => [...arr].sort((a, b) => (b.date || "").localeCompare(a.date || "")));
  eleventyConfig.addFilter("findBy", (arr, key, val) => arr.find((x) => x[key] === val));
  eleventyConfig.addFilter("json", (v) => JSON.stringify(v));

  // Hémicycle de la Chambre (SVG statique, sans JavaScript côté client)
  eleventyConfig.addFilter("hemicycle", (partis) => {
    const ordre = ["ptb", "ps", "ecolo", "groen", "defi", "vooruit", "le", "cdv", "mr", "nva", "anders", "ind", "vb"];
    const total = partis.reduce((n, p) => n + p.sActuel, 0);
    const rows = 8, r0 = 120, r1 = 290, W = 620, H = 330, cx = W / 2, cy = 310;
    const radii = Array.from({ length: rows }, (_, i) => r0 + (i * (r1 - r0)) / (rows - 1));
    const sumR = radii.reduce((a, b) => a + b, 0);
    let counts = radii.map((r) => Math.floor((total * r) / sumR));
    let rest = total - counts.reduce((a, b) => a + b, 0);
    for (let i = rows - 1; rest > 0; i = (i - 1 + rows) % rows, rest--) counts[i]++;
    const seats = [];
    radii.forEach((r, i) => {
      const n = counts[i];
      for (let k = 0; k < n; k++) {
        const a = Math.PI - (Math.PI * (k + 0.5)) / n;
        seats.push({ x: cx + r * Math.cos(a), y: cy - r * Math.sin(a), a });
      }
    });
    seats.sort((s, t) => t.a - s.a);
    const seq = [];
    ordre.forEach((slug) => {
      const p = partis.find((x) => x.slug === slug);
      if (p) for (let i = 0; i < p.sActuel; i++) seq.push(p);
    });
    const dots = seats
      .map((s, i) => {
        const p = seq[i];
        const op = p.camp === "majorite" ? 1 : 0.28;
        return `<circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="8.2" fill="${p.couleur}" fill-opacity="${op}"><title>${p.nom}</title></circle>`;
      })
      .join("");
    const maj = partis.filter((p) => p.camp === "majorite").reduce((n, p) => n + p.sActuel, 0);
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Hémicycle de la Chambre : ${maj} sièges pour la majorité Arizona sur ${total}">${dots}<text x="${cx}" y="${cy - 40}" text-anchor="middle" style="font:900 64px var(--serif);fill:var(--encre)">${maj}</text><text x="${cx}" y="${cy - 8}" text-anchor="middle" style="font:700 13px var(--sans);fill:var(--encre-3);letter-spacing:.1em">SIÈGES SUR ${total} · MAJORITÉ : 76</text></svg>`;
  });

  return {
    pathPrefix: process.env.PATH_PREFIX || "/marasme/",
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    templateFormats: ["njk", "md"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
}
