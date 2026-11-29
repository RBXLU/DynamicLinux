// Главная: время и календарь, погода, музыка, система, «Пункт управления» и быстрые действия.

import Clutter from 'gi://Clutter';
import GLib from 'gi://GLib';
import St from 'gi://St';

import {Slider} from 'resource:///org/gnome/shell/ui/slider.js';

import {BasePage} from './base.js';
import {MediaCard} from '../ui/mediaCard.js';
import * as W from '../ui/widgets.js';
import {formatSpeed, weatherMood, weatherTint} from '../pure/format.js';

export class HomePage extends BasePage {
    constructor(ctx) {
        super(ctx, {vertical: false, cls: 'di-home'});
        const t = this.theme;
        const s = this.services;
        const c = s.controls;
        this._fa = this.settings.get_string('icon-pack') === 'fontawesome';

        // ================= Колонка 1: время, календарь, погода
        const col1 = W.vbox({style_class: 'di-col', width: 222});

        const clockCard = W.card(true, {cls: 'di-clock-card'});
        const timeRow = W.hbox({x_expand: true});
        this._time = W.label('', {cls: 'di-big-clock', expand: true});
        this._sec = W.label('', {cls: 'di-big-clock-sec di-mono', style: `color: ${t.faint};`});
        this._sec.y_align = Clutter.ActorAlign.END;
        W.add(timeRow, this._time, this._sec);
        this._date = W.label('', {cls: 'di-clock-date', style: `color: ${t.dim};`});
        this._cal = new W.MiniCalendar(t, {onTitleClick: () => ctx.extension.openCalendar()});
        W.add(clockCard, timeRow, this._date, this._cal.actor);

        this._weatherCard = W.button({cls: 'di-card di-weather-tile', onClick: () => ctx.expandedTab('weather')});
        const wb = W.hbox({x_expand: true});
        this._wEmoji = W.label('', {cls: 'di-weather-emoji'});
        this._wIcon = W.icon('weather-clear-symbolic', 26, 'padding-right: 12px;');
        this._wEmoji.visible = !this._fa;
        this._wIcon.visible = this._fa;
        const wTexts = W.vbox({y_align: Clutter.ActorAlign.CENTER, x_expand: true});
        this._wTemp = W.label('—', {cls: 'di-weather-temp'});
        this._wDesc = W.label('Загрузка погоды…', {cls: 'di-small', style: 'color: rgba(255,255,255,0.78);'});
        W.add(wTexts, this._wTemp, this._wDesc);
        this._wRange = W.label('', {cls: 'di-small di-mono', style: 'color: rgba(255,255,255,0.78);'});
        W.add(wb, this._wEmoji, this._wIcon, wTexts, this._wRange);
        this._weatherCard.set_child(wb);

        W.add(col1, clockCard, this._weatherCard);
        this._col1 = col1;

        // ================= Колонка 2: музыка, система, буфер, заметка
        const col2 = W.vbox({style_class: 'di-col', x_expand: true});
        this._media = new MediaCard(ctx, {artSize: 84});
        col2.add_child(this._media.actor);

        const tiles = W.hbox({style_class: 'di-tiles-row', x_expand: true});

        // Система: два кольца и сеть
        const sysCard = W.button({cls: 'di-card di-sys-tile', onClick: () => ctx.expandedTab('system'), expand: true});
        const sysBox = W.hbox({x_expand: true, style_class: 'di-sys-tile-box'});
        this._cpuRing = this._ring(sysBox, 'CPU', t.accent);
        this._ramRing = this._ring(sysBox, 'RAM', '#bf5af2');
        const netBox = W.vbox({y_align: Clutter.ActorAlign.CENTER, style_class: 'di-net-box', x_expand: true});
        this._netDown = this._netRow(netBox, 'fa:arrow-down', '#30d158');
        this._netUp = this._netRow(netBox, 'fa:arrow-up', '#64d2ff');
        this._temp = this._netRow(netBox, 'fa:temperature-half', '#ff9f0a');
        sysBox.add_child(netBox);
        sysCard.set_child(sysBox);

        // Последнее в буфере обмена
        this._clipCard = W.button({cls: 'di-card di-clip-tile', onClick: () => ctx.expandedTab('clipboard')});
        const cb = W.vbox({x_expand: true});
        const clipHead = W.hbox({style_class: 'di-tile-head'});
        W.add(clipHead, W.icon('fa:regular/clipboard', 11, `color: ${t.dim};`), W.label('Буфер обмена', {cls: 'di-tile-caption', style: `color: ${t.dim};`}));
        this._clipText = W.label('Пока пусто', {cls: 'di-small'});
        W.add(cb, clipHead, this._clipText);
        this._clipCard.set_child(cb);

        tiles.add_child(sysCard);
        col2.add_child(tiles);
        col1.add_child(this._clipCard);

        // Закреплённая (или последняя) заметка
        this._noteCard = W.button({cls: 'di-card di-note-tile', onClick: () => ctx.expandedTab('notes')});
        const nb = W.vbox({x_expand: true});
        const noteHead = W.hbox({style_class: 'di-tile-head'});
        this._noteIcon = W.icon('fa:note-sticky', 11);
        this._noteTitle = W.label('', {cls: 'di-small di-note-mini-title', expand: true});
        W.add(noteHead, this._noteIcon, this._noteTitle);
        this._noteText = W.label('', {cls: 'di-small', wrap: true, style: `color: ${t.dim};`});
        this._noteText.clutter_text.ellipsize = 3;
        W.add(nb, noteHead, this._noteText);
        this._noteCard.set_child(nb);
        col2.add_child(this._noteCard);

        // ================= Колонка 3: «Пункт управления»
        const col3 = W.vbox({style_class: 'di-col', width: 252});

        const tile = (icon, label, get, set) => {
            const b = W.toggleTile({
                icon, label, onClick: () => {
                    set(!get());
                    this.timers.timeout(120, () => this._updateControls());
                },
            });
            b._get = get;
            return b;
        };
        this._toggles = [
            tile('fa:circle-half-stroke', 'Тёмная тема', () => c.darkMode, v => (c.darkMode = v)),
            tile('night-light-symbolic', 'Ночной свет', () => c.nightLight, v => (c.nightLight = v)),
            tile('notifications-disabled-symbolic', 'Не беспокоить', () => c.dnd, v => (c.dnd = v)),
            tile('fa:mug-hot', 'Не засыпать', () => c.caffeine, v => (c.caffeine = v)),
            tile('microphone-sensitivity-muted-symbolic', 'Без микрофона', () => c.micMuted, () => c.toggleMic()),
            tile('view-conceal-symbolic', 'Приватный буфер', () => this.settings.get_boolean('clipboard-private'),
                v => this.settings.set_boolean('clipboard-private', v)),
        ];
        const toggles = W.grid(this._toggles, 2);
        toggles.add_style_class_name('di-toggles');

        const sliders = W.card(true, {cls: 'di-sliders'});
        this._sliders = sliders;
        this._volRow = W.hbox({x_expand: true, style_class: 'di-slider-row'});
        this._volIcon = W.iconButton(c.volumeIcon, () => c.toggleMute(), {cls: 'di-flat di-slider-icon', size: 14});
        this._vol = new Slider(c.volume);
        this._vol.x_expand = true;
        this._vol.connect('notify::value', () => {
            if (!this._syncing)
                c.volume = this._vol.value;
        });
        W.add(this._volRow, this._volIcon, this._vol);
        this._brRow = W.hbox({x_expand: true, style_class: 'di-slider-row'});
        this._br = new Slider(c.brightness);
        this._br.x_expand = true;
        this._br.connect('notify::value', () => {
            if (!this._syncing)
                c.brightness = this._br.value;
        });
        const brIcon = new St.Bin({style_class: 'di-slider-icon', child: W.icon('display-brightness-symbolic', 14)});
        W.add(this._brRow, brIcon, this._br);
        W.add(sliders, this._volRow, this._brRow);

        const actions = [
            ['camera-photo-symbolic', 'Скриншот', () => this._run(() => s.recorder.openScreenshotUI())],
            ['media-record-symbolic', 'Запись', () => this._run(() => s.recorder.toggle())],
            ['insert-text-symbolic', 'Текст', () => ctx.actions.ocr()],
            ['audio-input-microphone-symbolic', 'Голос', () => ctx.actions.voice()],
            ['color-select-symbolic', 'Пипетка', () => ctx.actions.pickColor()],
            ['view-app-grid-symbolic', 'Обзор', () => this._run(() => ctx.extension.toggleOverview())],
            ['emblem-system-symbolic', 'Сеть, звук', () => ctx.extension.openQuickSettings()],
            ['system-shutdown-symbolic', 'Питание', () => this._togglePower()],
        ];
        this._recBtn = null;
        const actionBtns = actions.map(([icon, label, fn]) => {
            const b = W.button({icon, label, vertical: true, iconSize: 15, cls: 'di-action', onClick: fn});
            b.accessible_name = label;
            if (icon === 'media-record-symbolic')
                this._recBtn = b;
            return b;
        });
        this._actionGrid = W.grid(actionBtns, 4);

        // Меню питания открывается на месте сетки действий
        this._powerRow = W.grid([
            ['system-lock-screen-symbolic', 'Блок.', () => this._run(() => c.power('lock'))],
            ['system-suspend-symbolic', 'Сон', () => this._run(() => c.power('suspend'))],
            ['system-log-out-symbolic', 'Выйти', () => this._run(() => c.power('logout'))],
            ['system-shutdown-symbolic', 'Выкл.', () => this._run(() => c.power('poweroff'))],
            ['go-previous-symbolic', 'Назад', () => this._togglePower()],
            ['system-reboot-symbolic', 'Перезагр.', () => this._run(() => c.power('restart'))],
        ].map(([icon, label, fn]) => {
            const b = W.button({icon, label, vertical: true, iconSize: 15, cls: 'di-action di-power-action', onClick: fn});
            b.accessible_name = label;
            return b;
        }), 3);
        this._powerRow.visible = false;

        // Быстрая заметка: напечатали, Enter — и она в «Заметках»
        this._quickNote = W.entry({
            hint: 'Быстрая заметка… (Enter)',
            cls: 'di-quick-note',
            primaryIcon: 'fa:note-sticky',
            onActivate: text => {
                const v = text.trim();
                if (!v)
                    return;
                s.notes.create(v);
                this._quickNote.text = '';
                this.toast('Заметка сохранена', {icon: 'fa:note-sticky', subtitle: v.slice(0, 60), duration: 1500});
            },
        });

        W.add(col3, toggles, sliders, this._actionGrid, this._powerRow, this._quickNote);
        W.add(this.actor, col1, col2, col3);

        this.subs.on(ctx.tick, 'second', () => this._updateClock());
        this.subs.on(s.weather, 'changed', () => this._updateWeather());
        this.subs.on(s.sysmon, 'updated', () => this._updateSys());
        this.subs.on(s.controls, 'changed', () => this._updateControls());
        this.subs.on(s.recorder, 'changed', () => this._updateControls());
        this.subs.connect(this.settings, 'changed::clipboard-private', () => this._updateControls());
        this.subs.on(s.clipboard, 'changed', () => this._updateClip());
        this.subs.on(s.notes, 'changed', () => this._updateNote());
        this.subs.on(s.notes, 'updated', () => this._updateNote());
        this._updateClip();
        this._updateNote();
        this._updateClock();
        this._updateWeather();
        this._updateSys();
        this._updateControls();
    }

