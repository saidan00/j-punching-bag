/* ───── One save, several devices ─────
   Pure: which parts of the save belong to the player, and how the save of this device and the copy in the cloud become one. Nothing here touches the network or the storage, and the game does not use it yet.
   The cloud copy is a save with the same version number holding only the player's parts, so the steps in core/save.ts upgrade both.
   The device remembers the copy it last agreed on (link.base). What differs from it was changed here, everything else is taken from the cloud. No clocks, and doing it twice changes nothing */
import { SAVE_VERSION, upgrade } from '../core/save.ts';
import { readProgress } from '../bosses/progress.ts';
import { better } from '../combat/score.ts';
import type { SaveData } from '../core/save.ts';
import type { Progress } from '../bosses/progress.ts';

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const bool = (x: unknown) => typeof x === 'boolean', text = (x: unknown) => typeof x === 'string' && x.length <= 40, texts = (x: unknown) => Array.isArray(x) && x.length <= 8 && x.every(text);

/** Settings that follow the player, with a check of what the cloud sends. A setting in neither list is not sent; a test makes sure every one is in one of them */
export const PLAYER_OPTS: Record<string, (x: unknown) => boolean> = {
  lang: text, sound: bool, shake: bool, words: bool, line: bool, stance: text, bring: texts, fins: texts, difficulty: text,
};
/** Settings of the screen, the hands and the graphics card in front of the player */
export const DEVICE_OPTS = ['aa', 'pads', 'showPads', 'showUlt', 'rumble'];
/** Each is one whole: half a key layout from one device and half from another could put two moves on one key */
const WHOLE = ['binds', 'padBinds', 'profile'] as const;

/** Wins of each device, per boss: every device only ever raises its own numbers, so a win can be sent twice but never count twice */
type Won = Record<string, Record<string, number>>;
export interface Cloud extends SaveData { won: Won }
/** device: made up at sign-in, and a new one at the next sign-in. base: the copy both sides last agreed on, null before the first sync. mail: to know the player again when the account was deleted and made anew; never leaves the device */
export interface Link { user: string; device: string; base: Cloud | null; mail?: string }

/** Same content, whatever the order of the fields: the database does not keep it */
export function same(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => same(x, b[i]));
  if (!isObj(a) || !isObj(b)) return false;
  const k = Object.keys(a).filter(i => a[i] !== undefined);
  return k.length === Object.keys(b).filter(i => b[i] !== undefined).length && k.every(i => same(a[i], b[i]));
}

/** What the player takes along, out of any save. Everything odd is left out */
function share(d: SaveData): SaveData {
  const out: SaveData = { v: d.v }, opts: Record<string, unknown> = {}, progress = readProgress(d.progress);
  if (isObj(d.opts)) for (const [k, ok] of Object.entries(PLAYER_OPTS)) if (ok(d.opts[k])) opts[k] = d.opts[k];
  if (Object.keys(opts).length) out.opts = opts;
  for (const k of WHOLE) if (isObj(d[k])) (out as Record<string, unknown>)[k] = d[k];
  if (typeof d.best === 'number' && d.best > 0) out.best = d.best;
  if (Array.isArray(d.taught) && d.taught.length) out.taught = [...new Set(d.taught.filter(text))];
  if (Object.keys(progress).length) out.progress = progress;
  return out;
}

const sum = (won: Won, boss: string) => Object.values(won).reduce((n, w) => n + (w[boss] ?? 0), 0);

/** A copy from the cloud, brought up to this version. null: there is none. 'newer': written by a newer game, hands off */
export function readCloud(raw: unknown): Cloud | 'newer' | null {
  if (!isObj(raw) || typeof raw.v !== 'number') return null;
  if (raw.v > SAVE_VERSION) return 'newer';
  const d = upgrade(raw, () => undefined), out: Cloud = { ...share(d), won: {} };
  if (isObj(d.won)) for (const [dev, w] of Object.entries(d.won)) if (isObj(w)) {
    const mine = Object.fromEntries(Object.entries(w).filter((e): e is [string, number] => Number.isInteger(e[1]) && (e[1] as number) > 0));
    if (Object.keys(mine).length) out.won[dev] = mine;
  }
  for (const [boss, r] of Object.entries((out.progress ?? {}) as Progress)) { // wins nobody claims stay counted
    const lost = r.wins - sum(out.won, boss);
    if (lost > 0) out.won['?'] = { ...out.won['?'], [boss]: (out.won['?']?.[boss] ?? 0) + lost };
  }
  return out;
}

