import * as en from './i18n/en.js';
import * as de from './i18n/de.js';
import { GERMAN, decimal } from './locale.js';

export const { S, ED, HVAC, WX } = GERMAN ? de : en;

// Older floor plans stored the English default as a literal. Translate it only
// for display so that custom names, area matching and saved configs stay intact.
export const roomLabel = name => GERMAN && /^\s*living[ _-]*room\s*$/i.test(name) ? S.page_living : name;

export const t = (key, vars) => {
  let s = S[key] !== undefined ? S[key] : key;
  if (vars) for (const k in vars) {
    const value = vars[k];
    s = s.split('{' + k + '}').join(typeof value === 'number' ? decimal(value) : String(value));
  }
  return s;
};
