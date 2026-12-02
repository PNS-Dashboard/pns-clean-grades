// ==UserScript==
// @name         ПНС: чисті оцінки
// @namespace    pns-clean-grades
// @version      0.2.0
// @description  Пункт «Оцінки» в лівому меню ПНС; в оцінках ховає курси, вилучені з перегляду в «Огляді курсу».
// @match        https://pns.hneu.edu.ua/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

const GRADES_PATH = '/grade/report/overview/index.php';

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
  const here = location.pathname.startsWith('/grade/report/overview/');
  a.classList.toggle('active', here);
  if (here) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  files.closest('li').after(li);

  // Тема ПНС ховає/показує підписи пунктів класом hide-text-in-span, коли меню згортається,
  // але лише в пунктів, які знала при завантаженні. Повторюємо класи за «Особистими файлами».
  const src = [...files.querySelectorAll(':not(i)')], dst = [...a.querySelectorAll(':not(i)')];
  const sync = () => src.forEach((el, i) => { if (dst[i]) dst[i].className = el.className; });
  sync();
  new MutationObserver(sync).observe(files, { subtree: true, attributes: true, attributeFilter: ['class'] });
}

// На сторінці оцінок ховаємо курси, вилучені з перегляду в «Огляді курсу».
async function hideHiddenCourses() {
  // sesskey лежить у M.cfg, вбудованому в HTML сторінки
  const sesskey = (document.documentElement.innerHTML.match(/"sesskey":"([^"]+)"/) || [])[1];
  if (!sesskey) return;

  // той самий запит, яким Moodle будує «Огляд курсу» з фільтром «Вилучені з перегляду»
  // у Firefox fetch з content script іде від імені розширення; content.fetch — від імені сторінки, з її сесією
  const pageFetch = globalThis.content?.fetch ?? fetch;
  const res = await pageFetch(`${location.origin}/lib/ajax/service.php?sesskey=${sesskey}&info=core_course_get_enrolled_courses_by_timeline_classification`, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify([{ index: 0, methodname: 'core_course_get_enrolled_courses_by_timeline_classification',
      args: { classification: 'hidden', limit: 0, offset: 0, sort: 'fullname' } }]),
  });
  const [reply] = await res.json();
  if (!reply || reply.error) return console.warn('[pns-clean-grades]', reply);
  const hidden = new Set(reply.data.courses.map(c => String(c.id)));
  if (!hidden.size) return;

  const rows = [...document.querySelectorAll('table tbody tr')].filter(tr => {
    const a = tr.querySelector('td.c0 a, th.c0 a');
    const id = a && (a.href.match(/[?&]id=(\d+)/) || [])[1];
    return id && hidden.has(id);
  });
  if (!rows.length) return;

  const table = rows[0].closest('table');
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

addGradesLink();
if (location.pathname.startsWith('/grade/report/overview/')) hideHiddenCourses();
