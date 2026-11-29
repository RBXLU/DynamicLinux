// Иконки: Font Awesome Free (по умолчанию) или системная тема значков.
//
// Везде в коде используются привычные имена freedesktop ('media-playback-start-symbolic')
// или явные 'fa:имя' — здесь они превращаются в Gio.Icon.

import Gio from 'gi://Gio';

import {ICON_MAP, faFileName} from '../pure/iconMap.js';

let _dir = null;
let _pack = 'fontawesome';
const _cache = new Map();

/**
 * @param {string} extensionPath  путь к папке расширения
 * @param {string} pack  'fontawesome' | 'system'
 */
export function initIcons(extensionPath, pack = 'fontawesome') {
    _dir = extensionPath ? `${extensionPath}/icons` : null;
    _pack = pack;
    _cache.clear();
}

function faIcon(fa) {
    if (!_dir)
        return null;
    const key = `fa:${fa}`;
    let gicon = _cache.get(key);
    if (!gicon) {
        const file = Gio.File.new_for_path(`${_dir}/${faFileName(fa)}.svg`);
        if (!file.query_exists(null))
            return null;
        gicon = new Gio.FileIcon({file});
        _cache.set(key, gicon);
    }
    return gicon;
}

/**
 * @param {string|Gio.Icon} name
 * @returns {Gio.Icon}
 */
export function resolveIcon(name) {
    if (!name)
        return null;
    if (name instanceof Gio.Icon)
        return name;
    if (name.startsWith('fa:'))
        return faIcon(name.slice(3)) ?? Gio.ThemedIcon.new('image-missing');
    if (_pack === 'fontawesome' && ICON_MAP[name]) {
        const gicon = faIcon(ICON_MAP[name]);
        if (gicon)
            return gicon;
    }
    return Gio.ThemedIcon.new(name);
}
