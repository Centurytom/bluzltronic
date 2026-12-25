import { GERMAN } from '../locale.js';
import { roomLabel } from '../strings.js';
import { registerPage } from '../core.js';
import { esc, icon } from '../util.js';
import { updatePresence } from './room-presence.js';
import { live, resolveRooms, roomReading, roomsAvailable, supports, targetFor } from './rooms-data.js';
import { mountArt, roomArt } from '../room-images/view.js';
import { ROOMS_CSS } from './rooms-style.js';

const EN = {
  title: 'Rooms', all: 'Overview', choose: 'Select room', other: 'Other rooms',
  climate: 'Air conditioning', heating: 'Heating', lights: 'Lights', covers: 'Blinds',
  openings: 'Doors & windows', presence: 'Presence', media: 'Media', empty: 'No room devices assigned',
  here: 'Occupied', away: 'Vacant', open: 'Open', closed: 'Closed', offline: 'Unavailable',
  off: 'Off', on: 'On', cool: 'Cool', heat: 'Heat', heat_cool: 'Heat / cool', auto: 'Auto',
  dry: 'Dry', fan_only: 'Fan only', mode: 'Mode', fan: 'Fan', now: 'Now', target: 'Target',
  up: 'Open', down: 'Close', stop: 'Stop', toggle: 'Toggle', play: 'Play', pause: 'Pause',
  error: 'Could not change device. Check Home Assistant.', detail: 'Details',
};
const DE = {
  title: 'Räume', all: 'Übersicht', choose: 'Raumwahl', other: 'Weitere Räume',
  climate: 'Klimaanlage', heating: 'Heizung', lights: 'Licht', covers: 'Beschattung',
  openings: 'Türen & Fenster', presence: 'Anwesenheit', media: 'Medien', empty: 'Keine Geräte zugeordnet',
  here: 'Belegt', away: 'Frei', open: 'Offen', closed: 'Geschlossen', offline: 'Nicht verfügbar',
  off: 'Aus', on: 'Ein', cool: 'Kühlen', heat: 'Heizen', heat_cool: 'Heizen / Kühlen', auto: 'Automatik',
  dry: 'Entfeuchten', fan_only: 'Lüften', mode: 'Betriebsart', fan: 'Lüfter', now: 'Aktuell', target: 'Sollwert',
  up: 'Öffnen', down: 'Schließen', stop: 'Stopp', toggle: 'Schalten', play: 'Wiedergabe', pause: 'Pause',
  error: 'Änderung fehlgeschlagen. Bitte Home Assistant prüfen.', detail: 'Details',
  idle: 'Bereit', playing: 'Wiedergabe', paused: 'Pausiert', standby: 'Standby',
  low: 'Niedrig', medium: 'Mittel', high: 'Hoch', opening: 'Öffnet', closing: 'Schließt',
};
const words = () => GERMAN ? DE : EN;
const symbols = { climate: 'snow', heating: 'thermo', lights: 'bulb', covers: 'blinds', openings: 'win', presence: 'user', media: 'music' };
const display = (t, value) => Object.prototype.hasOwnProperty.call(t, value) ? t[value] : String(value ?? '–').replaceAll('_', ' ');
const tempUnit = s => s.hass.config?.unit_system?.temperature || '°C';
const number = (s, n) => n.toLocaleString(s.lang(), { maximumFractionDigits: 2 });
const current = (s, r, k) => r[k].filter(id => live(s.st(id)));
const active = (s, r, k) => k === 'presence' ? Number(r.occupied === true) : current(s, r, k).filter(id => !['off', 'closed', 'standby', 'idle', 'paused'].includes(s.sv(id))).length;
const roomIcon = r => {
  if (r.icon && /^mdi:[a-z0-9-]+$/.test(r.icon) && customElements.get('ha-icon')) return `<ha-icon icon="${r.icon}"></ha-icon>`;
  const name = (r.type || '') + ' ' + r.name;
  return icon(/kitchen|küche/i.test(name) ? 'cook' : /living|wohn/i.test(name) ? 'sofa' :
    /bath|bad/i.test(name) ? 'drop' : /hall|flur|eingang/i.test(name) ? 'door' :
    /bedroom|schlaf|gäste/i.test(name) ? 'bed' : /büro|office|arbeit/i.test(name) ? 'desk' :
    /garden|garten|terrasse/i.test(name) ? 'sun' : /utility|wasch/i.test(name) ? 'washer' : 'home');
};

