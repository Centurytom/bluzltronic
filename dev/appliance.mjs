/* Exercise successive HA snapshots with the same card instance and no service calls. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium } from 'playwright';
import { mkStates, CALLWS_SRC, CALLAPI_SRC } from './mock.mjs';

const cfg = JSON.parse(fs.readFileSync('dev/configs/full-nova.json', 'utf8'));
const id = process.env.TEST_APPLIANCE_SENSOR || 'sensor.coffee_machine_status';
cfg.home.room_panel.appliances[0] = { name:'Coffee', icon:'coffee', state:id };
cfg.energy.consumers.appliances = ['Coffee'];
const browser = await chromium.launch();
try {
  for (const [file,lang] of [['oriel','de-AT'],['oriel-de','en'],['oriel-en','en']]) {
    const de = file !== 'oriel-en';
    const page = await browser.newPage({ viewport:{width:de?1280:390,height:800}, reducedMotion:'reduce' });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.setContent('<!doctype html><html lang="'+lang+'"><body style="margin:0"><oriel-shell></oriel-shell></body></html>');
    await page.addScriptTag({path:'dist/'+file+'.js',type:'module'});
    await page.waitForFunction(()=>customElements.get('oriel-shell'));
    await page.evaluate(({cfg,states,id,lang,ws,api})=>{
      window.__calls=[]; window.__ws=[]; window.__api=[];
      window.card=document.querySelector('oriel-shell');
      card.setConfig(cfg);
      window.update = (state, attributes={}, formatEntityState) => {
        states[id]={entity_id:id,state,attributes};
        card.hass={states:{...states},locale:{language:lang},language:lang,formatEntityState,
          config:{currency:'EUR',components:['nova']},services:{nova:{},light:{},climate:{},script:{}},
          callWS:eval('('+ws+')'),callApi:eval('('+api+')'),callService:(...a)=>{__calls.push(a);return Promise.resolve();}};
      };
      update('ready');
    }, {cfg,states:mkStates(),id,lang,ws:CALLWS_SRC,api:CALLAPI_SRC});
    await page.waitForFunction(()=>window.card.shadowRoot?.querySelector('#apps .ap .st'));
    const result = await page.evaluate(({id,de,lang})=>{
      const root=card.shadowRoot, tile=root.querySelector('#apps .ap');
      card._enConsFallback();
      const snapshots=[];
      function check(state, label, running, attributes, formatter) {
        update(state,attributes,formatter);
        card._updateEnergy();
        const text=tile.querySelector('.st').textContent;
        const row=card._en.rows.find(r=>r.kind==='app' && r.entity===id);
        if (text!==label || row.s.textContent!==text || tile.classList.contains('run')!==running || row.d.classList.contains('run')!==running)
          throw Error(state+' expected '+label+' running='+running+' got '+text+' / '+row.s.textContent+' '+tile.className);
        snapshots.push(text);
      }
      check('ready',de?'Bereit':'Ready',false);
      const dot=tile.querySelector('.r i');
      if (!tile.classList.contains('ready') || getComputedStyle(dot).display==='none') throw Error('missing ready indicator');
      if (de) check('Bereit','Bereit',false);
      check('heating',de?'Aufheizen':'Heating',true);
      check('brewing',de?'Zubereitung':'Brewing',true);
      check('rinsing',de?'Spülen':'Rinsing',true);
      check('ready',de?'Bereit':'Ready',false);
      check('turned_off',de?'Aus':'Off',false);
      check('on',de?'Ein':'On',true);
      check('off',de?'Aus':'Off',false);
      if (tile.classList.contains('ready') || getComputedStyle(dot).display!=='none') throw Error('stale indicator');
      check('unavailable',de?'Nicht verfügbar':'Not available',false);
      check('unknown',de?'Unbekannt':'Unknown',false);
      check('5.2',de?'5,2 W':'5.2 W',false,{unit_of_measurement:'W'});
      check('custom_cycle','Custom cycle',false,{},()=>{throw Error('no translation');});
      if (lang==='de-AT') {
        check('ready','Bereit',false,{},ent=>ent.state==='ready'?'Bereit':'');
        check('mode_17','Bereit',false,{},ent=>ent.entity_id===id?'Bereit':'');
        check('empty_water_tank','Wassertank leer',false,{},()=> 'Wassertank leer');
      }
      check('ready',de?'Bereit':'Ready',false,{},()=> 'Ready');
      const read=(state,opts={})=>{update(state);return card._appState({state:id,...opts});};
      if (!read('  SpEcIaL ',{run_states:['special']}).run || read('on',{run_states:['special']}).run) throw Error('custom running');
      if (read('PAUSE',{pause_states:'pause'}).text!==(de?'Pausiert':'Paused')) throw Error('pause');
      if (!read('run',{kind:'cooktop'}).run || !read('running').run || read('idle').run) throw Error('existing types');
      card.hass={...card.hass,states:{...card.hass.states,'binary_sensor.test_door':{state:'on',attributes:{}}}};
      if (!card._appState({state:id,door:'binary_sensor.test_door'}).warn) throw Error('door takes priority');
      if (read('running',{finish:'sensor.washer_finish'}).text.indexOf(':')<0) throw Error('finish');
      if (!read('running',{temperature:'sensor.oven_current_temp',setpoint:'sensor.oven_target_temp'}).text.includes('→')) throw Error('temperature');
      return {snapshots,calls:__calls.length};
    }, {id,de,lang});
    assert.equal(result.calls,0); assert.deepEqual(errors,[]);
    console.log(file, result.snapshots.join(' / '));
    await page.close();
  }
} finally { await browser.close(); }
