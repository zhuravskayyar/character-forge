# CHEES — Visual parity matrix V8

Baseline: main 4a172b40c892344af31f44d7a89ffd4cb2c08694; 32 live heroes (including Срібне копитце). This is a source-based review, not a screenshot-based artistic rating. Do not equate implementation with visual approval.

Legend: W = priority weak effect reported by owner or source-level weakness; R = authored effect present, requires visual review; P = passive event/condition already represented in the studio; L = passive test lab only or missing actual combat trigger; S = sustained state, not a proc; — = no distinct aura needed. All death effects use the shared fracture implementation and still need visual review (D). All models/three ranks/cameras are ungraded until screenshots are inspected. QA must not invent strong/weak scores from code counts.

| Hero | Attack | Q | P | Aura/status | Death | Overall / required improvement |
|---|---|---|---|---|---|---|
| pussInBoots · Кіт у чоботях №39 | R V11 | R V11 | — | R · огорожа зі шпаг | D | Три рубки з кроками, два фехтувальники й ефект відповіді на лезі без написів; не додає механіки пасивки |
| zmey · Змій Горинич | R | R | P | R burn | D | Differentiate secondary heads and their confirmed contacts |
| vovkulaka · Вовкулака | W | W | L | R bleed | D | Wide claw trails, roar and landing; actual bleeding-target heal only |
| mouse · Мишка | W | W | P | R mana | D | Crystal blade motion, isolation proc and mana transfer |
| hare · Зайчик | R V5 | R V5 | L ★3 Mana Break | R Shukuchi transit | D | Chest-origin braid, transit contact, no blade or paw gun; visual QA pending |
| molfar · Мольфар | R4 | R5 | L | R5 fate knot root | D | R5 independent ground point, collision-safe wards, root status and Break; math/registry QA only |
| frog · Жабка | R | R | P | R mana | D | Mana reward distinct from projectile impact |
| crayfish · Рак-неборак | R | R V5 | P | R poison | D | 3.5 s mark, toxic death burst, ground rupture |
| goats · Семеро козенят | R | R V5 | P | R live brothers | D | Summon/death change reflected on leader; no guide rings |
| bull · Солом'яний бичок | W | W | L | R resin | D | Heavy mace, viscous resin; armor mitigation in test only |
| fox · Лисичка | R | R | L | R astral/illusion | D | Evasion only on actual dodge; distinguish banish and illusion |
| ramrider · Цап і баран | R | R | P | R stack/armor | D | Stack feedback at rider, armor fracture at victim |
| sirko · Сірко | W | W | P | R guard/heal | D | Hammer weight, recipient shield, green heal |
| ivasyk · Івасик-Телесик | R | R | L | R water | D | Water source, distance bonus only under confirmed condition |
| kolobok · Колобок | W | W | L | R rolling | D | Three rapier motions, enamel rolling shield, planted recovery, localized contact sparks |
| duckhealer · Кривенька качечка | R | R | L | R regen | D | Green recipient-only regeneration; distinguish transformation |
| masha · Маша | R | R V5 | P/L | R poison | D | Poison bubbles on target, no ground markers; innate mana separate |
| hedgehog · Їжачок-хитрячок | W | W | P | R quill stacks | D | Readable paw motion, physical spikes and reactive back wave |
| magpie · Сорока-білобока №15 | R V5 · три рухи | R V5 · ланцюг | P · 1 HP / 5 с | R V5 · об’ємний Хрест життя | D | Canvas у штатній кузні: перевірено Хвилю, Хрест, цикл автоатаки та перехід до Русалки; 5 GLSL-програм скомпільовано на Mesa. FPS на пристрої власника не перевірено. |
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
| tsarevich · Іван-царевич | R V5 | R V5 | P (studio cleave preview) | R timed ATK/critical | D | Replaced V4.1 per-frame search (up to 19 hilt solves / 684 elbow candidates) with bounded analytic IK; 3492 isolated mock-FK samples: blade/forearm centerline vs torso/head 0 overlaps, 54 forearm proximity samples remain, min tip Y .219, rigid grip and attack/Q regressions passed. Actual WebGL smoothness/FPS and surface collision QA pending. Code commit 41a14835 published by Actions run 163. |

