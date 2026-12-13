# Character Forge · Поточний стан

Базовий SHA: b6fc9108699efc8b9883273634e5f65d24839e92

## Крутивус (krutivus / Tidehunter)
- Статус: QA COMMIT / visual QA pending. R1: три ранги, три атаки якорем, радіальне Q, пасивка, без R та національної символіки.
- Модуль у docs/studio-ui.js; scripts/test-krutivus.mjs — тест математичного стенда.
- Локально на ідентичному модулі (blob 60e28e25873ba5cca37f03cac6d942c2145027f7): node --check, статичний тест, 2196 кадрів FK, контакт 3/3 атак, бюджет VFX 24/26. Не є WebGL QA.
- Наступна дія: штатні тести й два художні проходи; перевірити реальний контакт якоря, Q, пасивку, смерть і Pages. Workflow Pages вимагає ручного запуску. Баланс попередній.
- Сторінка після публікації: https://zhuravskayyar.github.io/character-forge/?hero=krutivus

## Незакритий попередній QA
 — Зайчик-побігайчик (hare / Weaver)
- Статус: QA COMMIT / visual QA pending за повідомленням базового коміту.
- Базовий коміт: `qa: Hare Weaver R5 carapace threads and Shukuchi [visual QA pending]`.
- Погоджений напрямок: повна переробка під архетип Weaver, воксельна анатомія, виразна бойова хореографія та VFX; не повертати клинки й не обмежуватись простими кульками з лап.
- Наступна дія: перевірити актуальний HEAD, профіль hare у docs/studio-ui.js, цільовий scripts/test-hare-weaver.mjs та статус CI. Оглянути реальний рендер ★1–★3, атаки та Shukuchi, виправити дефекти, повторити огляд. Перевірити фактичну публікацію.
- Сторінка: https://zhuravskayyar.github.io/character-forge/?hero=hare
- Результати візуальної перевірки, CI та приймання героя в цьому записі не підтверджено.


