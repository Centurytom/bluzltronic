/* Per-room presence, including a real timer in the rendered card. No live HA. */
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { normalise } from '../src/config.js';
import { SECTIONS } from '../src/editor/schema.js';
import { actualTemperature, climateRooms, resolveRooms, temperatureReading } from '../src/pages/rooms-data.js';
import { updatePresence } from '../src/pages/room-presence.js';

const motion = 'binary_sensor.wohnzimmer', helper = 'input_boolean.sofa';
const state = (state, attributes = {}) => ({ state, attributes });
const item = { area:'lounge', presence:[motion, helper], presence_minutes:1 };
const lounge = { name:'Wohnzimmer', type:'living', area:'lounge', rect:[0,0,6,6] };
const cfg = { rooms:{ items:[item] }, home:{room_panel:{title:'Wohnzimmer'},house:{floors:[{name:'EG', rooms:[lounge]}]}},
  living:{ title:'Wohnzimmer', temperature:'sensor.raum' } };
const hass = {
  areas:{lounge:{name:'Wohnzimmer'}}, states:{
    [motion]:state('on'), [helper]:state('off'), 'sensor.raum':state('21.1'),
  }, language:'de', config:{currency:'EUR', components:[]}, services:{}
};
const room = SECTIONS.find(s=>s.key==='rooms').groups[0].lists[0].item;
assert(!SECTIONS.some(s=>s.key==='living'));
assert.deepEqual(room.fields.find(f=>f.name==='presence').domains, ['binary_sensor','input_boolean']);
assert.deepEqual(room.fields.find(f=>f.name==='presence_minutes').selector.number,
  {mode:'box',min:1,max:60,step:1});

const r = resolveRooms(normalise(cfg), hass);
assert.equal(r.plan.get(lounge),r.rooms[0]);
assert.equal(r.living,r.rooms[0]);
const old = resolveRooms(normalise({living:{presence:motion}}),hass);
assert.deepEqual(old.rooms[0].presence,[motion]);
const named = {...lounge,area:undefined};
const byName = resolveRooms(normalise({...cfg,home:{house:{floors:[{rooms:[named]}]}}}),hass);
assert.equal(byName.plan.get(named),byName.living);
assert.deepEqual(byName.living.presence,item.presence);
const english = {...named, name:'Living room'};
const bilingual = resolveRooms(normalise({...cfg, home:{house:{floors:[{rooms:[english]}]}}}), hass);
assert.equal(bilingual.plan.get(english),bilingual.rooms[0]);
const imported = resolveRooms(normalise({...cfg, rooms:{...cfg.rooms,include_plan:true},
  home:{...cfg.home,house:{floors:[{rooms:[english]}]}}}), hass);
assert.equal(imported.rooms.length,1);
assert.equal(imported.plan.get(english),imported.panelRoom);
assert.deepEqual(imported.panelRoom.presence,item.presence);
const bySensor = resolveRooms(normalise({...cfg,home:{room_panel:{motion}}}),hass);
assert.equal(bySensor.panelRoom,bySensor.rooms[0]);
const byLabel = resolveRooms(normalise({...cfg,rooms:{items:[{name:'Wohnzimmer',presence:helper}]}}),hass);
assert.equal(byLabel.rooms.length,1);
assert.deepEqual(byLabel.plan.get(lounge).presence,[helper]);
const withArea = resolveRooms(normalise({home:cfg.home}), {...hass,entities:{[motion]:{area_id:'lounge'}},
  states:{[motion]:state('on',{device_class:'occupancy'})}});
assert.deepEqual(withArea.living.presence,[motion]);

