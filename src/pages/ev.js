/* One Home Assistant charge point. All controls are opt-in, like the editor mappings. */
import { GERMAN } from '../locale.js';
import { registerPage } from '../core.js';
import { esc, icon, isEnt, bad, hm } from '../util.js';
import { ENERGY as E } from '../theme/fixed.js';
import { battLevel } from './energy-art.js';
import { vehicleArt, chargerArt, battery, sun, grid } from './ev-art.js';
import { evAvailable, evReadings, evCommand, measure } from './ev-data.js';
import { EV_CSS } from './ev-style.js';

const DE = {
  vehicle:'Elektroauto', power:'Ladeleistung', box:'Wallbox', phases:'Phasen', phase:'Phase',
  solar:'Solaranteil', battery:'Fahrzeugakku', range:'Reichweite', target:'Ladeziel', toGo:'Bis zum Ziel',
  energy:'Geladen', price:'Ø Preis', cost:'Ladekosten', duration:'Ladedauer', remaining:'Restzeit',
  session:'Ladevorgang', mode:'Lademodus', enable:'Ladefreigabe', settings:'Ladegrenzen', max:'Stromlimit',
  chart:'Ladeleistung', history:'Kein Verlauf verfügbar', charging:'Lädt', connected:'Verbunden',
  unplugged:'Nicht verbunden', idle:'Ladepause', reached:'Ladeziel erreicht', unknown:'Status unbekannt',
  cable:'Kabel verbunden', readonly:'Nur Anzeige', control:'Steuerung aktiv', error:'Änderung fehlgeschlagen',
  on:'Ein', off:'Aus', pv:'PV-Überschuss', minpv:'Min. + PV', now:'Sofortladen', smart:'Smart', auto:'Automatisch',
  solarKwh:'aus Solarstrom', active:'Aktiv', current:'Ladestrom', sessionKwh:'Ladevorgang', details:'Details',
};
const EN = {
  vehicle:'Electric car', power:'Charging power', box:'Charger', phases:'phases', phase:'phase',
  solar:'Solar share', battery:'Vehicle battery', range:'Range', target:'Charge target', toGo:'To target',
  energy:'Charged', price:'Avg. price', cost:'Session cost', duration:'Charging time', remaining:'Time left',
  session:'Charging', mode:'Charging mode', enable:'Charging allowed', settings:'Charge limits', max:'Current limit',
  chart:'Charging power', history:'No history available', charging:'Charging', connected:'Connected',
  unplugged:'Unplugged', idle:'Idle', reached:'Target reached', unknown:'Status unknown', cable:'Cable connected',
  readonly:'View only', control:'Controls enabled', error:'Could not apply change', on:'On', off:'Off',
  pv:'Solar only', minpv:'Min. + solar', now:'Fast charge', smart:'Smart', auto:'Automatic',
  solarKwh:'from solar', active:'Active', current:'Current', sessionKwh:'Session', details:'Details',
};
const words = () => GERMAN ? DE : EN;
const label = (t, value) => Object.hasOwn(t, value) ? t[value] : String(value).replaceAll('_',' ');
const fmt = (s, n, digits = 1, min = 0) => n == null ? '–' :
  n.toLocaleString(s.lang(), {maximumFractionDigits:digits, minimumFractionDigits:min});
const duration = seconds => {
  if (seconds == null) return '–';
  const m = Math.floor(seconds / 60);
  return m >= 60 ? Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2,'0') + ' min' :
    seconds > 0 && m === 0 ? '< 1 min' : m + ' min';
};
const textOf = state => !state || bad(state.state) ? '' : String(state.state);
const metric = (n, unit) => esc(n) + (unit && n !== '–' ? `<span class="evUnit">${esc(unit)}</span>` : '');
const info = id => isEnt(id) ? ` data-info="${id}" role="button" tabindex="0"` : '';

