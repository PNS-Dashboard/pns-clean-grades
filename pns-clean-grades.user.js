// ==UserScript==
// @name         ПНС: чисті оцінки
// @namespace    pns-clean-grades
// @version      0.4.0
// @description  Бали на картках і дедлайни на головній ПНС, «Оцінки» в меню, середній бал і без вилучених курсів в оцінках.
// @match        https://pns.hneu.edu.ua/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

const GRADES_PATH = '/grade/report/overview/index.php';
const onGrades = location.pathname.startsWith('/grade/report/overview/');

// У Firefox fetch з content script іде від імені розширення; content.fetch — від імені сторінки, з її сесією
const pageFetch = globalThis.content?.fetch ?? fetch;
// sesskey лежить у M.cfg, вбудованому в HTML сторінки
const sesskey = (document.documentElement.innerHTML.match(/"sesskey":"([^"]+)"/) || [])[1];

async function ajax(methodname, args) {
  const res = await pageFetch(`${location.origin}/lib/ajax/service.php?sesskey=${sesskey}&info=${methodname}`, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify([{ index: 0, methodname, args }]),
  });
  const [reply] = await res.json();
  if (!reply || reply.error) throw new Error(`${methodname}: ${JSON.stringify(reply)}`);
  return reply.data;
}

const courseId = a => a && (a.href.match(/[?&]id=(\d+)/) || [])[1];
const gradeRows = doc => [...doc.querySelectorAll('table tbody tr')]
  .map(tr => ({ tr, id: courseId(tr.querySelector('td.c0 a, th.c0 a')), grade: tr.querySelector('td.c1')?.textContent.trim() }))
  .filter(r => r.id);
// «44 (FX)» → «44»; «0,00 (-)» і «-» = оцінки ще немає
const clean = g => (!g || g === '-' || /\(-\)$/.test(g)) ? null : g.replace(/\s*\(.*\)$/, '');
const num = g => { const n = parseFloat((clean(g) || '').replace(',', '.')); return Number.isFinite(n) ? n : null; };

// Пункт «Оцінки» в лівому меню: Moodle показує його лише всередині курсу, додаємо всюди.
// Копіюємо сусідній «Особисті файли», щоб вигляд був рідний.
function addGradesLink() {
  const files = document.querySelector('#nav-drawer a[data-key="privatefiles"]');
  if (!files || document.querySelector('#nav-drawer a[href*="/grade/report/overview/"]')) return;
  const li = files.closest('li').cloneNode(true);
  const a = li.querySelector('a');
  a.href = location.origin + GRADES_PATH;
  a.dataset.key = 'pns-clean-grades';
  a.querySelector('.media-body').textContent = 'Оцінки';
  a.querySelector('i.icon').className = 'icon fa fa-table fa-fw ';
  a.classList.toggle('active', onGrades);
  if (onGrades) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  files.closest('li').after(li);

  // Тема ПНС ховає/показує підписи пунктів класом hide-text-in-span, коли меню згортається,
  // але лише в пунктів, які знала при завантаженні. Повторюємо класи за «Особистими файлами».
  const src = [...files.querySelectorAll(':not(i)')], dst = [...a.querySelectorAll(':not(i)')];
  const sync = () => src.forEach((el, i) => { if (dst[i]) dst[i].className = el.className; });
  sync();
  new MutationObserver(sync).observe(files, { subtree: true, attributes: true, attributeFilter: ['class'] });
}

// Сторінка оцінок: ховаємо курси, вилучені з перегляду в «Огляді курсу», і рахуємо середній бал решти.
async function gradesPage() {
  const data = await ajax('core_course_get_enrolled_courses_by_timeline_classification',
    { classification: 'hidden', limit: 0, offset: 0, sort: 'fullname' });
  const hidden = new Set(data.courses.map(c => String(c.id)));
  const all = gradeRows(document);
  if (!all.length) return;
  const table = all[0].tr.closest('table');

  const visible = all.filter(r => !hidden.has(r.id)).map(r => num(r.grade)).filter(n => n !== null);
  if (visible.length) {
    const p = document.createElement('p');
    p.className = 'mb-2';
    p.textContent = `Середній бал поточних курсів: ${(visible.reduce((a, b) => a + b, 0) / visible.length).toFixed(1)} (курсів з оцінкою: ${visible.length})`;
    table.before(p);
  }

  const rows = all.filter(r => hidden.has(r.id)).map(r => r.tr);
  if (!rows.length) return;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'btn btn-link p-0 mb-2';
  let shown = false;
  const apply = () => {
    rows.forEach(tr => { tr.style.display = shown ? '' : 'none'; });
    btn.textContent = shown ? `Сховати приховані курси (${rows.length})` : `Показати приховані курси (${rows.length})`;
  };
  btn.onclick = () => { shown = !shown; apply(); };
  table.before(btn);
  apply();
}

// Головна: бал на кожній картці «Огляду курсу». Картки Moodle домальовує скриптом
// (і перемальовує при зміні фільтра чи вигляду), тому стежимо за змінами.
async function gradesOnCards() {
  const block = document.querySelector('.block_myoverview');
  if (!block) return;
  const html = await (await pageFetch(location.origin + GRADES_PATH, { credentials: 'same-origin' })).text();
  const grades = new Map(gradeRows(new DOMParser().parseFromString(html, 'text/html')).map(r => [r.id, r.grade]));
  const paint = () => block.querySelectorAll('[data-region="course-content"][data-course-id]').forEach(card => {
    if (card.querySelector('.pns-clean-grades')) return;
    const g = clean(grades.get(card.dataset.courseId));
    const badge = document.createElement('span');
    badge.className = 'pns-clean-grades badge badge-light mt-1';
    badge.textContent = g ? `Бал: ${g}` : 'Ще без балів';
    (card.querySelector('.card-body, .course-info-container') || card).append(badge);
  });
  paint();
  new MutationObserver(paint).observe(block, { childList: true, subtree: true });
}

