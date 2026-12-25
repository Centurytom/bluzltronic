/* Identifiers are part of the YAML format. More specific names take
   precedence over generic ones such as Küche in Waschküche. */
export const SCENES = [
  ['living', 'Wohnzimmer', 'Living room', /wohnzimmer|wohnbereich|\bliving\b|\blounge\b|livingroom/],
  ['utility', 'Hauswirtschaftsraum', 'Laundry room', /hauswirtschaft|waschkue?che|waschraum|\bhwr\b|laundry|utility/],
  ['kids', 'Kinderzimmer', 'Children’s room', /kinderzimmer|spielzimmer|kinderraum|kinder\b|babyzimmer|nursery|children|\bkids?\b|playroom/],
  ['wc', 'WC', 'Toilet', /toilet|gaeste\s*wc|gaste\s*wc|\bwc\b|powder room/],
  ['boiler', 'Heizraum', 'Boiler room', /heiz(ungs)?(raum|keller)|technikraum|boiler|furnace/],
  ['pantry', 'Vorratsraum', 'Pantry', /vorrat|speise(kammer|raum)|abstellraum|pantry|storage/],
  ['bar', 'Bar', 'Bar', /\bbar\b|hausbar|kellerbar|homebar/],
  ['kitchen', 'Küche', 'Kitchen', /kue?che|kitchen/],
  ['bathroom', 'Badezimmer', 'Bathroom', /badezimmer|\bbad\b|g(ae|a)stebad|duschbad|\bbath/],
  ['bedroom', 'Schlafzimmer', 'Bedroom', /schlaf|g(ae|a)stezimmer|bedroom|guest room/],
  ['office', 'Büro', 'Office', /bue?ro|arbeitszimmer|office|study/],
  ['dining', 'Esszimmer', 'Dining room', /esszimmer|essbereich|dining/],
  ['basement', 'Kellerraum', 'Basement', /keller|basement|cellar/],
];

export const isScene = key => SCENES.some(([id]) => id === key);
function match(text) {
  const name = String(text || '').toLowerCase().normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]+/g, ' ');
  return SCENES.find(([, , , pattern]) => pattern.test(name))?.[0];
}

export function sceneFor(room) {
  if (room.room_image === 'none') return '';
  if (isScene(room.room_image)) return room.room_image;
  return match(room.name) || match(room.type) || match(room.areaId || room.area) || '';
}
