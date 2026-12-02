# Політика конфіденційності

Коротко: **розширення нічого не збирає і нікуди не відправляє.**

- Працює лише на сайті `pns.hneu.edu.ua`. На інших сайтах воно не запускається.
- На сторінці оцінок розширення робить один запит до самого ПНС: просить список курсів, які ти вилучив із перегляду.
  Запит іде від твоєї вже відкритої сесії, так само як його робить блок «Огляд курсу».
- Відповідь використовується лише щоб сховати рядки на сторінці. Вона ніде не зберігається.
- Немає аналітики, реклами, сторонніх серверів і жодних даних, які покидають ПНС.
- Розширення нічого не змінює в ПНС: не ставить оцінок, не відмічає відвідування, не відправляє форм.

Код відкритий і короткий: [`extension/content.js`](extension/content.js).

Питання: [Issues](https://github.com/PNS-Dashboard/pns-clean-grades/issues).

---

**Privacy policy (English).** This extension collects no data and sends nothing anywhere.
It runs only on `pns.hneu.edu.ua`. On the grades page it makes one request to that same site, using the user's existing session,
to get the list of courses the user has hidden, and hides those rows. Nothing is stored, no analytics, no third-party servers.
