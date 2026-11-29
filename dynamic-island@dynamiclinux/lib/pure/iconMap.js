// Соответствие системных (freedesktop) имён иконок иконкам Font Awesome Free.
// Чистый модуль: используется и в оболочке, и в tools/build-icons.mjs.
//
// Значение — имя иконки Font Awesome; «regular/имя» — контурный вариант.
// Файлы лежат в icons/ как fa-<имя>[-regular]-symbolic.svg (St перекрашивает их в цвет текста).

export const ICON_MAP = {
    // вкладки и шапка
    'user-home-symbolic': 'house',
    'system-search-symbolic': 'magnifying-glass',
    'edit-find-symbolic': 'magnifying-glass',
    'edit-paste-symbolic': 'paste',
    'folder-download-symbolic': 'download',
    'chat-message-new-symbolic': 'wand-magic-sparkles',
    'applications-utilities-symbolic': 'screwdriver-wrench',
    'format-text-rich-symbolic': 'font',
    'document-edit-symbolic': 'pen-to-square',
    'accessories-calculator-symbolic': 'calculator',
    'power-profile-performance-symbolic': 'gauge-high',
    'weather-few-clouds-symbolic': 'cloud-sun',
    'alarm-symbolic': 'stopwatch',
    'emoji-nature-symbolic': 'paw',
    'emblem-system-symbolic': 'gear',
    'view-pin-symbolic': 'thumbtack',
    'window-close-symbolic': 'xmark',

    // музыка
    'media-playback-start-symbolic': 'play',
    'media-playback-pause-symbolic': 'pause',
    'media-playback-stop-symbolic': 'stop',
    'media-record-symbolic': 'circle',
    'media-skip-forward-symbolic': 'forward-step',
    'media-skip-backward-symbolic': 'backward-step',
    'media-playlist-shuffle-symbolic': 'shuffle',
    'media-playlist-repeat-symbolic': 'repeat',
    'media-playlist-repeat-song-symbolic': 'arrow-rotate-right',
    'folder-music-symbolic': 'music',
    'audio-x-generic-symbolic': 'music',
    'view-more-horizontal-symbolic': 'ellipsis',
    'view-reveal-symbolic': 'eye',
    'view-conceal-symbolic': 'eye-slash',

    // инструменты
    'audio-input-microphone-symbolic': 'microphone',
    'microphone-sensitivity-muted-symbolic': 'microphone-slash',
    'camera-photo-symbolic': 'camera',
    'color-select-symbolic': 'eye-dropper',
    'zoom-fit-best-symbolic': 'crop-simple',
    'insert-text-symbolic': 'spell-check',
    'edit-copy-symbolic': 'copy',
    'user-trash-symbolic': 'trash-can',
    'list-add-symbolic': 'plus',
    'list-remove-symbolic': 'minus',
    'edit-clear-symbolic': 'eraser',
    'edit-clear-all-symbolic': 'broom',
    'edit-undo-symbolic': 'rotate-left',
    'document-save-symbolic': 'floppy-disk',
    'document-open-symbolic': 'folder-open',
    'folder-open-symbolic': 'folder-open',
    'folder-symbolic': 'folder',
    'folder-documents-symbolic': 'file-lines',
    'folder-videos-symbolic': 'film',
    'user-desktop-symbolic': 'desktop',
    'text-x-generic-symbolic': 'file-lines',
    'insert-image-symbolic': 'image',
    'video-x-generic-symbolic': 'film',
    'web-browser-symbolic': 'globe',
    'utilities-terminal-symbolic': 'terminal',
    'system-run-symbolic': 'terminal',
    'process-stop-symbolic': 'ban',
    'emblem-ok-symbolic': 'check',
    'dialog-information-symbolic': 'circle-info',
    'dialog-warning-symbolic': 'triangle-exclamation',
    'starred-symbolic': 'star',
    'non-starred-symbolic': 'regular/star',
    'mail-send-symbolic': 'paper-plane',
    'view-refresh-symbolic': 'arrows-rotate',
    'view-app-grid-symbolic': 'grip',
    'x-office-calendar-symbolic': 'calendar-days',

    // система
    'preferences-system-notifications-symbolic': 'bell',
    'notifications-disabled-symbolic': 'bell-slash',
    'night-light-symbolic': 'cloud-moon',
    'display-brightness-symbolic': 'sun',
    'system-lock-screen-symbolic': 'lock',
    'system-shutdown-symbolic': 'power-off',
    'system-log-out-symbolic': 'right-from-bracket',
    'system-reboot-symbolic': 'arrows-rotate',
    'system-suspend-symbolic': 'moon',
    'preferences-desktop-keyboard-symbolic': 'keyboard',
    'input-keyboard-symbolic': 'keyboard',
    'network-transmit-receive-symbolic': 'arrow-right-arrow-left',
    'network-wireless-symbolic': 'wifi',
    'media-flash-symbolic': 'memory',
    'temperature-symbolic': 'temperature-half',
    'cpu-symbolic': 'microchip',
    'dark-mode-symbolic': 'circle-half-stroke',
    'caffeine-symbolic': 'mug-hot',
    'workspaces-symbolic': 'table-cells-large',
    'window-symbolic': 'window-maximize',
    'battery-full-symbolic': 'battery-full',
    'battery-good-symbolic': 'battery-three-quarters',
    'battery-low-symbolic': 'battery-quarter',
    'battery-caution-symbolic': 'battery-empty',
    'battery-full-charging-symbolic': 'bolt',
    'battery-good-charging-symbolic': 'bolt',
    'battery-low-charging-symbolic': 'bolt',
    'battery-caution-charging-symbolic': 'bolt',
    'audio-volume-high-symbolic': 'volume-high',
    'audio-volume-medium-symbolic': 'volume-low',
    'audio-volume-low-symbolic': 'volume-off',
    'audio-volume-muted-symbolic': 'volume-xmark',
    'go-previous-symbolic': 'chevron-left',
    'go-next-symbolic': 'chevron-right',
    'go-down-symbolic': 'chevron-down',
    'go-up-symbolic': 'chevron-up',
    'external-link-symbolic': 'arrow-up-right-from-square',

    // погода
    'weather-clear-symbolic': 'sun',
    'weather-clear-night-symbolic': 'moon',
    'weather-few-clouds-night-symbolic': 'cloud-moon',
    'weather-overcast-symbolic': 'cloud',
    'weather-fog-symbolic': 'smog',
    'weather-showers-symbolic': 'cloud-showers-heavy',
    'weather-showers-scattered-symbolic': 'cloud-rain',
    'weather-snow-symbolic': 'snowflake',
    'weather-storm-symbolic': 'cloud-bolt',
    'weather-severe-alert-symbolic': 'triangle-exclamation',
    'weather-windy-symbolic': 'wind',
};

