import { esc } from '../util.js';
import { pictureSrc } from '../pages/living-data.js';
import { sceneFor } from './catalog.js';
import living from './living.webp';
import kitchen from './kitchen.webp';
import bathroom from './bathroom.webp';
import bedroom from './bedroom.webp';
import kids from './kids.webp';
import office from './office.webp';
import dining from './dining.webp';
import wc from './wc.webp';
import utility from './utility.webp';
import basement from './basement.webp';
import boiler from './boiler.webp';
import pantry from './pantry.webp';
import bar from './bar.webp';

// Packed into the single-file distribution. No network request for a preset.
export const IMAGES = { living, kitchen, bathroom, bedroom, kids, office, dining, wc, utility, basement, boiler, pantry, bar };

export function roomArt(room) {
  if (room.room_image === 'none') return '';
  const src = pictureSrc(room.picture), scene = sceneFor(room);
  if (!src && !scene) return '';
  return `<span class="rmArt" aria-hidden="true" data-scene="${scene || 'living'}" data-picture="${esc(src)}"></span>`;
}

async function photo(img, src, hass) {
  try {
    if (src.startsWith('media-source://')) {
      src = (await hass.callWS({ type: 'media_source/resolve_media', media_content_id: src })).url;
    }
    if (typeof src !== 'string' || !/^(?:\/(?![\/\\])|https?:\/\/)/i.test(src)) return;
    if (src.startsWith('/') && hass?.hassUrl) src = hass.hassUrl(src);
    const custom = new Image();
    custom.referrerPolicy = 'no-referrer';
    custom.alt = '';
    custom.style.cssText = img.style.cssText;
    custom.src = src;
    await custom.decode();
    // The previous image is detached if the user has switched rooms meanwhile.
    img.replaceWith(custom);
  } catch { /* Leave the illustration visible if HA or the photo is unavailable. */ }
}

// Keep the large image sources outside the markup diff on every sensor update.
export function mountArt(host, hass) {
  for (const el of host.querySelectorAll('.rmArt')) {
    const { scene, picture } = el.dataset;
    const root = el.shadowRoot || el.attachShadow({ mode: 'open' });
    if (root.firstChild && el._scene === scene && el._picture === picture) continue;
    el._scene = scene;
    el._picture = picture;
    const img = new Image();
    img.alt = '';
    img.style.cssText = 'display:block;width:100%;height:100%;object-fit:cover';
    img.src = IMAGES[scene];
    root.replaceChildren(img);
    if (picture) photo(img, picture, hass);
  }
}
