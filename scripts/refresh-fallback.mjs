#!/usr/bin/env node
/**
 * Regenerates the offline fallback roster embedded in app.js.
 *
 * Usage: node scripts/refresh-fallback.mjs
 *
 * The app itself never runs this script; it is a maintenance utility that keeps
 * the inline snapshot current when agent data changes. Keep the normalization
 * rules here in sync with normalizeRoster() in app.js.
 */

import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const AVATARS_URL = 'https://raw.githubusercontent.com/EnkaNetwork/API-docs/master/store/zzz/avatars.json';
const LOCS_URL = 'https://raw.githubusercontent.com/EnkaNetwork/API-docs/master/store/zzz/locs.json';
const ICON_RE = /^\/ui\/zzz\/[A-Za-z0-9_]+\.png$/;
const ELEMENT_BY_TOKEN = {
  physics: 'Physical',
  physical: 'Physical',
  fire: 'Fire',
  ice: 'Ice',
  elec: 'Elec',
  electric: 'Elec',
  ether: 'Ether',
  wind: 'Wind',
  lumen: 'Lumen',
  lumiflux: 'Lumen'
};
const START = '/* FALLBACK_ROSTER_START */';
const END = '/* FALLBACK_ROSTER_END */';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const appPath = path.resolve(scriptDir, '..', 'app.js');

async function fetchJson(url) {
  const response = await fetch(url, { headers: { accept: 'application/json' } });
  if (!response.ok) throw new Error(`${url} returned ${response.status}`);
  return response.json();
}

function normalize(avatars, locs) {
  const en = locs && typeof locs.en === 'object' && locs.en ? locs.en : {};
  const roster = [];

  for (const [id, avatar] of Object.entries(avatars)) {
    if (!/^\d+$/.test(id) || !avatar || typeof avatar !== 'object') continue;
    if (typeof avatar.CircleIcon !== 'string' || !ICON_RE.test(avatar.CircleIcon)) continue;

    const rawName = typeof avatar.Name === 'string' ? en[avatar.Name] : '';
    const name = typeof rawName === 'string' && rawName.trim() ? rawName.trim() : `Agent ${id}`;

    let element = 'Unknown';
    if (Array.isArray(avatar.ElementTypes)) {
      for (const token of avatar.ElementTypes) {
        const key = typeof token === 'string' ? ELEMENT_BY_TOKEN[token.toLowerCase()] : '';
        if (key) element = key;
      }
    }

    roster.push({
      id,
      name: name.slice(0, 80),
      rank: avatar.Rarity === 4 ? 'S' : 'A',
      element,
      role: typeof avatar.ProfessionType === 'string' && avatar.ProfessionType
        ? avatar.ProfessionType.slice(0, 40)
        : 'Unknown',
      icon: avatar.CircleIcon
    });
  }

  roster.sort((a, b) => Number(a.id) - Number(b.id));
  return roster;
}

async function main() {
  console.log('Fetching Enka ZZZ data…');
  const [avatars, locs] = await Promise.all([fetchJson(AVATARS_URL), fetchJson(LOCS_URL)]);
  const roster = normalize(avatars, locs);
  if (roster.length < 10) throw new Error(`Refusing to write an incomplete roster (${roster.length} agents).`);

  const source = await readFile(appPath, 'utf8');
  const startIndex = source.indexOf(START);
  const endIndex = source.indexOf(END);
  if (startIndex < 0 || endIndex < 0 || endIndex < startIndex) {
    throw new Error('Could not find the FALLBACK_ROSTER markers in app.js.');
  }

  const generatedAt = new Date().toISOString().slice(0, 10);
  const payload = JSON.stringify({ generatedAt, roster });
  const block = `${START}\n  const FALLBACK_ROSTER = ${payload};\n  ${END}`;
  const next = source.slice(0, startIndex) + block + source.slice(endIndex + END.length);
  await writeFile(appPath, next, 'utf8');

  const s = roster.filter((agent) => agent.rank === 'S').length;
  console.log(`Wrote ${roster.length} agents (${s} S / ${roster.length - s} A), generated ${generatedAt}.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