function layout(c,t) {
  const hasPV = isEnt(c.solar_share);
  const stat = (id, key, title, glyph) => `<div class="glass evStat"${info(c[key])}>
      <div class="evNote">${icon(glyph)}${title}</div><div class="evFigure evTrunc" id="${id}"></div></div>`;
  return `<div id="evWrap">
    <div class="evTop">
      <div class="evSources">
        <div class="glass evSource"${info(c.current || c.connected || c.power)}>${chargerArt()}
          <div><span class="evLabel">${t.box}</span><div class="evFigure evTrunc" id="evCurrent"></div>
            <span class="evPill" id="evPlug"></span><div class="evNote evTrunc" id="evPhases"></div></div></div>
        <div class="glass evSource"${info(hasPV ? c.solar_share : c.energy)}>${hasPV ? sun() : grid()}
          <div><span class="evLabel">${hasPV ? t.solar : t.energy}</span>
          <div class="evFigure evTrunc" id="evSourceVal"></div><span class="evPill" id="evSourceNote"></span></div></div>
      </div>
      <div class="evCenter"><div id="evVehicle" class="evTrunc">${esc(c.vehicle || t.vehicle)}</div>
        <div id="evPower" class="evFigure"${info(c.power)}></div><div class="evLabel">${t.power}</div>
        <div class="evPill" id="evState">${icon('bolt')}<span class="evTrunc"></span></div>${vehicleArt()}</div>
      <div class="dark evBattery"${info(c.soc || c.range)}>
        ${battery()}<div><div class="evLabel">${t.battery}</div><div id="evSoc" class="evFigure"></div>
        <div class="evRange">${t.range}<br><b id="evRange" class="evTrunc"></b></div></div>
        <div class="evPair evTarget"><span>${t.target}</span><b id="evTarget"></b></div>
        <div class="evTrack"><i id="evTrackFill"></i><i id="evMarker"></i></div>
        <div class="evPair"><span>${t.toGo}</span><b id="evToGo" class="evTrunc"></b></div>
      </div>
    </div>
    <div class="evStats">
      ${hasPV ? stat('evEnergy','energy',t.energy,'bolt') : stat('evEnergy','phases',t.phases,'grid')}
      ${stat('evDuration','duration',t.duration,'clock')}${stat('evCost','cost',t.cost,'eur')}
      ${stat('evPrice','price',t.price,'cart')}${stat('evRemaining','remaining',t.remaining,'clock')}
    </div>
    <div class="evPanels">
      <div class="glass evPanel">
        <div class="evHeading">${t.mode}${icon('plug')}</div><div id="evMode"></div>
        <div class="evPair"><span>${t.enable}</span><div id="evSwitch" class="evCtl"></div></div>
      </div>
      <div class="black evPanel">
        <div class="evHeading">${t.chart}<span class="evNote" id="evPeak"></span></div>
        <div class="evChart"><svg viewBox="0 0 336 90" preserveAspectRatio="none" aria-hidden="true"></svg>
        <span class="evEmpty">${t.history}</span></div><div class="evTimes"></div>
      </div>
      <div class="glass evPanel">
        <div class="evHeading">${t.settings}${icon('sliders')}</div>
        <div class="evPair"><span>${t.target}</span><div class="evCtl" id="evLimit"></div></div>
        <div class="evPair"><span>${t.max}</span><div class="evCtl" id="evMax"></div></div>
      </div>
    </div>
    <div class="glass evFooter"><span><i class="evDot"></i><span id="evStatus" class="evTrunc"></span></span>
      <span role="status" id="evError" hidden></span><span id="evAccess"></span></div>
  </div>`;
}

// Reconcile selectors in place so live readings never close an open menu.
function controls(s,t) {
  const c = s._c.ev, ui = s._ev, { $ } = ui;
  const command = (key, value) => evCommand(c, s.hass.states, key, value);
  let writable = false;
  function show(id, key, title, unit = '') {
    const host = $(id), state = s.st(c[key]), v = textOf(state), a = state?.attributes || {};
    const options = Array.isArray(a.options) ? a.options.filter(x => typeof x === 'string') : [];
    const select = options.length && command(key, options[0]);
    const minus = command(key,-1), plus = command(key,1);
    const toggle = command(key, v === 'on' ? 'off' : 'on');
    const display = v ? (key === 'mode' || key === 'charge_switch' ? label(t,v) : v + ' ' + unit) : '–';
    let markup;
    if (select && select[1] === 'select_option') {
      markup = `<select aria-label="${esc(title)}" data-key="${key}">${options.map(o =>
        `<option value="${esc(o)}">${esc(key === 'mode' ? label(t,o) : o + ' ' + unit)}</option>`).join('')}</select>`;
    } else if (minus || plus) {
      markup = `<div class="evStep"><button type="button" data-key="${key}" data-dir="-1" aria-label="${esc(title)} −">${icon('minus')}</button>
        <span></span><button type="button" data-key="${key}" data-dir="1" aria-label="${esc(title)} +">${icon('plus')}</button></div>`;
    } else if (key === 'charge_switch' && toggle) {
      markup = `<button type="button" class="evSwitch" data-key="charge_switch" aria-label="${esc(title)}">${icon('alloff')}<span></span></button>`;
    } else markup = '<span class="evValue evTrunc"></span>';
    if (markup !== host._html) { host.innerHTML = markup; host._html = markup; }
    const picker = host.querySelector('select'), toggleBtn = host.querySelector('.evSwitch');
    if (picker) {
      if (s.shadowRoot.activeElement !== picker || !options.includes(picker.value)) picker.value = v;
      picker.disabled = ui.pending.has(key);
    } else {
      host.querySelector('span').textContent = display;
      if (toggleBtn) {
        toggleBtn.classList.toggle('on',v === 'on');
        toggleBtn.setAttribute('aria-pressed',String(v === 'on'));
        toggleBtn.disabled = ui.pending.has(key);
      } else if (minus || plus) {
        host.querySelector('[data-dir="-1"]').disabled = !minus || ui.pending.has(key);
        host.querySelector('[data-dir="1"]').disabled = !plus || ui.pending.has(key);
      }
    }
    if (host.querySelector('[data-key]')) writable = true;
  }
  show('evMode','mode',t.mode);
  show('evSwitch','charge_switch',t.enable);
  show('evLimit','limit_soc',t.target,'%');
  show('evMax','max_current',t.max,'A');
  $('evAccess').textContent = writable ? t.control : t.readonly;
}

