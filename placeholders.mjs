// Generates the product placeholder illustrations in public/products (run: npm run placeholders).
// Flat, local SVGs so the demo never hotlinks a stock photo. One file per motif × tone: <motif>-<1..3>.svg
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const out = resolve(dirname(fileURLToPath(import.meta.url)), '../public/products');
mkdirSync(out, { recursive: true });

const tones = [
  { a: '#fbf3e3', b: '#f1dfbf', glow: '#fff8ec', accent: '#c98b3a' }, // sand
  { a: '#eef6f0', b: '#d6e8db', glow: '#f7fbf8', accent: '#3f8a63' }, // sage
  { a: '#f3f1ff', b: '#e0daff', glow: '#faf9ff', accent: '#5b43f5' }, // tajer lilac
];

const shadow = (rx = 120, cy = 322) => `<ellipse cx="200" cy="${cy}" rx="${rx}" ry="14" fill="#2b1a0e" opacity=".10"/>`;
const date = (x, y, r = 0, s = 1, c = '#7b3d1c') =>
  `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><ellipse rx="27" ry="17" fill="${c}"/><ellipse rx="27" ry="17" fill="url(#shade)"/><ellipse cx="-8" cy="-7" rx="10" ry="4" fill="#fff" opacity=".22"/><circle cx="25" cy="0" r="3" fill="#3d1a08"/></g>`;
