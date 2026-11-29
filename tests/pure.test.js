// Тесты «чистых» модулей (без GNOME Shell). Запуск: gjs -m tests/pure.test.js
// (или node tests/pure.test.js — модули не зависят от gi).

import {bases, evaluate, formatResult, looksLikeMath} from '../dynamic-island@dynamiclinux/lib/pure/calc.js';
import {TRANSFORMS, applyTransform, fixLayout, markdownToPango, textStats} from '../dynamic-island@dynamiclinux/lib/pure/textTools.js';
import {formatBytes, formatDuration, parseColor, plural, weatherInfo, weatherMood} from '../dynamic-island@dynamiclinux/lib/pure/format.js';
import {Spring, SpringGroup, springParams} from '../dynamic-island@dynamiclinux/lib/pure/spring.js';
import {DEFAULT_LAYOUT, moveWidget, parseLayout, serializeLayout, shiftWidget} from '../dynamic-island@dynamiclinux/lib/pure/layout.js';
import {ICON_MAP, allFaIcons, faFileName} from '../dynamic-island@dynamiclinux/lib/pure/iconMap.js';

const out = typeof print === 'function' ? print : console.log;
let failed = 0, passed = 0;

function eq(actual, expected, what) {
    if (actual === expected || (typeof actual === 'object' && JSON.stringify(actual) === JSON.stringify(expected))) {
        passed++;
    } else {
        failed++;
        out(`✗ ${what}: получили ${JSON.stringify(actual)}, ожидали ${JSON.stringify(expected)}`);
    }
}

function throws(fn, what) {
    try {
        fn();
        failed++;
        out(`✗ ${what}: ожидалось исключение`);
    } catch {
        passed++;
    }
}

// ---------------- калькулятор
const calc = [
    ['2+2*2', '6'], ['(2+2)*2', '8'], ['2^3^2', '512'], ['-2^2', '-4'], ['5!', '120'],
    ['10%', '0.1'], ['7%3', '1'], ['sqrt(16)+2^10', '1028'], ['max(1,2,3)', '3'],
    ['1,5*2', '3'], ['0x1F', '31'], ['0b101', '5'], ['1 000 000/1000', '1000'],
    ['3(4+5)', '27'], ['2×3÷4', '1.5'], ['ln(e)', '1'], ['2**10', '1024'], ['0.1+0.2', '0.3'],
];
for (const [expr, res] of calc)
    eq(formatResult(evaluate(expr)), res, `calc ${expr}`);
eq(formatResult(evaluate('sin(90)', {degrees: true})), '1', 'calc sin(90°)');
eq(formatResult(evaluate('ans*2', {ans: 21})), '42', 'calc ans');
throws(() => evaluate('1/0'), 'деление на ноль');
throws(() => evaluate('2+'), 'незаконченное выражение');
throws(() => evaluate('abc'), 'неизвестное имя');
eq(looksLikeMath('2+2'), true, 'looksLikeMath 2+2');
eq(looksLikeMath('firefox'), false, 'looksLikeMath firefox');
eq(bases(255).hex, '0xFF', 'bases hex');

// ---------------- текст
for (const [id] of TRANSFORMS) {
    const input = id.startsWith('json') ? '{"a":[1,2]}' : id === 'b64d' ? '0J/RgNC40LLQtdGC' : id === 'urld' ? '%D0%BF' : 'Привет, мир! hello';
    try {
        applyTransform(id, input);
        passed++;
    } catch (e) {
        failed++;
        out(`✗ transform ${id}: ${e.message}`);
    }
}
eq(applyTransform('b64d', applyTransform('b64e', 'Привет 🌍')), 'Привет 🌍', 'base64 туда-обратно');
eq(fixLayout('ghbdtn vbh'), 'привет мир', 'раскладка EN→RU');
eq(fixLayout('руддщ'), 'hello', 'раскладка RU→EN');
eq(fixLayout('ghbdtn! это тест'), 'привет! это тест', 'раскладка в смешанном тексте');
eq(applyTransform('typograph', '"Да" - сказал он...'), '«Да» — сказал он…', 'типограф');
eq(applyTransform('snake', 'Hello World'), 'hello_world', 'snake_case');
eq(textStats('один два три').words, 3, 'подсчёт слов');
eq(markdownToPango('**a** <b>'), '<b>a</b> &lt;b&gt;', 'markdown → pango');

