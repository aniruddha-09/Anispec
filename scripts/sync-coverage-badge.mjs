import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const summaryPath = join(root, 'coverage', 'coverage-summary.json');
const badgePath = join(root, 'badges', 'coverage.svg');

const METRICS = ['lines', 'statements', 'functions', 'branches'];

const summary = JSON.parse(readFileSync(summaryPath, 'utf8'));
const total = summary.total;

const percentages = METRICS.map((metric) => {
  const pct = total?.[metric]?.pct;
  if (typeof pct !== 'number' || !Number.isFinite(pct)) {
    console.error(`Coverage summary is missing a numeric "${metric}" percentage.`);
    process.exit(1);
  }
  return pct;
});

const coverage = Math.min(...percentages);

function formatPct(value) {
  const rounded = Math.round(value * 100) / 100;
  return `${rounded}%`;
}

function colorFor(value) {
  if (value >= 100) return '#4c1';
  if (value >= 90) return '#97CA00';
  if (value >= 80) return '#a4a61d';
  if (value >= 70) return '#dfb317';
  if (value >= 60) return '#fe7d37';
  return '#e05d44';
}

function escapeXml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function textWidth(text) {
  return Math.ceil(text.length * 7.2) + 12;
}

const label = 'coverage';
const message = formatPct(coverage);
const labelWidth = textWidth(label);
const messageWidth = textWidth(message);
const width = labelWidth + messageWidth;
const color = colorFor(coverage);
const safeLabel = escapeXml(label);
const safeMessage = escapeXml(message);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="20" role="img" aria-label="${safeLabel}: ${safeMessage}">
  <title>${safeLabel}: ${safeMessage}</title>
  <linearGradient id="smooth" x2="0" y2="100%">
    <stop offset="0" stop-color="#fff" stop-opacity=".7"/>
    <stop offset=".1" stop-color="#aaa" stop-opacity=".1"/>
    <stop offset=".9" stop-color="#000" stop-opacity=".3"/>
    <stop offset="1" stop-color="#000" stop-opacity=".5"/>
  </linearGradient>
  <clipPath id="round">
    <rect width="${width}" height="20" rx="3" fill="#fff"/>
  </clipPath>
  <g clip-path="url(#round)">
    <rect width="${labelWidth}" height="20" fill="#555"/>
    <rect x="${labelWidth}" width="${messageWidth}" height="20" fill="${color}"/>
    <rect width="${width}" height="20" fill="url(#smooth)"/>
  </g>
  <g fill="#fff" text-anchor="middle" font-family="DejaVu Sans,Verdana,Geneva,sans-serif" font-size="11">
    <text x="${labelWidth / 2}" y="15" fill="#010101" fill-opacity=".3">${safeLabel}</text>
    <text x="${labelWidth / 2}" y="14">${safeLabel}</text>
    <text x="${labelWidth + messageWidth / 2}" y="15" fill="#010101" fill-opacity=".3">${safeMessage}</text>
    <text x="${labelWidth + messageWidth / 2}" y="14">${safeMessage}</text>
  </g>
</svg>
`;

mkdirSync(dirname(badgePath), { recursive: true });
writeFileSync(badgePath, svg);
