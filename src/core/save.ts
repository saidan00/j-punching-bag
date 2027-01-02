/* ───── The player's save ─────
   One JSON block in localStorage with a version number v. To change its shape, raise SAVE_VERSION and append a function to STEPS; never edit the old ones:
   a player may still hold a very old save, which goes through every step in turn. The photo on the bag is too heavy, so it keeps its own key (punchbag.photo). */
export const SAVE_KEY = 'punchbag.save';
export const SAVE_VERSION = 4;

export interface SaveData {
  v: number;
  opts?: Record<string, unknown>;
  binds?: Record<string, string | null>;
  padBinds?: Record<string, number | null>;
  best?: number;
  progress?: Record<string, unknown>; // bosses beaten, see src/bosses/progress.ts
  taught?: string[]; // bosses whose tutorial cards were shown
  photoCfg?: Record<string, unknown>;
  profile?: { name?: string; pic?: string }; // not used by the game yet
  link?: unknown; // the account this save belongs to, see src/cloud/merge.ts. Missing: a guest
  [k: string]: unknown; // fields of a newer version that this one does not know: kept as they are
}
/** Reads one of the loose keys used before saves had a version, undefined when missing */
export type OldKey = (key: string) => unknown;

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);

// Default keys at the time of step 1 → 2. Do not update them
const OLD_KEYS = { hookL: 'KeyD', upL: 'KeyR', bodyL: 'KeyV', jab: 'KeyF', upR: 'KeyU', hookR: 'KeyK', cross: 'KeyJ', bodyR: 'KeyN' } as Record<'hookL' | 'upL' | 'bodyL' | 'jab' | 'upR' | 'hookR' | 'cross' | 'bodyR', string | null>;
const NEW_KEYS = ['KeyJ', 'KeyK', 'KeyI', 'KeyL'];

const STEPS: ((d: SaveData, old: OldKey) => SaveData)[] = [
  // 0 → 1: gather the loose keys punchbag.opts, binds, best, photoCfg into one block. The old keys stay, in case the player opens an old version again
  (d, old) => {
    const out: SaveData = { ...d }, opts = old('opts'), binds = old('binds'), best = old('best'), photoCfg = old('photoCfg');
    if (isObj(opts)) {
      const { fin, cut, ...rest } = opts;
      if (!Array.isArray(rest.fins) && (fin || cut !== undefined)) { // old versions had one finisher (fin), even older ones only a switch for the anime scene (cut): keep that choice on the first button
        const first = fin || (cut === false ? 'none' : 'punch');
        rest.fins = [first, ...['punch', 'kame', 'blaze'].filter(f => f !== first)].slice(0, 3);
      }
      out.opts = rest;
    }
    if (isObj(binds)) out.binds = binds as SaveData['binds'];
    if (typeof best === 'number' && best > 0) out.best = best;
    if (isObj(photoCfg)) out.photoCfg = photoCfg;
    return out;
  },
  // 1 → 2: eight punch buttons, four for each hand, became four moves with the hands taking turns
  d => {
    const out: SaveData = { ...d }, was = d.binds;
    if (!isObj(was)) return out;
    const { jab, cross, hookL, hookR, upL, upR, bodyL, bodyR, ...rest } = { ...OLD_KEYS, ...was };
    const mine = { straight: jab ?? cross, hook: hookL ?? hookR, upper: upL ?? upR, body: bodyL ?? bodyR } as Record<string, string | null>;
    const moved = (['jab', 'hookL', 'upL', 'bodyL'] as const).some(k => was[k] !== undefined && was[k] !== OLD_KEYS[k]), taken = NEW_KEYS.some(k => Object.values(rest).includes(k));
    out.binds = moved || taken ? { ...rest, ...mine } : rest; // left hand keys never touched: take the new ones, unless another action sits on them
    return out;
  },
  // 2 → 3: Spirit Weaving moved from boss 1 to boss 2. Whoever has beaten boss 1 already keeps it
  d => {
    const won = isObj(d.progress) ? d.progress.wooden : null;
    return isObj(won) && typeof won.wins === 'number' && won.wins > 0 ? { ...d, progress: { ...d.progress, wooden: { ...won, gave: 'weaving' } } } : { ...d };
  },
  // 3 → 4: the two difficulty modes. Whoever played before keeps the fight they know; a new player has nothing saved yet and starts with the game's default
  d => Object.keys(d).some(k => k !== 'v') ? { ...d, opts: { ...isObj(d.opts) ? d.opts : {}, difficulty: 'overpressure' } } : { ...d },
];

/** Bring a save up to the current version. An unreadable raw is rebuilt from the loose keys. A save from a newer game keeps its version number */
export function upgrade(raw: unknown, old: OldKey): SaveData {
  let d: SaveData = isObj(raw) && typeof raw.v === 'number' && raw.v >= 0 ? { ...raw, v: raw.v } : { v: 0 };
  while (d.v < SAVE_VERSION) { const v = Math.floor(d.v); d = { ...STEPS[v]!(d, old), v: v + 1 } }
  return d;
}
