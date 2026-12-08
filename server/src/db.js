// Tiny JSON-file database. Data lives in server/data/db.json and is created
// from the seed on first run. Swap this module for MongoDB/MySQL later without
// touching the routes.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LISTINGS, SAMPLE_ENQUIRIES, DEFAULT_IMAGES } from './seed.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const DB_FILE = process.env.DB_FILE || path.join(here, '..', 'data', 'db.json');

const fresh = () => ({ listings: structuredClone(LISTINGS), enquiries: structuredClone(SAMPLE_ENQUIRIES) });

let state;

export function load() {
  try {
    state = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    if (upgrade()) persist();
  } catch {
    state = fresh();
    persist();
  }
  return state;
}

// Older data files used drawn "scene" settings instead of photos: give every
// listing photos (from the seed when it is a sample listing, else by type).
function upgrade() {
  let changed = false;
  for (const l of state.listings) {
    if (!Array.isArray(l.images) || !l.images.length) {
      const seed = LISTINGS.find(s => s.id === l.id && s.title === l.title);
      l.images = seed ? [...seed.images] : [DEFAULT_IMAGES[l.type] || DEFAULT_IMAGES.House];
      changed = true;
    }
    if ('scene' in l) { delete l.scene; changed = true; }
  }
  return changed;
}

function persist() {
  fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
  const tmp = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2));
  fs.renameSync(tmp, DB_FILE);
}

export const db = {
  get listings() { return state.listings; },
  get enquiries() { return state.enquiries; },
  update(fn) { fn(state); persist(); },
  reset() { state = fresh(); persist(); },
};
