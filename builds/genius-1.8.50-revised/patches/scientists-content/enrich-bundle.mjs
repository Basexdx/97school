import fs from "node:fs";

const [bundlePath, dataPath] = process.argv.slice(2);

if (!bundlePath || !dataPath) {
  console.error("Usage: node enrich-bundle.mjs <bundle.js> <scientists.json>");
  process.exit(2);
}

const source = fs.readFileSync(bundlePath, "utf8");
const dataset = JSON.parse(fs.readFileSync(dataPath, "utf8"));

if (!Array.isArray(dataset.scientists) || dataset.scientists.length !== 50) {
  throw new Error("Expected exactly 50 scientists in the content pack");
}

const categories = {
  mechanics: new Set(["newton", "galileo", "archimedes", "hooke", "huygens"]),
  electricity: new Set(["faraday", "maxwell", "tesla", "ampere", "ohm", "coulomb", "volta", "kirchhoff", "hertz", "popov", "alferov"]),
  quantum: new Set(["einstein", "bohr", "planck", "de_broglie", "heisenberg", "schrodinger", "dirac", "feynman", "fermi", "landau", "tamm", "cherenkov"]),
  atomic: new Set(["rutherford", "marie_curie", "pierre_curie", "becquerel"]),
  thermal: new Set(["joule", "carnot", "clausius", "boltzmann", "kelvin", "boyle", "mariotte", "charles", "gay_lussac", "pascal", "torricelli", "kapitsa"]),
  optics: new Set(["young", "fresnel"]),
  astronomy: new Set(["kepler", "copernicus", "tycho", "hubble"]),
};

function category(id) {
  if (categories.mechanics.has(id)) return ["Механика", "МЕХАНИКА"];
  if (categories.electricity.has(id)) return ["Электричество и электромагнетизм", "ЭЛЕКТРИЧЕСТВО"];
  if (categories.quantum.has(id)) return ["Квантовая физика", "КВАНТОВАЯ ФИЗИКА"];
  if (categories.atomic.has(id)) return ["Атомная и ядерная физика", "АТОМНАЯ ФИЗИКА"];
  if (categories.thermal.has(id)) return ["Тепловые явления", "ТЕПЛОВЫЕ ЯВЛЕНИЯ"];
  if (categories.optics.has(id)) return ["Оптика", "ОПТИКА"];
  if (categories.astronomy.has(id)) return ["Астрономия", "АСТРОНОМИЯ"];
  return ["Физика", "ФИЗИКА"];
}

const scientists = dataset.scientists.map((entry) => {
  const [field, tag] = category(entry.id);
  return {
    id: entry.id,
    name: entry.name_ru,
    years: entry.years,
    country: entry.country,
    field,
    tag,
    lead: entry.summary,
    school: entry.discoveries.slice(0, 2).join("; "),
    bio: [entry.bio],
    discoveries: entry.discoveries,
    facts: entry.facts,
    engineering: entry.engineering,
    formulas: [],
    lawVariables: [],
  };
});

let bundle = source;
const supplementsAt = bundle.indexOf("],Me={");
const arrayAt = supplementsAt < 0 ? -1 : bundle.lastIndexOf("let De=[", supplementsAt);

if (arrayAt < 0 || supplementsAt < 0) {
  throw new Error("Could not locate the scientist catalog in the application bundle");
}

bundle = `${bundle.slice(0, arrayAt)}let De=${JSON.stringify(scientists)}${bundle.slice(supplementsAt + 1)}`;

bundle = bundle.replace(
  'country:qe[e.id]||"",formulas:l,lawVariables:Fe[e.id]||[]',
  'country:s.country||e.country||qe[e.id]||"",formulas:l.length?l:e.formulas||[],lawVariables:Fe[e.id]||e.lawVariables||[]',
);

const readingEnd = ']})]}),c.formulas.length>0&&';
const engineeringSection = ']})]}),c.engineering?.length>0&&(0,a.jsxs)("section",{className:"scientist-engineering",children:[(0,a.jsx)("span",{className:"textbook-eyebrow",children:"ГДЕ ИСПОЛЬЗУЕТСЯ В ТЕХНИКЕ"}),(0,a.jsx)("h2",{children:"Инженерные применения"}),(0,a.jsx)("div",{className:"scientist-engineering-grid",children:c.engineering.map((e,s)=>(0,a.jsxs)("article",{children:[(0,a.jsx)("span",{children:s+1}),(0,a.jsx)("h3",{children:e.title}),(0,a.jsx)("p",{children:e.detail})]},e.title))})]}),c.formulas.length>0&&';

if (!bundle.includes('className:"scientist-engineering"')) {
  if (!bundle.includes(readingEnd)) throw new Error("Could not locate scientist detail sections");
  bundle = bundle.replace(readingEnd, engineeringSection);
}

const portraitReplacements = [
  ['src:`/scientists/${c.id}.webp`,alt:', 'src:`/scientists/${c.id}.webp`,onError:e=>{e.currentTarget.onerror=null,e.currentTarget.src="/scientists/placeholder.svg"},alt:'],
  ['src:`/scientists/${e.id}.webp`,alt:', 'src:`/scientists/${e.id}.webp`,onError:e=>{e.currentTarget.onerror=null,e.currentTarget.src="/scientists/placeholder.svg"},alt:'],
];

for (const [before, after] of portraitReplacements) {
  if (!bundle.includes('e.currentTarget.src="/scientists/placeholder.svg"') || bundle.includes(before)) {
    bundle = bundle.replace(before, after);
  }
}

fs.writeFileSync(bundlePath, bundle);
console.log(`Embedded ${scientists.length} scientists into ${bundlePath}`);