// Головна: «Найближчі дедлайни» над «Оглядом курсу», з того ж календаря, що й «Часова шкала» Moodle.
async function deadlinesPanel() {
  const anchor = document.querySelector('.block_myoverview');
  if (!anchor) return;
  const from = Math.floor(Date.now() / 1000);
  const data = await ajax('core_calendar_get_action_events_by_timesort',
    { timesortfrom: from, timesortto: from + 14 * 86400, limitnum: 50 });
  // Zoom-пари в календарі теж «події», але здавати там нічого; non-actionable = вже здано або недоступно
  const events = data.events.filter(e => e.modulename !== 'zoom' && e.action?.actionable !== false).slice(0, 7);

  const section = document.createElement('section');
  section.className = 'block card mb-3 pns-clean-grades-deadlines';
  section.innerHTML = '<div class="card-body p-3"><h5 class="card-title d-inline">Найближчі дедлайни</h5><ul class="list-unstyled mt-2 mb-0"></ul></div>';
  const ul = section.querySelector('ul');
  const fmt = new Intl.DateTimeFormat('uk-UA', { weekday: 'short', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  for (const e of events) {
    const li = document.createElement('li');
    li.className = 'd-flex justify-content-between py-1 border-top';
    const a = document.createElement('a');
    a.href = e.url;
    // «Веб-програмування (6.04.122, …) , доц. …» → «Веб-програмування»
    a.textContent = `${e.name} · ${(e.course?.fullname ?? '').split(/\s*[(,]/)[0]}`;
    const due = new Date(e.timesort * 1000);
    const when = document.createElement('span');
    when.className = due - Date.now() < 86400000 ? 'text-danger ml-3 text-nowrap' : 'text-muted ml-3 text-nowrap';
    when.textContent = fmt.format(due);
    li.append(a, when);
    ul.append(li);
  }
  if (!events.length) ul.innerHTML = '<li class="text-muted">На два тижні вперед нічого здавати.</li>';
  anchor.before(section);
}

// Налаштування з віконця розширення (обидві галочки за замовчуванням вимкнені). У userscript їх немає.
const store = (globalThis.browser ?? globalThis.chrome)?.storage?.local;
const LOGIN_PATH = '/login/index.php';
const onLogin = location.pathname.startsWith(LOGIN_PATH);
const guest = !!document.querySelector('.usermenu .login');
const ONCE = 2 * 60 * 1000;   // автовхід не частіше ніж раз на 2 хв, щоб не крутитись по колу

// «Не викидати з ПНС»: Moodle рахує сесію живою, поки її торкаються. Той самий виклик
// Moodle робить сам, коли попереджає «сесія скоро закінчиться» і ти тиснеш «Продовжити».
function keepAlive() {
  setInterval(() => ajax('core_session_touch', {}).catch(() => {}), 10 * 60 * 1000);
}

// Запам'ятовуємо, як людина входить: через Google чи паролем. Пароль не читаємо.
function rememberLoginWay() {
  document.querySelector('a[href*="/auth/oauth2/login.php"]')
    ?.addEventListener('click', () => store.set({ loginVia: 'google' }));
  document.getElementById('login')?.addEventListener('submit', () => store.set({ loginVia: 'password' }));
  // Вийшов сам — значить, так і треба: не входимо автоматично, поки знову не увійде руками
  document.querySelectorAll('a[href*="/login/logout.php"]')
    .forEach(a => a.addEventListener('click', () => store.remove('loginVia')));
}

// «Входити автоматично»: тиснемо той самий спосіб, яким людина входила востаннє.
// Форма входу є і на сторінці входу, і на гостьовій головній (там Google повертає на ту ж сторінку).
async function autoLogin(s) {
  if (!s.loginVia) return;   // ще жодного разу не входив при розширенні: не знаємо як
  const form = document.getElementById('login');
  if (!form) {   // гостьова сторінка без форми: ведемо на вхід
    if (Date.now() - (s.lastRedirect || 0) < ONCE) return;
    await store.set({ lastRedirect: Date.now() });
    return location.assign(location.origin + LOGIN_PATH);
  }
  if (Date.now() - (s.lastAutoLogin || 0) < ONCE || document.querySelector('.loginerrors, #loginerrormessage')) return;
  if (s.loginVia === 'google') {
    const g = document.querySelector('a[href*="/auth/oauth2/login.php"]');
    if (!g) return;
    await store.set({ lastAutoLogin: Date.now() });
    return location.assign(g.href);
  }
  // Пароль підставляє менеджер паролів браузера; чекаємо до 3 с. Chrome може не віддати
  // підставлений пароль до першого кліку по сторінці — тоді нічого не робимо.
  for (let i = 0; i < 10 && !(form.password.value && form.username.value); i++) await new Promise(r => setTimeout(r, 300));
  if (!form.password.value) return;
  await store.set({ lastAutoLogin: Date.now() });
  form.requestSubmit();
}

const run = f => f().catch(e => console.warn('[pns-clean-grades]', e));
addGradesLink();
if (store) {
  rememberLoginWay();
  store.get(['keepAlive', 'autoLogin', 'loginVia', 'lastAutoLogin', 'lastRedirect']).then(s => {
    if (s.keepAlive && sesskey && !guest && !onLogin) keepAlive();
    if (s.autoLogin && (onLogin || guest)) run(() => autoLogin(s));
  });
}
if (sesskey && !guest) {
  if (onGrades) run(gradesPage);
  if (location.pathname.startsWith('/my/')) { run(gradesOnCards); run(deadlinesPanel); }
}
