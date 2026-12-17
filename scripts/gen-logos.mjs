import fs from 'node:fs';
import path from 'node:path';

const logos = [
  { slug: 'guangnianti', abbr: 'GN', bg: '#687965', fg: '#FAFAF6' },
  { slug: 'jilianyun', abbr: 'JL', bg: '#272A29', fg: '#FAFAF6' },
  { slug: 'kuaili', abbr: 'KL', bg: '#C66D4B', fg: '#FAFAF6' },
  { slug: 'sujie', abbr: 'SJ', bg: '#536250', fg: '#FAFAF6' },
  { slug: 'bianyuanjiedian', abbr: 'BY', bg: '#3E4442', fg: '#EAE9E3' },
  { slug: 'kexinyun', abbr: 'KX', bg: '#7A6B53', fg: '#FAFAF6' },
  { slug: 'default', abbr: 'YB', bg: '#272A29', fg: '#C6CD91' }
];

const dir = path.resolve('public/logos');
fs.mkdirSync(dir, { recursive: true });
for (const l of logos) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" role="img" aria-label="${l.slug}">
  <rect x="2" y="2" width="60" height="60" rx="6" fill="${l.bg}" stroke="#272A29" stroke-width="2"/>
  <rect x="6" y="6" width="52" height="52" rx="3" fill="none" stroke="${l.fg}" stroke-opacity="0.28" stroke-width="1"/>
  <text x="32" y="40" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="22" font-weight="700" fill="${l.fg}">${l.abbr}</text>
</svg>`;
  fs.writeFileSync(path.join(dir, `${l.slug}.svg`), svg, 'utf8');
}
console.log('Generated brand monogram SVGs.');