/** Иконки, которые используются напрямую как «fa:имя». */
export const FA_EXTRA = [
    'droplet', 'wind', 'location-dot', 'hourglass-half', 'calendar-days', 'clock',
    'bolt', 'fire', 'heart', 'rocket', 'robot', 'comment-dots', 'headphones', 'display',
    'chevron-left', 'chevron-right', 'arrow-down', 'arrow-up', 'grip', 'sliders', 'palette',
    'list-check', 'quote-left', 'note-sticky', 'regular/note-sticky', 'regular/clipboard',
    'regular/bell', 'regular/copy', 'box-archive', 'file-arrow-down', 'link', 'code',
    'expand', 'compress', 'circle-dot', 'mug-hot', 'table-cells-large', 'window-maximize',
    'circle-half-stroke', 'microchip', 'temperature-half', 'memory', 'right-from-bracket',
    'battery-half', 'wifi', 'cookie', 'bowl-food', 'baseball', 'bed', 'hand-sparkles',
    'face-smile', 'crown', 'scissors', 'spell-check', 'globe', 'wand-magic-sparkles', 'terminal', 'gamepad', 'square-plus', 'layer-group', 'bars', 'tv', 'umbrella',
];

/**
 * Имя файла иконки Font Awesome без расширения.
 *
 * @param {string} fa  'house' или 'regular/star'
 * @returns {string}
 */
export function faFileName(fa) {
    const [style, name] = fa.includes('/') ? fa.split('/') : ['solid', fa];
    return `fa-${name}${style === 'solid' ? '' : `-${style}`}-symbolic`;
}

/** Все иконки Font Awesome, которые нужно положить в icons/. */
export function allFaIcons() {
    return [...new Set([...Object.values(ICON_MAP), ...FA_EXTRA])].sort();
}