function readings(s, r) {
  const temp = roomReading(r, s.hass.states, 'temperature'), hum = roomReading(r, s.hass.states, 'humidity');
  const val = temp ? `<span class="rmValue">${number(s, temp.value)}${esc(temp.unit || tempUnit(s))}</span>` : '';
  const wet = hum ? `<span class="rmMoist">${icon('drop')}${number(s, hum.value)}%</span>` : '';
  if (!val && !wet && (r.temperature.length || r.humidity.length)) return '<span class="rmSub">' + words(s).offline + '</span>';
  return val || wet ? `<span class="rmReadings">${val}${wet}</span>` : '';
}

function facts(s, r, detail) {
  const t = words(s), badges = [];
  for (const k of ['presence', 'lights', 'openings', 'climate', 'heating', 'covers', 'media']) {
    if (!r[k].length) continue;
    const count = active(s, r, k), online = current(s, r, k).length;
    const warn = k === 'openings' && count;
    const text = k === 'presence' ? r.occupied == null ? t.offline : count ? t.here : t.away : !online ? '–' :
      k === 'climate' && r[k].length === 1 ? display(t, s.sv(r[k][0])) : `${count}/${r[k].length}`;
    const label = t[k] + ' · ' + (online ? text : t.offline);
    badges.push(`<span class="rmBadge ${k === 'presence' ? 'rmPresence ' : ''}${warn ? 'rmWarn' : count ? 'rmOn' : ''}" aria-label="${esc(label)}" title="${esc(label)}">${icon(symbols[k])}${detail && k !== 'presence' ? t[k] + ' ' : ''}${esc(text)}</span>`);
  }
  return `<span class="rmFacts">${badges.join('') || (!r.temperature.length && !r.humidity.length ? t.empty : '')}</span>`;
}

function overview(s, rooms) {
  const t = words(s);
  let floor;
  const hasFloors = rooms.some(x => x.floor);
  return rooms.map((r, i) => {
    const art = roomArt(r) || `<span class="rmIcon ${active(s, r, 'presence') ? 'rmOn' : ''}">${roomIcon(r)}</span>`;
    const start = i === 0 || floor !== r.floor;
    floor = r.floor;
    const heading = floor || (hasFloors ? t.other : '');
    return (start ? (i ? '</div>' : '') + (heading ? `<h3 class="rmFloor">${esc(heading)}</h3>` : '') + '<div class="rmGrid">' : '') +
      `<button type="button" class="rmTile glass" data-room="${esc(r.key)}">
       <span class="rmRow"><strong>${esc(roomLabel(r.name))}</strong><span class="rmGo"></span></span>
       <span class="rmRow rmPreview">${art}${readings(s, r)}</span>${facts(s, r, false)}</button>`;
  }).join('') + (rooms.length ? '</div>' : '');
}

