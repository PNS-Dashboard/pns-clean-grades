#!/bin/sh
# Джерело одне: extension/. Збирає zip розширення і userscript для Tampermonkey.
set -e
cd "$(dirname "$0")"
VERSION=$(sed -n 's/.*"version": "\(.*\)".*/\1/p' extension/manifest.json)
mkdir -p dist
rm -f dist/*.zip
(cd extension && zip -qr "../dist/pns-clean-grades-$VERSION.zip" .)
{ cat <<HDR
// ==UserScript==
// @name         ПНС: чисті оцінки
// @namespace    pns-clean-grades
// @version      $VERSION
// @description  Пункт «Оцінки» в лівому меню ПНС; в оцінках ховає курси, вилучені з перегляду в «Огляді курсу».
// @match        https://pns.hneu.edu.ua/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

HDR
  cat extension/content.js; } > pns-clean-grades.user.js
echo "dist/pns-clean-grades-$VERSION.zip, pns-clean-grades.user.js"
