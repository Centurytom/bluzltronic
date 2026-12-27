/* Bluzltronic Heating: display only. Entity changes update readings without restarting the SVG animation. */
import { registerPage } from '../core.js';
import { ED, S } from '../strings.js';
import { GERMAN, language } from '../locale.js';
import { esc, icon, isEnt } from '../util.js';
import { heatingAvailable, heatingReadings } from './heating-data.js';
import { heatingArt } from './heating-art.js';
import { HEATING_CSS } from './heating-style.js';

const t = GERMAN ? {
  diagram:'Anlagenschema mit Vor- und Rücklauf', circuit:'Heizkreis', boiler:'Warmwasserboiler', solar:'Solarthermie',
  warm:'Warmwasser', rod:'Heizstab', outside:'Außen', delta:'Spreizung', supply:'Vorlauf', return:'Rücklauf',
  tank:'Isttemperatur', target:'Solltemperatur', yield:'Ertrag heute', now:'Leistung', power:'Aufnahme',
  heat_power:'Heizleistung', heat_energy:'Wärme heute', oilUsed:'Öl heute', gasUsed:'Gas heute', electricity:'Strom heute',
  on:'Aktiv', off:'Aus', working:'In Betrieb', idle:'Bereitschaft', manual:'Festwert',
  today:'heute',
} : {
  diagram:'Heating system with supply and return lines', circuit:'Heating circuit', boiler:'Hot water tank', solar:'Solar thermal',
  warm:'Hot water', rod:'Immersion heater', outside:'Outside', delta:'Temperature drop', supply:'Supply', return:'Return',
  tank:'Temperature', target:'Target', yield:'Heat today', now:'Power', power:'Input power',
  heat_power:'Heat output', heat_energy:'Heat today', oilUsed:'Oil today', gasUsed:'Gas today', electricity:'Electricity today',
  on:'Active', off:'Off', working:'Running', idle:'Standby', manual:'Fixed value',
  today:'today',
};
for (const k of ['heat_pump','oil','gas']) t[k] = ED['opt.heating.source.'+k];

for (const k of ['floor','radiator']) t[k] = ED['opt.heating.emitter.'+k];

function layout(c) {
  const has = key => isEnt(c[key]) || (c.manual?.[key] != null && c.manual[key] !== '');
  const tap = key => isEnt(c[key]) ? ` data-ht-info="${esc(c[key])}" role="button" tabindex="0"` : '';
  const temp = (k,title,tone) => `<div class="htTemp"${tap(k)}><div class="htSub">${tone?`<i class="${tone}"></i>`:''}${title}</div><div class="htVal" data-ht="${k}"></div></div>`;
  const pair = (a,b,ta,tb,colors=true) => `<div class="htPair">${temp(a,ta,colors?'htHot':'')}${temp(b,tb,colors?'htCold':'')}</div>`;
  const row = (k,title,always=false) => !always && !has(k) ? '' : `<div class="htRow"${tap(k)}><span>${title}</span><b data-ht="${k}"></b></div>`;
  const panel = (name,title,glyph,body) => `<section class="glass htPanel">
    <div class="htPanelTitle">${icon(glyph)}${title}<span data-ht-state="${name}"></span></div>${body}</section>`;
  const flow = (key,title) => `<span><svg class="${key}" viewBox="0 0 32 12" aria-hidden="true"><path d="M1 6H29M24 1L30 6L24 11" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>${title}</span>`;
  const stats = [['power', t.power], ['heat_power', t.heat_power],
    ['energy',c.source==='oil'?t.oilUsed:c.source==='gas'?t.gasUsed:t.electricity],['heat_energy',t.heat_energy]];
  if (c.source === 'heat_pump') stats.push(['cop','COP']);
  const metrics = stats.filter(([k])=>has(k)).map(([k,label])=>`<div class="htMetric"${tap(k)}><div class="htSub">${label}</div><div data-ht="${k}"></div></div>`).join('');
  const rod = c.boiler && c.rod ? `<div class="htRow htRodRow"${tap('rod_running')}><span>${icon('bolt')}${t.rod}</span><span data-ht-state="rod"></span><b data-ht="rod_power"${has('rod_power')?'':' hidden'}></b></div>${row('rod_energy',t.rod+' '+t.today)}` : '';
  const panels = [
    panel('circuit',t.circuit,'thermo',pair('supply','return',t.supply,t.return)+
      row('delta',t.delta,has('supply') && has('return'))+row('outside',t.outside)),
    c.boiler ? panel('boiler',t.warm,'drop',pair('boiler_temp','boiler_target',t.tank,t.target,false)+rod) : '',
    c.solar ? panel('solar',t.solar,'sun',pair('solar_supply','solar_return',t.supply,t.return)+
      row('solar_power',t.now)+row('solar_energy',t.yield)) : '',
  ].join('');
  return `<div id="htWrap">
    <div class="htHead"><div class="htName">${S.page_heating}<span data-ht-state="running"${tap('running')}></span></div>
      <div class="htLegend">${flow('htHot',t.supply)}${flow('htCold',t.return)}</div></div>
    <div class="htDrawing">${heatingArt(c,t)}</div>
    <div class="htSide">${panels}</div>
    ${metrics?`<div class="glass htStats">${metrics}</div>`:''}
  </div>`;
}

function update(s) {
  const ui = s._heating, c = s._c.heating;
  const {values,flags} = heatingReadings(c,s._h?.states);
  ui.readings.forEach(el => {
    const k=el.dataset.ht, v=values[k];
    const n = v?.n == null ? '–' : ui.format.format(v.n);
    const html = esc(n) + (v?.unit && v.n != null ? `<small>${esc(v.unit)}</small>` : '') + (v?.manual ? `<em>${t.manual}</em>` : '');
    if (el._htValue !== html) { el.innerHTML = html; el._htValue = html; }
  });
  for (const [k,v] of Object.entries(flags)) {
    const el=ui.states[k];
    if (!el) continue;
    ui.wrap.classList.toggle('htOn-'+k,v===true);
    ui.wrap.classList.toggle('htOff-'+k,v===false);
    el.hidden = v == null;
    const label = v == null ? '' : k === 'running' ? (v?t.working:t.idle) : (v?t.on:t.off);
    if (el.textContent !== label) el.textContent = label;
    el.classList.toggle('htActive',v===true);
  }
}
registerPage({
  key:'heating', icon:'fire', label:S.page_heating, css:HEATING_CSS,
  enabled(c) { return heatingAvailable(c.heating); },
  init() {
    const pg=document.createElement('div');
    pg.id='pgHeating'; pg.innerHTML=layout(this._c.heating);
    const states={};
    pg.querySelectorAll('[data-ht-state]').forEach(el=>{states[el.dataset.htState]=el;});
    pg.querySelectorAll('[data-ht-info]').forEach(el=>this.tap(el,()=>this.moreInfo(el.dataset.htInfo)));
    this._heating={wrap:pg.firstElementChild,states,readings:pg.querySelectorAll('[data-ht]'),
      format:new Intl.NumberFormat(language(this._h),{minimumFractionDigits:1,maximumFractionDigits:2})};
    return pg;
  },
  update() { update(this); },
  stop() { this._heating=null; },
});
