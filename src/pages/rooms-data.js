/* Home Assistant's frontend registries are already scoped to this user.
   Resolve the area of an entity before inheriting the area of its device. */
import { bad, isEnt } from '../util.js';

const list = (v) => Array.isArray(v) ? v : v ? [v] : [];
const domains = {
  lights: ['light'], covers: ['cover'], climate: ['climate'], heating: ['climate'],
  openings: ['binary_sensor'], presence: ['binary_sensor'], media: ['media_player'],
  temperature: ['sensor'], humidity: ['sensor'],
};
const valid = (key, id) => isEnt(id) && domains[key].includes(id.split('.')[0]);
const blindTypes = ['blind', 'curtain', 'shade', 'shutter', 'awning'];
const roomName = (s) => String(s || '').trim().toLowerCase();

function category(id, attrs) {
  switch (id.split('.')[0]) {
    case 'light': return 'lights';
    case 'cover': return blindTypes.includes(attrs.device_class) ? 'covers' : '';
    case 'media_player': return 'media';
    case 'climate': return list(attrs.hvac_modes).some(m => ['cool', 'heat_cool', 'dry', 'fan_only'].includes(m)) ? 'climate' : 'heating';
    case 'sensor': return ['temperature', 'humidity'].includes(attrs.device_class) ? attrs.device_class : '';
    case 'binary_sensor':
      if (['occupancy', 'motion', 'presence'].includes(attrs.device_class)) return 'presence';
      if (['door', 'window', 'opening'].includes(attrs.device_class)) return 'openings';
  }
  return '';
}

export function roomsAvailable(c, hass) {
  const r = c.rooms;
  return !!(r?.enabled && (r.items?.length || (r.auto && Object.keys(hass?.areas || {}).length) ||
    c.home.house?.floors?.some(f => f?.rooms?.some(p => p && (r.include_plan || p.area || p.climate)))));
}

// Home Assistant replaces its registry objects after edits. Cache just the area
// index across state updates, never a state value or device capability.
const indexes = new WeakMap();
function areaIndex(registry, devices) {
  const cached = indexes.get(registry);
  if (cached?.devices === devices) return cached.entries;
  const entries = [];
  for (const [id, e] of Object.entries(registry)) {
    if (!e || e.hidden || e.disabled_by || e.entity_category) continue;
    const area = e.area_id || devices[e.device_id]?.area_id;
    if (area && /^(light|cover|sensor|binary_sensor|climate|media_player)\./.test(id)) entries.push([id, 'area:' + area]);
  }
  indexes.set(registry, { devices, entries });
  return entries;
}

export function roomList(c, hass = {}) {
  const cfg = c.rooms, areas = hass.areas || {}, devices = hass.devices || {};
  const states = hass.states || {}, registry = hass.entities || {};
  const map = new Map(), floors = hass.floors || {};
  function add(key, areaId, item = {}) {
    const area = areas[areaId] || {}, floor = floors[area.floor_id];
    const room = map.get(key) || { key, areaId, name: area.name || areaId, floor: floor?.name || '',
      level: floor?.level, icon: area.icon, ...Object.fromEntries(Object.keys(domains).map(k => [k, []])) };
    for (const k of ['name', 'floor', 'type', 'room_image', 'picture']) if (item[k]) room[k] = item[k];
    if (item.room_image && !item.picture) delete room.picture;
    if (item.picture && !item.room_image) delete room.room_image;
    if (item.hidden != null) room.hidden = item.hidden;
    for (const k of Object.keys(domains)) {
      if (item[k] != null) room[k] = [...new Set(list(item[k]).filter(id => valid(k, id)))];
    }
    map.set(key, room);
  }
  if (cfg.auto) for (const id of Object.keys(areas)) add('area:' + id, id);
  list(c.home.house?.floors).forEach((floor, i) => list(floor?.rooms).forEach((r, j) => {
    if (!r?.name && !r?.area) return;
    if (!cfg.include_plan && !r.area && !r.climate) return;
    const matches = Object.keys(areas).filter(id => roomName(areas[id].name) === roomName(r.name));
    const area = r.area || (matches.length === 1 ? matches[0] : '');
    add(area ? 'area:' + area : 'plan:' + i + ':' + j, area, { floor: floor.name, ...r });
  }));
  list(cfg.items).forEach((r, i) => {
    if (r?.area || r?.name) add(r.area ? 'area:' + r.area : 'manual:' + i, r.area, r);
  });

  // One pass over registry entries irrespective of the number of rooms.
  const detected = new Map();
  for (const [id, key] of areaIndex(registry, devices)) {
    if (!states[id] || !map.has(key)) continue;
    const k = category(id, states[id].attributes || {});
    if (!k || !valid(k, id)) continue;
    if (!detected.has(key)) detected.set(key, {});
    const groups = detected.get(key);
    (groups[k] ||= []).push(id);
  }
  const rooms = [...map.values()].filter(r => !r.hidden);
  for (const r of rooms) {
    const area = areas[r.areaId] || {}, found = detected.get(r.key) || {};
    const explicit = [...r.climate, ...r.heating];
    for (const k of Object.keys(domains)) {
      if (r[k].length) continue;
      const preferred = area[(k === 'presence' ? 'occupancy' : k) + '_entity_id'];
      if (valid(k, preferred) && states[preferred] && !registry[preferred]?.hidden) r[k] = [preferred];
      else r[k] = (found[k] || []).filter(id => !explicit.includes(id)).sort();
    }
    r.heating = r.heating.filter(id => !r.climate.includes(id));
  }
  const level = new Map(rooms.filter(r => r.level != null).map(r => [r.floor, r.level]));
  return rooms.sort((a, b) => (level.get(a.floor) ?? Infinity) - (level.get(b.floor) ?? Infinity) ||
    (a.floor || '').localeCompare(b.floor || '') || a.name.localeCompare(b.name, undefined, { numeric: true }));
}

export const live = (state) => !!state && !bad(state.state);
export const supports = (a, bit) => a.supported_features == null || !!(a.supported_features & bit);
export function targetFor(state, change, pending) {
  if (!live(state)) return null;
  const a = state.attributes || {};
  if (!supports(a, 1) || !Number.isFinite(a.temperature)) return null;
  const step = a.target_temp_step > 0 ? +a.target_temp_step : 0.5;
  const current = pending ?? a.temperature;
  const next = Math.min(a.max_temp ?? 100, Math.max(a.min_temp ?? -100, current + change * step));
  return Math.round(next * 100) / 100;
}

export function roomReading(room, states, kind) {
  const sensor = room[kind].map(id => states[id]).find(s => live(s) && Number.isFinite(parseFloat(s.state)));
  if (sensor) return { value: parseFloat(sensor.state), unit: sensor.attributes?.unit_of_measurement };
  const key = 'current_' + kind;
  for (const id of [...room.climate, ...room.heating]) {
    if (live(states[id]) && Number.isFinite(states[id].attributes?.[key])) return { value: states[id].attributes[key] };
  }
  return null;
}
