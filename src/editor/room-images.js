import { SCENES, isScene, sceneFor } from '../room-images/catalog.js';
import { IMAGES } from '../room-images/view.js';
import { HA } from '../theme/fixed.js';
import { pic } from './schema.js';
import { setPath } from './detect.js';

export const GALLERY_CSS = `
.gallery{margin:8px 0;border:1px solid var(--divider-color,${HA.divider});border-radius:12px;padding:12px}
.gallery summary{cursor:pointer;font-size:15px;font-weight:500;overflow-wrap:anywhere}
.gallery summary span{color:var(--secondary-text-color,${HA.secondary});font-weight:400}
.gallery button{min-width:0;position:relative;background:var(--secondary-background-color,${HA.bg2});color:inherit;border:2px solid transparent;border-radius:11px;padding:4px;font-size:13px;overflow-wrap:anywhere;line-height:1.3}
.gallery button:hover{border-color:var(--divider-color,${HA.divider})}
.gallery button[aria-pressed=true]{border-color:var(--primary-color,${HA.primary});background:${HA.primaryTint};font-weight:600}
.gallery button[aria-pressed=true]::before{content:'✓';position:absolute;top:7px;right:7px;color:var(--text-primary-color,${HA.onPrimary});background:var(--primary-color,${HA.primary});width:22px;line-height:22px;border-radius:50%}
.gallery .modes{display:flex;gap:8px;margin:12px 0}
.gallery .modes button{min-height:44px;flex:1;padding:5px 8px}
.gallery .modes button[aria-pressed=true]::before{content:none}
.gallery .modes button[aria-pressed=true]::after{content:' ✓'}
.gallery .scenes{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(126px,100%),1fr));gap:8px;margin-bottom:16px}
.gallery img{display:block;width:100%;aspect-ratio:121/86;object-fit:cover;border-radius:6px;margin-bottom:5px}
.gallery .scenes button{display:flex;flex-direction:column;align-items:center;padding-bottom:7px}
`;

export function gallery(editor, objOf, living) {
  const de = /^de/i.test(editor._hass?.locale?.language || editor._hass?.language || '');
  const labels = Object.fromEntries(SCENES.map(([key, german, english]) => [key, de ? german : english]));
  labels.auto = de ? 'Automatisch' : 'Automatic';
  labels.none = de ? 'Kein Bild' : 'No image';
  const custom = de ? 'Eigenes Bild' : 'Custom image';
  const el = document.createElement('details');
  el.className = 'gallery';
  el.innerHTML = `<summary>${de ? 'Raumbild' : 'Room image'} <span></span></summary>
    <div class="modes"></div><div class="scenes"></div>`;
  const form = document.createElement('ha-form');
  const buttons = [];
  function refresh() {
    const obj = objOf(false);
    const key = obj.room_image === 'none' ? 'none' : obj.picture ? 'custom' : isScene(obj.room_image) ? obj.room_image : 'auto';
    const name = obj.name || editor._hass?.areas?.[obj.area]?.name;
    const auto = living ? 'living' : sceneFor({ ...obj, name, room_image: 'auto' });
    const text = key === 'custom' ? custom : labels[key] + (key === 'auto' && auto ? ' · ' + labels[auto] : '');
    el.querySelector('summary span').textContent = '· ' + text;
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.scene === key));
  }
  for (const key of ['auto', 'none', ...Object.keys(IMAGES)]) {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.scene = key;
    if (IMAGES[key]) {
      const img = new Image();
      img.src = IMAGES[key];
      img.alt = '';
      b.append(img);
    }
    b.append(labels[key]);
    b.addEventListener('click', () => {
      const target = objOf(true);
      setPath(target, 'room_image', key === 'auto' ? undefined : key);
      setPath(target, 'picture', undefined);
      form.data = {};
      refresh();
      editor._emit();
    });
    el.querySelector(IMAGES[key] ? '.scenes' : '.modes').append(b);
    buttons.push(b);
  }
  const value = objOf(false).picture;
  form.hass = editor._hass;
  form.computeLabel = () => custom;
  form.computeHelper = () => de ? 'Bild auswählen oder hochladen. Ein Motiv oben ersetzt die Auswahl.' :
    'Select or upload an image. Choosing an illustration above replaces this selection.';
  form.data = value ? { picture: typeof value === 'string' ? { media_content_id: value } : value } : {};
  const { name, selector } = pic('picture');
  form.schema = [{ name, selector }];
  form.addEventListener('value-changed', e => {
    e.stopPropagation();
    const target = objOf(true), media = e.detail.value?.picture;
    const src = typeof media === 'string' ? media : media?.media_content_id;
    setPath(target, 'picture', src || undefined);
    if (src && target.room_image === 'none') setPath(target, 'room_image', undefined);
    form.data = e.detail.value || {};
    refresh();
    editor._emit();
  });
  el.append(form);
  editor._forms.push(form);
  refresh();
  return { el, refresh };
}
