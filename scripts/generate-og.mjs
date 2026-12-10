#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const DIST_DIR = path.resolve('dist');
const INDEX_HTML = path.join(DIST_DIR, 'index.html');
const BASE_URL = 'https://manyequations.web.app';

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripLocalized(raw, fallback = '') {
  if (!raw) return fallback;
  const tagMatch =
    raw.match(/<!--\s*lang:[a-zA-Z-]+\s*-->([\s\S]*?)<!--\s*\/lang\s*-->/) ||
    raw.match(/\[lang(?:=|:)[a-zA-Z-]+\]([\s\S]*?)\[\/lang\]/);
  const text = (tagMatch ? tagMatch[1] : raw)
    .replace(/<[^>]*>/g, ' ')
    .replace(/\[\/?lang(?:[=:][^\]]+)?\]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text || fallback;
}

function stripDescription(raw) {
  return stripLocalized(
    raw,
    'Study, compute, and plot mathematical and scientific equations.',
  ).slice(0, 160);
}

function formatFormulaPreview(mathText) {
  return String(mathText || '')
    .replace(/^\$\$|\$\$$/g, '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1) / ($2)')
    .replace(/\\sqrt\{([^}]+)\}/g, '√($1)')
    .replace(/\\pm/g, '±')
    .replace(/\\times/g, '×')
    .replace(/\\cdot/g, '·')
    .replace(/\\overline\{([^}]+)\}/g, '$1̄')
    .replace(/\\Delta/g, 'Δ')
    .replace(/\\[a-zA-Z]+/g, '')
    .replace(/[{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 56);
}

function fromFirestoreValue(val) {
  if (!val || typeof val !== 'object') return undefined;
  if ('stringValue' in val) return val.stringValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('booleanValue' in val) return Boolean(val.booleanValue);
  if ('arrayValue' in val) return (val.arrayValue.values || []).map(fromFirestoreValue);
  if ('mapValue' in val) {
    const out = {};
    for (const [k, v] of Object.entries(val.mapValue.fields || {})) {
      out[k] = fromFirestoreValue(v);
    }
    return out;
  }
  return undefined;
}

async function fetchPublicFirestoreEquations(projectId) {
  if (!projectId) return [];
  try {
    const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/equations?pageSize=200`;
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return [];
    const data = await res.json();
    return (data.documents || []).map((doc) => {
      const id = doc.name.split('/').pop();
      const obj = {};
      for (const [k, v] of Object.entries(doc.fields || {})) {
        obj[k] = fromFirestoreValue(v);
      }
      return { id, ...obj };
    });
  } catch {
    return [];
  }
}

function buildOgSvg(eq) {
  const title = escapeXml(stripLocalized(eq.name, 'Many Equations').slice(0, 42));
  const formula = escapeXml(formatFormulaPreview(eq.mathValue?.text));
  const desc = escapeXml(stripDescription(eq.description).slice(0, 90));
  const vars = Array.isArray(eq.variables)
    ? eq.variables
        .slice(0, 5)
        .map((v) => v.id)
        .filter(Boolean)
    : [];
  const varBadges = vars
    .map((v, idx) => {
      const x = 80 + idx * 116;
      return `<rect x="${x}" y="510" width="102" height="40" rx="20" fill="#1e293b" stroke="#4f46e5" stroke-width="1.5"/>
<text x="${x + 51}" y="536" text-anchor="middle" font-family="monospace" font-size="18" font-weight="bold" fill="#c7d2fe">${escapeXml(v.slice(0, 8))}</text>`;
    })
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#1e1b4b"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect x="48" y="48" width="1104" height="534" rx="28" fill="#0f172a" fill-opacity="0.72" stroke="#334155" stroke-width="2"/>
  <text x="80" y="108" font-family="system-ui, sans-serif" font-size="24" font-weight="700" fill="#818cf8">Many Equations</text>
  <text x="80" y="185" font-family="system-ui, sans-serif" font-size="52" font-weight="800" fill="#f8fafc">${title}</text>
  <rect x="80" y="235" width="1040" height="150" rx="20" fill="#1e293b" stroke="#334155" stroke-width="1.5"/>
  <text x="600" y="325" text-anchor="middle" font-family="monospace" font-size="40" font-weight="700" fill="#e0e7ff">${formula || title}</text>
  <text x="80" y="445" font-family="system-ui, sans-serif" font-size="24" fill="#cbd5e1">${desc}</text>
  ${varBadges}
</svg>`;
}

function injectOgMeta(templateHtml, eq) {
  const plainName = stripLocalized(eq.name, 'Many Equations');
  const title = escapeXml(`${plainName} — Many Equations`);
  const ogTitle = escapeXml(plainName);
  const desc = escapeXml(stripDescription(eq.description));
  const pageUrl = `${BASE_URL}/equations/${encodeURIComponent(eq.id)}`;
  const imageUrl = `${BASE_URL}/og/${encodeURIComponent(eq.id)}.png`;

  return templateHtml
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
      `<link rel="canonical" href="${pageUrl}" />`,
    )
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
      `<meta name="description" content="${desc}" />`,
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
      `<meta property="og:title" content="${ogTitle}" />`,
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
      `<meta property="og:description" content="${desc}" />`,
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/,
      `<meta property="og:url" content="${pageUrl}" />`,
    )
    .replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/,
      `<meta property="og:image" content="${imageUrl}" />`,
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/,
      `<meta name="twitter:title" content="${ogTitle}" />`,
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/,
      `<meta name="twitter:description" content="${desc}" />`,
    )
    .replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/,
      `<meta name="twitter:image" content="${imageUrl}" />`,
    );
}

