# ПНС: чисті оцінки (pns-clean-grades)

Розширення для ПНС ХНЕУ (pns.hneu.edu.ua). На сторінці оцінок «Переглянути звіт» ховає курси,
які ти сам вилучив із перегляду в блоці «Огляд курсу» (⋯ → «Вилучити з перегляду»).
Над таблицею з'являється кнопка «Показати приховані курси (N)».

## Як це працює

1. Скрипт вмикається лише на `pns.hneu.edu.ua/grade/report/overview/…`.
2. Він питає Moodle тим самим запитом, яким будується «Огляд курсу» з фільтром «Вилучені з перегляду»
   (`core_course_get_enrolled_courses_by_timeline_classification`, `classification: hidden`).
   Запит іде від твоєї вже відкритої сесії; захисний `sesskey` береться зі сторінки.
3. Рядки звіту, чий номер курсу (`id=` у посиланні) є в цьому списку, ховаються.

Нічого не налаштовується, нікуди, крім самого ПНС, не відправляється і нічого в Moodle не змінює.
Сховав курс в «Огляді курсу» — зник і в оцінках; повернув — з'явився.

## Встановлення

### Chrome, Edge, Brave, Opera
1. Завантаж `pns-clean-grades-<версія>.zip` з [Releases](../../releases) і розпакуй у постійну папку.
2. Відкрий `chrome://extensions` і ввімкни «Режим розробника» (праворуч угорі).
3. «Завантажити розпаковане» → вибери розпаковану папку.

Папку після цього не видаляй: Chrome бере розширення з неї.

### Firefox
Завантаж `pns-clean-grades-<версія>.xpi` з [Releases](../../releases) і відкрий його у Firefox (або перетягни у вікно) → «Додати».
Розширення підписане Mozilla, тож лишається після перезапуску. Потрібен Firefox 140+.

Оновлення Firefox підтягує сам (раз на добу перевіряє `updates.json` у цьому репо).

### Safari та інші (Tampermonkey)
Постав [Tampermonkey](https://www.tampermonkey.net/) і відкрий [`pns-clean-grades.user.js`](pns-clean-grades.user.js) (Raw).

## Розробка

Джерело одне — папка `extension/`. `./build.sh` збирає `dist/pns-clean-grades-<версія>.zip`
і перегенеровує `pns-clean-grades.user.js`. Версію міняти в `extension/manifest.json`.

### Нова версія
1. Підняти `version` у `extension/manifest.json`, `./build.sh`.
2. Підписати zip на addons.mozilla.org (Submit a New Version, «On your own»), завантажити `.xpi`.
3. Реліз `v<версія>` з zip і `pns-clean-grades-<версія>.xpi`.
4. Дописати версію в `updates.json` і запушити: після цього Firefox у всіх оновиться сам.
