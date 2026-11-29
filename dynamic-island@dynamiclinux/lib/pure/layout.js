// Раскладка виджетов свёрнутого острова / «чёлки»: что и в каком порядке стоит слева, по центру и справа.
// Чистый модуль: используется и оболочкой, и окном настроек.

export const SLOTS = ['left', 'center', 'right'];

export const SLOT_NAMES = {
    left: 'Слева',
    center: 'По центру',
    right: 'Справа',
};

/** Все виджеты: id → [название, иконка Font Awesome]. */
export const WIDGETS = {
    clock: ['Часы', 'clock'],
    date: ['Дата', 'calendar-days'],
    media: ['Музыка (обложка и эквалайзер)', 'music'],
    nowplaying: ['Музыка: название трека', 'headphones'],
    pet: ['Питомец', 'paw'],
    weather: ['Погода', 'cloud-sun'],
    workspaces: ['Рабочие столы', 'table-cells-large'],
    app: ['Активное приложение', 'window-maximize'],
    cpu: ['Загрузка CPU', 'microchip'],
    ram: ['Память', 'memory'],
    temp: ['Температура', 'temperature-half'],
    fps: ['FPS', 'gauge-high'],
    net: ['Скорость сети', 'arrow-right-arrow-left'],
    battery: ['Батарея', 'battery-three-quarters'],
    volume: ['Громкость', 'volume-high'],
    keyboard: ['Раскладка', 'keyboard'],
    notifications: ['Уведомления', 'bell'],
    caffeine: ['Не засыпать (кофе)', 'mug-hot'],
    custom: ['Свой скрипт', 'terminal'],
};

export const DEFAULT_LAYOUT = {
    left: ['media', 'pet'],
    center: ['clock'],
    right: ['weather', 'battery'],
};

/**
 * Разбирает настройку compact-layout. Понимает и старый формат {"виджет": "слот"}.
 *
 * @param {string} json
 * @returns {{left: string[], center: string[], right: string[]}}
 */
export function parseLayout(json) {
    let raw = null;
    try {
        raw = JSON.parse(json);
    } catch {
        raw = null;
    }
    const out = {left: [], center: [], right: []};
    if (!raw || typeof raw !== 'object')
        return structuredCopy(DEFAULT_LAYOUT);

    const seen = new Set();
    const put = (slot, id) => {
        if (!WIDGETS[id] || seen.has(id) || !out[slot])
            return;
        seen.add(id);
        out[slot].push(id);
    };

    if (SLOTS.some(s => Array.isArray(raw[s]))) {
        for (const slot of SLOTS) {
            for (const id of raw[slot] ?? [])
                put(slot, id);
        }
    } else {
        // Старый формат: порядок задавался фиксированным списком
        const order = ['media', 'pet', 'clock', 'date', 'weather', 'cpu', 'ram', 'temp', 'fps', 'net', 'battery', 'keyboard'];
        for (const id of order) {
            if (raw[id] && raw[id] !== 'hidden')
                put(raw[id], id);
        }
    }
    return out;
}

/** @returns {string} */
export function serializeLayout(layout) {
    const out = {};
    for (const slot of SLOTS)
        out[slot] = [...(layout[slot] ?? [])];
    return JSON.stringify(out);
}

/** Переместить виджет: в слот (в конец) или убрать (slot = null). */
export function moveWidget(layout, id, slot) {
    const out = structuredCopy(layout);
    for (const s of SLOTS)
        out[s] = out[s].filter(x => x !== id);
    if (slot && out[slot])
        out[slot].push(id);
    return out;
}

/** Сдвинуть виджет внутри своего слота на delta позиций. */
export function shiftWidget(layout, id, delta) {
    const out = structuredCopy(layout);
    for (const s of SLOTS) {
        const i = out[s].indexOf(id);
        if (i < 0)
            continue;
        const j = Math.max(0, Math.min(out[s].length - 1, i + delta));
        out[s].splice(i, 1);
        out[s].splice(j, 0, id);
    }
    return out;
}

/** @returns {string|null} слот виджета */
export function slotOf(layout, id) {
    return SLOTS.find(s => layout[s]?.includes(id)) ?? null;
}

function structuredCopy(l) {
    return {left: [...l.left], center: [...l.center], right: [...l.right]};
}
