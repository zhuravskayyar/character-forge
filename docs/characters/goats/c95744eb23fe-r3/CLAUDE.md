# Character Forge — Claude Code integration

MCP: https://character-forge-rho-amber.vercel.app/api/mcp
Catalog: /characters/catalog.json

Connect: claude mcp add --transport http character-forge https://character-forge-rho-amber.vercel.app/api/mcp
Use list_characters, get_character, export_character or get_import_guide. Download every manifest file and verify its SHA-256, or use the provided Node importer (Node 20+), after reviewing it:
node import.mjs kolobok assets/characters

IDs: kolobok, zmey, vovkulaka, mouse. The version directory is immutable within this release; do not overwrite existing game assets without review. Keep a version pin in the game's registry.

Files: model.json (joint hierarchy and parts with colors, emissive value and inclusive star interval); star1/2/3.json (filtered rig); abilities.json (studio metadata, not executable damage logic); runtime.mjs (original pose and combat particle functions); animations.json (clip durations); three-adapter.mjs (renderer integration); manifest.json (checksums).
 
In a JS game import createCharacter(id, model, metadata) from runtime.mjs. Call instance.sample({star:3,clip:'cast',time:0.9,attackVariant:0,training:false}) to obtain model-space world joint matrices and VFX particle descriptors. time is seconds; joint matrices are column-major, Y up, +Z forward. Each particle has p (position), scale, rot (quaternion or null), col (hex), em (emissive), s (size). Render under the character's own game transform. Use instance.duration(clip,star) for timing; instance.parts(star) for geometry. Ten clips: idle, walk, attack, cast, hit, stun, knock, jump, victory, death. Each instance has isolated animation state.

For Three.js, import createThreeCharacter from three-adapter.mjs, pass your THREE namespace, character id, model and abilities metadata. Add returned root to scene; call update(options) every frame and dispose on removal. This is a baseline instanced renderer, not a pixel-identical shader recreation. For other engines use model data and sampled matrices/particles with an engine-native adapter; no GLB or Godot scene file is provided.

Combat rules, damage, pathfinding, real target selection, collision, sound and noncombat scene effects are responsibilities of the game; preview trajectories and target layouts require adaptation. Avoid double-applying root motion. Test appearance, timing, hit events, all star stages and multi-instance performance. Download code as source, review before execution.
Mouse preview: sample({clip:'attack',star:1,time:0.6,training:true,isolated:true,allianceTier:3}) returns events for hit, isolatedBonus and manaSteal. In game mode set hitConfirmed:true only when the game confirms contact, set isolated from actual neighboring units, allianceTier from synergy, targetMana and heroMana from combat state. For cast set killed:true only if the first crystal kills; this enables the star-3 second throw. Mana burn and mana steal are separate events; amounts 15 and 10 are preview values, not committed balance. Events are cumulative within a clip, so deduplicate by type/time or trigger only when crossing event time. No damage or mana is automatically applied by the renderer. The star-3 default cast duration is 1.42 seconds; a killed:true sample uses 2.84 seconds. Q and attack clips maintain separate effects. 

Mouse Q equipment sequence: 0.20s sheathe left dagger, 0.29–0.39s open pouch and extract crystal, 0.59–0.65s overhead windup, 0.73s release from left hand, 1.06s impact, 1.15s redraw. Repeat on star 3 only if killed:true (offset 1.42s). The Shard joint is the same dagger in either hand or sheath. World matrices include two-bone arm IK; the held crystal is part of the sampled VFX geometry, not a second dagger.

Mouse animation update: idle 4.2s, attack 0.94s with attackVariant modulo 3 (0 diagonal right, 1 reverse left, 2 thrust right), death 2.55s (left dagger drops at 0.46s, right at 0.89s; world matrices no longer attached to hands after release), victory 3.2s one-shot (hold final pose). Q timings unchanged. Use sampled world matrices for detached daggers; do not re-parent them to hands in the game adapter.