function device(s, k, id, holding) {
  const t = words(s), st = s.st(id), a = st?.attributes || {}, ok = live(st), name = s.name(id);
  const hvac = k === 'climate' || k === 'heating', on = st?.state === 'on';
  const unit = esc(tempUnit(s));
  const attr = (action, label) => `data-op="${action}" data-id="${esc(id)}" aria-label="${esc(label + ' · ' + name)}"`;
  const round = (op, sym, label, disabled = false, lit = false) =>
    `<button type="button" class="rmRound ${lit ? 'rmOn' : ''}" ${attr(op, label)} title="${esc(label)}" ${!ok || disabled ? 'disabled' : ''}>${icon(sym)}</button>`;
  const dropdown = (op, label, options, value) => !ok || !Array.isArray(options) || !options.length ? '' :
    `<label>${label}<select ${attr(op, label)}>${options.includes(value) ? '' : '<option disabled selected>–</option>'}${options.map(v =>
      `<option value="${esc(v)}" ${value === v ? 'selected' : ''}>${esc(display(t, v))}</option>`).join('')}</select></label>`;
  let status = !ok ? t.offline : k === 'openings' ? (on ? t.open : t.closed) :
    k === 'presence' ? (on ? t.here : holding ? t.off : t.away) : display(t, st.state);
  let controls = '', extra = '';
  if (k === 'lights') controls = round('toggle', 'bulb', t.toggle, false, on);
  if (k === 'covers') {
    if (a.supported_features & 1) controls += round('open_cover', 'up', t.up, st.state === 'open' && a.current_position === 100);
    if (a.supported_features & 8) controls += round('stop_cover', 'close', t.stop);
    if (a.supported_features & 2) controls += round('close_cover', 'down', t.down, st.state === 'closed');
  }
  if (k === 'media') {
    if (a.media_title && ok) status += ' · ' + a.media_title;
    const playing = st?.state === 'playing';
    if (a.supported_features & (playing ? 1 : 16384)) controls = round(playing ? 'media_pause' : 'media_play', playing ? 'pause' : 'play', playing ? t.pause : t.play);
  }
  if (hvac && ok) {
    if (Number.isFinite(a.current_temperature)) status += ' · ' + t.now + ' ' + number(s, a.current_temperature) + tempUnit(s);
    controls = round('info', 'sliders', t.detail);
    const target = targetFor(st, 0, s.ov('room:' + id, a.temperature));
    if (target != null) {
      extra = `<div class="rmSet">${round('minus', 'minus', t.target + ' −', target <= a.min_temp)}
        <span aria-label="${t.target}">${number(s, target)}${unit}</span>
        ${round('plus', 'plus', t.target + ' +', target >= a.max_temp)}</div>`;
    }
    const modes = dropdown('mode', t.mode, a.hvac_modes, st.state);
    const fans = supports(a, 8) ? dropdown('fan', t.fan, a.fan_modes, a.fan_mode) : '';
    if (modes || fans) extra += `<div class="rmSelects">${modes}${fans}</div>`;
  }
  return `<div class="rmDevice"><div class="rmRow"><button type="button" class="rmInfo" ${attr('info', t.detail)}>
    ${esc(name)}<small>${esc(status)}</small></button>${controls ? `<div class="rmActions">${controls}</div>` : ''}</div>${extra}</div>`;
}

function detail(s, r) {
  const t = words(s);
  return `<div class="rmSummary glass">${roomArt(r)}<div class="rmIntro">${readings(s, r)}${facts(s, r, true)}</div></div>
    <div class="rmDetail">${Object.keys(symbols).filter(k => r[k].length).map(k =>
      `<section class="rmGroup glass"><h3>${icon(symbols[k])}${t[k]}</h3>${r[k].map(id => device(s, k, id, r.holding)).join('')}</section>`
    ).join('')}</div>`;
}

/* Keep controls mounted while readings change, especially an open native select. */
function patch(node, next) {
  if (node.isEqualNode(next)) return;
  // An illustration's shadow root cannot be removed if the same slot becomes an icon.
  if (node.nodeName !== next.nodeName || (node.shadowRoot && node.classList.contains('rmArt') && !next.classList.contains('rmArt'))) {
    node.replaceWith(next);
    return;
  }
  if (node.nodeType === 3) { node.nodeValue = next.nodeValue; return; }
  for (const a of [...node.attributes]) if (!next.hasAttribute(a.name)) node.removeAttribute(a.name);
  for (const a of next.attributes) if (node.getAttribute(a.name) !== a.value) node.setAttribute(a.name, a.value);
  const old = [...node.childNodes], fresh = [...next.childNodes];
  fresh.forEach((v, i) => old[i] ? patch(old[i], v) : node.appendChild(v));
  old.slice(fresh.length).forEach(n => n.remove());
  if (node.tagName === 'SELECT' && node.getRootNode().activeElement !== node) {
    node.selectedIndex = [...node.options].findIndex(o => o.defaultSelected);
  }
}

const commands = {
  toggle: 'light', open_cover: 'cover', stop_cover: 'cover', close_cover: 'cover',
  media_play: 'media_player', media_pause: 'media_player',
};