    _ring(parent, name, color) {
        const box = W.vbox({style_class: 'di-ring-box', y_align: Clutter.ActorAlign.CENTER});
        const holder = new St.Widget({layout_manager: new Clutter.BinLayout(), width: 50, height: 50});
        const ring = new W.Ring({size: 50, color, thickness: 5, track: this.theme.light ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.1)'});
        const v = W.label('', {cls: 'di-ring-value di-mono'});
        v.x_align = Clutter.ActorAlign.CENTER;
        W.add(holder, ring, v);
        const l = W.label(name, {cls: 'di-tiny', style: `color: ${this.theme.dim}; text-align: center;`});
        l.x_align = Clutter.ActorAlign.CENTER;
        W.add(box, holder, l);
        parent.add_child(box);
        return {ring, v};
    }

    _netRow(parent, icon, color) {
        const row = W.hbox({style_class: 'di-net-row'});
        const l = W.label('', {cls: 'di-tiny di-mono'});
        W.add(row, W.icon(icon, 9, `color: ${color};`), l);
        parent.add_child(row);
        return {row, l};
    }

    focus() {
        this._quickNote.grab_key_focus();
    }

    _togglePower() {
        const show = !this._powerRow.visible;
        this._powerRow.visible = show;
        this._actionGrid.visible = !show;
        W.fadeIn(show ? this._powerRow : this._actionGrid, 180);
    }

    async _run(fn) {
        try {
            await fn();
        } catch (e) {
            this.toast('Ошибка', {icon: 'dialog-warning-symbolic', subtitle: e.message});
        }
    }

    _updateClock() {
        if (!this.visible && this._time.text)
            return;
        const now = GLib.DateTime.new_now_local();
        this._time.text = now.format(this.settings.get_string('clock-format')) ?? '';
        this._sec.text = now.format('%S') ?? '';
        this._date.text = now.format('%A, %-d %B') ?? '';
        this._cal.update();
    }

    _updateWeather() {
        const w = this.services.weather;
        const d = w.data;
        if (d) {
            this._wEmoji.text = d.emoji;
            W.setIcon(this._wIcon, d.icon);
            this._wIcon.style = `color: ${weatherTint(d.code, d.isDay)}; padding-right: 12px;`;
            this._wTemp.text = `${Math.round(d.temp)}${w.unitSymbol}`;
            this._wDesc.text = `${d.text}${w.location?.name ? ` · ${w.location.name}` : ''}`;
            const day = w.data.daily?.[0];
            this._wRange.text = day ? `${Math.round(day.max)}° / ${Math.round(day.min)}°` : '';
            const mood = weatherMood(d.code, d.isDay);
            for (const m of ['clear-day', 'clear-night', 'cloudy', 'fog', 'rain', 'snow', 'storm'])
                this._weatherCard.remove_style_class_name(`di-mood-${m}`);
            this._weatherCard.add_style_class_name(`di-mood-${mood}`);
        } else if (w.error) {
            this._wDesc.text = w.error;
        }
    }

    _updateSys() {
        if (!this.visible)
            return;
        const s = this.services.sysmon;
        this._cpuRing.ring.value = s.cpu;
        this._cpuRing.v.text = `${Math.round(s.cpu * 100)}`;
        this._ramRing.ring.value = s.mem.percent;
        this._ramRing.v.text = `${Math.round(s.mem.percent * 100)}`;
        this._netDown.l.text = formatSpeed(s.net.rx);
        this._netUp.l.text = formatSpeed(s.net.tx);
        this._temp.row.visible = s.temp !== null;
        if (s.temp !== null)
            this._temp.l.text = `${Math.round(s.temp)}°C`;
    }

    _updateClip() {
        const item = this.services.clipboard.items[0];
        if (!item) {
            this._clipText.text = 'Пока пусто — скопируйте что-нибудь';
            return;
        }
        if (item.type === 'text')
            this._clipText.text = item.text.replace(/\s+/g, ' ').trim().slice(0, 160);
        else if (item.type === 'image')
            this._clipText.text = 'Изображение';
        else
            this._clipText.text = `Файлы: ${item.uris?.length ?? 0}`;
    }

    _updateNote() {
        const notes = this.services.notes;
        const n = notes.sorted[0];
        this._noteCard.visible = !!n;
        if (!n)
            return;
        W.setIcon(this._noteIcon, n.pinned ? 'view-pin-symbolic' : 'fa:note-sticky');
        this._noteIcon.style = `color: ${n.color};`;
        this._noteTitle.text = notes.title(n);
        this._noteTitle.style = 'font-weight: 700;';
        const body = n.text.split('\n').slice(1).join(' ').replace(/\s+/g, ' ').trim();
        this._noteText.text = body.slice(0, 200) || 'Нажмите, чтобы открыть заметки';
    }

    _updateControls() {
        const c = this.services.controls;
        this._syncing = true;
        for (const b of this._toggles)
            W.setTile(b, this.theme, !!b._get());
        this._volRow.visible = c.hasVolume;
        this._vol.value = c.volume;
        W.setIcon(this._volIcon._icon, c.volumeIcon);
        this._brRow.visible = c.hasBrightness;
        this._sliders.visible = c.hasVolume || c.hasBrightness;
        if (c.hasBrightness)
            this._br.value = c.brightness;
        if (this._recBtn) {
            const rec = this.services.recorder.recording;
            this._recBtn._label.text = rec ? 'Стоп' : 'Запись';
            this._recBtn.style = rec ? `background-color: ${this.theme.danger}; color: #fff;` : '';
        }
        this._syncing = false;
    }

    onShow() {
        super.onShow();
        this._media.setActive(true);
        this._cal.reset();
        this._updateClock();
        this._updateSys();
        this._updateControls();
    }

    onHide() {
        super.onHide();
        this._media.setActive(false);
        if (this._powerRow.visible)
            this._togglePower();
    }

    destroy() {
        this._media.destroy();
        super.destroy();
    }
}