| vernyhora · Вернигора | R V1 | R V1 | L (physical hit / guard preview) | R stun / stone guard | D | 975 isolated mock-FK samples; 12/12 near attack contacts and far misses; Q landing and ★3 rockfall event count verified. Native WebGL, visual parity, performance and game export remain pending. Code e2805ceabe6e. |

## Acceptance
Compare all three ranks with the same camera and scale. For each hero inspect idle/walk/attack/Q/hit/death, rear/side/3/4, miss/near/far and passive proc/no-proc/Break where implemented. Use native Three.js screenshots, not a simplified demo. Capture a matching second pass after corrections. Budget: 26/48 additional commands. Separate source validation, runtime validation and human visual approval. No hero is visually approved until the images have been inspected. Never compensate for weak attacks by hiding the model behind excessive effects.

## Actual visual review — V8 → V8.1

Native Three.js capture, not a mock. First pass: [49106440670](https://github.com/zhuravskayyar/character-forge/actions/runs/49106440670), 2,688 sampled frames, 0 scenario exceptions, external-resource routing generated console failures (test was corrected to record intentional aborts and fail required resources). First and second mobile passes were visually compared for all 32 heroes at ★3 attack and cast. This is an observation of selected frames, not a full video/animation grade.

V8.1 code: `37d02710e7ecb502054a57b5028373620dade128`. Second pass [49107002777](https://github.com/zhuravskayyar/character-forge/actions/runs/49107002777): both mobile shards passed, 1,303 sampled frames, 192 attack/cast captures (32 × 3 × 2), 0 scenario failures, 0 unexpected console errors, every sampled attack/cast profile produced VFX. Desktop run still in progress at time of writing. Screenshots of ★1/★2 and all other desktop clips exist as QA artifacts; full visual inspection of those is not claimed.

| Hero | Visual observation at ★3 after V8.1 | Remaining priority |
|---|---|---|
| zmey | Distinct multi-head fire | Confirm all secondary-head contacts |
| vovkulaka | Strong claw arc; selected Q frame late/quiet | Review leap/roar and bleed-heal proc sequence |
| mouse | Readable crystal slash; Q selected frame subdued | Crystal travel/impact and mana transfer |
| hare | R4 candidate: quadrupedal box-voxel anatomy, attached chitin plates, natural paws, sagittal limb IK, teal-violet thread and phase shader; R3 combat events retained | Source FK/trajectory QA: 2220 frames, 21462 assertions. Live WebGL, screenshot comparison, mobile and passive lab remain pending. |
| frog | Small figure and weak attack impact at selected frame | Stronger projectile silhouette and camera fit |
| crayfish | Bright poison/contact and burrow ground rupture | Full underground/exit sequence, no persistent marks |
| goats | Ring removal visible; compact swarm | Summon impact still modest; spread/camera and early spawn shots |
| bull | Stronger mace arc; Q resin stays low | Improve viscosity/readability without circles |
| fox | Improved purple attack and visible astral Q | Actual dodge runtime not connected |
| ramrider | Good weapon contact; Q still has native overlapping ground curves | Remove remaining technical-looking geometry in native pass |
| sirko | Strong hammer arc, recipient protection visible | Check guard scenario and ward overdraw |
| ivasyk | Clear water release; relatively small basic projectile | More readable projectile flight |
| kolobok | Contact-only brass sparks and short flour dust; no trails | Timing/range unchanged across 60 paired cases; hardware FPS not measured |
| duckhealer | Model visible again; green heal targets | Some ring-like native accents remain; check actual regen |
| masha | Green poison visible and ground marker removal improved | Verify every poison tick/expiry and no residual old rings |
| hedgehog | Q quills visible; paw attack still comparatively subdued | Stronger motion arc and actual passive auto-Q |
| magpie | Chain/cross style clear, attack contact restrained | More distinct ranged attack flight |
| ryaba | Stronger beak attack, hatch area partially outside shot | Frame summons and visualize boosted chick hits |
| kotsky | Clear fencing and spectral fear | Native purple boundary still visible in Q; replace with organic field |
| greywolf | Readable leap; normal hit less strong | Sharpen claw/bite distinction and stack cue |
| mavka | Restrained attack; recipient-only heal visible | Maintain elegance, strengthen projectile silhouette |
| domovyk | Staff/ward visible; compact target no longer oversized | Check staff-to-target contact at near distance |
| mykyta | Giant dummy removed, copied magic clearly visible | More visible basic projectile flight |
| emelia | Giant dummy removed, sword and stove clearly visible | Reduce excess white at peak, actual cleave trigger |
| pike | Frost chain reads, single shot small | Stronger projectile silhouette and orientation |
| ivan | Very bright Fireblast | Reduce clipping/overexposure; separate repeat |
| sivka | V6 · raised withers, tucked flank and rounded croup, longer legs and fitted barding inspected at all ranks | V7 · target horseshoe, articulated energy shell and contact burst. No trails. Peak 40/22 standard commands plus one native batch. |
| snigur | Strong frost attack and shield | Preserve face/silhouette under bright effect |
| dereza | Strong axe arc, almost overexposed | Tone down core to preserve shape |
| nesmiyanna | Visible spectral attack and Q | Inspect R spirits returning/heal |
| sumy_twins | Distinct temporal orb and visible twin | Check actual echo hits and glitch in all ranks |
| silverhoof | Clear silver projectile and tether | Check actual E resonance and linked recipient |

Status remains QA COMMIT, not PUBLISHED VERIFIED. Hare R3 is also pending live screenshot review; its rework is not certified by code checks alone. The studio dummy size change affects training-target geometry only; no game balance parameters changed. Ten heroes without real event adapters remain V7 lab-only. Equal quality is not certified until the residual issues and all full-resolution clips are reviewed and fixed.


### Крутивус R2 — QA pending (13.12.2026)
- Код: 2/4/6 щупалець, чотири атаки, водяні каустики й радіальні щупальця Q; математичний стенд 2379 кадрів, 4/4 контактів, 23/26 команд мобільного VFX. Візуальний огляд, GLSL, CI та Pages не підтверджені.

### Крутивус R3 — QA pending (13.12.2026)
- Збережено спинні щупальця, усунуто втрату масштабу сегментів при змішуванні поз; 6 автоатак. Повний JS parse, 2745 кадрів математичного стенда, 90 змішувань, 6/6 контактів ★1, 23/26 мобільних VFX. Повний огляд WebGL і Pages не підтверджено.


### Крутивус R4 — QA pending (13.12.2026)
- R4: локальні осі IK, межі згину ліктів 18–142°, колін 14–125°, кисті 55°; нижча стійка; повторний IK при змішуванні поз. Збережено 6 атак, 2/4/6 щупалець, модель, VFX, Q, пасивку й баланс.
- JS parse; 2745 кадрів, 90 переходів, 2652 перевірок довжин/кутів/прив'язок кінцівок, 6/6 контактів ★1, 23/26 мобільних VFX. Візуальний WebGL, штатні тести й Pages не підтверджено.

### Мольфар R1 — QA pending (14.12.2026)
- Математичний стенд V8: 2379 кадрів, 60 змішувань, 2439 перевірок, 20/26 мобільних і 23/48 desktop команд VFX; перевірено відсутність промаху поза дальністю (немає подій), кількість тотемів і контактів, межі згину й хват. Усі параметри нового героя стендові; художнього рейтингу немає. WebGL, GLSL і CI не перевірені.

### Мольфар R2 — QA pending (14.12.2026)
- Математичний стенд 120 Гц: 10581 кадр, 10641 перевірка суглобів/хвату, 60 змішувань, 15144 перевірки вардів, 247584 перевірки дескрипторів; max 25/26 mobile, 31/48 desktop команд VFX, максимум 240 деталей, 6/8/10 вардів, перевірено промахи, очищення, межі згину, хват і наближені колізійні об’єми. Візуальний огляд, GLSL, реальний FPS і штатні тести не підтверджено. Кількість вардів — стендова; експорт/баланс гри не змінено.

### Мольфар R3 — QA pending (14.12.2026)
- R3: виправлено конкретну регресію R2 — paint існувала, але не була зареєстрована у forgeVfxV2, тому автоатаки й розряди зміїв не потрапляли в рендер. Відновлено register і scoped replace, яскравий наконечник, багатошаровий шлейф, довше згасання, камеру атаки центровано навіть без манекена.
- Q: 6/8/10 живих дерев’яних зміїв, 8 с життя кожного від появи, 9 пострілів за життя при доступній цілі, інтервал .84 с, .26 с згасання. Кліп 10.1 с включає підготовку й поетапну появу; індикатор кількості живих вардів і часу до зникнення останнього. Це попередні параметри стенда, не баланс гри. Збережено R2 IK, хват, геометрію й шейдери.
- Повний JS parse; математичний стенд 120 Гц: 12327 кадрів, 12387 перевірок суглобів/хвату, 60 змішувань, 29112 перевірок вардів, 569664 перевірки геометрії. Додано 576 перевірок через справжню forgeVfxV2.sample, а не прямий виклик paint: ядро й шлейф кожної автоатаки/пострілу варда, desktop/mobile. Бюджет 26/26 mobile, 36/48 desktop загалом; через registry у контрольних точках 26/26 та 34/48. Життєвий цикл, таймінги, промахи пройшли.
- Не виконано: фактичний WebGL-огляд і штатні browser/Playwright тести; FPS не виміряно. Експорт/гра не змінені. Візуальна якість ще не підтверджена.

### Мольфар R4 — QA pending
- R4: після повторного повідомлення про невидимі атаки додано незалежне видиме ядро снаряда (Three.js інстансовані сферичні mesh, Canvas/WebGL1 окремий projected overlay) поверх відновлених VFX R3. Компактний манекен замість непропорційного 3.8u, камера бою збоку, контакт із поверхнею цілі. Оновлено cache key studio-ui.js у docs/index.html. Причину повторної невидимості в реальному браузері не підтверджено; у вихідному HTML був старий cache key. 8 с життя вардів і 6/8/10 кількість збережені.
- QA: 576 перевірок незалежних ядер та 576 перевірок реєстру VFX, 12327 кадрів, 12387 перевірок IK, 29112 перевірок вардів, 569664 перевірки геометрії. Повний JS parse. Візуальний браузерний огляд не виконано; мережа контейнера не резолвить Pages.


### Мольфар R5 — QA pending
- Незалежна точка X/Z, межа призову, фіксація розкладу, відсутність перетинів, дальність від варда. Вузол долі: четверте успішне влучання, окремі події root/зняття, P і Break. Математичний стенд: 768 позицій, 12 перевірок тригера; візуальний рендер не підтверджено.


### Мольфар R6
Underlords: cardinal ward layout, ★3 Hex with chicken preview and explicit start/end. Mathematical test passed; actual WebGL/mobile artistic inspection pending. No game integration.

### 14.12.2026 · Усі 38 героїв · impact-motion-v1
| Ділянка | Що перевірено | Межі огляду |
| --- | --- | --- |
| Отримання удару | 114 форм, відхилення від базової пози, відтворюваність після перемотування та повернення в кінці. Окремий повторний огляд Змія ★1–★3 | Другорядний рух голови або корпуса. Таймінги шкоди не змінені |
| Атака й Q | У мобільному WebGL усі 228 комбінацій мали команди VFX. Переглянуто аркуші ★3, повторно оглянуто блискавку й HEX Мольфара та хвилю Несміянни | Окремі кадри не підтверджують якість кожної фази всіх варіантів атак |
| Продуктивність | Пік 48 команд деталізації на ПК та 26 на телефоні. За 5244 семпли на кожній платформі ліміт відкинув відповідно 186 та 489 команд | Це лічильник команд, а не вимірювання FPS на фізичному телефоні |

### 14.12.2026 · FORGE_SIGNATURES_V2
| Перевірка | Результат | Межі |
| --- | --- | --- |
| Атака й Q | 38 героїв × 3 рівні × 2 дії × 5 моментів на кожному екрані. В усіх 228 випадках на екран є власний ефект і збіг при перемотуванні | Основні варіанти у ближньому режимі, мобільний екран емульовано |
| Огляд WebGL | Переглянуто аркуші ★3. Після першого проходу рознесено силуети ефектів, зміщено слід Сірка до бойка молота, а Вовкулаки до кігтів. Повторно перевірено ці сцени та козенят | Окремі кадри не доводять читабельність кожного руху на всіх ракурсах |
| Шейдери | Десять варіантів матеріалу від жарин до криги, з відсіканням дрібних деталей на відстані | Резервний рендер показує геометрію без процедурного GLSL |

### Vasilisa R2 · visual QA pending
## Василіса Прекрасна R2 · QA COMMIT / visual QA pending
База c3769deb2756adfbacbd853ef136b4ebf7032741. Відновлена чернетка R1: три форми, 9 сегментів коси, три автоатаки, Q Жар-птиця (600/800/1500, одна ціль, 5 с горіння). Покращено опору ніг, крій, жести, сокети, VFX та процедурні матеріали molten/sun. 5967 FK-кадрів, 4806 VFX семплів, бюджет 36/48 ПК і 24/26 mobile; використано штатні FK-функції, без реального браузера. DPS горіння не заданий; інші числа чернеткові. WebGL, два художні проходи, Pages та експорт/гра не підтверджені. Файли docs/vasilisa-r2.js, scripts/test-vasilisa.mjs, installer. Pages workflow запускається вручну.


### Василіса R5 · QA COMMIT / visual QA pending
База 695a950f0c828a5e0b6ab8ff7ad90b32c16298c6. R5: крій сукні зі вбудованим орнаментом, прибрано закриту геометрію стегон, скориговано плечі, мантію та дев'ятисегментну косу; три окремі бойові рухи. Q: фізична напівпрозора воксельна Жар-птиця з махами крил і хвостом, шлейф та горіння. Таймінги, шкода, ID, п'ять секунд горіння збережені. JS parse і математичний стенд: 5967 FK-кадрів, 4806 VFX семплів, 202878 FK parity, 2718 перевірок птиці, 66 деталей птиці максимум, VFX 48/48 desktop, 26/26 mobile. Реальний Three.js/Pages, два художні проходи, FPS і fallback прозорість не підтверджено; експорт/гра без змін.


### Василіса R6 · QA COMMIT / visual QA pending
База 437437050bb64f15445223bdbc8a0b2a804bc8c4. R6: три окремі набори ключових поз (поштовх правою, діагональний рух лівою, заряд двома руками), зафіксований сокет випуску .55 с, контакт .91 с; інерція коси, мантії та подолу, турбулентні стрічки, спалах долоні, різні силуети снарядів і контакт без хибних влучань. Q/Жар-птиця, ID, шкода та баланс R5 збережені. JS parse і математичний стенд у JS runtime: 5967 кадрів, 4806 VFX семплів, 202878 FK parity, 2718 перевірок птиці, 25 нових перевірок атаки; VFX 48/48 desktop, 26/26 mobile. Реальний WebGL, два художні проходи, FPS і Pages не підтверджено. Експорт/гра без змін.


### Василіса R7 · QA COMMIT / visual QA pending
База 5f38a4caa58cd959b98eaae8c6fc9979e9ff2c21. R7: чотири реально різні ключові атаки, четверта з напівкроком і окремою опорою; подвійний заряд між долонями, багатошаровий шлейф, пульсуючий заряд, теплові стрічки (імітація, не screen-space refraction), вогняні пелюстки контакту та дим. Скульптура обличчя і вбудований декор сукні, рукави й манжети. Q/Жар-птиця, ID, таймінги, шкода та баланс збережено. JS runtime: 7956 FK-кадрів, 6408 VFX семплів, 270504 FK parity, 2718 перевірок птиці, 33 перевірок атаки; VFX 48/48 desktop, 26/26 mobile. Реальний Three.js, два художні проходи, FPS і Pages не підтверджено; локальна мережа не дозволяє отримати рендер. Експорт/гра без змін.

### Василіса R8 · QA COMMIT / visual QA pending
База c937e59a4e020cb99e44cb9dc497c90ed0e2aa12. R8: темна дев’ятисегментна коса зі стрічками, асиметрична зачіска та пігментація обличчя, кремові розкльошені рукави, бордово-золота вишита сукня з бірюзовим нижнім шаром, ажурні корони, перлинні підвіски, золоті пір'я мантії ★3; другий варіант атаки отримав силует палаючих крил зі стрічок. Принципи voxel-art і threejs-aaa-vfx-builder застосовано без нових залежностей. ID, чотири атаки, 10 кліпів, Q, таймінги і баланс збережено. JS runtime: 7956 FK-кадрів, 6408 VFX семплів, 270504 FK parity, 2718 перевірок птиці, 33 перевірки атак; 1964/2829/3177 деталей ★1–★3, VFX 48/48 ПК, 26/26 mobile. Реальний Three.js, два художні проходи, FPS і Pages не підтверджено; локальна мережа не дозволяє отримати рендер кузні. Експорт/гра без змін.


### Vasilisa R9 · visual QA pending
База 3c5d2ba272563cf1f36c9b6006734a3521753b22. R9: площинна ступінчаста воксельна скульптура голови (без еліпсоїда), реальний об’єм волосся, скроні/чубчик, заглиблені очі, вилиці та ніс, плечові шарніри ближче до ліфа, грановані рукави; чотири одноручні автоатаки з бічним випуском, контррукою й окремими сокетами. Q, ID, таймінги, баланс та попередній VFX збережені. JS runtime: {"frames":7956,"checks":6408,"maxDesktop":48,"maxMobile":26,"counts":[2095,2958,3304],"joints":34,"parity":270504,"birdChecks":2718,"maxBird":66,"attackChecks":32}. Реальний WebGL, два художні проходи, FPS і Pages не підтверджено; локальна мережа недоступна. Експорт/гра без змін.

### Василіса R11 · обличчя (face1)
Побачено на екрані (локальний Chromium, Three/WebGL SwiftShader): ★1–★3 анфас, 3/4, профіль, спина й ігровий ракурс до і після; у кузні спокій, атака, Q, смерть, хода, перемога. Очі карі з відблиском замість чорних плям, окремі вії й брови, чоло, стрілка вій у профіль; голова +12%. Не перевірено: FPS на реальних пристроях, Pages після публікації (github.io недоступний з середовища).

### 17.12.2026 · Кіт у чоботях №39 V11
База Forge `f69b0d5`, затверджений стенд `c4a6927`. У штатній кузні оглянуто резервний рендер і кадри Chromium/Three WebGL (1440 та 390 px): три форми, різні автоатаки, підняття огорожі, заряд і золотий спалах при контакті. Виправлено локальну функцію згладжування в WebGL та прибрано окреме змішування контуру при зміні кліпу лише для Кота. Q показує постановку з фіксованою дистанцією; регулятори дистанції працюють для звичайної атаки. Опора, сокети та інтервал 1,25 с перевірені цільовими тестами. Продуктивність на комп’ютері власника і в бою CHEES не вимірювалася.
