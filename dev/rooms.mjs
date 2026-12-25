/* Real card, isolated DOM, fake registries and service bus. No live HA connection. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium } from 'playwright';
import { roomList, roomsAvailable, targetFor } from '../src/pages/rooms-data.js';
import { normalise } from '../src/config.js';
import { mkStates, CALLWS_SRC, CALLAPI_SRC } from './mock.mjs';

const areas = {}, entities = {}, states = mkStates();
const floors = { ground: { name: 'Erdgeschoss', level: 0 }, upper: { name: 'Obergeschoss', level: 1 } };
const devices = { central: { area_id: 'lounge' } };
function put(id, area_id, friendly_name, state, attributes = {}) {
  entities[id] = { entity_id: id, area_id };
  states[id] = { entity_id: id, state, attributes: { friendly_name, ...attributes } };
}
const zones = ['lounge', 'kitchen', 'hall', 'garden', 'bath', 'guest', 'office', 'bed'];
const names = ['Wohnzimmer', 'Küche', 'Flur', 'Garten', 'Badezimmer', 'Gästezimmer', 'Büro', 'Schlafzimmer'];
zones.forEach((zone, i) => {
  areas[zone] = { area_id: zone, name: names[i], floor_id: i < 4 ? 'ground' : 'upper' };
  put('sensor.temp_' + zone, zone, 'Temperatur', [23.4,22,20.5,17,24.5,22,23,19.5][i] + '', { device_class: 'temperature', unit_of_measurement: '°C' });
  put('sensor.hum_' + zone, zone, 'Luftfeuchte', 43 + i + '', { device_class: 'humidity' });
  put('binary_sensor.pres_' + zone, zone, 'Präsenz', i % 3 ? 'off' : 'on', { device_class: 'occupancy' });
  put('light.ceiling_' + zone, zone, 'Deckenlicht', i % 2 ? 'off' : 'on');
  put('binary_sensor.window_' + zone, zone, 'Fenster', i === 1 ? 'on' : 'off', { device_class: 'window' });
});
const ac = { current_temperature: 23, temperature: 22, hvac_modes: ['off','cool','heat','dry','fan_only'], fan_modes: ['auto','low','high'], fan_mode: 'auto', min_temp: 16, max_temp: 23, target_temp_step: 0.5, supported_features: 9 };
put('climate.split_a', null, 'Klimaanlage Wohnzimmer', 'cool', ac);
entities['climate.split_a'].device_id = 'central';
put('climate.split_b', 'bed', 'Klimaanlage Schlafzimmer', 'off', ac);
entities['climate.split_b'].device_id = 'central';
put('climate.radiator', 'lounge', 'Fußbodenheizung', 'off', { ...ac, hvac_modes: ['off','heat'], supported_features: 1 });
put('light.reading', 'lounge', 'Leselampe', 'off');
put('light.hidden', 'lounge', 'Hidden', 'on');
entities['light.hidden'].hidden = true;
put('cover.blinds', 'lounge', 'Jalousie', 'open', { device_class: 'blind', supported_features: 11 });
put('cover.garage', 'lounge', 'Garage', 'closed', { device_class: 'garage', supported_features: 11 });
put('media_player.player', 'lounge', 'Lautsprecher', 'paused', { supported_features: 16385 });
const hass = { areas, floors, entities, devices, states, language: 'de', locale: {language:'de-AT'}, services: {}, config:{ currency: 'EUR', components: [] } };
const config = normalise({});
const rooms = roomList(config, hass), lounge = rooms.find(r => r.areaId === 'lounge');
assert(roomsAvailable(config, hass));
assert(!roomsAvailable(normalise({rooms:{enabled:false}}), hass));
assert.equal(rooms.length, 8);
assert.deepEqual(lounge.climate, ['climate.split_a']);
assert.deepEqual(lounge.heating, ['climate.radiator']);
assert.deepEqual(lounge.lights, ['light.ceiling_lounge','light.reading']);
assert.deepEqual(lounge.covers, ['cover.blinds']);
assert.deepEqual(rooms.find(r => r.areaId === 'bed').climate, ['climate.split_b']);
const manual = normalise({rooms:{auto:false,items:[{area:'lounge',climate:'climate.radiator',lights:['light.reading']},{name:'Extra',climate:'climate.split_b'}]}});
const custom = roomList(manual, hass);
assert.equal(custom.length, 2);
assert.deepEqual(custom.find(r => r.areaId).heating, []);
assert.deepEqual(custom.find(r => r.areaId).climate, ['climate.radiator']);
assert.deepEqual(custom.find(r => !r.areaId).climate, ['climate.split_b']);
const plan = normalise({home:{house:{floors:[{name:'EG', rooms:[{name:'Wohnzimmer',area:'lounge',climate:'climate.split_a'}]}]}}});
assert.equal(roomList(plan,hass).length,8);
assert.equal(roomList(plan,hass).find(r=>r.areaId==='lounge').floor,'EG');
assert.equal(targetFor(states['climate.split_a'], 1, 23), 23);
assert.equal(targetFor(states['climate.split_a'], -1, 16), 16);
assert.equal(targetFor({ state:'unavailable', attributes:ac }, 1), null);
assert.equal(targetFor({ state:'heat_cool', attributes:{...ac,supported_features:2} }, 1), null);
const full = JSON.parse(fs.readFileSync('dev/configs/full.json', 'utf8'));
const browser = await chromium.launch();
const errors = [];
fs.mkdirSync('dev/out', {recursive:true});
try {
  for (const [width, height, theme] of [[1280,800,'classic'], [390,844,'midnight-signal'], [360,740,'classic']]) {
    const phone = width < 700;
    const page = await browser.newPage({ viewport:{width,height}, reducedMotion:'reduce' });
    page.setDefaultTimeout(4500);
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type()==='error' || m.type()==='warning') errors.push(m.text()); });
    await page.setContent('<!doctype html><body style="margin:0"><oriel-shell style="display:block;width:100vw"></oriel-shell></body>');
    await page.addScriptTag({path:'dist/oriel-de.js',type:'module'});
    await page.waitForFunction(()=>customElements.get('oriel-shell'));
    await page.evaluate(({hass,full,theme,ws,api}) => {
      window.card = document.querySelector('oriel-shell');
      window.calls = []; window.__ws = []; window.__api = [];
      window.config = { ...full, general:{ ...full.general, theme } };
      card.setConfig(config);
      card.hass = { ...hass, callService: (...args) => {calls.push(args);return Promise.resolve();},
        callWS:eval('('+ws+')'),callApi:eval('('+api+')') };
    }, {hass,full,theme,ws:CALLWS_SRC,api:CALLAPI_SRC});
    const nav = phone ? '#tabs [data-t="rooms"]' : '#rail [data-k="rooms"]';
    const menu = '#roomMenu', main = '#pgRooms';
    const snap = async name => {
      await page.mouse.move(1,1);
      if (process.env.ROOM_SHOTS) await page.screenshot({path:`dev/out/rooms-${width}-${name}.jpg`, quality:88});
    };
    await page.click(nav);
    await page.waitForSelector(menu);
    assert.equal(await page.locator('#roomMenu button').count(), 9);
    await snap('menu');
    await page.keyboard.press('Escape');
    assert(await page.isHidden(menu));
    await page.click(nav);
    await page.click('#roomMenu [data-room=""]');
    await page.waitForSelector('.rmTile');
    assert.equal(await page.locator('.rmTile').count(), 8);
    assert.equal(await page.locator('.rmTile .rmArt').count(),6);
    await page.waitForFunction(()=>[...card.shadowRoot.querySelectorAll('.rmTile .rmArt')].every(e=>e.shadowRoot.querySelector('img').naturalWidth>0));
    assert(await page.locator('.rmTile strong').evaluateAll(titles=>titles.every(el=>el.offsetHeight<30)));
    await snap('overview');
    await page.click('.rmTile[data-room="area:lounge"]');
    assert.equal(await page.textContent(main+' .rmTitle h2'),'Wohnzimmer');
    await page.locator('.rmSummary .rmArt img').evaluate(img=>img.decode());
    await snap('detail');
    assert.equal(await page.evaluate(()=>calls.length),0);
    assert(await page.evaluate(()=>[...card.shadowRoot.querySelectorAll('#pgRooms .rmBody,#pgRooms .rmGroup,#pgRooms .rmRow')].every(e=>e.scrollWidth<=e.clientWidth+1)));
    const ctl = (id,op) => `[data-id="${id}"][data-op="${op}"]`;
    await page.selectOption(ctl('climate.split_a','mode'),'dry');
    await page.selectOption(ctl('climate.split_a','fan'),'low');
    await page.click(ctl('climate.split_a','plus'));
    await page.click(ctl('climate.split_a','plus'));
    assert(await page.isDisabled(ctl('climate.split_a','plus')));
    await page.waitForFunction(()=>calls.length>=3);
    assert.deepEqual(await page.evaluate(()=>calls),[
      ['climate','set_hvac_mode',{entity_id:'climate.split_a',hvac_mode:'dry'}],
      ['climate','set_fan_mode',{entity_id:'climate.split_a',fan_mode:'low'}],
      ['climate','set_temperature',{entity_id:'climate.split_a',temperature:23}],
    ]);
    await page.click(ctl('light.reading','toggle'));
    await page.click(ctl('cover.blinds','close_cover'));
    await page.click(ctl('media_player.player','media_play'));
    assert.deepEqual(await page.evaluate(()=>calls.slice(3).map(c=>c[1])),['toggle','close_cover','media_play']);
    await page.click('.rmPick');
    await page.click('#roomMenu [data-room="area:bed"]');
    assert.equal(await page.textContent(main+' .rmTitle h2'),'Schlafzimmer');
    assert.equal(await page.locator('[data-id="climate.split_a"]').count(),0);
    await page.evaluate(()=>{card.hass.states['climate.split_b'].state='unavailable';card.hass={...card.hass};});
    assert.equal(await page.locator(ctl('climate.split_b','plus')).count(),0);
    assert((await page.textContent(main)).includes('Nicht verfügbar'));
    await page.click('.rmTop .rmRound');
    await page.evaluate(()=>{card.setConfig({rooms:{enabled:false}});});
    assert.equal(await page.locator(menu).count(),0);
    assert.equal(await page.locator(nav).count(),0);
    if (width === 390) {
      // A long room list stays inside the viewport and uses the overflow menu
      // when the user has specified a custom page order.
      await page.evaluate(() => {
        config.general.pages_order = ['home','living','energy','climate','rooms'];
        card.setConfig({...config,rooms:{items:Array.from({length:35},(_,i)=>({name:'Atelier '+i,floor:'Dachgeschoss'}))}});
      });
      await page.click('#tabs [data-more]');
      await page.click('#moreG [data-t="rooms"]');
      await page.waitForSelector(menu);
      assert(await page.locator(menu).evaluate(e => e.scrollHeight > e.clientHeight && e.getBoundingClientRect().top >= 0));
      await page.keyboard.press('End');
      await page.keyboard.press('Enter');
      assert.equal(await page.textContent('.rmTitle h2'),'Atelier 34');
      await page.click('.rmPick');
      await page.click('#roomMenu [data-room="area:lounge"]');
      await page.evaluate(() => {
        window.modeEl = card.shadowRoot.querySelector('[data-id="climate.split_a"][data-op="mode"]');
        modeEl.focus();
        const states = {...card.hass.states};
        states['sensor.temp_lounge'] = {...states['sensor.temp_lounge'],state:'24.2'};
        card.hass = {...card.hass,states};
      });
      assert.equal(await page.textContent('.rmSummary .rmValue'),'24,2°C');
      assert(await page.evaluate(()=>card.shadowRoot.activeElement === modeEl));
      await page.click('.rmPick');
      await page.evaluate(() => card.setConfig({rooms:{enabled:false}}));
      assert.equal(await page.locator(menu).count(),0);
    }
    if (!phone) {
      // Legacy pages can use a separate AC without changing their heating controls.
      await page.evaluate(() => {
        window.more = [];
        card.addEventListener('hass-more-info', e => more.push(e.detail.entityId));
        config.home.room_panel.climate = 'climate.split_a';
        config.living.climate = 'climate.split_b';
        config.home.house.floors[0].rooms.find(r => r.name === 'Kitchen').area = 'kitchen';
        card.setConfig(config);
      });
      await page.click('#roomAC');
      await page.click('#rail [data-k="living"]');
      await page.click('#lrAC');
      assert.deepEqual(await page.evaluate(()=>more),['climate.split_a','climate.split_b']);
      await page.click('#rail [data-k="home"]');
      await page.click('#stage .pill[visibility="visible"]');
      assert.equal(await page.textContent('.rmTitle h2'),'Kitchen');
      await page.addScriptTag({path:'dev/fake-ha-form.js'});
      await page.evaluate(() => {
        window.editor = document.createElement('oriel-shell-editor');
        editor.hass = card.hass;
        editor.setConfig({type:'custom:oriel-shell', living:{climate:'climate.split_b'}});
        editor.addEventListener('config-changed', e => { window.saved = e.detail.config; editor.setConfig(saved); });
        card.replaceWith(editor);
      });
      const section = page.locator('.sec').filter({hasText:'Räume'});
      await section.locator('.tg').click();
      await section.locator('.add').click();
      for (const [k,v] of [['area','lounge'],['climate','climate.split_a']]) {
        const input = section.locator('input[data-name="'+k+'"]');
        await input.fill(v);
        await input.dispatchEvent('change');
      }
      assert.deepEqual(await page.evaluate(()=>saved.rooms.items),[{area:'lounge',climate:'climate.split_a'}]);
      assert.equal(await page.evaluate(()=>saved.living.climate),'climate.split_b');
    }
    await page.close();
    console.log('Room controls and navigation OK at',width,height);
  }
  assert.deepEqual(errors,[]);
} finally { await browser.close(); }
