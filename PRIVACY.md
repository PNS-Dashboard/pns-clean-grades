# Політика конфіденційності

Коротко: **розширення нічого не збирає і нікуди не відправляє, крім самого ПНС.**

- Працює лише на сайті `pns.hneu.edu.ua`. На інших сайтах воно не запускається.
- Усі запити йдуть тільки до ПНС і від твоєї вже відкритої сесії, так само як їх робить сам ПНС:
  список вилучених із перегляду курсів, сторінка оцінок (для балів на картках), календар (для дедлайнів),
  а з галочкою «Не викидати з ПНС» ще й продовження сесії раз на 10 хвилин.
- Відповіді використовуються лише щоб показати їх на сторінці й ніде не зберігаються.
- У сховищі браузера розширення тримає тільки: дві галочки з віконця, спосіб, яким ти входиш
  («google» або «password»), і час останнього автовходу. **Логін і пароль розширення не читає й не зберігає:**
  при автовході пароль підставляє менеджер паролів браузера, а розширення лише натискає «Увійти».
- Немає аналітики, реклами, сторонніх серверів і жодних даних, які покидають ПНС.
- У ПНС розширення нічого не змінює: не ставить оцінок, не відмічає відвідування, не надсилає робіт.
  Єдина форма, яку воно може надіслати, це форма входу, і лише з увімкненою галочкою «Входити автоматично».

Код відкритий і короткий: [`extension/`](extension/).

Питання: [Issues](https://github.com/PNS-Dashboard/pns-clean-grades/issues).

---

**Privacy policy (English).** This extension collects no data and sends nothing anywhere except `pns.hneu.edu.ua` itself.
It runs only on that site and talks to it with the user's existing session (hidden courses list, grades page, calendar,
and, if enabled, a session keep-alive every 10 minutes). Browser storage holds only the two popup settings, the login method
("google" or "password") and the time of the last auto-login. The extension never reads or stores the username or password:
for auto-login the browser's password manager fills the form and the extension only presses the login button.
No analytics, no third-party servers.
