/* Local dashboard + editor checks with synthetic HA states. No service is called. */
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { heatingAvailable, heatingReadings } from '../src/pages/heating-data.js';

assert.equal(heatingAvailable({}),false);
assert.equal(heatingAvailable({source:'oil',enabled:false}),false);
const conf = {source:'heat_pump',supply:'sensor.hot',manual:{supply:42,return:29,outside:0},boiler:true,boiler_temp:'water_heater.dhw',
  boiler_target:'water_heater.dhw',power:'sensor.watts',energy:'sensor.wh',rod:true,rod_power:'sensor.rod',running:'binary_sensor.active'};
const reading = (state,unit) => ({state,attributes:{unit_of_measurement:unit}});
const fixture = {
  'sensor.hot':reading('36','°C'), 'binary_sensor.active':reading('on'),
  'sensor.watts':reading('1850','W'), 'sensor.wh':reading('11230','Wh'), 'sensor.rod':reading('0','W'),
  'water_heater.dhw':{state:'heat_pump',attributes:{current_temperature:48,temperature:53}},
};
const v = heatingReadings(conf,fixture);
assert.equal(v.values.supply.n,36);
assert.equal(v.values.return.manual,true);
assert.equal(v.values.outside.n,0);
assert.equal(v.values.delta.n,7);
assert.equal(v.values.boiler_temp.n,48);
assert.equal(v.values.boiler_target.n,53);
assert.equal(v.values.power.n,1.85);
assert.equal(v.values.energy.n,11.23);
assert.equal(v.flags.running,true);
assert.equal(v.flags.rod,false);
assert.equal(heatingReadings(conf,{}).values.supply.n,null);
assert.equal(heatingReadings(conf,{'sensor.hot':reading('unavailable','°C')}).values.supply.n,null);
assert.equal(heatingReadings({boiler:false,rod:true,rod_running:'binary_sensor.active'},fixture).flags.rod,null);
assert.equal(heatingReadings({energy:'sensor.gas'},{'sensor.gas':reading('1.7','m³')}).values.energy.unit,'m³');

