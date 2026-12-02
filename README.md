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

Завантаж `pns-clean-grades-<версія>.zip` з [Releases](../../releases) і розпакуй у постійну папку.

### Chrome, Edge, Brave, Opera
1. Відкрий `chrome://extensions` і ввімкни «Режим розробника» (праворуч угорі).
2. «Завантажити розпаковане» → вибери розпаковану папку.

Папку після цього не видаляй: Chrome бере розширення з неї.

### Firefox
- **Тимчасово (до перезапуску):** `about:debugging#/runtime/this-firefox` → «Завантажити тимчасовий додаток» → `manifest.json`.
- **Назавжди:** звичайний Firefox ставить лише підписані розширення. Якщо в Releases є `.xpi`, просто відкрий його у Firefox.
  Без `.xpi` — Firefox Developer Edition або Nightly з `xpinstall.signatures.required = false` в `about:config`.

### Safari та інші (Tampermonkey)
Постав [Tampermonkey](https://www.tampermonkey.net/) і відкрий [`pns-clean-grades.user.js`](pns-clean-grades.user.js) (Raw).

## Розробка

Джерело одне — папка `extension/`. `./build.sh` збирає `dist/pns-clean-grades-<версія>.zip`
і перегенеровує `pns-clean-grades.user.js`. Версію міняти в `extension/manifest.json`.
