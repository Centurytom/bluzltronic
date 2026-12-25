/* Pick a single language before page registration (page titles and templates are cached).
   A pinned release always wins, even when HA changes its locale after loading. */
const build = typeof __ORIEL_LANGUAGE__ === 'string' ? __ORIEL_LANGUAGE__ : 'auto';
function preferred() {
  if (typeof document === 'undefined') return 'en';
  const query = new URL(import.meta.url).searchParams.get('lang');
  if (query === 'en' || query === 'de') return query;
  const hass = document.querySelector('home-assistant')?.hass;
  return hass?.locale?.language || hass?.language || document.documentElement.lang || 'en';
}
export const GERMAN = /^de\b/i.test(build === 'auto' ? preferred() : build);
export const LANGUAGE = GERMAN ? 'de' : 'en';

export function language(hass) {
  const region = hass?.locale?.language || hass?.language;
  if (region && region.toLowerCase().split('-')[0] === LANGUAGE) return region;
  return GERMAN ? 'de-DE' : 'en-GB';
}

// Display only. Numeric data, CSS/SVG attributes and service calls stay machine-readable.
export const decimal = value => GERMAN ? String(value).replace('.', ',') : String(value);
export const fixed = (value, digits) => decimal(value.toFixed(digits));

const states = {
  on:'Ein', off:'Aus', heat:'Heizen', heating:'Heizt', cool:'Kühlen', cooling:'Kühlt', idle:'Inaktiv',
  auto:'Automatisch', heat_cool:'Heizen/Kühlen', fan_only:'Lüften', fan:'Lüfter', dry:'Entfeuchten',
  drying:'Trocknen', defrosting:'Abtauen', preheating:'Vorheizen', opening:'Öffnet', closing:'Schließt',
  open:'Offen', closed:'Geschlossen', locked:'Verriegelt', unlocked:'Entriegelt', playing:'Wiedergabe',
  paused:'Pausiert', standby:'Bereit', home:'Zu Hause', not_home:'Abwesend', away:'Abwesend',
  charging:'Lädt', discharging:'Entlädt', running:'Läuft', stopped:'Angehalten', pending:'Ausstehend',
  unavailable:'Nicht verfügbar', unknown:'Unbekannt', docked:'An der Station', returning:'Auf dem Rückweg',
  cleaning:'Reinigung', error:'Fehler', connected:'Verbunden', disconnected:'Getrennt', ready:'Bereit',
  normal:'Normal', low:'Niedrig', medium:'Mittel', high:'Hoch', max:'Maximal', quiet:'Leise', silent:'Leise',
  balanced:'Ausgewogen', standard:'Standard', strong:'Stark', intensive:'Intensiv', empty:'Leer',
  full:'Voll', clean:'Sauber', dirty:'Verschmutzt', installed:'Eingesetzt', missing:'Fehlt', no_error:'Kein Fehler',
  enabled:'Aktiviert', disabled:'Deaktiviert', disarmed:'Deaktiviert', armed_away:'Scharf (abwesend)',
  armed_home:'Scharf (anwesend)', armed_night:'Scharf (Nacht)', triggered:'Ausgelöst', boost:'Schnellladen'
};
export const stateLabel = raw => GERMAN && Object.prototype.hasOwnProperty.call(states, raw) ? states[raw] : undefined;
