/* A read-only schematic. Never interpret a missing entity as a measured zero or a running pump. */
import { isEnt, bad } from '../util.js';

export const heatingAvailable = c => c?.enabled !== false && ['heat_pump','oil','gas'].includes(c?.source);
const numeric = v => v == null || typeof v === 'boolean' || String(v).trim() === '' || !Number.isFinite(+v) ? null : +v;
const temps = ['supply','return','outside','boiler_temp','boiler_target','solar_supply','solar_return'];
const watts = ['power','heat_power','solar_power','rod_power'];
const energy = ['energy','heat_energy','solar_energy','rod_energy'];
const active = s => {
  const state = String(s?.attributes?.hvac_action ?? s?.state ?? '').toLowerCase();
  if (['on','running','heating','active','charging','heat','true','1'].includes(state)) return true;
  if (['off','idle','standby','inactive','stopped','false','0'].includes(state)) return false;
  return null;
};

/* Manual animation changes the drawing only. Keep the underlying HA reading intact.
   YAML can also decode unquoted on/off as booleans. */
export function animationMode(value) {
  if (value === 'on' || value === true) return 'on';
  if (value === 'off' || value === false) return 'off';
  return 'auto';
}

export function heatingReadings(c,states) {
  const values = {};
  for (const k of [...temps,...watts,...energy,'cop']) {
    const id = isEnt(c[k]) ? c[k] : null;
    const manual = !id && temps.includes(k) ? numeric(c.manual?.[k]) : null;
    const s = id && states?.[id], attr = s?.attributes || {};
    const tank = id?.startsWith('water_heater.');
    const raw = tank ? attr[k === 'boiler_target' ? 'temperature' : 'current_temperature'] : s?.state;
    let n = id ? (!s || bad(s.state) ? null : numeric(raw)) : manual;
    let unit = attr.unit_of_measurement || attr.temperature_unit || '';
    if (!unit) unit = temps.includes(k) ? '°C' : watts.includes(k) ? 'kW' : energy.includes(k) ? 'kWh' : '';
    if (n != null && (unit === 'W' || unit === 'Wh')) { n /= 1000; unit = 'k' + unit; }
    values[k] = {n,unit,id,manual:manual != null};
  }
  const {supply:a,return:b} = values;
  if (a.n != null && b.n != null && a.unit === b.unit) {
    values.delta = {n:a.n-b.n,unit:a.unit === '°F' ? '°F' : 'K',manual:a.manual || b.manual};
  }
  const status = (key, fallback = null) => isEnt(c[key]) ? active(states?.[c[key]]) : fallback;
  const powered = key => values[key].n == null ? null : values[key].n > 0;
  const running = status('running', powered('heat_power'));
  const flags = {
    running, circuit:status('circuit_running', running),
    boiler:c.boiler ? status('boiler_running') : null,
    rod:c.boiler && c.rod ? status('rod_running', powered('rod_power')) : null,
    solar:c.solar ? status('solar_running',powered('solar_power')) : null,
  };
  return {values,flags};
}