// ---------------- форматирование
eq(formatBytes(1536), '1.5 КБ', 'formatBytes');
eq(formatDuration(3725), '1:02:05', 'formatDuration');
eq(plural(21, ['файл', 'файла', 'файлов']), 'файл', 'plural 21');
eq(plural(12, ['файл', 'файла', 'файлов']), 'файлов', 'plural 12');
eq(parseColor('#0a84ff').b, 255, 'parseColor hex');
eq(parseColor('rgba(1,2,3,0.5)').a, 0.5, 'parseColor rgba');
eq(weatherInfo(0, false).emoji, '🌙', 'weatherInfo ночь');

eq(weatherMood(0, false), 'clear-night', 'weatherMood ночь');
eq(weatherMood(95, true), 'storm', 'weatherMood гроза');
eq(weatherMood(73, true), 'snow', 'weatherMood снег');

// ---------------- пружины
{
    const sp = new Spring({value: 0, ...springParams('smooth', 400)});
    sp.target = 100;
    let t = 0, max = 0;
    while (!sp.step(1 / 60) && t < 5) {
        t += 1 / 60;
        max = Math.max(max, sp.value);
    }
    eq(sp.value, 100, 'пружина приходит к цели');
    eq(t < 0.8, true, 'плавная пружина успокаивается быстро');
    eq(max <= 100.5, true, 'плавная пружина без перелёта');
    const sp2 = new Spring({value: 0, ...springParams('spring', 400)});
    sp2.target = 100;
    let over = 0;
    for (let i = 0; i < 120; i++) {
        sp2.step(1 / 60);
        over = Math.max(over, sp2.value);
    }
    eq(over > 100 && over < 112, true, 'пружина с лёгким перелётом');
    // перенацеливание сохраняет скорость
    const sp3 = new Spring({value: 0, ...springParams('spring', 400)});
    sp3.target = 100;
    for (let i = 0; i < 6; i++)
        sp3.step(1 / 60);
    const v = sp3.velocity;
    sp3.target = 0;
    eq(sp3.velocity, v, 'перенацеливание без рывка');
    const g = new SpringGroup({a: 0, b: 10}, springParams('smooth', 200));
    g.setTargets({a: 5, b: 5});
    let n = 0;
    while (!g.step(1 / 60) && n++ < 600);
    eq(g.values.a === 5 && g.values.b === 5, true, 'группа пружин');
}

// ---------------- раскладка виджетов
eq(parseLayout('{"media":"left","clock":"center","cpu":"right","ram":"hidden"}').right, ['cpu'], 'старый формат раскладки');
eq(parseLayout('мусор').left, DEFAULT_LAYOUT.left, 'раскладка по умолчанию');
eq(parseLayout('{"left":["pet","media","pet","nope"],"center":[],"right":[]}').left, ['pet', 'media'], 'порядок и дубли');
const L = parseLayout('{"left":["a","media","pet"],"center":["clock"],"right":[]}');
eq(moveWidget(L, 'pet', 'right').right, ['pet'], 'перенос виджета');
eq(shiftWidget(L, 'pet', -1).left, ['pet', 'media'], 'сдвиг виджета');
eq(JSON.parse(serializeLayout(L)).center, ['clock'], 'сериализация раскладки');

// ---------------- иконки
eq(faFileName('regular/star'), 'fa-star-regular-symbolic', 'имя файла иконки');
eq(allFaIcons().includes(ICON_MAP['user-home-symbolic']), true, 'иконки собраны');

out(`${failed ? '✗' : '✓'} пройдено: ${passed}, ошибок: ${failed}`);
if (failed)
    throw new Error(`Тесты не прошли: ${failed}`);
