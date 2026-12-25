/* Data belongs to a single charge point. Discovery only proposes mappings in the editor. */
import { bad, isEnt } from '../util.js';

// The Home Assistant evcc integration uses both compact and snake_case keys.
// Other integrations can supply any entity for a reading.
const aliases = {
  power: ['chargepower', 'chargingpower', 'ladeleistung', 'power'],
  connected: ['connected', 'pluggedin', 'cableconnected', 'angeschlossen'],
  charging: ['charging', 'ladt', 'laedt', 'ischarging'],
  soc: ['vehiclesoc', 'batterypercentage', 'batterylevel', 'ladestand', 'soc'],
  range: ['vehiclerange', 'range', 'reichweite'],
  current: ['chargecurrent', 'chargingcurrent', 'offeredcurrent', 'ladestrom'],
  phases: ['phasesactive', 'activephases', 'aktivephasen'],
  energy: ['chargedenergy', 'sessionenergy', 'chargingenergy', 'geladeneenergie'],
  duration: ['chargeduration', 'chargingduration', 'ladedauer'],
  remaining: ['chargeremainingduration', 'remainingtime', 'restladezeit'],
  remaining_energy: ['chargeremainingenergy', 'remainingenergy'],
  solar_share: ['sessionsolarpercentage', 'solarshare', 'solaranteil'],
  cost: ['sessionprice', 'sessioncost', 'ladekosten'],
  price: ['sessionpriceperkwh', 'sessiontariff'],
  mode: ['mode', 'chargemode', 'chargingmode', 'lademodus'],
  limit_soc: ['limitsoc', 'chargelimit', 'targetsoc', 'effectivelimitsoc', 'ladelimit'],
  max_current: ['maxcurrent', 'maxchargecurrent', 'maximalerladestrom'],
};
export const evKeys = [...Object.keys(aliases), 'charge_switch', 'status'];
export const evAvailable = c => !!c && c.enabled !== false && evKeys.some(k => isEnt(c[k]));

function identify(id, registry) {
  const name = id.split('.')[1];
  if (!name || registry?.hidden || registry?.disabled_by) return;
  const evcc = /^evcc(?:_|$)/.test(name) || /^evcc(?:_intg)?$/.test(registry?.platform || '');
  if (!evcc && !/(^|_)(ev|wallbox|charger|easee|goe|ladestation|car|electric_vehicle|tesla|ocpp)(_|$)/.test(name)) return;
  const parts = name.split('_');
  // Match a whole suffix, longest first, to distinguish chargeCurrent from maxCurrent etc.
  for (let n = Math.min(5, parts.length); n > 0; n--) {
    const suffix = parts.slice(-n).join('');
    for (const [field, keys] of Object.entries(aliases)) {
      if (!keys.includes(suffix)) continue;
      const prefix = parts.slice(0, -n).join('_');
      if (field === 'power' && suffix === 'power' && !/(^|_)(charger|wallbox|ocpp|ev)$/.test(prefix)) return;
      if (field === 'soc' && /(?:^|_)battery$/.test(prefix)) return;
      return { id, field, prefix, evcc, priority: keys.indexOf(suffix) };
    }
  }
}

export function evSuggestions(config, hass, fields) {
  const entries = Object.keys(hass.states || {}).map(id => identify(id, hass.entities?.[id])).filter(Boolean);
  const powers = entries.filter(row => row.field === 'power' && row.id.startsWith('sensor.'));
  const anchor = config.power ? powers.find(row => row.id === config.power) : powers.length === 1 ? powers[0] : null;
  const out = [];
  for (const field of fields) {
    const path = field.name;
    if (!field.selector.entity || config[path]) continue;
    const matches = entries.filter(row => row.field === path && (!field.domains || field.domains.includes(row.id.split('.')[0])) &&
      (anchor ? row.prefix === anchor.prefix : path === 'power' && !config.power)).sort((a,b) => a.priority - b.priority);
    if (!matches.length) continue;
    const [first, ...others] = matches;
    out.push({ kind:'field', field, path, value:first.id, why:first.evcc ? 'EVCC' : first.prefix,
      strong:!!anchor && !others.length, alts:others.map(row => row.id) });
  }
  return out;
}

