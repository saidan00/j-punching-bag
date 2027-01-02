# Cloud save

**Read when:** you change what is saved, `src/cloud/`, `supabase/`, signing in or the profile screen.
**Setup by the owner:** [supabase/README.md](../../supabase/README.md).

Front end and Supabase only, no server of our own. Done and tried on real devices on 2027-01-02.

| Path | Role |
|---|---|
| `src/cloud/merge.ts` | Cloud save: pure rules, unit tested, no network code. `PLAYER_OPTS` (settings that follow the player) and `DEVICE_OPTS` (settings that stay), `sync(save, cloudCopy)` returns what to send and what to store, `signIn`, `signOut`. **A new field in `opts` must go into one of the two lists**, or a unit test fails. |
| `src/cloud/cloud.ts` | Cloud save: Google sign-in (ID token, straight back to the page; every address the game runs at must be in the list of the Google client), the session, one sync at a time, signing out. Plain `fetch`, no library. A package of its own that a guest never loads. Knows nothing about the page: everything comes in through `Env`, so `cloud.test.ts` cuts the network at every call. Order: read the cloud, merge, write the cloud, **only then** store on the device |
| `privacy.html` | What is stored and where, in Vietnamese and English. **Change it together with what is saved online** (`share()` in `merge.ts`), both languages and the date. Listed in `STATIC` of `tools/vite-game.ts` |
| `src/ui/account.ts` | The account part of the profile screen, deleting the account, and the moments to sync: in the menus only, never in a fight or in training. `show()` puts what came from another device on the screen. **Something new that is saved and kept in memory must be refreshed there**, or the old value is written back. Saved with `store.set` it is synced by itself once `share()` in `merge.ts` lets it through |
| `supabase/` | The database side: `setup.sql` (table `saves`, rights, row level security, `delete_account()`), `check.sql` (proves the rules on the real project), `README.md` (setup by the owner). **Never put a secret key or the Google client secret in the repository.** A new table needs row level security and its own lines in `check.sql` |

## Principles

- **Local storage stays the main save.** The game reads and writes it exactly as today and never waits for the network. Without internet, or with Supabase down, nothing changes for the player.
- **Signing in is optional,** only for players who want their progress on another device.
- **Sync happens in the menus, never during a fight.** Changes made offline are sent once the connection is back.
- **Loaded after the game has started,** so the loading screen does not get longer. The single-file `index.html` opened from disk has no sign-in.

## What is saved

| Group | Contents | When two devices differ |
|---|---|---|
| Profile | Name, picture chosen from the ones in the game. No uploads | The newest change |
| Progress | `progress` (per boss: wins, rank, best time), `best` (longest combo), `taught` (tutorials seen) | Merged: the better result wins, wins add up |
| Settings of the player | Language, sound, difficulty, screen shake, hit words, text of Punch Seriously, stance, the two stances of a duel, three finishers, `binds`, `padBinds` | The newest change. Each setting on its own; a key layout is always taken whole |
| This device only | Smooth edges, button style, show attack and finisher buttons, vibration, photo on the bag with `photoCfg` | Never sent |

The photo stays on the device because the README promises it is not sent anywhere.

## How merging works

The device remembers the copy it last synced. Comparing the local save and the cloud copy with it shows who changed what, so no clocks are needed and wins are never counted twice. Something changed on both sides since then takes the one synced last. Wins are counted per device inside the cloud copy (`won`), so sending the same win twice changes nothing. At the first sign-in there is nothing to compare with yet: settings the account already has win over those of the device, progress is merged. The cloud copy has the same version number as the local save, so the steps in `save.ts` upgrade both, and the local save did not need a new version; a copy from a newer game is never overwritten by an older one.

## Signing in: Google only

- Email sign-up is left out: it needs confirmation and password letters, and the sender built into Supabase only sends 2 an hour, to members of the project.
- Anonymous accounts are left out: the session lives in the same browser storage as the save, so losing one loses both.
- The first sign-in on a device merges the progress made there as a guest into the account. Signing out brings back an empty guest save, so people sharing a device do not mix. It always works: what could not be sent stays parked on the device and is sent when the same player signs in there again.

## In Supabase

- One table, `saves`, with one row per player and a size limit of 32 KB. Created by `supabase/setup.sql`. First planned as two tables; the profile now sits inside the save, so one write is either complete or did not happen. A public list of players would get its own table later.
- The row has a counter, `rev`. A write names the one it read, so a slower device never overwrites a faster one: it reads and merges again. The database itself refuses a save from an older game.
- **Row level security:** a player reads and writes only their own row. The publishable key inside the page is public, so these rules are the real protection. The secret key and the Google client secret never go into the repository, the page or a chat.
- Deleting the account also deletes the player's row. The save on the device stays, as the save of a guest.
- **Results come from the player's own browser and can be faked.** Fine for a personal save; a public leaderboard would need checks on a server.
- Supabase keeps the player's Google email. Say so at the sign-in button and in the README.

## Good to know (checked 2027-01-02)

- The free plan has 500 MB and 50,000 users a month. At an estimated 2 to 5 KB a player, the number of users runs out long before the space.
- The free plan pauses a project that is hardly used for a week, after a warning by email. The game goes on with the local save until the owner turns it back on. Paid plans start at 25 USD a month and do not pause.
- A new Google OAuth client is in testing. The limit of 100 listed people does not apply to an app that only asks for name, email and profile picture, like this one. Publishing before the release is free but needs a link to a home page and a privacy policy.
- Google's sign-in page shows the address the player returns to, until Google has verified the brand. So Google returns straight to the game's page with a signed token instead of going through `xxxx.supabase.co`. The name `j Duel Zone` appears only after a brand verification: free, but it needs a home page and a privacy policy on a domain of our own, and it is not clear that `github.io` counts.
