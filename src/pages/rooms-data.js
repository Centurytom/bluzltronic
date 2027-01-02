/* Home Assistant's frontend registries are already scoped to this user.
   Resolve the area of an entity before inheriting the area of its device. */
import { bad, isEnt } from '../util.js';

const list = (v) => Array.isArray(v) ? v : v ? [v] : [];
const domains = {
  lights: ['light'], covers: ['cover'], climate: ['climate'], heating: ['climate'],
  openings: ['binary_sensor'], presence: ['binary_sensor', 'input_boolean'], media: ['media_player'],
  temperature: ['sensor'], humidity: ['sensor'],
};
const valid = (key, id) => isEnt(id) && (key === 'temperature' || domains[key].includes(id.split('.')[0]));
const blindTypes = ['blind', 'curtain', 'shade', 'shutter', 'awning'];
const roomName = (s) => String(s || '').trim().toLowerCase();
const labelKey = name => /^(wohnzimmer|living[ _-]?room)$/.test(roomName(name)) ? 'wohnzimmer' : roomName(name);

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

const unique = (rows, match) => {
  const found = rows.filter(match);
  return found.length === 1 ? found[0] : undefined;
};
// The example plan uses "Living room" even on a German HA installation.
const isLiving = r => r.type === 'living' || /^(wohnzimmer|living[ _-]?room)$/i.test(r.name);
const sensors = value => [...new Set(list(value).filter(id => valid('presence', id)))];

// Keep the original plan object as the link to the drawing, even when floors
// are filtered or mirrored. A room can be on the plan without being in the menu.
export function resolveRooms(c, hass = {}) {
  const cfg = c.rooms, areas = hass.areas || {}, devices = hass.devices || {};
  const states = hass.states || {}, registry = hass.entities || {};
  const map = new Map(), floors = hass.floors || {}, plan = new Map(), explicitPresence = new Set();
  function add(key, areaId, item = {}) {
    const area = areas[areaId] || {}, floor = floors[area.floor_id];
    const room = map.get(key) || { key, areaId, name: area.name || areaId, floor: floor?.name || '',
      level: floor?.level, icon: area.icon, ...Object.fromEntries(Object.keys(domains).map(k => [k, []])) };
    for (const k of ['name', 'floor', 'type', 'icon', 'room_image', 'picture']) if (item[k]) room[k] = item[k];
    if (item.room_image && !item.picture) delete room.picture;
    if (item.picture && !item.room_image) delete room.room_image;
    if (item.hidden != null) room.hidden = item.hidden;
    for (const k of Object.keys(domains)) {
      if (item[k] != null) room[k] = [...new Set(list(item[k]).filter(id => valid(k, id)))];
    }
    if (item.presence_minutes != null) room.presence_minutes = item.presence_minutes;
    if (item.presence != null && room.presence.length) explicitPresence.add(room);
    map.set(key, room);
    return room;
  }
  if (cfg.auto) for (const id of Object.keys(areas)) add('area:' + id, id);
  const plans = list(c.home.house?.floors);
  const sources = plans.flatMap(f => list(f?.rooms)).filter(r => r?.name || r?.area);
  const oneLiving = unique(sources, isLiving);
  const livingArea = oneLiving && unique(Object.keys(areas), id => isLiving(areas[id]));
  plans.forEach((floor, i) => list(floor?.rooms).forEach((r, j) => {
    if (!r?.name && !r?.area) return;
    if (!cfg.include_plan && !r.area && !r.climate) { plan.set(r, null); return; }
    const matches = Object.keys(areas).filter(id => roomName(areas[id].name) === roomName(r.name));
    const area = r.area || (matches.length === 1 ? matches[0] : r === oneLiving && livingArea || '');
    plan.set(r, add(area ? 'area:' + area : 'plan:' + i + ':' + j, area, { floor: floor.name, ...r }));
  }));
  list(cfg.items).forEach((r, i) => {
    if (!r?.area && !r?.name) return;
    const linked = !r.area && unique(sources, p => roomName(p.name) === roomName(r.name));
    const key = r.area ? 'area:' + r.area : plan.get(linked)?.key || 'manual:' + i;
    const room = add(key, r.area || map.get(key)?.areaId, r);
    if (linked) plan.set(linked, room);
  });

  // Remember deliberate assignments separately from auto-detected area sensors.
  const chosen = new Map([...map.values()].map(r => [r, r.temperature]));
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
  rooms.sort((a, b) => (level.get(a.floor) ?? Infinity) - (level.get(b.floor) ?? Infinity) ||
    (a.floor || '').localeCompare(b.floor || '') || a.name.localeCompare(b.name, undefined, { numeric: true }));
  const profiles = new Set(rooms);
  for (const [source, linked] of plan) {
    // An unlinked plan room may inherit from one unambiguous area of the same name.
    const match = linked || (unique(sources, p => roomName(p.name) === roomName(source.name)) &&
      unique(rooms, r => roomName(r.name) === roomName(source.name))) ||
      (oneLiving === source && unique(rooms, isLiving));
    const profile = match || { name: source.name, type: source.type, presence: [] };
    const ids = sensors(source.presence);
    if (ids.length && !explicitPresence.has(profile)) {
      profile.presence = ids;
      explicitPresence.add(profile);
    }
    profile.presence_minutes ??= source.presence_minutes;
    plan.set(source, profile);
    profiles.add(profile);
  }
  // Existing media dashboards keep working without a second sensor assignment.
  const legacy = c.living || {}, candidates = [...profiles];
  const living = (legacy.area ? unique(candidates, r => r.areaId === legacy.area) :
    (legacy.title && unique(candidates, r => roomName(r.name) === roomName(legacy.title))) ||
    unique(candidates, isLiving)) ||
    { presence: [] };
  if (!explicitPresence.has(living) && sensors(legacy.presence).length) living.presence = sensors(legacy.presence);
  living.presence_minutes ??= legacy.presence_minutes;
  profiles.add(living);
  const panel = c.home.room_panel;
  const panelRoom = (panel?.title ? unique(candidates, r => roomName(r.name) === roomName(panel.title)) ||
    (isLiving({name: panel.title}) ? unique(candidates, isLiving) : undefined) : undefined) ??
    (isEnt(panel?.motion) ? unique(candidates, r => r.presence.includes(panel.motion)) : undefined);
  // Bind by room identity first. Never guess which of two identically named rooms a dial belongs to.
  const sourceFor = new Map([...plan].map(([source, profile]) => [profile, source]));
  const byName = new Map();
  for (const profile of profiles) {
    for (const name of [profile.name, sourceFor.get(profile)?.name]) {
      const key = labelKey(name);
      if (key && byName.get(key) !== profile) byName.set(key, byName.has(key) ? null : profile);
    }
  }
  const manual = new Map(), thermostats = new Map();
  for (const item of list(c.climate?.rooms)) {
    const profile = byName.get(labelKey(item?.name));
    if (profile && isEnt(item.temperature) && !manual.has(profile)) manual.set(profile, item);
  }
  for (const dial of list(c.climate?.thermostats)) {
    if (!isEnt(dial?.entity)) continue;
    const profile = byName.get(labelKey(dial.name || states[dial.entity]?.attributes?.friendly_name));
    if (profile) thermostats.set(profile, [...(thermostats.get(profile) || []), dial.entity]);
  }
  for (const profile of profiles) {
    const source = sourceFor.get(profile);
    const panelHeat = panelRoom === profile ? list(panel.heating).map(x => x?.entity) : [];
    profile.temperatureSources = [...new Set([
      source?.temperature, ...list(chosen.get(profile)), manual.get(profile)?.temperature,
      ...list(profile.heating), ...list(thermostats.get(profile)),
      ...(panelHeat.length === 1 ? panelHeat : []), ...list(profile.temperature),
      ...list(profile.climate), source?.climate,
      ...(profile === living ? [legacy.temperature, legacy.climate] : []),
      profile === panelRoom ? panel.climate : '',
    ].filter(isEnt))];
  }
  return { rooms, plan, profiles, living, panelRoom };
}

