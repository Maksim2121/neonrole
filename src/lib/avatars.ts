const PALETTES: [string, string][] = [
  ['#8b5cf6', '#d946ef'],
  ['#f43f5e', '#a21caf'],
  ['#06b6d4', '#3b82f6'],
  ['#f59e0b', '#ef4444'],
  ['#10b981', '#0ea5e9'],
  ['#6366f1', '#ec4899'],
  ['#14b8a6', '#84cc16'],
  ['#f97316', '#d946ef'],
];

function hashName(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return hash;
}

export function svgAvatar(name: string, paletteIndex?: number): string {
  const initial = (name.trim()[0] ?? '?').toUpperCase();
  const [c1, c2] = PALETTES[(paletteIndex ?? hashName(name)) % PALETTES.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient><radialGradient id="glow" cx="0.5" cy="0.4" r="0.9"><stop offset="0" stop-color="rgba(255,255,255,0.25)"/><stop offset="1" stop-color="rgba(255,255,255,0)"/></radialGradient></defs><rect width="240" height="240" fill="url(#g)"/><rect width="240" height="240" fill="url(#glow)"/><circle cx="24" cy="34" r="86" fill="rgba(255,255,255,0.13)"/><circle cx="216" cy="212" r="72" fill="rgba(0,0,0,0.14)"/><circle cx="196" cy="48" r="5" fill="rgba(255,255,255,0.5)"/><circle cx="52" cy="180" r="4" fill="rgba(255,255,255,0.4)"/><circle cx="160" cy="28" r="3" fill="rgba(255,255,255,0.45)"/><path d="M0 200 Q60 170 120 200 T240 195 L240 240 L0 240 Z" fill="rgba(0,0,0,0.18)"/><text x="120" y="126" text-anchor="middle" dominant-baseline="central" font-family="Arial, Helvetica, sans-serif" font-size="104" font-weight="700" fill="rgba(255,255,255,0.95)">${initial}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
