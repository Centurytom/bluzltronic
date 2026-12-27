// Run from the repository root with Playwright and the published dashboard bundle.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium } from 'playwright';
import { mkStates, CALLWS_SRC, CALLAPI_SRC } from '../dev/mock.mjs';

const script = fs.readFileSync('android/app/src/main/assets/dashboard.js', 'utf8');
const cfg = JSON.parse(fs.readFileSync('dev/configs/full-nova.json', 'utf8'));
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width:390, height:844 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.setContent(`<!doctype html><body style="margin:0">
    <div id="ha-launch-screen"><img class="ha-logo"><div class="ohf-logo"></div></div>
    <home-assistant></home-assistant></body>`);
  assert.equal(await page.evaluate(script),false);
  assert.equal(await page.locator('.ha-logo').isVisible(),false);
  await page.addScriptTag({path:'dist/oriel.js',type:'module'});
  await page.waitForFunction(() => customElements.get('oriel-shell'));
  await page.evaluate(({cfg,st,ws,api}) => {
    document.getElementById('ha-launch-screen').remove();
    const ha = document.querySelector('home-assistant').attachShadow({mode:'open'});
    ha.innerHTML = '<hui-root></hui-root>';
    const root = window.testRoot = ha.querySelector('hui-root').attachShadow({mode:'open'});
    root.innerHTML = '<div class="header" style="height:56px">HA</div><div id="view" style="padding:8px"><oriel-shell></oriel-shell></div>';
    window.__calls = []; window.__ws = []; window.__api = []; window.__msgs = [];
    const el = window.card = root.querySelector('oriel-shell');
    el.setConfig(cfg);
    el.hass = {states:st, services:{light:{}, climate:{}, script:{}, nova:{}}, language:'de',
      locale:{language:'de'}, config:{currency:'EUR',components:[]}, callService:async()=>{},
      callWS:eval('('+ws+')'), callApi:eval('('+api+')')};
  }, {cfg,st:mkStates(),ws:CALLWS_SRC,api:CALLAPI_SRC});
  await page.waitForFunction(() => window.card.shadowRoot?.getElementById('wrap'));
  assert.equal(await page.evaluate(script),true);
  for (const [width,height] of [[390,844],[844,390],[320,640],[412,915],[915,412],[768,1024],[1024,768],[1280,800]]) {
    await page.setViewportSize({width,height});
    await page.waitForTimeout(300);
    const dims = await page.evaluate(() => {
      const root = window.card.shadowRoot;
      const rect = id => root.getElementById(id).getBoundingClientRect();
      const {x,y,width,height} = rect('screen');
      return {x,y,width,height,menu:innerHeight-rect('tabs').bottom,
        header:window.testRoot.querySelector('.header').offsetHeight};
    });
    console.log(width,height,dims);
    assert.deepEqual([dims.x,dims.y,dims.width,dims.height,dims.header],[0,0,width,height,0]);
    if (width < 1280) assert.equal(dims.menu,5);
  }
  await page.evaluate(() => window.card.remove());
  await page.waitForFunction(() => window.testRoot.querySelector('.header').offsetHeight === 56);
  assert.deepEqual(errors,[]);
} finally { await browser.close(); }