// Manual climate rows come first. A unique name or sensor can override an existing row.
// Keep separate rooms with identical names on different floors.
export function climateRooms(c, resolved, states, nameOf) {
  const rows = [], linked = new Set();
  function add(profile, source = {}) {
    if (!profile || profile.hidden || linked.has(profile)) return;
    linked.add(profile);
    rows.push({ name: source.name || profile.name, ids: profile.temperatureSources,
      hum: isEnt(source.humidity) ? source.humidity : profile.humidity?.[0] || '' });
  }
  for (const [source, profile] of resolved?.plan || []) add(profile, source);
  if (c.rooms.enabled) for (const profile of resolved?.rooms || []) add(profile);
  const own = [];
  for (const item of list(c.climate.rooms)) {
    if (!item || (!isEnt(item.temperature) && !item.name)) continue;
    const id = isEnt(item.temperature) ? item.temperature : '';
    const match = (id && unique(rows, r => r.ids.includes(id))) ||
      (item.name && unique(rows, r => labelKey(r.name) === labelKey(item.name)));
    if (match) rows.splice(rows.indexOf(match), 1);
    own.push({ name: item.name || match?.name || nameOf(id),
      ids: [...new Set([id, ...list(match?.ids)].filter(isEnt))],
      hum: isEnt(item.humidity) ? item.humidity : match?.hum || '' });
  }
  rows.sort((a, b) => Number(!a.ids.length) - Number(!b.ids.length));
  return [...own, ...rows].map(({ name, ids, hum }) => ({
    name, hum, entity: temperatureReading(ids, states)?.id || ids[0] || '',
  }));
}

export const roomList = (c, hass) => resolveRooms(c, hass).rooms;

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

// A climate entity reports its mode as state. Its temperature attribute is a setpoint.
export function actualTemperature(state, id) {
  if (!live(state)) return null;
  const raw = id.startsWith('climate.') ? state.attributes?.current_temperature : state.state;
  if (typeof raw !== 'number' && (typeof raw !== 'string' || !raw.trim())) return null;
  const v = Number(raw);
  return Number.isFinite(v) ? v : null;
}

export function temperatureReading(ids, states) {
  for (const id of ids) {
    const value = actualTemperature(states[id], id);
    if (value != null) return { id, value, unit: states[id].attributes?.unit_of_measurement };
  }
  return null;
}

export function roomReading(room, states, kind) {
  if (kind === 'temperature') {
    const reading = temperatureReading([...room.temperature, ...room.heating, ...room.climate], states);
    return reading ? { value: reading.value, unit: reading.unit } : null;
  }
  const sensor = room[kind].map(id => states[id]).find(s => live(s) && Number.isFinite(parseFloat(s.state)));
  if (sensor) return { value: parseFloat(sensor.state), unit: sensor.attributes?.unit_of_measurement };
  const key = 'current_' + kind;
  for (const id of [...room.climate, ...room.heating]) {
    if (live(states[id]) && Number.isFinite(states[id].attributes?.[key])) return { value: states[id].attributes[key] };
  }
  return null;
}