/** Changed here since the base: ours. Otherwise the cloud's. Without a base there is nothing to compare with, so an account that has a value keeps it */
const pick = (base: unknown, mine: unknown, theirs: unknown) => base === undefined || same(mine, base) ? theirs ?? mine : mine ?? theirs;

function merge(base: Cloud | null, mine: SaveData, theirs: Cloud | null, device: string): Cloud {
  const out: Cloud = { v: SAVE_VERSION, won: {} }, opts: Record<string, unknown> = {}, got = theirs ?? base; // the row is gone: put back what we know
  for (const k of Object.keys(PLAYER_OPTS)) { const x = pick(base?.opts?.[k], mine.opts?.[k], got?.opts?.[k]); if (x !== undefined) opts[k] = x }
  if (Object.keys(opts).length) out.opts = opts;
  for (const k of WHOLE) { const x = pick(base?.[k], mine[k], got?.[k]); if (x !== undefined) (out as Record<string, unknown>)[k] = x }
  const best = Math.max(mine.best ?? 0, got?.best ?? 0), taught = [...new Set([...got?.taught ?? [], ...mine.taught ?? []])];
  if (best) out.best = best;
  if (taught.length) out.taught = taught;

  const was = (base?.progress ?? {}) as Progress, here = (mine.progress ?? {}) as Progress, there = (got?.progress ?? {}) as Progress, progress: Progress = {};
  const own = { ...base?.won[device] };
  for (const boss in here) { const more = here[boss]!.wins - (was[boss]?.wins ?? 0); if (more > 0) own[boss] = (own[boss] ?? 0) + more }
  for (const w of [base?.won ?? {}, got?.won ?? {}, { [device]: own }]) for (const dev in w) for (const boss in w[dev]) {
    const to = out.won[dev] ??= {}; to[boss] = Math.max(to[boss] ?? 0, w[dev]![boss]!);
  }
  for (const boss of new Set([...Object.keys(there), ...Object.keys(here)])) {
    const a = here[boss], b = there[boss], rank = better(a?.rank, b?.rank), time = Math.min(a?.time ?? Infinity, b?.time ?? Infinity);
    progress[boss] = { wins: sum(out.won, boss), ...rank ? { rank } : {}, ...time < Infinity ? { time } : {}, ...a?.gave ?? b?.gave ? { gave: a?.gave ?? b?.gave } : {} };
  }
  if (Object.keys(progress).length) out.progress = progress;
  return out;
}

export const linkOf = (d: SaveData): Link | null => {
  const l = d.link; return isObj(l) && typeof l.user === 'string' && typeof l.device === 'string' ? { user: l.user, device: l.device, base: isObj(l.base) ? l.base as unknown as Cloud : null, ...typeof l.mail === 'string' ? { mail: l.mail } : {} } : null;
};
/** Signing in. What was done as a guest stays and joins the account at the first sync */
export const signIn = (d: SaveData, user: string, device: string, mail?: string): SaveData => ({ ...d, link: { user, device, base: null, ...mail ? { mail } : {} } satisfies Link });
/** Signing out: an empty save for whoever plays next. What belongs to the device stays, and so does the language on the screen */
export function signOut(d: SaveData): SaveData {
  const opts = Object.fromEntries(Object.entries(d.opts ?? {}).filter(([k]) => k === 'lang' || !(k in PLAYER_OPTS)));
  const { binds, padBinds, profile, best, taught, progress, link, ...rest } = d;
  return { ...rest, ...Object.keys(opts).length ? { opts } : {} };
}

/** One sync. raw: what the cloud holds right now.
    send: what to write there, null when it already has everything. save: what to store on the device, all at once, only after the cloud has taken `send`.
    When anything goes wrong in between, store nothing and start over: the result is the same */
export function sync(d: SaveData, raw: unknown): { send: Cloud | null; save: SaveData } | 'newer' | 'signed-out' {
  const link = linkOf(d); if (!link) return 'signed-out';
  const theirs = readCloud(raw), base = readCloud(link.base);
  if (d.v > SAVE_VERSION || theirs === 'newer' || base === 'newer') return 'newer';
  const all = merge(base, share(d), theirs, link.device), { won, v, opts, ...rest } = all;
  return { send: same(all, raw) ? null : all, save: { ...d, ...rest, ...opts || d.opts ? { opts: { ...d.opts, ...opts } } : {}, link: { ...link, base: all } satisfies Link } };
}
