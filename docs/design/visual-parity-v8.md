# CHEES — Visual parity matrix V8

Baseline: main 4a172b40c892344af31f44d7a89ffd4cb2c08694; 32 live heroes (including Срібне копитце). This is a source-based review, not a screenshot-based artistic rating. Do not equate implementation with visual approval.

Legend: W = priority weak effect reported by owner or source-level weakness; R = authored effect present, requires visual review; P = passive event/condition already represented in the studio; L = passive test lab only or missing actual combat trigger; S = sustained state, not a proc; — = no distinct aura needed. All death effects use the shared fracture implementation and still need visual review (D). All models/three ranks/cameras are ungraded until screenshots are inspected. QA must not invent strong/weak scores from code counts.

| Hero | Attack | Q | P | Aura/status | Death | Overall / required improvement |
|---|---|---|---|---|---|---|
| zmey · Змій Горинич | R | R | P | R burn | D | Differentiate secondary heads and their confirmed contacts |
| vovkulaka · Вовкулака | W | W | L | R bleed | D | Wide claw trails, roar and landing; actual bleeding-target heal only |
| mouse · Мишка | W | W | P | R mana | D | Crystal blade motion, isolation proc and mana transfer |
| hare · Зайчик | W | W | P/S | R movement window | D | Twin blade trails, leap afterimage, speed; don't fake dodge |
| frog · Жабка | R | R | P | R mana | D | Mana reward distinct from projectile impact |
| crayfish · Рак-неборак | R | R V5 | P | R poison | D | 3.5 s mark, toxic death burst, ground rupture |
| goats · Семеро козенят | R | R V5 | P | R live brothers | D | Summon/death change reflected on leader; no guide rings |
| bull · Солом'яний бичок | W | W | L | R resin | D | Heavy mace, viscous resin; armor mitigation in test only |
| fox · Лисичка | R | R | L | R astral/illusion | D | Evasion only on actual dodge; distinguish banish and illusion |
| ramrider · Цап і баран | R | R | P | R stack/armor | D | Stack feedback at rider, armor fracture at victim |
| sirko · Сірко | W | W | P | R guard/heal | D | Hammer weight, recipient shield, green heal |
| ivasyk · Івасик-Телесик | R | R | L | R water | D | Water source, distance bonus only under confirmed condition |
| kolobok · Колобок | W | W | L | R rolling | D | Pangolier-style three rapier thrusts, dynamic roll, bounce |
| duckhealer · Кривенька качечка | R | R | L | R regen | D | Green recipient-only regeneration; distinguish transformation |
| masha · Маша | R | R V5 | P/L | R poison | D | Poison bubbles on target, no ground markers; innate mana separate |
| hedgehog · Їжачок-хитрячок | W | W | P | R quill stacks | D | Readable paw motion, physical spikes and reactive back wave |
| magpie · Сорока-білобока | R | R | P | R life cross | D | Cross on actual protected ally throughout five seconds |
| ryaba · Курочка Ряба | R | R | P | R summoner bonus | D | Actual empowered chick attack and gold hatch |
| kotsky · Пан Коцький | R | R | S | R weakening | D | Organic shadow field and affected enemies, no outlined radius |
| greywolf · Сірий Вовк | R | R | P | R stacks/disarm | D | Stack impulse on confirmed hit, distinct Dark Pact |
| mavka · Мавка | R | R | P | R protection | D | Heal and protection only at recipient |
| domovyk · Домовик | W | W | L | R self ward | D | Warm staff arc, layered ward, ally mitigation separate |
| mykyta · Лис Микита | R | R | P/L | R copied spell | D | Recast separate from amplified copy and mana reward |
| emelia · Ємеля | R | R | L | R fire | D | Cleave only on confirmed cooldown proc |
| pike · Чарівна щука | R | R | L | R frost | D | Actual slow status separate from chain |
| ivan · Іван-дурник | R | R | P | R stun | D | Distinct repeat blast and multicast count |
| sivka · Сивка-Бурка | R | R | P | R stun | D | Greater Bash stronger than normal hoof strike |
| snigur · Снігуронька | R | R | L | R freeze/shield | D | Frost aura separate from Q freeze, only affected enemies |
| dereza · Коза-дереза | R | R | P | R taunt | D | Counter-spin and separate actual contact |
| nesmiyanna · Царівна Несміянна | R | R | P | R spirits | D | Return spirits and heal distinctly from projectile |
| sumy_twins · Двоє із суми | R | R | P | R echo | D | Glitch of actual echo, distinct confirmed impact |
| silverhoof · Срібне копитце | R | R | P (E mode) | R tether/buff | D | Recipient resonance, no fake automatic proc |

## Acceptance
Compare all three ranks with the same camera and scale. For each hero inspect idle/walk/attack/Q/hit/death, rear/side/3/4, miss/near/far and passive proc/no-proc/Break where implemented. Use native Three.js screenshots, not a simplified demo. Capture a matching second pass after corrections. Budget: 26/48 additional commands. Separate source validation, runtime validation and human visual approval. No hero is visually approved until the images have been inspected. Never compensate for weak attacks by hiding the model behind excessive effects.