async function operate(s, control) {
  const ui = s._rooms, { id, op } = control.dataset;
  if (op === 'info') return s.moreInfo(id);
  const st = s.st(id);
  if (!live(st) || control.disabled || s._page !== 'rooms') return;
  const a = st.attributes, data = { entity_id: id }, domain = id.split('.')[0];
  const send = async (service, args) => {
    try {
      await s.call(domain, service, { ...data, ...args });
    } catch {
      delete s._ov['room:' + id];
      if (s._rooms === ui && ui.body.querySelector('[data-id="' + id + '"]')) {
        ui.error.textContent = words(s).error;
        if (control.tagName === 'SELECT') control.value = op === 'mode' ? st.state : a.fan_mode;
        ui.html = null;
        s._renderRooms();
      }
    }
  };
  ui.error.textContent = '';
  if (commands[op] === domain) return send(op);
  if (domain !== 'climate') return;
  if (op === 'mode' && a.hvac_modes?.includes(control.value)) return send('set_hvac_mode', { hvac_mode: control.value });
  if (op === 'fan' && a.fan_modes?.includes(control.value)) return send('set_fan_mode', { fan_mode: control.value });
  if (op !== 'plus' && op !== 'minus') return;
  const key = 'room:' + id;
  const target = targetFor(st, op === 'plus' ? 1 : -1, s.ov(key, a.temperature));
  if (target == null) return;
  s.override(key, target);
  s._renderRooms();
  s.debounce(key, 350, () => {
    if (s._rooms === ui && live(s.st(id))) send('set_temperature', { temperature: target });
  });
  s.debounce(key + ':refresh', 2050, () => { if (s._page === 'rooms') s._renderRooms(); });
}

function choices(s, rooms) {
  const ui = s._rooms, t = words(s);
  function choice(key, name, glyph) {
    const selected = s._page === 'rooms' && ui.key === key;
    return `<button type="button" data-room="${esc(key)}" ${selected ? 'aria-current="page"' : ''}>
      ${glyph}<span>${esc(name)}</span>${selected ? icon('check') : ''}</button>`;
  }
  let floor;
  return choice('', t.all, icon('rooms')) + rooms.map(r => {
    const heading = floor !== r.floor && (r.floor || floor) ? `<strong>${esc(r.floor || t.other)}</strong>` : '';
    floor = r.floor;
    return heading + choice(r.key, roomLabel(r.name), roomIcon(r));
  }).join('');
}

const Rooms = {
  _syncRoomPresence() {
    this._roomState = resolveRooms(this._c, this.hass);
    const { history, next } = updatePresence(this._roomState.profiles, this.hass.states || {}, this._presenceHistory);
    this._presenceHistory = history;
    if (this._presenceDue === next) return;
    clearTimeout(this._presenceTimer);
    this._presenceDue = next;
    if (Number.isFinite(next)) this._presenceTimer = setTimeout(() => {
      this._presenceDue = null;
      if (this._built) this._update();
    }, Math.max(0, next - Date.now()));
  },
  _closeRooms(restore = false) {
    const ui = this._rooms;
    if (!ui?.anchor) return;
    const a = ui.anchor;
    a.setAttribute('aria-expanded', 'false');
    ui.anchor = null;
    ui.menu.hidden = true;
    document.removeEventListener('pointerdown', ui.outside, true);
    document.removeEventListener('keydown', ui.keys, true);
    document.removeEventListener('focusin', ui.outside, true);
    if (restore) a.focus({ preventScroll: true });
  },
  _openRooms(anchor) {
    const ui = this._rooms;
    if (!ui) return;
    if (ui.anchor === anchor) return this._closeRooms(true);
    this._closeRooms();
    if (anchor.closest('#moreG')) {
      this._phoneMore(false);
      anchor = this.$('tabs').querySelector('[data-more]');
    }
    const menu = ui.menu, screen = this.$('screen');
    const rooms = this._roomState?.rooms || [];
    menu.innerHTML = choices(this, rooms);
    menu.setAttribute('aria-label', words(this).choose);
    menu.hidden = false;
    ui.anchor = anchor;
    anchor.setAttribute('aria-expanded', 'true');
    const rect = screen.getBoundingClientRect(), pos = anchor.getBoundingClientRect();
    const scale = rect.width / screen.offsetWidth || 1;
    const header = anchor === ui.pick;
    menu.style.top = Math.min(780 - menu.offsetHeight, ((header ? pos.bottom : pos.top) - rect.top) / scale + (header ? 6 : 0)) + 'px';
    menu.style.left = !this._phone && header ? 'auto' : '';
    menu.style.right = !this._phone && header ? '26px' : '';
    document.addEventListener('pointerdown', ui.outside, true);
    document.addEventListener('keydown', ui.keys, true);
    document.addEventListener('focusin', ui.outside, true);
    const focus = menu.querySelector('[aria-current]') || menu.querySelector('button');
    focus.focus({ preventScroll: true });
    menu.scrollTop = Math.max(0, focus.offsetTop - menu.clientHeight / 2);
  },
  _selectRoom(key) {
    const ui = this._rooms;
    ui.key = key;
    ui.error.textContent = '';
    this._setPage('rooms');
    (this._phone ? this.$('pages') : ui.body).scrollTop = 0;
    ui.title.focus({ preventScroll: true });
  },
  _renderRooms() {
    const ui = this._rooms, rooms = this._roomState?.rooms || [];
    const t = words(this), r = rooms.find(x => x.key === ui.key);
    if (!r) ui.key = '';
    ui.title.textContent = r ? roomLabel(r.name) : t.title;
    ui.title.title = ui.title.textContent;
    ui.sub.textContent = r ? r.floor || '' : '';
    ui.back.classList.toggle('hide', !r);
    ui.back.setAttribute('aria-label', t.all);
    ui.back.title = t.all;
    ui.pick.textContent = t.choose;
    const html = r ? detail(this, r) : rooms.length ? overview(this, rooms) : `<p>${t.empty}</p>`;
    if (html !== ui.html) {
      const next = ui.body.cloneNode(false);
      next.innerHTML = html;
      patch(ui.body, next);
      mountArt(ui.body, this.hass);
      ui.html = html;
    }
  },
};

