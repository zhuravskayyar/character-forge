# Passive Logic V7 — QA candidate

Implemented in the active `docs/studio-ui.js`, not a separate demo. Source of truth for live hero balance remains Chees's approved rules; this revision introduces an explicit deterministic **studio test** rather than rewriting the combat engine.

## Reference model
- Underlords ability triggers and Break: https://dotaunderlords.fandom.com/wiki/Abilities
- Alliance versus innate passive: https://dotaunderlords.fandom.com/wiki/Alliances
- Slark's confirmed-hit stacks: https://liquipedia.net/underlords/Slark
- Sand King's poison: https://liquipedia.net/underlords/Sand_King
- Bristleback's per-target quill stacks: https://liquipedia.net/underlords/Bristleback
- Official Pangolier Shield Crash, Rubick Spell Steal and Kunkka Tidebringer historical changes: https://store.steampowered.com/oldnews/?appgroupname=Dota+Underlords&appids=1046930&enddate=1672560000

Underlords mechanics changed across patches. Do not copy its numeric balance or assume Dota 2 and Underlords use identical abilities.

## Implementation
`window.forgePassiveLogicV7.core.apply(hero,rank,state,event)` consumes a typed event with a unique id and combat timestamp, returns a new state plus proc events. No RNG is sampled in the renderer; callers supply a roll. The resolver rejects duplicate and out-of-order input, checks confirmed hits, Break and death, and separates per-target marks and quill stacks. Consumers must apply the emitted damage/heal/modifier events to actual combat entities before treating this as a gameplay integration. No ordinary battle damage is changed by installing the studio test.

In the existing studio, **Тест P / Без P / Break** exercises 17 profiles at any star rank. The passive-specific overlay is a preview cue, not evidence that the actual game has performed damage/healing. The test timeline is separate from the live battle. No new standalone HTML or character IDs.

### Twelve provisional profiles (not approved balance)
| Hero | Rule in the preview |
|---|---|
| fox | 10/15/20% attack evasion |
| kolobok | 10/18/25% evasion; ★3 25% speed for 1.5 s after dodge |
| hare | moving evasion 15/22/30%; ★3 grace 0.6 s |
| vovkulaka | ★3 heal 25% of confirmed damage against a bleeding target, capped by missing HP |
| bull | physical damage from rear reduced by 12/18/24%; no retaliatory quills |
| domovyk | 10/15/20% magic reduction for ally within 1.5 scene units |
| ivasyk | alliance tier 3: +20% damage for confirmed attacks in last quarter of range |
| duckhealer | regeneration 4/8/12 HP/s, ★3 nearby allies |
| emelia | 4 s cooldown, 35/45/55% cleave to supplied secondary targets |
| pike | confirmed hit applies 10/15/20% slow for 2 s |
| snigur | aura entry/exit, 10/15/20% slow, 2.4/2.4/3.0 scene units; metadata values are preview |
| mykyta | copied cast +10/15/20% damage, ★2+ 10 mana from nearby enemy cast; no recursive copy |

Five additional profiles use existing Chees reference mechanics: hedgehog (per-target quill stacks capped at 5, rear charge), greywolf (confirmed-hit stacks), crayfish (3.5 s marks and non-recursive death burst), sirko (caller-provided applied ally mitigation), mouse (confirmed isolated hit and capped mana steal). The test values for externally supplied applied bonuses are illustrative, not balance.

## Coverage
Prior V6 audit covers 31 heroes. The current studio also contains **silverhoof**, whose resonance is an explicit E-mode buff, not automatically a passive. V7 provides 17 resolver profiles; remaining 15 studio heroes retain their original logic and require individual adapters where appropriate. V6's unpublished full visual patch is not included in V7. Do not claim all passive behavior is now integrated.

Run `node scripts/test-passive-logic-v7.mjs`: 371 assertions include proc/no-proc, Break, death, deterministic replay, event deduplication, separate quill targets, stack cap, poison expiry, nonrecursive explosion, cleave cooldown, aura enter/exit. Full combat integration, modifier removal/refresh policies for all heroes, true round reset, repeated events, target placement and visual QA in Three.js are still pending. Test labels are Ukrainian; numeric values are provisional unless already approved separately.