const browser=await chromium.launch();
try {
  for (const [width,lang] of [[1280,'de'],[360,'de'],[1280,'en'],[320,'en']]) {
    const page=await browser.newPage({viewport:{width,height:800},reducedMotion:'no-preference'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{ if (['error','warning'].includes(m.type())) errors.push(m.text()); });
    await page.setContent('<!doctype html><body style="margin:0"><oriel-shell></oriel-shell>');
    await page.addScriptTag({path:'dist/oriel-'+lang+'.js',type:'module'});
    await page.waitForFunction(()=>customElements.get('oriel-shell'));
    await page.evaluate(({fixture,conf,lang})=>{
      const card=window.card=document.querySelector('oriel-shell');
      window.r=card.shadowRoot;
      card.hass={states:fixture,language:lang,services:{},locale:{language:lang},config:{currency:'EUR',components:[]},
        callWS:async()=>[],callApi:async()=>[],callService:async()=>{throw Error('Heating called a service');}};
      window.demo={...conf,boiler_running:conf.running,solar_running:conf.running,rod_running:conf.running,
        manual:{...conf.manual,solar_supply:72,solar_return:45},solar_power:conf.power,solar_energy:conf.energy,rod_energy:conf.energy};
    },{fixture,conf,lang});
    assert.equal(await page.locator('#rail [data-k=heating]').count(),0);
    await page.evaluate(()=>card.setConfig({heating:demo}));
    const link=page.locator(width===1280?'#rail [data-k=heating]':'#tabs [data-t=heating]');
    assert.equal(await link.getAttribute('aria-label'),lang==='de'?'Heizung':'Heating');
    await link.click();
    assert.ok(await page.locator('#pgHeating .fbFloor').isVisible());
    assert.match(await page.locator('#pgHeating .fbFloor text').textContent(),lang==='de'?/Fussbodenheizung/:/Underfloor heating/);
    await page.evaluate(()=>{
      card.hass={...card.hass,states:{...card.hass.states,'binary_sensor.pump':{state:'off',attributes:{}}}};
      card.setConfig({heating:{...demo,circuit_running:'binary_sensor.pump'}});
      card._setPage('heating');
    });
    assert.equal(await page.locator('.fbFloor').evaluate(e=>e.getAnimations({subtree:true}).length),0);
    assert.ok(await page.locator('.htFan').evaluate(e=>e.getAnimations().length>0));
    // With no sensors the two modes still animate both pipes independently.
    await page.evaluate(()=>{
      window.pumpCalls=[];
      card.hass={...card.hass,callService:async(...a)=>pumpCalls.push(a)};
      card.setConfig({heating:{source:'heat_pump',solar:true}});
      card._setPage('heating');
    });
    const mode=k=>page.locator('[data-ht-mode="'+k+'"]');
    const flow=k=>page.locator('.ht-'+k+' .htFlow').evaluateAll(nodes=>nodes.map(el=>getComputedStyle(el).animationName!=='none'));
    const checkFlow=async(circuit,solar)=>{
      assert.deepEqual(await flow('circuit'),[circuit,circuit]);
      assert.deepEqual(await flow('solar'),[solar,solar]);
    };
    assert.equal(await page.locator('.htStats').count(),0);
    assert.equal(await mode('circuit').inputValue(),'auto');
    await checkFlow(false,false);
    await mode('circuit').selectOption('on');
    await checkFlow(true,false);
    await mode('solar').selectOption('on');
    await page.evaluate(()=>{card.hass={...card.hass};card._setPage('home');card._setPage('heating');});
    await checkFlow(true,true);
    await mode('circuit').selectOption('off');
    await checkFlow(false,true);
    await mode('solar').selectOption('auto');
    await checkFlow(false,false);
    // Defaults take precedence over auto until the user chooses automatic mode again.
    await page.evaluate(()=>{
      card.setConfig({heating:{source:'oil',solar:true,circuit_animation:'off',solar_animation:'on',
        running:'binary_sensor.active',power:'sensor.rod',solar_running:'binary_sensor.pump'}});
      card._setPage('heating');
    });
    assert.equal(await mode('circuit').inputValue(),'off');
    assert.equal(await mode('solar').inputValue(),'on');
    await checkFlow(false,true);
    assert.equal(await page.locator('.htMetric').count(),1);
    assert.match(await page.locator('[data-ht=power]').textContent(),/^0[,.]0kW$/);
    assert.equal(await page.locator('.htOn-running').count(),1);
    await mode('circuit').selectOption('auto');await mode('solar').selectOption('auto');
    await checkFlow(true,false);
    await page.evaluate(()=>{card.hass={...card.hass,states:{...card.hass.states,'binary_sensor.pump':{state:'on',attributes:{}}}};});
    await checkFlow(true,true);
    await page.evaluate(()=>{
      card.setConfig({heating:{source:'gas',solar:true,circuit_running:'binary_sensor.active',solar_running:'binary_sensor.active'}});
      card._setPage('heating');
    });
    await mode('solar').selectOption('off');
    await checkFlow(true,false);
    await mode('circuit').selectOption('on');
    await page.evaluate(()=>{card.hass={...card.hass,states:{...card.hass.states,'binary_sensor.active':{state:'unavailable',attributes:{}}}};});
    await checkFlow(true,false);
    await mode('circuit').selectOption('auto');
    await checkFlow(false,false);
    await page.evaluate(fixture=>{card.hass={...card.hass,states:fixture};},fixture);
    await checkFlow(true,false);
    // Hot water has its own override even with no status, temperature or power sensors.
    assert.equal(await mode('boiler').count(),0);
    await page.evaluate(()=>{
      card.setConfig({heating:{source:'oil',boiler:true,solar:true,rod:true,rod_running:'binary_sensor.active'}});
      card._setPage('heating');
    });
    const checkTank=async active=>{
      assert.deepEqual(await flow('boiler'),[active,active]);
      assert.equal(await page.locator('.htOn-boiler').count(),Number(active));
    };
    assert.equal(await mode('boiler').inputValue(),'auto');
    await checkTank(false);
    await mode('boiler').selectOption('on');
    await checkTank(true);
    await checkFlow(false,false);
    await mode('solar').selectOption('on');await mode('circuit').selectOption('on');
    await page.evaluate(()=>{card.hass={...card.hass};card._setPage('home');card._setPage('heating');});
    await checkTank(true);
    await mode('boiler').selectOption('off');
    await checkTank(false);
    await checkFlow(true,true);
    assert.equal(await page.locator('.htOn-rod').count(),1);
    await mode('boiler').selectOption('auto');
    await checkTank(false);
    await page.evaluate(()=>{
      card.setConfig({heating:{source:'heat_pump',boiler:true,boiler_animation:'on',boiler_running:'binary_sensor.tank'}});
      card._setPage('heating');
    });
    await checkTank(true);
    const tankState=state=>page.evaluate(state=>{
      card.hass={...card.hass,states:{...card.hass.states,'binary_sensor.tank':{state,attributes:{}}}};
    },state);
    await tankState('off');await checkTank(true);
    await mode('boiler').selectOption('auto');await checkTank(false);
    await tankState('on');await checkTank(true);
    await mode('boiler').selectOption('off');await checkTank(false);
    await mode('boiler').selectOption('auto');await checkTank(true);
    await tankState('unavailable');await checkTank(false);
    assert.deepEqual(await page.evaluate(()=>pumpCalls),[]);
    // Every subset of the five energy readings is valid, including an empty selection.
    const metrics=await page.evaluate(()=>{
      const keys=['power','heat_power','energy','heat_energy','cop'];
      for(let bits=0;bits<32;bits++) {
        const selected=keys.filter((k,i)=>bits&(1<<i));
        const cfg=Object.fromEntries(selected.map(k=>[k,'sensor.rod']));
        card.setConfig({heating:{source:'heat_pump',...cfg}});card._setPage('heating');
        const shown=Array.from(r.querySelectorAll('.htMetric [data-ht]'),el=>el.dataset.ht);
        if (shown.join()!==selected.join() || !!r.querySelector('.htStats')!==!!bits) return {selected,shown};
      }
      return null;
    });
    assert.equal(metrics,null);
    const fuelLabels=lang==='de'
      ? {oil:'Ölverbrauch seit letzter Tankfüllung',gas:'Gas heute',heat_pump:'Strom heute'}
      : {oil:'Oil used since last refill',gas:'Gas today',heat_pump:'Electricity today'};
    for (const [source,label] of Object.entries(fuelLabels)) {
      await page.evaluate(source=>{
        card.hass={...card.hass,states:{...card.hass.states,'sensor.oil':{state:'827.5',attributes:{unit_of_measurement:'l'}}}};
        card.setConfig({heating:{...demo,source,energy:source==='oil'?'sensor.oil':demo.energy,heat_power:demo.power,heat_energy:demo.energy}});
        card._setPage('heating');
      },source);
      const metric=page.locator('.htMetric:has([data-ht=energy])');
      assert.equal(await metric.locator('.htSub').textContent(),label);
      assert.ok(await metric.locator('.htSub').evaluate(el=>el.scrollWidth<=el.clientWidth+1 && el.scrollHeight<=el.clientHeight+1));
      if(source==='oil') assert.equal(await metric.locator('[data-ht=energy]').textContent(),lang==='de'?'827,5l':'827.5l');
    }
    const problems=await page.evaluate(()=>{
      const issues=[];
      for (const emitter of ['radiator','floor']) for (const source of ['heat_pump','oil','gas']) for (const [boiler,rod] of [[false,false],[true,false],[true,true]]) for (const solar of [false,true]) {
        card.setConfig({heating:{...demo,source,emitter,boiler,rod,solar}});card._setPage('heating');
        const q=s=>r.querySelector(s), panel=q('#htWrap');
        const detail=[source,emitter,boiler,rod,solar];
        if (!!q('.fbFloor')!==(emitter==='floor') || !!q('.htRadLight')!==(emitter==='radiator')) issues.push(['emitter',detail]);
        if (emitter==='floor' && (r.querySelectorAll('.fbWater').length!==2 || getComputedStyle(q('.fbWater')).animationName!=='fbPulse')) issues.push(['floor loop',detail]);
        if(!panel || !!q('.htFan')!==(source==='heat_pump') || !!q('.ht-boiler')!==boiler || !!q('.htRod')!==rod || !!q('.ht-solar')!==solar) issues.push(['parts',detail]);
        if(r.querySelectorAll('.htFlow').length!==2*(1+Number(boiler)+Number(solar)))issues.push(['flows',detail]);
        if([...r.querySelectorAll('.htPanel')].some(el=>el.scrollHeight>el.clientHeight+1||el.scrollWidth>el.clientWidth+1))issues.push(['panel',detail]);
        if(panel.scrollWidth>panel.clientWidth+1) issues.push(['width',detail]);
        if(!q('.htOn-circuit') || !q('.htScene').getAnimations({subtree:true}).length) issues.push(['animation',detail]);
      }
      return issues;
    });
    assert.deepEqual(problems,[]);
    await page.evaluate(()=>{card.hass={...card.hass,states:{...card.hass.states,'binary_sensor.active':{state:'off',attributes:{}}}};});
    assert.equal(await page.locator('.htScene').evaluate(e=>e.getAnimations({subtree:true}).length),0);
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.evaluate(fixture=>{card.hass={...card.hass,states:fixture};},fixture);
    assert.equal(await page.locator('.htScene').evaluate(e=>e.getAnimations({subtree:true}).length),0);
    assert.equal(await page.locator('#bellX').textContent(),lang==='de'?'Schliessen':'Dismiss');
    if(width===1280 && lang==='de'){
      await page.addScriptTag({path:'dev/fake-ha-form.js'});
      await page.evaluate(()=>{
        const ed=document.createElement('oriel-shell-editor');
        ed.hass=card.hass; ed.setConfig({type:'custom:oriel-shell'});
        ed.addEventListener('config-changed',e=>window.saved=e.detail.config);
        card.replaceWith(ed);
      });
      const section=page.locator('.sec').filter({has:page.locator('.tg .tt b').filter({hasText:/^Heizung$/})});
      await section.locator('.tg').click();
      const f=key=>section.locator('[data-name="'+key+'"]');
      assert.equal(await f('emitter').inputValue(),'floor');
      await f('source').selectOption({label:'Gastherme'});
      await f('emitter').selectOption({label:'Heizkörper'});
      assert.equal(await f('rod').count(),0);
      await f('boiler').check();await f('rod').check();await f('solar').check();
      const tab=name=>section.locator('.tabs button').filter({hasText:name}).click();
      await tab('Energie');await f('energy').fill('sensor.gas');await f('energy').dispatchEvent('change');
      await tab('Festwerte');await f('manual.supply').fill('45');await f('manual.supply').dispatchEvent('change');
      assert.deepEqual(await page.evaluate(()=>saved.heating),{source:'gas',emitter:'radiator',boiler:true,rod:true,solar:true,energy:'sensor.gas',manual:{supply:45}});
      await tab('Anlage');
      await f('emitter').selectOption({label:'Fussbodenheizung'});
      assert.equal(await page.evaluate(()=>saved.heating.emitter),'floor');
      await tab('Heizkreis');
      assert.equal(await f('circuit_animation').inputValue(),'auto');
      await f('circuit_animation').selectOption('on');
      await tab('Warmwasser');
      assert.equal(await f('boiler_animation').inputValue(),'auto');
      await f('boiler_animation').selectOption('on');
      await tab('Solarthermie');
      assert.equal(await f('solar_animation').inputValue(),'auto');
      await f('solar_animation').selectOption('off');
      await tab('Energie');
      assert.deepEqual(await f('energy').evaluate(e=>e.closest('ha-form')._schema.map(x=>x.required)),[false,false,false,false,false]);
      await f('energy').fill('');await f('energy').dispatchEvent('change');
      assert.equal(await page.evaluate(()=>'energy' in saved.heating),false);
      assert.equal(await page.evaluate(()=>saved.heating.circuit_animation),'on');
      assert.equal(await page.evaluate(()=>saved.heating.solar_animation),'off');
      assert.equal(await page.evaluate(()=>saved.heating.boiler_animation),'on');
      assert.equal(await page.evaluate(()=>'boiler_running' in saved.heating),false);
      await tab('Anlage');await f('source').selectOption({label:'Ölheizung'});
      await tab('Energie');
      assert.equal(await f('energy').evaluate(e=>e.closest('label').textContent),'Ölverbrauch seit letzter Tankfüllung');
    }
    assert.deepEqual(errors,[]);
    console.log('36 heating configurations OK',width,lang);
    await page.close();
  }
} finally { await browser.close(); }
