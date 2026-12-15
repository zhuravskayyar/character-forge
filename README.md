# Character Forge

## Robin Hood R4 — experimental Model Lab

[Open the QA prototype](https://zhuravskayyar.github.io/character-forge/robin-hood-r4.html) after Pages deployment. Standalone preview, not a native roster entry; visual QA pending.

Chees — 3D voxel character studio. This repository imports the complete public V9 studio and 15 versioned character exports, then applies the verified Masha V10 poison-visibility patch. The committed `docs/` snapshot is self-contained; future releases should edit it directly rather than fetching Vercel again.

## Publishing

In Settings → Pages, select GitHub Actions as Source. The workflow imports once, validates JavaScript and every export checksum, commits the snapshot to main, and publishes docs/.

Expected site: https://zhuravskayyar.github.io/character-forge/

MCP remains on the existing Vercel server: https://character-forge-rho-amber.vercel.app/api/mcp . Static Pages cannot host a server endpoint.

Original export runtime artifacts are preserved at their existing V9 version; the V10 change is applied to the studio. Regenerate the Masha runtime export before integrating V10 into the game engine.

## Character quality gate / Обов’язковий стандарт Chees

- VFX target: no lower than Dota 2 in combat readability, timing, silhouette, impact, primary/secondary layers, and team/ability color coding. This is a mandatory artistic acceptance criterion, not a claim of parity without visual testing.
- Build native character anatomy first: no human hands on birds; weapon grip must match species and be rigidly attached to its rig socket.
- Every hero: three visibly different ranks; anticipation, release/contact, follow-through and recovery; seamless loop transitions; deterministic effects originating at actual sockets and ending on valid targets.
- QA before release: inspect front/side/back and action keyframes; check ground contact, self-intersections and weapon clearance; test all ranks, range/misses, mobile performance and crowded combat. Report any unverified checks explicitly.
- Work only in GitHub docs/ and commit to main; do not touch Vercel unless explicitly requested.

## Mandatory second pass / Обов’язковий другий прохід

- A first playable character (V1) is only a prototype, never the finish line. Immediately continue to a dedicated improvement pass without waiting for the user to request it: improve silhouette and anatomy, voxel detailing, distinct star forms, varied animation choreography, foot/weapon contact and layered combat-readable VFX.
- Inspect actual rendered front/side/back views and key action frames, check collision, range and mobile/crowded-combat performance where available, fix visible defects, and report any unavailable visual checks honestly. Do not equate syntax or unit tests with artistic approval.
- Preserve the agreed archetype and mechanics; work on the latest GitHub main docs/ snapshot. Do not touch Vercel. Commit the improved version and verify publication status; no promise of asynchronous work.

## Combat VFX V2

Use the [combat art and QA standard](docs/design/combat-vfx.md) for all new heroes and revisions. Each live hero registers an attack and skill profile in `docs/studio-ui.js`. Run `node scripts/install-studio-ui.mjs` before local preview to enable the same Three.js hook as Pages. Run `node scripts/test-combat-vfx.mjs --extra` with Playwright and Chromium for the roster check and visual samples. Set `THREE_JS` to a local Three r160 browser bundle to exercise the native renderer. The existing versioned exports remain separate.

### Base renderer — V1

All runtime heroes now route legacy combat particle descriptors into smooth gradient ribbons, radial sprites and continuous ground waves. Per-character palettes, combat event times, target selection and physical objects are preserved. Native Magpie, Grey Wolf and water/hammer/axe-specific effects remain in place. The physical scene pool is reserved for dummy bodies, summons, health bars and physical pie parts. Canvas fallback uses rounded strokes and gradients. Versioned export runtimes are unchanged; the game renderer must implement the same visual policy independently. The optional Playwright suite enumerates the live roster across stars and clips; synthetic renderer checks alone do not constitute artistic approval.

## Global death animation — mandatory Chees Bible rule

Every present and future hero, all three ranks, uses the shared `voxel_fracture_v1` death presentation in the studio. Preserve the character's own fatal-hit pose; freeze the pose at 28% of the death clip, fracture from top to bottom until ~49%, emit true equal-sided model-colored voxel fragments with gravity, damped ground bounce and rotation, then shrink and clear them by 96%. Add a character-colored flash, continuous expanding shockwave, smooth sparks and soft dust. Cubes are allowed only as physical body/gear debris here, not as ordinary combat VFX. Limit debris to 176 desktop / 92 mobile per preview; deterministic pause, replay and seek. Do not trigger on prevented death, transformation or a temporary disappearance; resurrection mechanics remain gameplay events. All future rigs inherit the shared renderer and must be tested at each rank. Existing versioned runtime exports and summon death events require separate engine integration. See [global death Bible amendment](docs/design/global-death.md).
