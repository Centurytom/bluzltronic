/* Keep the device's displayed state separate from the activity highlight.
   HA integrations can provide their own translated enum values. */
import { S } from './strings.js';
import { decimal, LANGUAGE } from './locale.js';
import { tidy } from './util.js';

const phases = new Map([
  ['heating', S.app_heating], ['warming_up', S.app_heating],
  ['brewing', S.app_brewing], ['preparing', S.app_preparing],
  ['rinsing', S.app_rinsing], ['washing', S.app_washing],
  ['cleaning', S.app_cleaning], ['descaling', S.app_descaling],
  ['delivering_hot_water', S.app_hot_water], ['delivering_steam', S.app_steam],
  ['cleaning_milk_spout', S.app_cleaning], ['shutting_down', S.app_stopping],
]);
const labels = new Map([
  ['ready', S.ready], ['bereit', S.ready], ['standby', 'Standby'],
  ['run', S.running], ['running', S.running], ['active', S.active],
  ['on', S.on], ['ein', S.on], ['off', S.off], ['aus', S.off], ['turned_off', S.off],
  ['idle', S.idle], ['inactive', S.idle], ['unknown', S.app_unknown], ['unavailable', S.not_available],
  ['empty_water_tank', S.app_water], ['coffee_beans_empty', S.app_beans],
  ['coffee_waste_container_full', S.app_grounds], ['descale_alarm', S.app_descale_due],
  ...phases,
]);
const normal = value => String(value).trim().toLowerCase();
const matches = (list, key) => (Array.isArray(list) ? list : String(list).split(',')).some(v => normal(v) === key);
const running = new Set(['run','running','active','on','ein','läuft','aktiv', ...phases.keys(), ...Array.from(phases.values(), normal)]);

function displayState(hass, entity, raw, key) {
  const language = hass?.locale?.language || hass?.language;
  if (!language || language.split('-')[0] === LANGUAGE) {
    try {
      const formatted = hass?.formatEntityState?.(entity)?.trim();
      if (formatted && normal(formatted) !== key) return formatted;
    } catch { /* Older frontends or missing translations can still display the sensor value. */ }
  }
  if (labels.has(key)) return labels.get(key);
  const unit = entity.attributes?.unit_of_measurement;
  if (Number.isFinite(Number(raw))) return decimal(raw) + (unit ? ' ' + unit : '');
  return tidy(raw);
}

export function applianceStatus(a, entity, hass) {
  const raw = String(entity?.state ?? '').trim();
  if (!raw) return { run:false, text:'–' };
  const key = normal(raw);
  if (key === 'unknown' || key === 'unavailable') return { run:false, text:labels.get(key) };
  const text = displayState(hass, entity, raw, key);
  const shown = normal(text);
  // An explicit list replaces automatic matching. Compare complete values, never substrings.
  if (matches(a.pause_states ?? ['pause','paused','pausiert'], key)) return { run:true, paused:true, text:S.paused };
  const ready = key === 'ready' || key === 'bereit' || shown === normal(S.ready);
  const run = a.run_states == null ? running.has(key) || running.has(shown) : matches(a.run_states, key);
  return { run, ready, text: run && a.run_states != null && !labels.has(key) && !ready ? S.running : text };
}
