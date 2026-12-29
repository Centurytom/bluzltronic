/* Run the real editor and dashboard with the same stand-in ha-form as dev/editor.mjs.
   HA owns the icon catalog and its SVGs. Check the selector contract and the
   ha-icon name, size and placement without downloading that catalog. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium } from 'playwright';
import { mkStates, CALLWS_SRC, CALLAPI_SRC } from './mock.mjs';
import { icon, isMdiIcon, P } from '../src/util.js';
import { MDI_OPTION } from '../src/editor/schema.js';

for (const bad of ['mdi:', 'mdi:x" onclick="alert(1)', 'mdi:<img>', 'constructor', '__proto__', ['mdi:coffee']]) {
  assert.equal(isMdiIcon(bad), false);
  assert.equal(icon(bad, 'bulb'), icon('bulb'));
}
const paths = [
  ['home', 'today', 'home.today.0'],
  ['home', 'quick_actions', 'home.quick_actions.0'],
  ['home', 'room_panel', 'home.room_panel.lights.0'],
  ['home', 'room_panel', 'home.room_panel.appliances.0'],
  ['home', 'house', 'home.house.floors.0.rooms.0'],
  ['rooms', 'main', 'rooms.items.0'],
  ['rooms', 'room', 'living.openings.0'],
  ['rooms', 'tv', 'living.streamers.devices.0'],
  ['rooms', 'lights', 'living.lights.0'],
  ['rooms', 'lights', 'living.scenes.0'],
  ['rooms', 'apps', 'living.apps.0'],
  ['heating', 'plant', 'heating', 'emitter'],
];
const config = JSON.parse(fs.readFileSync('dev/configs/full-nova.json', 'utf8'));
config.type = 'custom:oriel-shell';
config.rooms = { auto:false, include_plan:true, items:[{ name:'Office', icon:'desk' }] };
config.home.house.floors = [{ name:'Level', rooms:[{ name:'Lab', type:'office', rect:[0,0,4,4] }] }];
config.heating = { source:'heat_pump', emitter:'floor', circuit_animation:'on', boiler:true, solar:true };
config.living.streamers.selector = 'input_select.streamer';
config.living.streamers.devices[0].option = 'TV';
config.living.streamers.devices.push({ name:'Radio', option:'Radio', media_player:'media_player.radio' });

const browser = await chromium.launch();
try {
  for (const [lang, width] of [['de',1280], ['en',390]]) {
    const page = await browser.newPage({ viewport:{ width,height:800 }, reducedMotion:'reduce' });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.setContent('<!doctype html><body style="margin:0"><oriel-shell-editor></oriel-shell-editor></body>');
    await page.addScriptTag({path:'dev/fake-ha-form.js'});
    await page.addScriptTag({path:'dist/oriel-'+lang+'.js', type:'module'});
    await page.waitForFunction(()=>customElements.get('oriel-shell-editor'));
    await page.evaluate(({config, states, lang, ws, api}) => {
      window.calls=[]; window.__ws=[]; window.__api=[];
      window.hass={states,language:lang,locale:{language:lang},config:{currency:'EUR',components:['nova']},
        services:{light:{},script:{},climate:{},nova:{}},callService:(...a)=>{calls.push(a);return Promise.resolve();},
        callWS:eval('('+ws+')'),callApi:eval('('+api+')')};
      window.ed=document.querySelector('oriel-shell-editor');
      ed.addEventListener('config-changed', e=>{window.saved=e.detail.config;ed.setConfig(saved);});
      ed.setConfig(config); ed.hass=hass;
    }, {config,states:mkStates(),lang,ws:CALLWS_SRC,api:CALLAPI_SRC});
    const result = await page.evaluate(({paths, lang, mode}) => {
      const expect=(ok, why)=>{if(!ok) throw Error(why);};
      const read=(obj,key)=>key.split('.').reduce((x,k)=>x[k],obj);
      const change=(input,value)=>{input.value=value;input.dispatchEvent(new Event('change'));};
      const selected={};
      for (const [section,group,path,field='icon'] of paths) {
        ed._open=section; ed._tab[section]=group; ed._exp=new Set([path]);
        if (group==='house') ed._exp.add('home.house.floors.0');
        ed._render();
        const form=()=>ed._forms.find(x=>x._inputs[field]);
        const input=(key=field)=>form()._inputs[key]?.inp;
        const picker='__mdi_'+field;
        const value=()=>read(saved,path)[field];
        expect(form(),path+' missing field');
        const options=Array.from(input().options);
        expect(options.some(x=>x.value===mode),path+' MDI option');
        if (/room_panel/.test(path)) {
          expect(options.some(x=>x.value==='coffee' && x.textContent===(lang==='de'?'Kaffeemaschine':'Coffee machine')),path+' coffee preset');
          change(input(),'coffee');expect(value()==='coffee',path+' preset');
        }
        const previous=read(ed._config,path)[field];
        change(input(),mode);
        expect(value()===previous,path+' premature change');
        expect(form()._inputs[picker].s.selector.icon,path+' native selector');
        const name = field==='emitter'?'mdi:radiator':'mdi:coffee-maker';
        change(input(picker),name);
        expect(value()===name && !JSON.stringify(saved).includes('__mdi'),path+' save');
        ed._render();
        expect(input().value===mode && input(picker).value===name,path+' reopen');
        change(input(picker),'mdi:bad"');
        expect(value()===name,path+' invalid name');
        change(input(picker),'');
        expect(value()===undefined,path+' clear');
        change(input(picker),name);
        const first=options.find(x=>x.value && x.value!==mode).value;
        change(input(),first);
        expect(value()===first && !input(picker),path+' restore built-in');
        change(input(),mode);
        expect(!input(picker).value,path+' stale picker');
        change(input(picker),name);
        selected[path]=value();
      }
      return Object.keys(selected).length;
    }, {paths,lang,mode:MDI_OPTION});
    assert.equal(result,paths.length);

    await page.evaluate(()=>{
      ed.remove();
      window.card=document.createElement('oriel-shell');
      card.setConfig(saved);card.hass=hass;document.body.appendChild(card);
    });
    await page.waitForFunction(()=>document.querySelector('oriel-shell').shadowRoot?.querySelector('#lights ha-icon'));
    const selectors=['#cells','#qa','#lights','.ap','#lrDoors','#lrSg','#lrLgrid','#lrAg','#lrDv','#lrNpDv','#enMach'];
    const layout=await page.evaluate(selectors=>{
      const root=card.shadowRoot;
      card._enConsFallback();
      const names=selectors.map(s=>[s,root.querySelector(s+' ha-icon')?.getAttribute('icon')]);
      const fallback=root.querySelector('#lights ha-icon > svg.ic');
      const pending=fallback.getClientRects().length>0;
      customElements.define('ha-icon', class extends HTMLElement {
        constructor(){super();this.attachShadow({mode:'open'}).innerHTML='<span style="display:block;width:var(--mdc-icon-size);height:var(--mdc-icon-size)"></span>';}
      });
      const node=root.querySelector('#lights ha-icon'), box=node.getBoundingClientRect();
      const size=node.shadowRoot.firstChild.getBoundingClientRect();
      const hidden=fallback.getClientRects().length===0;
      card._setPage('rooms');card._openRooms(root.querySelector('.rmPick'));
      const rooms=root.querySelectorAll('#roomMenu ha-icon[icon="mdi:coffee-maker"]').length;
      card._closeRooms();card._setPage('heating');
      const emitter=root.querySelector('foreignObject.htSymbol ha-icon');
      return {names,pending,hidden,rooms,widths:[box.width,size.width],emitter:emitter?.getAttribute('icon'),
        heat:root.querySelector('#htWrap').classList.contains('htOn-circuit'),calls:calls.length};
    },selectors);
    for(const [where,name] of layout.names) assert.equal(name,'mdi:coffee-maker',where);
    assert.ok(layout.pending && layout.hidden,JSON.stringify(layout));
    assert.ok(layout.widths[0]>0 && layout.widths[0]===layout.widths[1],JSON.stringify(layout.widths));
    assert.equal(layout.rooms,2); assert.equal(layout.emitter,'mdi:radiator');assert.ok(layout.heat);
    assert.equal(layout.calls,0);
    const builtIn=await page.evaluate(()=>{
      saved.home.room_panel.appliances[0].icon='coffee';
      card.setConfig(saved);card.hass=hass;card._enConsFallback();
      return ['.ap','#enMach .ap2:nth-child(2)'].map(sel=>card.shadowRoot.querySelector(sel+' svg.ic path')?.getAttribute('d'));
    });
    assert.ok(builtIn.every(d=>d===P.coffee),JSON.stringify(builtIn));
    assert.deepEqual(errors,[]);
    console.log(lang,width,paths.length,'MDI fields, dashboard, energy and heating OK');
    await page.close();
  }
} finally { await browser.close(); }