async function operate(s,el) {
  const ui = s._ev, key = el.dataset.key, c = s._c.ev;
  if (!ui || s._page !== 'ev' || ui.pending.has(key) || el.disabled) return;
  const value = el.tagName === 'SELECT' ? el.value : key === 'charge_switch' ?
    el.getAttribute('aria-pressed') === 'true' ? 'off' : 'on' : Number(el.dataset.dir);
  const call = evCommand(c,s.hass.states,key,value);
  if (!call) return;
  ui.pending.add(key);
  ui.$('evError').hidden = true;
  controls(s,words(s));
  try {
    await s.call(...call);
  } catch {
    ui.$('evError').textContent = words(s).error;
    ui.$('evError').hidden = false;
    if (el.tagName === 'SELECT') el.value = s.sv(c[key]);
  } finally {
    ui.pending.delete(key);
    if (s._ev === ui) controls(s,words(s));
  }
}

function update(s) {
  const ui = s._ev, { $ } = ui, t = words(s), c = s._c.ev, v = evReadings(c,s.hass.states);
  const put = (id, value) => { if ($(id).textContent !== value) $(id).textContent = value; };
  const set = (id, n, unit) => {
    const h = metric(n,unit);
    if ($(id)._value !== h) { $(id).innerHTML = h; $(id)._value = h; }
  };
  const amount = (n, digits, unit) => n == null ? '–' : unit ?
    fmt(s,n,digits,digits) + ' ' + unit : s.money(n,digits);
  const unit = key => s.st(c[key])?.attributes?.unit_of_measurement;
  const pct = n => n == null ? '–' : fmt(s,n) + ' %';
  const pv = isEnt(c.solar_share);
  const status = textOf(s.st(c.status)) || t[v.status];
  $('evWrap').classList.toggle('active',v.active);
  $('evState').classList.toggle('good',v.active);
  $('evState').lastElementChild.textContent = status;
  $('evState').title = status;
  set('evPower',fmt(s,v.power,2,2),'kW');
  set('evCurrent',fmt(s,v.current),'A');
  put('evPlug', v.connected == null ? t[v.status] : v.connected ? t.connected : t.unplugged);
  $('evPlug').classList.toggle('good',v.connected === true || v.active);
  $('evLed').setAttribute('stroke', v.active ? E.batt : v.connected ? E.grid : E.battIdle);
  put('evPhases',pv && v.phases != null ? fmt(s,v.phases,0) + ' ' + (v.phases === 1 ? t.phase : t.phases) : '');
  set('evSourceVal',fmt(s,pv ? v.share : v.energy,1),pv ? '%' : 'kWh');
  $('evSourceNote').classList.toggle('sun',pv);
  put('evSourceNote',pv && v.solar != null ? fmt(s,v.solar) + ' kWh' : t.sessionKwh);
  $('evRing').setAttribute('stroke-dasharray', (v.soc || 0) + ' 100');
  $('evRing').style.opacity = v.soc ? '1' : '0';
  $('evBLv').setAttribute('points',battLevel(v.soc));
  set('evSoc',fmt(s,v.soc),'%');
  put('evRange', v.range == null ? '–' : fmt(s,v.range,0) + ' ' + (unit('range') || 'km'));
  put('evTarget',pct(v.limit));
  $('evTrackFill').style.width = (v.soc || 0) + '%';
  $('evMarker').hidden = v.limit == null;
  $('evMarker').style.left = (v.limit || 0) + '%';
  put('evToGo',v.remainingEnergy != null ? fmt(s,v.remainingEnergy) + ' kWh' :
    v.limit != null && v.soc != null ? pct(Math.max(0,v.limit - v.soc)) : '–');
  set('evEnergy',fmt(s,pv ? v.energy : v.phases,2),pv ? 'kWh' : '');
  put('evDuration',duration(v.duration));
  put('evRemaining',duration(v.remaining));
  put('evCost',amount(v.cost,2,unit('cost')));
  put('evPrice',amount(v.price,3,unit('price') || (unit('cost') ? unit('cost') + '/kWh' : '')) +
    (v.price != null && !unit('price') && !unit('cost') ? '/kWh' : ''));
  put('evStatus',v.connected === true ? t.cable : t[v.status]);
  ui.pg.querySelector('.evDot').classList.toggle('on',v.connected === true || v.active);
  controls(s,t);
  if (Date.now() - ui.checkedAt >= 60000) history(s,ui);
}

