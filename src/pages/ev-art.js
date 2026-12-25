/* Keep SVG IDs local to EV. Energy and EV can both be mounted in the same card. */
import car from './ev-car.webp';
import { solarArt, battArt, gridArt } from './energy-art.js';
import { ENERGY as E, ENERGY_ART as A } from '../theme/fixed.js';

const own = markup => markup.replace(/(id="|#)en(?=[A-Z_])/g, '$1ev');
export const sun = () => own(solarArt());
export const grid = () => own(gridArt());
export const battery = () => own(battArt());

export function vehicleArt() {
  return `<svg id="evCar" viewBox="0 0 556 272" aria-hidden="true">
    <defs>
      <radialGradient id="evDisc"><stop stop-color="${A.house1}" stop-opacity=".85"/><stop offset="1" stop-color="${A.house2}" stop-opacity=".42"/></radialGradient>
      <radialGradient id="evShadow"><stop stop-color="${A.house4}" stop-opacity=".55"/><stop offset="1" stop-color="${A.house4}" stop-opacity="0"/></radialGradient>
    </defs>
    <g fill="none" stroke-linecap="round">
      <path d="M0 10 C75 10 54 145 116 165 M440 165 C487 165 487 78 556 78" stroke="currentColor" opacity=".14" stroke-width="3"/>
      <path class="evFlow" d="M0 10 C75 10 54 145 116 165" stroke="${E.grid}"/>
      <path class="evFlow" d="M440 165 C487 165 487 78 556 78" stroke="${E.batt}"/>
    </g>
    <ellipse cx="278" cy="177" rx="173" ry="89" fill="${A.house10}"/>
    <ellipse cx="278" cy="165" rx="166" ry="86" fill="url(#evDisc)" stroke="${A.house12}" stroke-width="11"/>
    <ellipse id="evRing" cx="278" cy="165" rx="166" ry="86" pathLength="100" stroke-dasharray="0 100" fill="none" stroke="${E.batt}" stroke-width="11" stroke-linecap="round"/>
    <ellipse cx="282" cy="168" rx="145" ry="59" transform="rotate(-16 282 168)" fill="url(#evShadow)"/>
    <image href="${car}" x="107" y="17" width="342" height="228"/>
  </svg>`;
}

export function chargerArt() {
  return `<svg class="art" viewBox="0 0 140 144" aria-hidden="true">
    <defs>
      <linearGradient id="evShell" x2="0.7" y2="1"><stop stop-color="${A.batt1}"/><stop offset="1" stop-color="${A.batt2}"/></linearGradient>
      <linearGradient id="evScreen" x2=".8" y2=".6"><stop stop-color="${A.house5}"/><stop offset="1" stop-color="${A.house6}"/></linearGradient>
    </defs>
    <ellipse cx="70" cy="122" rx="52" ry="13" fill="${A.grid19}"/>
    <path d="M46 111l25-13 30 16-25 14z" fill="${A.batt9}"/>
    <path d="M46 111v6l30 17v-6z" fill="${A.batt4}"/><path d="M76 128v6l25-14v-6z" fill="${A.batt5}"/>
    <path d="M60 59v51l16 9V65" fill="${A.batt4}"/><path d="M76 66v53l11-6V59" fill="${A.batt5}"/>
    <path d="M48 51C20 36 21 91 33 104S56 112 56 70" fill="none" stroke="${A.house4}" stroke-width="5"/>
    <path d="M42 20l22-12q3-2 7 0l32 17q4 3 4 9v43q0 6-4 9L86 96Z" fill="${A.batt9}"/>
    <path d="M84 37l19-11q4 3 4 9v42q0 6-4 9L86 96Z" fill="${A.batt7}"/>
    <path d="M41 23q0-6 7-3l34 18q7 4 7 12v40q0 9-8 5L47 77q-6-4-6-10Z" fill="url(#evShell)"/>
    <path d="M48 32q0-4 4-2l27 14q4 2 4 7v15q0 4-4 2L52 54q-4-2-4-6Z" fill="url(#evScreen)"/>
    <path d="M66 38l-8 10 6 3-1 8 9-11-6-3z" fill="${A.batt9}"/>
    <path id="evLed" d="M58 67l14 7" stroke-width="4" stroke-linecap="round"/>
    <path d="M96 62c28-14 29 51 9 61-16 9-32-3-31-34" fill="none" stroke="${A.house4}" stroke-width="5" stroke-linecap="round"/>
    <path d="M96 63l5-3v-9" stroke="${A.house3}" stroke-width="9" stroke-linecap="round" fill="none"/>
  </svg>`;
}
