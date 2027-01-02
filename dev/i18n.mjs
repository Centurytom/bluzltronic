/* Check the language editions against identical Home Assistant data, including an
   opposite HA locale. Set ORIEL_I18N_SHOTS=1 to inspect each page under dev/out. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium } from 'playwright';
import * as en from '../src/i18n/en.js';
import * as de from '../src/i18n/de.js';
import { mkStates, CALLWS_SRC, CALLAPI_SRC } from './mock.mjs';

const placeholders = s => (s.match(/\{[\w.]+\}/g) || []).sort();
for (const table of ['S','ED','WX','HVAC']) {
  assert.deepEqual(Object.keys(de[table]).sort(), Object.keys(en[table]).sort(), table);
  for (const [k,v] of Object.entries(en[table])) {
    assert.deepEqual(placeholders(de[table][k]), placeholders(v), k);
    if (v.trim()) assert.ok(de[table][k].trim(), k);
  }
}
assert.equal(de.S.alarm_disarmed,'Inaktiv');
assert.equal(de.S.ev_disarmed,'Alarm inaktiv');
assert.equal(en.S.alarm_disarmed,'Disarmed');
const cfg = JSON.parse(fs.readFileSync('dev/configs/full-nova.json','utf8'));
// Omit the user-defined title so this checks the built-in navigation label.
delete cfg.living.title;
cfg.rooms = { auto:false, items:[{name:'Studio 1.2', lights:['light.study']}] };
cfg.ev = { power:'sensor.ev_power' };
cfg.heating = { source:'heat_pump', boiler:true, rod:true, solar:true };
const states = { ...mkStates(), 'sensor.ev_power':{state:'3.7',attributes:{unit_of_measurement:'kW'}} };
const shots = process.env.ORIEL_I18N_SHOTS;
if (shots) fs.mkdirSync('dev/out',{recursive:true});
const browser = await chromium.launch();
try {
  for (const [file,lang,expected,width] of [
    ['oriel-de','en-GB','de',1280], ['oriel-en','de-AT','en',1280],
    ['oriel','de-AT','de',390], ['oriel','en-GB','en',390]
  ]) {
    const page = await browser.newPage({viewport:{width,height:width===390?844:800},reducedMotion:'reduce'});
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.setContent(`<!doctype html><html lang="${lang}"><body style="margin:0"><oriel-shell style="display:block;width:100vw"></oriel-shell></body></html>`);
    await page.addScriptTag({path:`dist/${file}.js`,type:'module'});
    await page.waitForFunction(()=>customElements.get('oriel-shell'));
    assert.deepEqual(await page.evaluate(() => window.customCards.filter(c => c.type === 'oriel-shell').map(c => c.name)), ['BLUZLTRONIC (Oriel)']);
    await page.evaluate(({cfg,states,lang,ws,api})=>{
      window.__calls = []; window.__ws = []; window.__api = [];
      window.card = document.querySelector('oriel-shell');
      card.setConfig(cfg);
      card.hass = {states, locale:{language:lang},language:lang,services:{nova:{},light:{},climate:{},script:{}},
        config:{currency:'EUR',components:['nova']},callWS:eval('('+ws+')'),callApi:eval('('+api+')'),
        callService:(...a)=>{__calls.push(a);return Promise.resolve();}};
    },{cfg,states,lang,ws:CALLWS_SRC,api:CALLAPI_SRC});
    await page.waitForTimeout(300);
    const german = expected==='de';
    const {S, ED} = german ? de : en;
    const nav = await page.evaluate(()=>Object.fromEntries([...card.shadowRoot.querySelectorAll('#rail [data-k]')].map(e=>[e.dataset.k,e.title])));
    for (const key of ['home','living','energy','heating','climate','family','security','vacuum','nova','system']) {
      assert.equal(nav[key], S['page_'+key], key);
    }
    assert.equal(nav.rooms,german?'Räume':'Rooms');
    assert.equal(nav.ev,'EV');
    assert.equal(await page.evaluate(()=>card.lang().split('-')[0]),expected);
    const output = {nav};
    for (const key of Object.keys(nav)) {
      await page.evaluate(k=>card._setPage(k),key);
      await page.waitForTimeout(shots ? 350 : 90);
      output[key] = await page.evaluate(k=>card._pages[k].el.innerText,key);
      if (shots) await page.screenshot({path:`dev/out/${expected}-${width}-${key}.jpg`});
    }
    if (shots) fs.writeFileSync(`dev/out/${expected}-${width}.json`,JSON.stringify(output,null,2));
    assert.match(output.rooms,/Studio 1\.2/);
    assert.match(output.heating,german?/Heizkreis/:/Heating circuit/);
    assert.equal(await page.locator('#pgHeating .fbFloor text').textContent(),german?'Fussbodenheizung':'Underfloor heating');
    if (width === 390) {
      await page.locator('#tabs [data-more]').click();
      await page.locator('#moreG [data-t=heating]').click();
      assert.equal(await page.evaluate(()=>card._page),'heating');
    }
    assert.match(output.ev,german?/Ladeleistung/i:/Charging power/i);
    assert.equal(await page.textContent('#evPower'),german?'3,70kW':'3.70kW');
    await page.addScriptTag({path:'dev/fake-ha-form.js'});
    const editorText = await page.evaluate(async()=>{
      const editor = document.createElement('oriel-shell-editor');
      editor.hass = card.hass; editor.setConfig({type:'custom:oriel-shell'});
      card.replaceWith(editor);
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      return editor.shadowRoot.textContent;
    });
    for (const section of ['general','energy','climate','security','rooms','ev','heating']) {
      assert.ok(editorText.includes(ED['sec.'+section]),section);
    }
    assert.deepEqual(await page.evaluate(()=>__calls),[]);
    assert.deepEqual(errors,[]);
    console.log(file,lang,'→',expected,width,Object.keys(nav).join(' '));
    await page.close();
  }
} finally { await browser.close(); }