if (!fs.existsSync(INDEX_HTML)) {
  console.error('dist/index.html not found; run vite build first.');
  process.exit(1);
}

const templateHtml = fs.readFileSync(INDEX_HTML, 'utf8');
const demoDir = path.resolve('src/data/demo-equations');
const demoEquations = fs
  .readdirSync(demoDir)
  .filter((f) => f.endsWith('.json'))
  .sort()
  .map((f) => JSON.parse(fs.readFileSync(path.join(demoDir, f), 'utf8')));
const liveEquations = await fetchPublicFirestoreEquations(process.env.VITE_FIREBASE_PROJECT_ID);

const byId = new Map();
for (const eq of [...demoEquations, ...liveEquations]) {
  if (eq?.id && eq?.name) {
    byId.set(eq.id, eq);
  }
}

const ogDir = path.join(DIST_DIR, 'og');
fs.mkdirSync(ogDir, { recursive: true });

for (const eq of byId.values()) {
  const safeId = eq.id.replace(/[^a-zA-Z0-9_-]/g, '');
  if (!safeId) continue;
  const svg = buildOgSvg(eq);
  await sharp(Buffer.from(svg))
    .png()
    .toFile(path.join(ogDir, `${safeId}.png`));

  const routeDir = path.join(DIST_DIR, 'equations', safeId);
  fs.mkdirSync(routeDir, { recursive: true });
  fs.writeFileSync(
    path.join(routeDir, 'index.html'),
    injectOgMeta(templateHtml, { ...eq, id: safeId }),
  );
}

const today = new Date().toISOString().slice(0, 10);
const sortedEquations = [...byId.values()].sort((a, b) => a.id.localeCompare(b.id));

const sitemapUrls = [
  `  <url>\n    <loc>${BASE_URL}/</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>`,
  ...sortedEquations.map((eq) => {
    const safeId = eq.id.replace(/[^a-zA-Z0-9_-]/g, '');
    return `  <url>\n    <loc>${BASE_URL}/equations/${encodeURIComponent(safeId)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>`;
  }),
];
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls.join('\n')}\n</urlset>\n`;
fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml);

const baseLlms = fs.readFileSync(path.resolve('public/llms.txt'), 'utf8').trim();
const catalogLines = sortedEquations.map((eq) => {
  const safeId = eq.id.replace(/[^a-zA-Z0-9_-]/g, '');
  const name = stripLocalized(eq.name, safeId);
  const formula = formatFormulaPreview(eq.mathValue?.text);
  const desc = stripDescription(eq.description);
  return `- [${name}](${BASE_URL}/equations/${encodeURIComponent(safeId)}): \`${formula}\` — ${desc}`;
});
const fullLlms = `${baseLlms}\n\n## Sitemap\n- ${BASE_URL}/sitemap.xml\n\n## Equation Catalog (${sortedEquations.length} equations)\n${catalogLines.join('\n')}\n`;
fs.writeFileSync(path.join(DIST_DIR, 'llms.txt'), fullLlms);

console.log(
  `Generated ${byId.size} OG images, static HTML routes, sitemap.xml, and llms.txt in dist/.`,
);