export function numeric(raw) {
  if (typeof raw !== 'number' && (typeof raw !== 'string' || !raw.trim())) return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

export function measure(state, kind) {
  const value = numeric(state?.state);
  if (value == null) return null;
  const unit = String(state.attributes?.unit_of_measurement || '').trim().toLowerCase();
  const scales = {
    power: { w:0.001, kw:1, mw:1000, '':1 },
    energy: { wh:0.001, kwh:1, mwh:1000, '':1 },
    seconds: { s:1, sec:1, min:60, h:3600, d:86400, '':1 },
    current: { ma:0.001, a:1, '':1 },
  };
  if (kind === 'percent') return value >= 0 && value <= 100 ? value : null;
  if (!scales[kind]) return value;
  const factor = scales[kind][unit];
  return typeof factor === 'number' && value >= 0 ? value * factor : null;
}

export function flag(state) {
  const v = String(state?.state || '').toLowerCase();
  if (['on','true','yes','connected','charging','plugged','plugged_in','1'].includes(v)) return true;
  if (['off','false','no','disconnected','not_charging','unplugged','idle','0'].includes(v)) return false;
  return null;
}

export function evReadings(c, states) {
  const get = k => isEnt(c[k]) ? states[c[k]] : undefined;
  const read = (k, kind) => measure(get(k), kind);
  const connected = flag(get('connected')), charging = flag(get('charging'));
  const power = read('power','power'), soc = read('soc','percent'), limit = read('limit_soc','percent');
  const active = connected !== false && (charging ?? (power != null && power > 0));
  const status = connected === false ? 'unplugged' : active ? 'charging' :
    soc != null && limit > 0 && soc >= limit ? 'reached' : connected ? 'connected' :
    charging === false || power === 0 ? 'idle' : 'unknown';
  const energy = read('energy','energy'), cost = read('cost'), share = read('solar_share','percent');
  const price = read('price') ?? (cost != null && energy > 0 ? cost / energy : null);
  return { connected, active, status, power, soc, limit, energy, cost, share, price,
    range:read('range'), current:read('current','current'), phases:read('phases'),
    duration:read('duration','seconds'), remaining:read('remaining','seconds'),
    remainingEnergy:read('remaining_energy','energy'), maxCurrent:read('max_current','current'),
    solar:energy != null && share != null ? energy * share / 100 : null };
}

// No command can be inferred from a name, a sensor reading or the visible label.
export function evCommand(c, states, key, requested) {
  const id = c[key], state = isEnt(id) && states[id];
  if (c.controls !== true || !state || bad(state.state)) return;
  const domain = id.split('.')[0], a = state.attributes || {};
  const data = {entity_id:id};
  if (key === 'charge_switch' && ['switch','input_boolean'].includes(domain) &&
      ['on','off'].includes(state.state) && requested === (state.state === 'on' ? 'off' : 'on')) {
    return [domain, 'turn_' + requested, data];
  }
  if (!['mode','limit_soc','max_current'].includes(key)) return;
  if (['select','input_select'].includes(domain) && Array.isArray(a.options) && a.options.includes(requested)) {
    return [domain, 'select_option', {...data, option:requested}];
  }
  if (key === 'mode' || !['number','input_number'].includes(domain) || ![-1,1].includes(requested)) return;
  const now = numeric(state.state), min = numeric(a.min), max = numeric(a.max), step = numeric(a.step);
  if (now == null || min == null || max == null || !(step > 0) || now < min || now > max) return;
  const value = +(min + (Math.round((now - min) / step) + requested) * step).toFixed(6);
  if (value < min || value > max || value < 0 || (key === 'limit_soc' && value > 100)) return;
  return [domain, 'set_value', {...data, value}];
}