// Two rooms may share one sensor without sharing a timeout.
const profiles = [1,60,90,null].map(presence_minutes=>({presence:[motion],presence_minutes}));
let before;
const tick = (value,at) => {
  const update = updatePresence(profiles, {[motion]:state(value)}, before, at);
  before = update.history;
  return profiles.map(p=>p.occupied);
};
assert.deepEqual(tick('off',0),[false,false,false,false]);
assert.deepEqual(tick('on',500),[true,true,true,true]);
assert.deepEqual(tick('off',1000),[true,true,true,false]);
assert.deepEqual(tick('off',61000),[false,true,true,false]);
assert.deepEqual(tick('off',3601000),[false,false,false,false]);
tick('on',3602000);
assert.deepEqual(tick('unavailable',3603000),[null,null,null,null]);
assert.deepEqual(tick('off',3604000),[false,false,false,false]);

// A target is never a substitute for the measured temperature.
assert.equal(actualTemperature(state('heat',{temperature:28}),'climate.lounge'),null);
assert.equal(actualTemperature(state('off',{temperature:28,current_temperature:0}),'climate.lounge'),0);
assert.equal(actualTemperature(state('unavailable',{current_temperature:20}),'climate.lounge'),null);
const linkedCfg = normalise({ ...cfg, rooms:{items:[{...item, heating:['climate.lounge']}]},
  climate:{ rooms:[{ name:'Arbeitszimmer',temperature:'sensor.office' }] } });
const linked = resolveRooms(linkedCfg,hass);
const data = {...hass.states, 'climate.lounge':state('heat',{temperature:25,current_temperature:21.4})};
assert.equal(temperatureReading(linked.plan.get(lounge).temperatureSources,data).value,21.4);
assert.deepEqual(climateRooms(linkedCfg,linked,data,id=>id).map(r=>r.entity),['sensor.office','climate.lounge']);
const twoFloors = normalise({home:{house:{floors:['EG','OG'].map(name=>({name,rooms:[{name:'Bad'}]}))}},
  climate:{thermostats:[{name:'Bad',entity:'climate.bath'}]}});