const bean = (x, y, r = 0, s = 1) =>
  `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><ellipse rx="22" ry="15" fill="#5b331c"/><ellipse rx="22" ry="15" fill="url(#shade)"/><path d="M-17 2 Q-4 -7 4 1 T18 -2" stroke="#2c140a" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
const almond = (x, y, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 -20 C14 -8 14 10 0 20 C-14 10 -14 -8 0 -20Z" fill="#b9773f"/><path d="M0 -14 C6 -6 6 6 0 14" stroke="#8a5126" stroke-width="2" fill="none"/></g>`;
const cashew = (x, y, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-18 -6 C-14 -22 14 -22 18 -4 C20 8 10 14 6 6 C2 -4 -6 -6 -10 4 C-14 12 -22 6 -18 -6Z" fill="#e6c48e"/></g>`;
const pod = (x, y, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 -22 C12 -10 12 12 0 22 C-12 12 -12 -10 0 -22Z" fill="#6f9a3e"/><path d="M0 -16 L0 16" stroke="#4d7428" stroke-width="2"/></g>`;

const motifs = {
  dates: (t) => `${shadow(130, 318)}
    <path d="M78 222 Q86 318 200 318 Q314 318 322 222Z" fill="#fff"/><path d="M78 222 Q86 318 200 318 Q314 318 322 222Z" fill="${t.accent}" opacity=".14"/>
    ${date(130, 214, -12)}${date(180, 206, 8)}${date(236, 210, -6)}${date(278, 218, 14)}${date(158, 186, 20)}${date(212, 180, -10)}${date(254, 190, 6)}${date(190, 158, 2, 0.95, '#8c4a24')}
    <ellipse cx="200" cy="222" rx="122" ry="20" fill="none" stroke="#fff" stroke-width="6"/>`,
  'dates-box': (t) => `${shadow(130)}
    <path d="M96 120 L304 120 L290 168 L110 168Z" fill="${t.accent}" opacity=".85"/>
    <rect x="92" y="168" width="216" height="140" rx="14" fill="${t.accent}"/><rect x="106" y="180" width="188" height="116" rx="10" fill="#fff" opacity=".92"/>
    ${[0, 1, 2].map((c) => [0, 1].map((r) => `<rect x="${114 + c * 60}" y="${188 + r * 52}" width="52" height="44" rx="10" fill="#f4e7d4"/>${date(140 + c * 60, 210 + r * 52, -8 + c * 9, 0.82)}`).join('')).join('')}
    <path d="M200 120 L200 168" stroke="#fff" stroke-width="4" opacity=".6"/>`,
  'dates-branch': (t) => `${shadow(100)}
    <path d="M200 60 C196 120 210 150 200 190" stroke="#8a6a2e" stroke-width="10" fill="none" stroke-linecap="round"/>
    ${[-70, -45, -20, 5, 30, 55, 80].map((dx, i) => `<path d="M200 ${110 + (i % 2) * 10} Q${200 + dx * 0.6} 170 ${200 + dx} ${300 - Math.abs(dx) * 0.6}" stroke="#a8843e" stroke-width="3" fill="none"/>` +
      [0, 1, 2, 3].map((k) => `<ellipse cx="${200 + dx * (0.55 + k * 0.15)}" cy="${175 + k * 30 - Math.abs(dx) * 0.15}" rx="11" ry="16" fill="${k % 2 ? '#e0a83a' : '#c98a24'}"/>`).join('')).join('')}
    <circle cx="300" cy="92" r="9" fill="${t.accent}" opacity=".5"/>`,
  beans: (t) => `${shadow(125)}
    ${bean(130, 296, 10)}${bean(176, 300, -16)}${bean(224, 298, 22)}${bean(272, 294, -8)}
    ${bean(150, 262, -30)}${bean(198, 266, 12)}${bean(246, 262, -20)}${bean(174, 230, 25)}${bean(222, 232, -12)}${bean(198, 200, 4)}
    ${bean(92, 318, 40, 0.8)}${bean(312, 316, -40, 0.8)}<circle cx="300" cy="110" r="10" fill="${t.accent}" opacity=".4"/>`,
  'coffee-bag': (t) => `${shadow(100)}
    <path d="M132 120 L268 120 L282 312 L118 312Z" fill="#c99a62"/><path d="M132 120 L268 120 L282 312 L118 312Z" fill="url(#shadeV)"/>
    <path d="M132 120 L146 96 L254 96 L268 120Z" fill="#b5844d"/><path d="M146 96 L254 96" stroke="#8f6331" stroke-width="5" stroke-dasharray="6 6"/>
    <rect x="150" y="170" width="100" height="92" rx="10" fill="#fff"/><rect x="150" y="170" width="100" height="22" rx="10" fill="${t.accent}"/>
    ${bean(200, 222, -20, 0.95)}<rect x="168" y="248" width="64" height="5" rx="2.5" fill="#d9c7b0"/>`,
  finjan: (t) => `${shadow(130)}
    <ellipse cx="150" cy="292" rx="70" ry="16" fill="#fff"/><path d="M104 232 Q108 290 150 290 Q192 290 196 232Z" fill="#fff"/><path d="M104 232 Q108 290 150 290 Q192 290 196 232Z" fill="${t.accent}" opacity=".12"/>
    <ellipse cx="150" cy="232" rx="46" ry="11" fill="#c8963e"/><ellipse cx="150" cy="233" rx="40" ry="8" fill="#e8c784"/>
    <path d="M108 248 Q150 262 192 248" stroke="#c8963e" stroke-width="4" fill="none"/>
    <ellipse cx="262" cy="300" rx="58" ry="13" fill="#fff"/><path d="M224 250 Q228 298 262 298 Q296 298 300 250Z" fill="#fff"/><path d="M224 250 Q228 298 262 298 Q296 298 300 250Z" fill="${t.accent}" opacity=".12"/>
    <ellipse cx="262" cy="250" rx="38" ry="9" fill="#c8963e"/><ellipse cx="262" cy="251" rx="33" ry="6.5" fill="#e8c784"/>
    <path d="M140 210 C126 190 156 180 142 158 M162 206 C150 188 176 178 164 156" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"/>`,
  dallah: (t) => `${shadow(110)}
    <path d="M150 312 C126 300 128 250 160 232 L170 196 C160 186 164 170 176 166 L224 166 C236 170 240 186 230 196 L240 232 C272 250 274 300 250 312Z" fill="#c8963e"/>
    <path d="M150 312 C126 300 128 250 160 232 L170 196 C160 186 164 170 176 166 L224 166 C236 170 240 186 230 196 L240 232 C272 250 274 300 250 312Z" fill="url(#shadeV)"/>
    <path d="M168 166 Q200 120 232 166Z" fill="#b07d2c"/><path d="M200 128 L200 96" stroke="#b07d2c" stroke-width="6" stroke-linecap="round"/><circle cx="200" cy="92" r="8" fill="#d9aa52"/>
    <path d="M170 200 C130 190 110 160 84 132 L94 124 C120 150 140 176 172 184" fill="#b07d2c"/>
    <path d="M240 196 C292 196 300 260 252 284" stroke="#b07d2c" stroke-width="10" fill="none" stroke-linecap="round"/>
    <path d="M150 262 L250 262" stroke="#f1d79c" stroke-width="5" opacity=".7"/><circle cx="300" cy="100" r="12" fill="${t.accent}" opacity=".35"/>`,
  nuts: (t) => `${shadow(130, 318)}
    <path d="M80 226 Q88 316 200 316 Q312 316 320 226Z" fill="#fff"/><path d="M80 226 Q88 316 200 316 Q312 316 320 226Z" fill="${t.accent}" opacity=".14"/>
    ${almond(130, 214, -40)}${cashew(176, 208, 10)}${almond(222, 206, 30)}${cashew(270, 214, -20)}${almond(160, 184, 60)}${cashew(212, 178, -30)}${almond(250, 186, -10)}${cashew(196, 152, 20)}
    <ellipse cx="200" cy="226" rx="120" ry="20" fill="none" stroke="#fff" stroke-width="6"/>`,
  sweets: (t) => `${shadow(135)}
    <ellipse cx="200" cy="292" rx="136" ry="30" fill="#fff"/><ellipse cx="200" cy="288" rx="116" ry="22" fill="${t.accent}" opacity=".10"/>
    ${[[140, 266], [200, 270], [260, 266], [170, 236], [230, 236], [200, 206]].map(([x, y]) => `<g transform="translate(${x} ${y})"><ellipse rx="30" ry="12" cy="12" fill="#d6a35c"/><path d="M-30 12 Q-30 -22 0 -24 Q30 -22 30 12Z" fill="#e7bd77"/><path d="M-16 -10 L-10 8 M0 -16 L0 8 M16 -10 L10 8" stroke="#c98d43" stroke-width="3" stroke-linecap="round"/></g>`).join('')}`,
  'spice-jar': (t) => `${shadow(95)}
    <rect x="150" y="120" width="100" height="26" rx="8" fill="${t.accent}"/><rect x="142" y="146" width="116" height="168" rx="22" fill="#fff" opacity=".9"/>
    <rect x="150" y="196" width="100" height="110" rx="16" fill="#b5652c"/><rect x="150" y="196" width="100" height="110" rx="16" fill="url(#shadeV)"/>
    <rect x="160" y="216" width="80" height="44" rx="8" fill="#fff"/><rect x="172" y="230" width="56" height="5" rx="2.5" fill="${t.accent}"/><rect x="180" y="242" width="40" height="4" rx="2" fill="#d6c9bd"/>
    <circle cx="112" cy="300" r="10" fill="#b5652c" opacity=".8"/><circle cx="292" cy="304" r="7" fill="#b5652c" opacity=".7"/>`,
  saffron: (t) => `${shadow(110)}
    <rect x="160" y="150" width="80" height="20" rx="6" fill="#c8963e"/><rect x="154" y="170" width="92" height="136" rx="18" fill="#fff" opacity=".85"/>
    ${Array.from({ length: 11 }, (_, i) => `<path d="M${168 + i * 6} 296 q${(i % 3) - 1} -40 ${6 - i} -${50 + (i % 4) * 12}" stroke="#c0262d" stroke-width="3" fill="none" stroke-linecap="round"/>`).join('')}
    ${[[106, 300, 20], [96, 312, -30], [300, 306, 40], [312, 296, -10]].map(([x, y, r]) => `<path d="M${x} ${y} q8 -6 22 ${r / 5}" stroke="#c0262d" stroke-width="3" fill="none" stroke-linecap="round"/>`).join('')}
    <circle cx="300" cy="108" r="11" fill="${t.accent}" opacity=".35"/>`,
  cardamom: (t) => `${shadow(130)}
    <path d="M86 240 Q92 312 200 312 Q308 312 314 240Z" fill="#b98a55"/><path d="M86 240 Q92 312 200 312 Q308 312 314 240Z" fill="url(#shadeV)"/>
    ${pod(130, 228, -40)}${pod(168, 222, 15)}${pod(206, 220, -20)}${pod(246, 224, 35)}${pod(282, 232, -10)}${pod(150, 196, 60)}${pod(192, 192, -50)}${pod(234, 194, 20)}${pod(212, 166, 80)}
    ${pod(96, 316, 70)}${pod(312, 318, -60)}<circle cx="300" cy="104" r="10" fill="${t.accent}" opacity=".35"/>`,
  grinder: (t) => `${shadow(100)}
    <rect x="140" y="214" width="120" height="100" rx="14" fill="#8a5a33"/><rect x="140" y="214" width="120" height="100" rx="14" fill="url(#shadeV)"/>
    <rect x="186" y="264" width="28" height="10" rx="5" fill="#5e3a1e"/>
    <path d="M156 214 L166 150 L234 150 L244 214Z" fill="#cfd5dd"/><rect x="160" y="140" width="80" height="14" rx="7" fill="#aab3bf"/>
    <path d="M200 140 L200 116 L270 106" stroke="#7d8794" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="276" cy="104" r="12" fill="#5e3a1e"/>
    <circle cx="300" cy="300" r="9" fill="${t.accent}" opacity=".4"/>`,
  thermos: (t) => `${shadow(80)}
    <rect x="160" y="96" width="80" height="34" rx="12" fill="#3a3f4b"/><rect x="150" y="128" width="100" height="188" rx="30" fill="${t.accent}"/>
    <rect x="150" y="128" width="100" height="188" rx="30" fill="url(#shadeV)"/><rect x="150" y="186" width="100" height="18" fill="#fff" opacity=".85"/>
    <rect x="168" y="146" width="10" height="150" rx="5" fill="#fff" opacity=".25"/>`,
  dripper: (t) => `${shadow(100)}
    <path d="M140 230 L260 230 L250 312 L150 312Z" fill="#fff" opacity=".8"/><path d="M152 268 L248 268 L244 300 L156 300Z" fill="#6b3b1f" opacity=".85"/>
    <rect x="128" y="214" width="144" height="16" rx="8" fill="#fff"/>
    <path d="M132 120 L268 120 L222 212 L178 212Z" fill="${t.accent}"/><path d="M132 120 L268 120 L222 212 L178 212Z" fill="url(#shadeV)"/>
    <path d="M150 132 L250 132 L216 198 L184 198Z" fill="#f2e6d6"/><path d="M200 214 L200 262" stroke="#6b3b1f" stroke-width="4" stroke-dasharray="4 8" stroke-linecap="round"/>`,
  mabkhara: (t) => `${shadow(100)}
    <path d="M160 314 L240 314 L226 270 L174 270Z" fill="#6b4a8a"/><rect x="184" y="236" width="32" height="34" fill="#80609f"/>
    <path d="M140 236 L260 236 L244 196 L156 196Z" fill="#c8963e"/><path d="M140 236 L260 236 L244 196 L156 196Z" fill="url(#shadeV)"/>
    <path d="M184 190 C170 160 210 150 192 120 M214 188 C204 162 236 150 222 118" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".9"/>
    <circle cx="300" cy="104" r="11" fill="${t.accent}" opacity=".35"/>`,
  perfume: (t) => `${shadow(95)}
    <rect x="182" y="104" width="36" height="34" rx="6" fill="#c8963e"/><rect x="190" y="136" width="20" height="18" fill="#d9aa52"/>
    <path d="M200 154 L268 196 L256 300 L200 316 L144 300 L132 196Z" fill="${t.accent}" opacity=".9"/><path d="M200 154 L268 196 L256 300 L200 316Z" fill="#000" opacity=".12"/>
    <path d="M200 154 L200 316" stroke="#fff" stroke-width="2" opacity=".4"/><rect x="168" y="226" width="64" height="30" rx="6" fill="#fff" opacity=".9"/>`,
};

const defs = `<defs>
  <radialGradient id="shade" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient>
  <linearGradient id="shadeV" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></linearGradient>
</defs>`;

let n = 0;
for (const [name, draw] of Object.entries(motifs)) {
  tones.forEach((t, i) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">${defs}
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${t.a}"/><stop offset="1" stop-color="${t.b}"/></linearGradient>
<rect width="400" height="400" fill="url(#bg)"/><circle cx="320" cy="70" r="110" fill="${t.glow}" opacity=".7"/><circle cx="60" cy="360" r="90" fill="${t.glow}" opacity=".45"/>
${draw(t)}
</svg>
`;
    writeFileSync(resolve(out, `${name}-${i + 1}.svg`), svg.replace(/\n\s+/g, '\n'));
    n++;
  });
}
console.log(`wrote ${n} placeholders to ${out}`);
