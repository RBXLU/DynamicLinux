#!/usr/bin/env node
// Собирает иконки Font Awesome Free в dynamic-island@dynamiclinux/icons/.
//
//   npm pack @fortawesome/fontawesome-free && tar xzf fortawesome-fontawesome-free-*.tgz
//   node tools/build-icons.mjs package/svgs
//
// Каждая иконка приводится к квадратному холсту 16×16 с небольшим полем и
// сохраняется как *-symbolic.svg — GNOME Shell перекрашивает такие иконки в цвет текста.
// Лицензия иконок: CC BY 4.0 (https://fontawesome.com/license/free).

import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

import {allFaIcons, faFileName} from '../dynamic-island@dynamiclinux/lib/pure/iconMap.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const src = process.argv[2];
if (!src) {
    console.error('Использование: node tools/build-icons.mjs <путь к svgs Font Awesome>');
    process.exit(1);
}
const out = path.join(here, '..', 'dynamic-island@dynamiclinux', 'icons');
fs.mkdirSync(out, {recursive: true});

const PAD = 0.1; // поле вокруг глифа, доля от размера
let count = 0;
for (const fa of allFaIcons()) {
    const [style, name] = fa.includes('/') ? fa.split('/') : ['solid', fa];
    const file = path.join(src, style, `${name}.svg`);
    if (!fs.existsSync(file)) {
        console.error(`нет иконки: ${fa}`);
        process.exitCode = 1;
        continue;
    }
    const svg = fs.readFileSync(file, 'utf8');
    const [, vx, vy, vw, vh] = svg.match(/viewBox="([-\d.]+) ([-\d.]+) ([\d.]+) ([\d.]+)"/).map(Number);
    const paths = [...svg.matchAll(/<path[^>]*\sd="([^"]+)"/g)].map(m => m[1]);
    const size = Math.max(vw, vh) * (1 + PAD * 2);
    const x = vx - (size - vw) / 2;
    const y = vy - (size - vh) / 2;
    const body = paths.map(d => `<path d="${d}"/>`).join('');
    const r = n => +n.toFixed(2);
    const result = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="${r(x)} ${r(y)} ${r(size)} ${r(size)}">` +
        `<!-- Font Awesome Free ${name} — CC BY 4.0, https://fontawesome.com -->${body}</svg>\n`;
    fs.writeFileSync(path.join(out, `${faFileName(fa)}.svg`), result);
    count++;
}
console.log(`Готово: ${count} иконок в ${out}`);