registerPage({
  key: 'rooms', icon: 'rooms', menu: 'roomMenu', css: ROOMS_CSS, methods: Rooms,
  label() { return words(this).title; },
  enabled(c) { return roomsAvailable(c, this.hass); },
  open(el) { this._openRooms(el); },
  init() {
    const page = document.createElement('div'), menu = document.createElement('div');
    page.id = 'pgRooms';
    page.innerHTML = `<div class="rmTop">
      <button type="button" class="rmRound hide">${icon('rooms')}</button>
      <div class="rmTitle"><h2 tabindex="-1"></h2><p class="rmSub"></p></div>
      <button type="button" class="rmPick" aria-controls="roomMenu" aria-expanded="false"></button></div>
      <div class="rmError rmWarn" role="status"></div><div class="rmBody"></div>`;
    menu.id = 'roomMenu'; menu.className = 'glass'; menu.hidden = true;
    menu.setAttribute('role', 'group');
    this.$('screen').appendChild(menu);
    const el = q => page.querySelector(q);
    const ui = this._rooms = { menu, key: '', title: el('h2'), sub: el('.rmSub'), back: el('.rmRound'),
      pick: el('.rmPick'), body: el('.rmBody'), error: el('.rmError') };
    ui.pick.onclick = () => this._openRooms(ui.pick);
    ui.back.onclick = () => this._selectRoom('');
    ui.outside = e => {
      if (!e.composedPath().includes(menu) && !e.composedPath().includes(ui.anchor)) this._closeRooms();
    };
    ui.keys = e => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return this._closeRooms(true); }
      if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
      e.preventDefault();
      const buttons = [...menu.querySelectorAll('button')], i = buttons.indexOf(this.shadowRoot.activeElement);
      const n = e.key === 'Home' ? 0 : e.key === 'End' ? buttons.length - 1 : (i + (e.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length;
      buttons[n].focus();
    };
    const click = e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-room')) this._selectRoom(b.dataset.room);
      else if (b.dataset.op) operate(this, b);
    };
    menu.addEventListener('click', click);
    ui.body.addEventListener('click', click);
    ui.body.addEventListener('change', e => { if (e.target.matches('select[data-op]')) operate(this, e.target); });
    return page;
  },
  update() { this._renderRooms(); },
  leave() { this._rooms.key = ''; this._rooms.error.textContent = ''; },
  stop() { this._closeRooms(); this._rooms.menu.remove(); this._rooms = null; },
});
