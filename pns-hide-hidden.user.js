// ==UserScript==
// @name         ПНС: ховати приховані курси в оцінках
// @namespace    pns-hide-hidden
// @version      0.1.0
// @description  На «Переглянути звіт» ховає курси, які ти вилучив із перегляду в «Огляді курсу».
// @match        https://pns.hneu.edu.ua/grade/report/overview/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(async () => {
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
  if (!reply || reply.error) return console.warn('[pns-hide-hidden]', reply);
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
})();