assert.deepEqual(climateRooms(twoFloors,resolveRooms(twoFloors,{}),data,id=>id).map(r=>r.entity),['','']);
const browser = await chromium.launch();
try {
  for (const width of [1280,390]) {
    const page = await browser.newPage({viewport:{width,height:820},reducedMotion:'reduce'});
    const errors = [];
    page.on('pageerror', e=>errors.push(e.message));
    page.on('console', m=>{if(['warning','error'].includes(m.type()))errors.push(m.text());});
    await page.clock.install({time:new Date('2026-12-25T10:00:00Z')});
    await page.setContent('<!doctype html><body style="margin:0"><oriel-shell style="display:block;width:100vw"></oriel-shell>');
    await page.addScriptTag({path:'dist/oriel-de.js',type:'module'});
    await page.waitForFunction(()=>customElements.get('oriel-shell'));
    await page.evaluate(({cfg,hass})=>{
      window.card = document.querySelector('oriel-shell');
      window.calls = [];
      window.sample = (a,b) => {
        const states = {...card.hass.states};
        states['binary_sensor.wohnzimmer']={state:a,attributes:{}};
        states['input_boolean.sofa']={state:b,attributes:{}};
        card.hass={...card.hass,states};
      };
      card.setConfig(cfg);
      card.hass={...hass,callService:(...a)=>calls.push(a),callWS:async()=>[],callApi:async()=>[]};
    }, {cfg,hass});
    await page.clock.pauseAt(new Date('2026-12-25T10:00:15Z'));
    const visible = () => page.locator('#stage .pill[visibility="visible"]').count();
    const glow = () => page.locator('#hsGlow-0-0').getAttribute('opacity');
    assert.equal(await visible(),1);
    assert.equal(await glow(),'1');
    const pill = () => page.textContent('#stage .pill');
    assert.match(await pill(),/Wohnzimmer21,1°/);
    await page.evaluate(() => {
      const current = structuredClone(card._c);
      current.rooms.items[0].heating=['climate.lounge'];
      card.setConfig(current);
      card.hass={...card.hass,states:{...card.hass.states,
        'climate.lounge':{state:'heat',attributes:{temperature:26,current_temperature:20.8}}}};
    });
    assert.match(await pill(),/Wohnzimmer20,8°/);
    await page.evaluate(() => {
      const current = structuredClone(card._c);
      current.home.house.floors[0].rooms[0].temperature='input_number.actual';
      card.setConfig(current);
      card.hass={...card.hass,states:{...card.hass.states,'input_number.actual':{state:'19.2',attributes:{}}}};
    });
    assert.match(await pill(),/Wohnzimmer19,2°/);
    await page.evaluate(() => {
      card.hass={...card.hass,states:{...card.hass.states,'input_number.actual':{state:'unavailable',attributes:{}}}};
    });
    assert.match(await pill(),/Wohnzimmer20,8°/);
    await page.evaluate(cfg=>card.setConfig(cfg),cfg);
    assert.equal(await page.locator('#mot.on').isVisible(),true);
    await page.evaluate(()=>card.shadowRoot.querySelector('#stage .pill').dispatchEvent(new MouseEvent('click',{bubbles:true})));
    assert.equal(await page.textContent('.rmTitle h2'),'Wohnzimmer');
    assert.equal(await page.textContent('.rmSummary .rmPresence.rmOn'),'Belegt');
    await page.evaluate(()=>sample('off','on'));
    assert.equal(await visible(),1);
    await page.evaluate(()=>sample('off','off'));
    await page.clock.fastForward(59000);
    assert.equal(await visible(),1);
    assert.equal(await page.textContent('.rmPresence'),'Belegt');
    await page.evaluate(()=>{sample('on','off');card._setPage('living');});
    assert.equal(await page.locator('#lrPres.on').isVisible(),true);
    assert.equal(await page.textContent('#lrPres'),'Jemand ist hier');
    await page.clock.fastForward(2000);
    assert.equal(await visible(),1);
    await page.evaluate(()=>sample('off','off'));
    await page.clock.fastForward(60001);
    assert.equal(await visible(),0);
    assert.equal(await glow(),'0');
    assert.equal(await page.locator('#mot.on').count(),0);
    assert.equal(await page.textContent('#lrPres'),'Leer');
    await page.evaluate(()=>{sample('on','off');card._selectRoom('');});
    assert.equal(await page.textContent('.rmTile .rmPresence.rmOn'),'Belegt');
    await page.evaluate(()=>sample('unavailable','off'));
    assert.equal(await page.textContent('.rmTile .rmPresence'),'Nicht verfügbar');
    assert.equal(await visible(),0);
    assert.deepEqual(await page.evaluate(()=>calls),[]);
    assert.deepEqual(errors,[]);
    await page.evaluate(()=>{sample('on','off'); sample('off','off');card.setConfig({});});
    await page.clock.fastForward(60001);
    assert.equal(await visible(),0);
    if (width === 1280) {
      await page.clock.resume();
      await page.addScriptTag({path:'dev/fake-ha-form.js'});
      await page.evaluate(({cfg})=>{
        const editor = document.createElement('oriel-shell-editor');
        editor.hass=card.hass;editor.setConfig(cfg);
        editor.addEventListener('config-changed',e=>window.saved=e.detail.config);
        card.replaceWith(editor);
      },{cfg});
      const sec=page.locator('.sec').filter({has:page.locator('.tg .tt b',{hasText:/^Räume$/})});
      await sec.locator('.tg').click();
      await sec.locator('.item[data-where="rooms.items.0"] .lbl').click();
      const f=sec.locator('input[data-name="presence_minutes"]');
      await f.fill('12'); await f.dispatchEvent('change');
      const saved = await page.evaluate(()=>window.saved);
      assert.deepEqual(saved.rooms.items[0],{...item,presence_minutes:12});
      assert.deepEqual(saved.living,cfg.living);
      assert.equal(await page.locator('.tg .tt b',{hasText:'Wohnzimmer'}).count(),0);
    }
    assert.deepEqual(errors,[]);
    console.log('Room presence OK at',width);
    await page.close();
  }
} finally { await browser.close(); }