async function history(s,ui) {
  const id = s._c.ev.power, end = Date.now(), start = end - 4 * 3600000;
  ui.checkedAt = end;
  if (!isEnt(id) || !s.hass.callWS || ui.busy) return;
  ui.busy = true;
  try {
    const rows = await s.hass.callWS({type:'history/history_during_period', start_time:new Date(start).toISOString(),
      end_time:new Date(end).toISOString(), entity_ids:[id], minimal_response:true, no_attributes:true, significant_changes_only:false});
    if (s._ev !== ui) return;
    const points = (rows?.[id] || []).map(r => ({
      time:(r.lu ?? r.lc) != null ? (r.lu ?? r.lc)*1000 : Date.parse(r.last_updated || r.last_changed),
      value:measure({state:r.s ?? r.state, attributes:s.st(id)?.attributes},'power'),
    })).filter(r => Number.isFinite(r.time) && r.time <= end).sort((a,b) => a.time-b.time);
    drawHistory(s,ui,points,start,end);
  } catch { if (s._ev === ui) drawHistory(s,ui,[],start,end); }
  finally { ui.busy = false; }
}

function drawHistory(s,ui,points,start,end) {
  const chart = ui.pg.querySelector('.evChart svg'), peak = points.reduce((m,p) => Math.max(m,p.value ?? 0),0);
  const x = t => Math.max(0,336*(t-start)/(end-start)).toFixed(2);
  const y = n => (87 - n / (peak || 1) * 80).toFixed(2);
  let path = '', last = null;
  // Hold each reading until the next sample. Break the line on missing readings.
  for (const p of points) {
    if (last != null) path += 'H' + x(p.time);
    if (p.value != null) path += (last == null ? 'M'+x(p.time)+' ' : 'V') + y(p.value);
    last = p.value;
  }
  if (last != null) path += 'H336';
  ui.pg.querySelector('.evEmpty').hidden = !!path;
  ui.$('evPeak').textContent = path ? fmt(s,peak,2) + ' kW max' : '';
  chart.innerHTML = path ? `<path d="M0 7H336M0 47H336M0 87H336" stroke="rgba(var(--oriel-on-dark),.17)" stroke-dasharray="3 4"/>
    <path d="${path}" stroke="rgb(var(--oriel-accent))" stroke-width="2.6" stroke-linejoin="round" fill="none"/>` : '';
  ui.pg.querySelector('.evTimes').innerHTML = path ? Array.from({length:5},(_,i)=>'<span>'+hm(new Date(start+i*3600000))+'</span>').join('') : '';
}

registerPage({
  key:'ev', icon:'ev', label:'EV', css:EV_CSS,
  enabled(c) { return evAvailable(c.ev); },
  init() {
    const pg = document.createElement('div');
    pg.id = 'pgEV';
    pg.innerHTML = layout(this._c.ev,words(this));
    this._ev = {pg, $:id=>pg.querySelector('#'+id), pending:new Set(), checkedAt:0};
    pg.addEventListener('click',e=>{
      const b = e.target.closest('button[data-key]');
      if (b) return operate(this,b);
      const info = e.target.closest('[data-info]');
      if (info) this.moreInfo(info.dataset.info);
    });
    pg.addEventListener('keydown',e=>{
      if (e.target.matches('[data-info]') && ['Enter',' '].includes(e.key)) { e.preventDefault(); e.target.click(); }
    });
    pg.addEventListener('change',e=>{ if (e.target.matches('select[data-key]')) operate(this,e.target); });
    return pg;
  },
  update() { update(this); },
  stop() { this._ev = null; },
});
