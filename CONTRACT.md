# Moonrift Hunter: how the parts fit together
Browser game, three.js r170, plain ES modules in /home/claude/game/www, no build step while developing. It is later bundled by esbuild (iife, one file) for Windows and Android, so no top-level await and no runtime fetches of local files. No image, sound or model files: everything is generated in code. All original: no names, characters or assets from any existing game.
Files: game.js (rules, combat, bosses, UI flow), isle.js (world), props.js (building material, particles, flat fx), kit.js (toon shader, merge), cast.js (people), cast-data.js (packed meshes from hero/folk.py + hero/pack.mjs), anim.js (poses, IK, cloth), machines.js (bosses, horse), post.js (bloom, tone mapping), audio.js, data.js (balance, talk), island-data.js (from dem/bake.py), index.html (UI + CSS), mods.js (list of modules).
World: metres, y up, +x east, +z south, hero yaw 0 faces +z. `sites` have kind: village, boss, secret, camp, lake, well, shrine, dojo (r 19, 'Windfold Dojo'), festival (r 25, 'Lantern Meadow'), grove (r 14, blossom groves). x, z, y, r, name.
## Module object (all members optional)
step(dt, edt), draw(dt), hud(dt), near(add) with add(x, z, label, fn, radius=2.7) to offer an "E / tap" action, menu() -> [{label, fn}] for the pause screen, hp() -> bonus max health, power(e, o) -> damage multiplier, saveHero(src) -> true to stop a killing blow, fallen() -> true to handle death yourself, on: {event(data)}.
Events: perfectDodge, dodged, parry (src), hurt {src,dmg}, hit {e,d,o}, broken e, kill e, spared e, wake n, bossDown {b,n,last}, model type.
A foe with noKill=true is never killed: 'spared' fires at 0 health.
## Taking over control (mini-games, films, lessons)
Set X.control = {step(dt), camera(dt, cam, look), press(name), release()} and set it back to null when done. While set, the normal hero step, camera and prompts are off. press names: atk heavy dash kunai heal moon dance horse. release fires when attack is let go. X.input.x/y hold the move stick, X.yaw/X.pitch the look direction. X.film(true) shows cinema bars.
## Rules
- X.save is the saved game. Keep your own data under one key, e.g. X.save.pets ??= {}. Call X.store() after changes. X.save is replaced on a new journey: never cache it.
- People: X.makeChar(type) -> c; X.scene.add(c.g); set c.g.position/rotation.y; each frame X.setPose(c, pose, rate, dt), X.cloth(c, forwardSpeed, sideSpeed, 0, turn, wind, dt), X.ik(c, X.ground); dispose with X.scene.remove(c.g); c.dispose(). Poses: X.POSE, X.GUARD, X.calm(t), X.gait(phase, fwd, right, speed, armed, stance), X.mix(X.MOVE.s1, 0..1). Foes: X.spawnMan('raider'|'lancer'|'archer'|'brute', x, z, site).
- UI: add your own <style> and elements from your module (prefix ids and classes with your module name). Look: ink black #141013, paper #f3e8d2, red #d8402c, gold #e6b04a; fonts Title and Body; touch targets 44px+, text at least 14px; sentence case; no emoji; no em dashes in player text. Must work with mouse and keyboard, and with touch (X.TOUCH), in landscape and portrait.
- Text people type or receive from the network is set with textContent only.
- The bag has rarity (q.rar), weight (q.kg, K.carry) and drag and drop. X.load slows a hunter who carries too much.
- 60 fps on a laptop: no per-frame allocations in bulk, few draw calls, dispose what you remove.
## Testing
g1.py has boot(p, w, h, touch, q, save) and STEP. The page is frozen for tests (game.hold = true): advance with STEP=[frames, blind]; blind=True skips drawing. Software rendering is slow: draw only frames you will look at, at 1100x620 or smaller, and run at most one browser test at a time with `timeout`. Screenshots: save under /home/claude/game/shots/<your module>/. Only kill processes you started.
## Player's choices (24 Dec)
Fighting (changed 25 Dec): slow, heavy and precise by default (save.feel 0), with the fast style as an option (save.feel 1). Weapons: katana plus bow and kunai. Building: full survival base with defences. Animals: fight beside me, be ridden or fly, breed and evolve. Coming back: story chapters (plus short missions, solo or co-op). Difficulty: chosen at the start (save.diff: 0 Story, 1 Normal, 2 Master; default 1). Anime side: bright, vivid colours. With the friend: beat bosses, build the base, mini-games, friendly duels. Everything must be fully playable alone and as a pair.
## Network channel (exists before any module loads)
X.net.on (bool, connected), X.net.host (bool), X.net.name, X.net.friend ({x,y,z,yaw,name,c} or null), X.net.send(kind, data), X.net.listen(kind, fn) -> function that stops listening. Plain JSON under 4 KB; it comes from another person's machine, so check every field. on.body event: save.body changed.
## Items shared by several modules
save.bag = {itemId: count} is the general inventory for new items (owner: base.js; use X.bag?.add(id, n), X.bag?.has(id, n), X.bag?.take(id, n) and check they exist). Old resources (coins, bamboo, iron, silk, jade, embers, kunai, rice) stay on save directly and are also accepted by X.bag. Module order: training, missions, base, fun, pets, coop.

## Cinematic graphics (save.q 4)
- Flagship phones start here (FLAG in game.js). post.js adds contact shade, sun shafts, lens blur and a film grade; isle.js takes `hi` for a lower sun, 4096 shadows and thicker grass.
- `pace` changes only the number of lines drawn (LINES) to hold save.fps (60 or 120).
- cineT is the boss entrance camera, finT the finishing blow. Both are off in co-op.
- Controllers: padStep. Vibration: buzz(ms).

## Weapons, skills, loot, village, Ren (0.5)
- X.tn holds the numbers a weapon or skill may change (speed, reach, weight, crit...). arms.js owns it; X.fx is the effects list, a different thing.
- arms.js: 14 weapons, skills and XP (save.arms, save.skill). loot.js: X.drop bursts, breakables, mown grass (X.MOWN, U.cut). village.js: weather, named villagers, settings (save.sky, look, pad, ui).
- hRen in cast-data.js is the player's own character design. heroFor() returns it unless save.classic is set. view.js is the title screen viewer; it sets X.view, which replaces the game loop's drawing while open.
- The teacher is Master Toru. His id in missions and X.ren are still 'ren' in code.

## Harbour, sound and screen (0.6)
- harbour.js builds Saltwind Harbour from the player's concept picture. shape() edits the land before the terrain is drawn; build() adds the street, shops, quay, bridge, docks, stairs and temple. isle.js still runs the old village layout for its random numbers only.
- audio.js plays recordings from audio/ (music through media elements, nature as looped buffers). A.setMood(0,1,2) picks calm, fight or boss. ears.js decides what nature you hear and owns save.vol. bundle.py puts the files in window.AUD.
- hud.js is the screen design: round map, outline buttons, the prompt (X.promptOf). Extra buttons (.ex) show in a fight or after the three dots.
- Modules finish loading before the title appears.
