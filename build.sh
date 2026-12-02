#!/bin/sh
# Джерело одне: extension/. Збирає zip розширення і userscript для Tampermonkey.
set -e
cd "$(dirname "$0")"
VERSION=$(sed -n 's/.*"version": "\(.*\)".*/\1/p' extension/manifest.json)
mkdir -p dist
rm -f dist/*.zip
(cd extension && zip -qr "../dist/pns-hide-hidden-$VERSION.zip" .)
{ cat <<HDR
// ==UserScript==
// @name         ПНС: ховати приховані курси в оцінках
// @namespace    pns-hide-hidden
// @version      $VERSION
// @description  На «Переглянути звіт» ховає курси, які ти вилучив із перегляду в «Огляді курсу».
// @match        https://pns.hneu.edu.ua/grade/report/overview/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

HDR
  cat extension/content.js; } > pns-hide-hidden.user.js
echo "dist/pns-hide-hidden-$VERSION.zip, pns-hide-hidden.user.js"
