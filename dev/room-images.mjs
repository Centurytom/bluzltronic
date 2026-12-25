/* Check the bundled illustrations, editor and HA media calls without a live installation. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium } from 'playwright';
import { normalise } from '../src/config.js';
import { SCENES, sceneFor } from '../src/room-images/catalog.js';
import { roomList } from '../src/pages/rooms-data.js';
import { mkStates, CALLWS_SRC, CALLAPI_SRC } from './mock.mjs';

assert.equal(SCENES.length, 13);
for (const [key, german, english] of SCENES) {
  for (const name of [german.toUpperCase(), english, german + ' 2']) assert.equal(sceneFor({ name }), key, name);
}
for (const [name, key] of Object.entries({
  Kueche:'kitchen', Buero:'office', 'Gäste-WC':'wc', Waschküche:'utility', HWR:'utility',
  Heizkeller:'boiler', Kellerbar:'bar', Speisekammer:'pantry', Garten:'', Flur:'', Barbara:'',
})) assert.equal(sceneFor({ name }), key, name);
assert.equal(sceneFor({ areaId:'kinderzimmer_og' }), 'kids');
assert.equal(sceneFor({ type:'toilet' }), 'wc');
assert.equal(sceneFor({ name:'Büro', room_image:'bar' }), 'bar');
assert.equal(sceneFor({ name:'Büro', room_image:'none' }), '');
assert.equal(sceneFor({ name:'Büro', room_image:'unknown' }), 'office');
const home = { house:{ floors:[{ name:'EG', rooms:[{ name:'Küche', area:'a', picture:'/local/a.jpg' }] }] } };
assert.equal(roomList(normalise({home}))[0].picture, '/local/a.jpg');
const override = roomList(normalise({home,rooms:{items:[{area:'a',room_image:'pantry'}]}}))[0];
assert.equal(override.picture, undefined);
assert.equal(sceneFor(override), 'pantry');

const browser = await chromium.launch();
const full = JSON.parse(fs.readFileSync('dev/configs/full.json', 'utf8'));
const errors = [], requests = [];
try {
  const page = await browser.newPage({ viewport:{width:1280,height:800}, deviceScaleFactor:process.env.ROOM_SHOTS ? 2 : 1, reducedMotion:'reduce' });
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(7500);
  await page.route('https://oriel.test/**', route => {
    requests.push(new URL(route.request().url()).pathname);
    return route.fulfill({ path:'src/room-images/office.webp', contentType:'image/webp' });
  });
  await page.setContent('<!doctype html><body style="margin:0"><oriel-shell style="display:block;width:100vw"></oriel-shell></body>');
  await page.addScriptTag({path:'dist/oriel-de.js',type:'module'});
  await page.waitForFunction(()=>customElements.get('oriel-shell'));
  await page.evaluate(({full,states,ws,api,rooms})=>{
    window.card = document.querySelector('oriel-shell');
    window.__ws=[]; window.__api=[]; window.resolved=[];
    window.cfg={...full, rooms:{auto:false,items:rooms}};
    const wsCall=eval('('+ws+')');
    card.setConfig(cfg);
    card.hass={ states, areas:{a:{name:'Küche'}}, language:'de', config:{currency:'EUR'},services:{},
      hassUrl: path=>'https://oriel.test'+path,
      callWS: async message=>{
        if(message.type!=='media_source/resolve_media') return wsCall(message);
        resolved.push(message.media_content_id);
        if(message.media_content_id.endsWith('broken')) throw Error('Unavailable');
        return {url:'/media/other.webp'};
      },callApi:eval('('+api+')') };
    card._setPage('rooms');
  },{full,states:mkStates(),ws:CALLWS_SRC,api:CALLAPI_SRC,rooms:SCENES.map(([,name])=>({name}))});
  const illustrations = page.locator('.rmTile .rmArt img');
  assert.equal(await illustrations.count(),13);
  assert.equal(await illustrations.evaluateAll(async imgs=>{
    await Promise.all(imgs.map(i=>i.decode()));
    return new Set(imgs.filter(i=>i.src.startsWith('data:image/webp') && i.naturalWidth >= 480).map(i=>i.src)).size;
  }),13);
  assert.deepEqual(requests,[]);
  // An area rename may replace an illustration with a normal icon without a card rebuild.
  await page.evaluate(()=>{
    card.setConfig({...cfg,rooms:{auto:true}});
    card._setPage('rooms');
  });
  assert.equal(await page.locator('.rmTile [data-scene="kitchen"]').count(),1);
  await page.evaluate(()=>{card.hass={...card.hass,areas:{a:{name:'Flur'}}};});
  assert.equal(await page.locator('.rmTile .rmIcon').evaluate(el=>!el.shadowRoot && !!el.querySelector('svg')),true);
  await page.evaluate(()=>{card.hass={...card.hass,areas:{a:{name:'Küche'}}};});
  assert.equal(await page.locator('.rmTile [data-scene="kitchen"] img').count(),1);
  await page.evaluate(()=>{
    cfg.rooms.items=[
      {name:'Bad', picture:'media-source://image_upload/abc'},
      {name:'BAR', picture:{media_content_id:'media-source://media_source/local/bar'}},
      {name:'Büro', picture:'/local/my-office.jpg'},
      {name:'WC', room_image:'none'},
      {name:'Küche', picture:'media-source://media_source/local/broken'},
      {name:'Heizraum', picture:'javascript:throw 1'},
    ];
    card.setConfig(cfg);
    card._setPage('rooms');
  });
  await page.waitForFunction(()=>[...card.shadowRoot.querySelectorAll('.rmTile .rmArt')].filter(el=>el.shadowRoot.firstChild.src.startsWith('https:')).length===3);
  assert.deepEqual(requests.sort(),['/api/image/serve/abc/original','/local/my-office.jpg','/media/other.webp']);
  assert.equal(await page.locator('.rmTile .rmArt').count(),5);
  assert.equal(await page.locator('.rmTile [data-scene="kitchen"] img').evaluate(img=>img.src.startsWith('data:image/webp')),true);
  assert.equal(await page.evaluate(()=>resolved.length),2);
  await page.locator('.rmTile[data-room="manual:0"]').click();
  await page.waitForFunction(()=>card.shadowRoot.querySelector('.rmSummary .rmArt').shadowRoot.firstChild.src.endsWith('/abc/original'));
  await page.evaluate(()=>card._setPage('living'));
  assert.equal(await page.locator('#lrRm').count(),1);
  await page.evaluate(()=>{cfg.living.room_image='dining';card.setConfig(cfg);card._setPage('living');});
  await page.locator('#lrArt [data-scene="dining"] img').evaluate(img=>img.decode());
  await page.addScriptTag({path:'dev/fake-ha-form.js'});
  await page.evaluate(()=>{
    window.editor=document.createElement('oriel-shell-editor');
    editor.hass=card.hass;
    editor.setConfig({type:'custom:oriel-shell',rooms:{items:[{area:'a',climate:'climate.test'}]}});
    editor.addEventListener('config-changed', e=>{window.saved=e.detail.config;editor.setConfig(saved);});
    card.replaceWith(editor);
  });
  const section=page.locator('.sec').filter({hasText:'Räume'});
  await section.locator('.tg').click();
  await section.locator('.lbl').click();
  const gallery=section.locator('.gallery');
  await gallery.locator('summary').click();
  assert.match(await gallery.locator('summary').innerText(),/Automatisch · Küche/);
  assert.equal(await gallery.locator('img').count(),13);
  const select=key=>gallery.locator('button[data-scene="'+key+'"]').click();
  const item=()=>page.evaluate(()=>saved.rooms.items[0]);
  await select('kitchen');
  assert.deepEqual(await item(),{area:'a',climate:'climate.test',room_image:'kitchen'});
  assert.equal(await gallery.locator('[aria-pressed=true]').innerText(),'Küche');
  if (process.env.ROOM_SHOTS) {
    fs.mkdirSync('dev/out',{recursive:true});
    await page.setViewportSize({width:1090,height:1000});
    await page.mouse.move(1,1);
    await gallery.locator('.scenes').screenshot({path:'dev/out/room-gallery.jpg',quality:96});
  }
  const input=gallery.locator('input[data-name=picture]');
  await input.fill('media-source://image_upload/abc');
  await input.dispatchEvent('change');
  assert.equal((await item()).picture,'media-source://image_upload/abc');
  assert.match(await gallery.locator('summary').innerText(),/Eigenes Bild/);
  await input.fill('');
  await input.dispatchEvent('change');
  assert.equal((await item()).picture,undefined);
  assert.equal((await item()).room_image,'kitchen');
  await input.fill('media-source://image_upload/abc');
  await input.dispatchEvent('change');
  await select('none');
  assert.equal((await item()).picture,undefined);
  assert.equal((await item()).room_image,'none');
  await select('auto');
  assert.deepEqual(await item(),{area:'a',climate:'climate.test'});
  await page.setViewportSize({width:360,height:740});
  assert(await gallery.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  assert.deepEqual(errors,[]);
  console.log('13 bundled images, name matching, gallery, mobile fit, photos and fallback OK');
} finally { await browser.close(); }
