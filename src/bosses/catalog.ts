/* Boss packages. id is its battle scene (addScene in the boss's file); load: its package, the file name must match the id */
import { packed } from '../engine/packs.ts';
import type { BossCard } from './progress.ts';
export const BOSSES = {
  wooden: packed({ id: 'duel' }, () => import('./wooden/duel.ts')),
  guardian: packed({ id: 'guardian' }, () => import('./guardian/guardian.ts')),
};
/* The boss map, in the order they unlock: each opens when the one before it is beaten. Names are in LANG (bosses), pictures in src/ui/menu.ts.
   scene: the id above; leave it out while the boss is not made yet and the map says "coming soon". par: seconds a good player needs, for the rank (src/combat/score.ts) */
export const ROSTER: readonly BossCard[] = [
  { key: 'wooden', scene: 'duel', par: 55 },
  { key: 'guardian', scene: 'guardian', par: 90, reward: { stance: 'weaving' } },
  { key: 'swordsman', par: 60 },
];
