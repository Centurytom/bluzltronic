/* Home thumbnails and Security live video in a real browser with mock HA cards.
   No camera network, credentials or HA services are used. */
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { snapshotUrl } from '../src/live-card.js';

assert.match(snapshotUrl('/api/camera_proxy/camera.front?token=x', 30), /\?token=x&sc=\d+$/);
const browser = await chromium.launch();
try {
  for (const [width, lang] of [[1280,'de'], [390,'de'], [1280,'en']]) {
    const page = await browser.newPage({viewport:{width,height:820},reducedMotion:'reduce'});
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (['warning','error'].includes(m.type())) errors.push(m.text()); });
    await page.clock.install({time:new Date('2026-12-25T10:00:00Z')});
    await page.setContent('<!doctype html><body style="margin:0"><oriel-shell style="display:block;width:100vw"></oriel-shell>');
    await page.addScriptTag({path:'dist/oriel-'+lang+'.js',type:'module'});
    await page.waitForFunction(()=>customElements.get('oriel-shell'));
    await page.evaluate(() => {
      window.card = document.querySelector('oriel-shell');
      window.requests = []; window.calls = [];
      window.loadCardHelpers = async () => ({createCardElement: async config => {
        requests.push(config);
        if (window.delay) await new Promise(resolve => window.finishLoad = resolve);
        const live = document.createElement('div');
        live.dataset.stream = config.entity;
        return live;
      }});
      const preview = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90"><rect fill="#617580" width="160" height="90"/></svg>');
      const sensor = 'binary_sensor.presence';
      window.config = {
        home:{
          room_panel:{title:'Living room', cameras:['camera.front','camera.yard','camera.garage','camera.gate']},
          house:{floors:[{name:'EG', rooms:[{name:'Living Room',type:'living',area:'lounge',rect:[0,0,6,6]}]}]},
          camera_popups:[{flag:'binary_sensor.bell',camera:'camera.yard'}]
        },
        rooms:{items:[{area:'lounge',presence:[sensor]}]},
        security:{cameras:[{camera:'camera.front',name:'Eingang',person:'binary_sensor.visitor'},{camera:'camera.yard'}],
          live_seconds:10}
      };
      card.setConfig(config);
      const cam = (friendly_name,state='idle',entity_picture=preview)=>({state,attributes:{friendly_name,entity_picture}});
      card.hass={language:'en',config:{currency:'EUR',components:[]},services:{},
        areas:{lounge:{name:'Wohnzimmer'}},states:{
          'camera.front':cam('Tür'),'camera.yard':cam('Garten'),'camera.garage':cam('Garage','unavailable'),
          'camera.gate':cam('Gartentor','idle',''), [sensor]:{state:'on',attributes:{}},
          'binary_sensor.bell':{state:'off',attributes:{}}
        },callService:(...a)=>calls.push(a),callWS:async()=>[],callApi:async()=>[]};
      window.change = (id,state) => {
        const states = {...card.hass.states};
        states[id]={...states[id],state,last_changed:new Date().toISOString()};
        card.hass={...card.hass,states};
      };
    });
    const q = s=>page.locator(s);
    const click = s=>q(s).first().evaluate(e=>e.click());
    const live = () => q('#scFeat [data-stream]').evaluateAll(nodes=>nodes.map(el=>el.dataset.stream));
    await q('.roomCam img').first().waitFor({state:'visible'});
    assert.equal(await q('#stage .pill text').first().textContent(),lang==='de'?'Wohnzimmer':'Living Room');
    assert.equal(await q('#roomT').textContent(),lang==='de'?'Wohnzimmer':'Living room');
    assert.equal(await q('#bellX').textContent(),lang==='de'?'Schliessen':'Dismiss');
    assert.equal(await q('#roomCamH').textContent(),lang==='de'?'Kameras':'Cameras');
    assert.deepEqual(await q('.roomCam .nm').allTextContents(),['Eingang','Garten','Garage','Gartentor']);
    assert.equal(await q('.roomCam').nth(2).isDisabled(),true);
    assert.equal(await q('.roomCam img:visible').count(),2);
    assert.equal(await q('.roomCam').nth(3).isEnabled(),true);
    assert.equal(await page.evaluate(()=>requests.length),0);
    const rects = await q('.roomCam').evaluateAll(nodes=>nodes.map(e=>e.getBoundingClientRect().toJSON()));
    assert.ok(rects[0].right < rects[1].left && rects[1].bottom < rects[2].top && rects[0].height>=44);
    if (width===1280) assert.ok(rects[0].left>850);
    if (process.env.ORIEL_SHOTS) await page.screenshot({path:'dev/out/tiles-'+width+'-'+lang+'.jpg'});
    await q('.roomCam').first().click();
    assert.equal(await q('#bell.show [data-stream]').getAttribute('data-stream'),'camera.front');
    await page.evaluate(()=>change('binary_sensor.presence','off'));
    assert.equal(await q('#bell.show').count(),1);
    await page.evaluate(()=>change('binary_sensor.bell','on'));
    assert.equal(await q('#bell.show [data-stream]').getAttribute('data-stream'),'camera.yard');
    await page.evaluate(()=>change('binary_sensor.bell','off'));
    assert.equal(await q('#bell.show').count(),0);
    await page.evaluate(()=>card._setPage('security'));
    assert.deepEqual(await live(),['camera.front']);
    assert.equal(await page.evaluate(()=>requests.at(-1).camera_view),'live');
    await click('#scThumbs button');
    assert.deepEqual(await live(),['camera.yard']);
    await page.evaluate(()=>change('binary_sensor.visitor','on'));
    assert.deepEqual(await live(),['camera.front']);
    await click('#scFeat .scBt');
    await page.evaluate(()=>card.hass={...card.hass});
    assert.deepEqual(await live(),[]);
    await click('#scThumbs button');
    assert.deepEqual(await live(),['camera.yard']);
    await page.clock.fastForward(11000);
    await page.evaluate(()=>card.hass={...card.hass});
    assert.deepEqual(await live(),[]);
    await page.evaluate(()=>{card._setPage('home');});
    await page.evaluate(()=>card._setPage('security'));
    assert.deepEqual(await live(),['camera.yard']);
    await page.evaluate(()=>window.delay=true);
    await click('#scThumbs button');
    await page.evaluate(()=>window.delay=false);
    await click('#scThumbs button');
    await page.evaluate(()=>finishLoad());
    assert.deepEqual(await live(),['camera.yard']);
    await page.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true}); document.dispatchEvent(new Event('visibilitychange'));});
    assert.deepEqual(await live(),[]);
    await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));});
    assert.deepEqual(await live(),['camera.yard']);
    await page.evaluate(()=>card._setPage('home'));
    assert.deepEqual(await live(),[]);
    await page.evaluate(()=>{
      card.setConfig({security:{...config.security,autoplay:false},home:{room_panel:{title:'Living Room West'}}});
      card._setPage('security');
    });
    await click('#scThumbs button');
    assert.deepEqual(await live(),[]);
    await click('#scFeat .scBt');
    assert.deepEqual(await live(),['camera.yard']);
    await page.evaluate(()=>card._setPage('home'));
    assert.equal(await q('#roomT').textContent(),'Living Room West');
    assert.equal(await q('#roomCams').isVisible(),false);
    await page.evaluate(()=>{
      change('camera.front','unavailable');
      card.setConfig({home:{room_panel:{cameras:['camera.yard']}},security:config.security});
    });
    assert.equal(await q('#room .roomCam').isVisible(),true);
    await page.evaluate(()=>card._setPage('security'));
    assert.deepEqual(await live(),[]);
    await page.evaluate(()=>change('camera.front','idle'));
    assert.deepEqual(await live(),['camera.front']);
    await page.evaluate(()=>{
      card.setConfig({home:{room_panel:{title:'Küche',cameras:Array.from({length:18},(_,i)=>'camera.test_'+i),
        lights:[{entity:'light.kitchen',name:'Decke'}]}}});
    });
    assert.equal(await q('#roomCams .roomCam').count(),18);
    assert.ok(await q('#lights').isVisible());
    const panel = await q('#room').evaluate(e=>[e.scrollHeight,e.clientHeight,getComputedStyle(e).overflowY]);
    if (width===1280) assert.ok(panel[0]>panel[1] && panel[1]<=692 && panel[2]==='auto');
    else assert.ok(panel[0]<=panel[1]+1);
    // Each triggered pop-up counts from the first off update. Freeze time to check the exact boundary.
    await page.evaluate(() => {
      window.trigger = state => change('binary_sensor.bell', state);
      window.gate = state => change('input_boolean.gate', state);
      gate('off');
      card.setConfig({home:{room_panel:config.home.room_panel,camera_popups:[
        {...config.home.camera_popups[0], close_delay_seconds:15},
        {flag:'input_boolean.gate',camera:'camera.gate',close_delay_seconds:3}
      ]}});
      card._setPage('home');
    });
    const popup = () => q('#bell.show [data-stream]').evaluateAll(nodes=>nodes.map(el=>el.dataset.stream));
    await page.clock.pauseAt(new Date(await page.evaluate(()=>Date.now()+2000)));
    await page.evaluate(()=>trigger('on'));
    await page.clock.fastForward(20000);
    assert.deepEqual(await popup(),['camera.yard']);
    const loaded = await page.evaluate(()=>requests.length);
    await page.evaluate(()=>trigger('off'));
    await page.clock.fastForward(10000);
    await page.evaluate(()=>trigger('on'));
    await page.clock.fastForward(6000);
    assert.deepEqual(await popup(),['camera.yard']);
    assert.equal(await page.evaluate(()=>requests.length),loaded);
    await page.evaluate(()=>trigger('off'));
    await page.clock.fastForward(10000);
    await page.evaluate(()=>{ change('binary_sensor.presence','on'); trigger('off'); });
    await page.clock.fastForward(4999);
    assert.deepEqual(await popup(),['camera.yard']);
    await page.clock.fastForward(1);
    assert.equal(await q('#bell.show, #feed [data-stream]').count(),0);
    // A replacement camera has its own delay. An older timeout must not close it.
    await page.evaluate(()=>{trigger('on');trigger('off');});
    await page.clock.fastForward(14000);
    await page.evaluate(()=>{gate('on');gate('off');});
    await page.clock.fastForward(2999);
    assert.deepEqual(await popup(),['camera.gate']);
    await page.clock.fastForward(1);
    assert.deepEqual(await popup(),[]);
    // Dismiss immediately during the delay, then reopen on a new event without waiting for another off.
    await page.evaluate(()=>{trigger('on');trigger('off');});
    await click('#bellX');
    assert.equal(await q('#bell.show').count(),0);
    await page.evaluate(()=>trigger('on'));
    assert.deepEqual(await popup(),['camera.yard']);
    await click('#bellX');
    await page.evaluate(()=>card.hass={...card.hass});
    assert.equal(await q('#bell.show').count(),0);
    await page.evaluate(()=>{trigger('off');trigger('on');trigger('off');});
    await click('.roomCam');
    await page.clock.fastForward(16000);
    assert.deepEqual(await popup(),['camera.front']);
    await click('#bellX');
    await page.clock.resume();
    assert.deepEqual(await page.evaluate(()=>calls),[]);
    if(width===1280 && lang==='de') {
      await page.addScriptTag({path:'dev/fake-ha-form.js'});
      await page.evaluate(()=>{
        const editor = document.createElement('oriel-shell-editor');
        editor.hass=card.hass; editor.setConfig(config);
        editor.addEventListener('config-changed',e=>window.saved=e.detail.config);
        card.replaceWith(editor);
      });
      const section = name => q('.sec').filter({has:q('.tg .tt b').filter({hasText:name})});
      const home = section(/^Startseite$/);
      await home.locator('.tg').click();
      await home.locator('.tabs button').filter({hasText:'Raumsteuerung'}).click();
      const f=home.locator('input[data-name="room_panel.cameras"]');
      assert.match(await f.getAttribute('placeholder'),/camera.*comma/);
      await f.fill('camera.gate, camera.yard'); await f.dispatchEvent('change');
      assert.deepEqual(await page.evaluate(()=>saved.home.room_panel.cameras),['camera.gate','camera.yard']);
      await home.locator('.tabs button').filter({hasText:'Kamerafenster'}).click();
      const entry = home.locator('.item[data-where="home.camera_popups.0"]');
      await entry.locator('.lbl').click();
      const seconds = entry.locator('input[data-name="close_delay_seconds"]');
      assert.equal(await seconds.getAttribute('type'),'number');
      assert.match(await seconds.evaluate(e=>e.parentElement.textContent),/Nachlaufzeit.*Sekunden.*sofort/);
      await seconds.fill('15'); await seconds.dispatchEvent('change');
      assert.deepEqual(await page.evaluate(()=>saved.home.camera_popups),[
        {flag:'binary_sensor.bell',camera:'camera.yard',close_delay_seconds:15}
      ]);
      await seconds.fill('0'); await seconds.dispatchEvent('change');
      assert.equal(await page.evaluate(()=>saved.home.camera_popups[0].close_delay_seconds),0);
      const security = section(/^Sicherheit$/);
      await security.locator('.tg').click();
      await security.locator('.tabs button').filter({hasText:'Kameras'}).click();
      const setting=security.locator('input[data-name="autoplay"]');
      assert.ok(await setting.isChecked()); await setting.uncheck();
      assert.equal(await page.evaluate(()=>saved.security.autoplay),false);
    }
    assert.deepEqual(errors,[]);
    console.log('Home camera tiles, pop-up delays, labels and autoplay OK',width,lang);
    await page.close();
  }
} finally { await browser.close(); }
