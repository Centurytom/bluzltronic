/* Isometric hydronic circuit. All animated paths are ordered in the actual direction of flow. */
import { icon, isMdiIcon } from '../util.js';

const rep = (n, fn) => Array.from({length:n}, (_,i)=>fn(i)).join('');
const gradient = (name,colors,vertical=false) => `<linearGradient id="ht-${name}" x2="${vertical?0:1}" y2="${vertical?1:0}">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const defs = `<defs>
  ${gradient('ivory',['#fffbed','#efe7da','#c7bcb1'],true)}
  ${gradient('side',['#c3b9b0','#8c8182'])}
  ${gradient('steel',['#807b7e','#efe9df','#c4bcb5','#7f7778','#625e67'])}
  ${gradient('slate',['#71707c','#403f50','#292939'],true)}
  ${gradient('cylinder',['#bfb5aa','#fff4e3','#e9e2d9','#c9beb8','#90878b'])}
  ${gradient('water',['#fd9369','#e8856a','#ae7183','#6189af','#64c7e4'],true)}
  ${gradient('copper',['#ffe0a6','#f29964','#cf603d','#ffcb8c'])}
  ${gradient('panel',['#8caacf','#505e82','#303952','#1d2238'])}
  ${gradient('flame',['#fff5b2','#ffae5d','#fa6144'],true)}
  <radialGradient id="ht-shade"><stop stop-color="#130d20" stop-opacity=".52"/><stop offset="1" stop-color="#140f20" stop-opacity="0"/></radialGradient>
  <radialGradient id="ht-halo"><stop stop-color="#ffbf64" stop-opacity=".65"/><stop offset="1" stop-color="#ffad47" stop-opacity="0"/></radialGradient>
</defs>`;
const shade = (w,h) => `<ellipse cy="10" rx="${w}" ry="${h}" fill="url(#ht-shade)"/>`;
const casing = (w,h,d,face,side='',dark=false) => `
  <path d="M0 0l${d} ${-d*.48} ${w} ${w*.48} ${-d} ${d*.48}z" fill="${dark?'#8f8e98':'#fff9ec'}"/>
  <g transform="translate(${w} ${w*.48}) skewY(-25.64)">
    <rect width="${d}" height="${h}" fill="${dark?'#353340':'url(#ht-side)'}"/>${side}
  </g>
  <g transform="skewY(25.64)"><rect width="${w}" height="${h}" fill="url(#ht-${dark?'slate':'ivory'})"/>${face}</g>`;
const indicator = `<rect x="-13" y="-7" width="26" height="14" rx="3" fill="#353641"/><path d="M-9 0H0" stroke="#90d5d9" stroke-width="2"/><circle class="htLamp" cx="7" r="2"/>`;
const fan = `<g transform="translate(61 58)">
  <circle r="53" fill="#b3aaa4"/><circle r="50" fill="#393945"/><circle r="46" fill="#232432"/>
  <g class="htFan">${rep(7,i=>`<path transform="rotate(${i*360/7})" d="M-4 -5C-3 -18 -29 -31 -15 -40Q-4 -46 7 -43C15 -39 7 -15 5 -5Z" fill="#717684" stroke="#a2a3ae" stroke-width=".7"/>`)}</g>
  ${rep(9,i=>`<circle r="${10+i*4.45}" fill="none" stroke="#191d2c" opacity=".79" stroke-width="1.3"/>`)}
  ${rep(8,i=>`<path d="M0 -46V-9" stroke="#242432" stroke-width="1.7" transform="rotate(${i*45})"/>`)}
  <circle r="10" fill="#5c616c" stroke="#24232e" stroke-width="3"/><circle r="5" fill="#92929b"/>
</g>`;
const vents = (w,h) => `<rect x="5" y="7" width="${w-10}" height="${h-16}" rx="2" fill="#625e64"/>${rep(Math.floor((w-16)/4),i=>`<path d="M${9+i*4} 9v${h-21}" stroke="#a29c99" stroke-width="1.5"/>`)}`;
function heatPump() {
  const face = `${fan}<path d="M122 1v113" stroke="#a19c99"/><g transform="translate(141 22) scale(.84)">${indicator}</g>
    ${rep(4,i=>`<path d="M133 ${88+i*4}h16" stroke="#a59994" stroke-width="1.4"/>`)}`;
  return `${shade(150,72)}
    <g transform="translate(-111 -151)">
      ${[12,132].map(i=>`<g transform="translate(${i} ${i*.48+115})">${casing(16,10,57,'','',true)}</g>`).join('')}
      ${casing(160,115,63,face,vents(63,115))}
    </g>`;
}
const flame = `<g class="htBurn"><ellipse rx="39" ry="43" fill="url(#ht-halo)"/><g class="htFlame">
  <path d="M2 -25C6 -10 19 -6 15 7C11 24 -13 22 -16 8Q-19 0 -12 -9Q-11 0 -7 -1C-5 -11 4 -14 2 -25Z" fill="url(#ht-flame)"/>
  <path d="M-1 -5Q15 12 0 17Q-12 16 -1 -5" fill="#ffe1a0"/></g></g>`;
const chimney = `<path d="M0 0v-32h25" fill="none" stroke="#8f8685" stroke-width="21" stroke-linejoin="round"/><path d="M-3 -2v-32h27" fill="none" stroke="#dfdad2" stroke-width="12" stroke-linejoin="round"/><ellipse cx="25" cy="-32" rx="4" ry="10" fill="#403b4c"/>`;
function burner(oil) {
  const w = oil ? 113 : 106, h = oil ? 116 : 144, depth = oil ? 82 : 48;
  const face = `<path d="M0 28H${w}" stroke="#867f7d" stroke-width="1.5"/>
    <g transform="translate(${w/2} 14)">${indicator}</g>
    <g transform="translate(${w/2} ${h*.62})"><circle r="30" fill="#77727d"/><circle r="26" fill="#272639"/>${flame}</g>
    ${rep(3,i=>`<path d="M16 ${h-14+i*4}H${w-16}" stroke="#867f7d" stroke-width="1.2"/>`)}`;
  return shade(133,66) + `<g transform="translate(${-(w+depth)/2} ${-h-w*.23-11})">
    ${oil ? `<g transform="translate(0 ${h})">${casing(w,11,depth,'','',true)}</g>` :
      rep(4,i=>`<g transform="translate(${20+i*20} ${h+8+i*9.6})"><rect width="8" height="28" fill="url(#ht-steel)"/><rect y="13" width="8" height="5" fill="${i%2?'#60b9d6':'#df794f'}"/></g>`)}
    ${casing(w,h,depth,face,oil?vents(depth,h):'',oil)}
    <g transform="translate(${(w+depth)*.45} ${(w-depth)*.2})">${chimney}</g></g>`;
}
function tank(rod,solar) {
  return `${shade(101,39)}
    <ellipse rx="51" ry="19" cy="8" fill="#534e55"/>
    <path d="M-54 -144H54V0a54 19 0 0 1 -108 0Z" fill="url(#ht-cylinder)"/>
    <ellipse rx="54" ry="19" cy="-144" fill="#fdf2de"/>
    <ellipse rx="46" ry="15" cy="-144" fill="#d9cec4"/>
    <ellipse rx="42" ry="13" cy="-144" fill="#ebe1d6"/>
    <path d="M-44 -130Q-8 -113 26 -125V7Q-12 17 -44 3Z" fill="#696272"/>
    <path d="M-40 -124Q-8 -110 23 -120V3Q-10 12 -40 0Z" fill="url(#ht-water)"/>
    <g fill="none" stroke="url(#ht-copper)" stroke-width="4" stroke-linecap="round">
      ${rep(solar?2:1,i=>`<path d="M-52 ${-106+i*70}h24 ${rep(3,()=> 'c48 -10 55 10 16 7s-36 -14 -16 5')} h-24"/>`)}
    </g>
    <g class="htTankLight" transform="translate(39 -93) skewY(-19) scale(.72 1)">${indicator}</g>
    ${rod ? `<g class="htRod"><path d="M39 -58h-61q-8 0 -8 6t8 6h61" fill="none" stroke-width="5"/><rect x="32" y="-63" width="29" height="21" rx="5" fill="#565564"/><rect x="38" y="-60" width="23" height="14" rx="4" fill="url(#ht-steel)"/><circle cx="53" cy="-53" r="3" fill="#363448"/></g>` : ''}
    <path d="M-36 -118V-4" stroke="#fff9eb" opacity=".32" stroke-width="4"/>`;
}
function solar() {
  return `${shade(133,55)}
    <g class="htSun" transform="translate(55 -121)">
      <circle r="65" fill="url(#ht-halo)"/><circle r="16" fill="#ffd98c"/>
      ${rep(12,i=>`<path d="M0 -23v-7" stroke="#ffd98c" stroke-width="2.6" stroke-linecap="round" transform="rotate(${i*30})"/>`)}
    </g>
    <g stroke="#948b8e" stroke-width="6" stroke-linejoin="round" fill="none">
      <path d="M-81 17L-34 -11v-72M38 43L84 17v-70"/>
      <path d="M-34 -11L84 17M-81 17L38 43" stroke="#625c65" stroke-width="4"/>
    </g>
    <path d="M-105 0L42 42L103 -52V-58L-105 -6Z" fill="#9d9695"/>
    <g transform="matrix(1 .282 -.59 .95 -44 -100)">
      <rect width="147" height="100" rx="3" fill="url(#ht-slate)" stroke="#dcd5cd" stroke-width="4"/>
      ${rep(16,i=>`<rect x="${4+i*8.75}" y="7" width="7.5" height="86" rx="3.7" fill="url(#ht-panel)"/>`)}
      <path d="M3 5H144M3 95H144" stroke="#928e95" stroke-width="5"/>
      <path d="M2 5H144M2 95H144" stroke="#ebe4dc" stroke-width="1"/>
      <path class="htShine" d="M10 7L59 7L106 92L55 92Z" fill="#d3e6ff" opacity=".14"/>
    </g>`;
}
// A custom emitter connects to the same supply and return as the radiator.
function customEmitter(name) {
  return `${shade(115,38)}
    <path d="M-83 -98h26m-26 23h26" stroke="url(#ht-steel)" stroke-width="10"/>
    <rect x="-65" y="-116" width="144" height="136" rx="22" fill="url(#ht-side)"/>
    <rect x="-69" y="-122" width="144" height="136" rx="22" fill="url(#ht-ivory)"/>
    <rect x="-69" y="-122" width="144" height="136" rx="22" class="htRadLight" fill="url(#ht-halo)"/>
    <foreignObject class="htSymbol" x="-43" y="-100" width="92" height="92">${icon(name, 'thermo')}</foreignObject>`;
}

function radiator() {
  return `${shade(148,52)}
    <g transform="translate(-85 -104) skewY(24)">
      <g class="htSteam" fill="none" stroke="#ffab70" stroke-width="3" stroke-linecap="round">
        ${rep(3,i=>`<path d="M${62+20*i} -8q-8 -8 0 -17t0 -17"/>`)}
      </g>
      <rect x="7" width="158" height="68" rx="2" fill="#aaa0a0"/>
      ${[20,144].map(x=>`<rect x="${x}" y="60" width="7" height="26" fill="url(#ht-steel)"/>`).join('')}
      <g fill="url(#ht-steel)"><rect x="-15" y="24" width="29" height="10" rx="4"/><rect x="-15" y="47" width="29" height="10" rx="4"/></g>
      <path d="M0 0L20 -17H182L162 0Z" fill="#fffbed"/><path d="M162 0L182 -17V51L162 68Z" fill="url(#ht-side)"/>
      ${rep(15,i=>`<rect x="${i*10.8}" width="10.9" height="68" rx="3" fill="url(#ht-cylinder)"/><path d="M${4+i*10.8} -3l12 -10" stroke="#b3a79e" stroke-width="3.8"/>`)}
      <rect class="htRadLight" width="162" height="68" rx="3" fill="url(#ht-halo)"/>
      <rect x="179" y="-8" width="17" height="9" rx="3" fill="#a29893"/><rect x="191" y="-11" width="15" height="15" rx="3" fill="#e1d8ce"/>
    </g>`;
}

/* Layered pipe walls, travelling highlights and persistent chevrons, including with reduced motion. */
function pipe(points,hot,name) {
  const d = 'M' + points.join('L');
  const arrows = points.slice(1).map(([x,y],i) => {
    const [a,b]=points[i], dx=x-a, dy=y-b;
    if (Math.hypot(dx,dy)<54) return '';
    const pos = name === 'boiler' ? (hot ? .64 : .36) : .5;
    return `<path d="M-5 -5L1 0L-5 5M1 -5L7 0L1 5" transform="translate(${a+dx*pos} ${b+dy*pos}) rotate(${Math.atan2(dy,dx)*180/Math.PI})" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`;
  }).join('');
  return `<g class="${hot?'htHot':'htCold'}" fill="none" stroke-linejoin="round">
    <path d="${d}" stroke="#201b2d" stroke-opacity=".27" stroke-width="12" transform="translate(0 3)"/>
    <path d="${d}" stroke="currentColor" stroke-opacity=".38" stroke-width="9"/>
    <path d="${d}" stroke="currentColor" stroke-width="3.5"/>
    <path class="htFlow" d="${d}" stroke-width="3.8" stroke-linecap="round" stroke-dasharray="4 28"/>
    <g class="htArrows">${arrows}</g></g>`;
}
function loop(name,hot,cold) { return `<g class="htLoop ht-${name}">${pipe(hot,true,name)}${pipe([...cold].reverse(),false,name)}</g>`; }

/* The red and blue spirals join at the centre of one continuous floor loop.
   Their normalized lengths keep the animated highlights in phase at that joint. */
function radiantFloor(simple,label) {
  const x = simple ? 628 : 600, y = simple ? 172 : 266, scale = simple ? 1.23 : 1;
  const hot = "M13 134V20Q13 10 23 10H105Q115 10 115 20V108Q115 118 105 118H49Q39 118 39 108V46Q39 36 49 36H79Q89 36 89 46V73Q89 80 82.5 80";
  const cold = "M82.5 80Q76 80 76 73V58Q76 49 67 49H61Q52 49 52 58V95Q52 105 62 105H92Q102 105 102 95V33Q102 23 92 23H36Q26 23 26 33V112C26 121 34 121 34 131V134";
  const tube = (d,paint) => '<g class="fbPipes" fill="none" stroke-linejoin="round" stroke-linecap="round">' +
    '<path d="'+d+'" stroke="#2d2035" stroke-width="8" opacity=".23" transform="translate(2.2 2.2)"/>'+
    '<path d="'+d+'" stroke="#675564" stroke-width="7.5"/>'+
    '<path d="'+d+'" stroke="url(#'+paint+')" stroke-width="6.3"/>'+
    '<path d="'+d+'" stroke="#fff9ee" stroke-opacity=".46" stroke-width="1.25" transform="translate(-1.25 -1.25)"/>'+
    '<path d="'+d+'" stroke="#fff6cb" stroke-dasharray="3.1 36.9" stroke-width="3.2" class="fbWater" pathLength="'+(paint==='fbCool'?400:560)+'"/></g>';
  const wood = Array.from({length:6},(_,i)=>{
    const top= i*22, seam = [151,137,156,141,148,134][i], tone=['#f1cb98','#deb27e','#f2d3ab','#eac28a','#deb17d','#edc993'][i];
    return '<g transform="translate(0 '+top+')"><rect x="126" width="38" height="22" fill="'+tone+'" stroke="#b18662" stroke-width=".76"/><path d="M'+seam+' 0V22" stroke="#ad805c" stroke-width=".85"/><path d="M127 2H164M128 8Q141 12 163 8M127 18L159 17" stroke="#fff6d5" opacity=".48" fill="none" stroke-width=".9"/></g>';
  }).join('');
  const pipeFit=(x,y)=>'<g transform="translate('+x+' '+y+') rotate(-30)"><rect x="-12" y="-4.2" height="8.4" width="15" rx="1.8" fill="url(#fbSteel)"/><path d="M-9 -5V5M-1 -5V5" stroke="#ad8c68" stroke-width="2.5"/><path d="M-7 -4V4M1 -4V4" stroke="#ffedc9" stroke-width="1.2"/></g>';
  return `<g transform="translate(${x} ${y})" class="fbFloor">
  <title>${label}</title>
  <g transform="scale(${scale})">
    <defs>
      <linearGradient id="fbSteel" x2="0" y2="1"><stop stop-color="#6b6063"/><stop offset=".35" stop-color="#fff8d8"/><stop offset=".6" stop-color="#e8c99a"/><stop offset="1" stop-color="#89725f"/></linearGradient>
      <linearGradient id="fbBed" x1="0" y1="0" x2=".95" y2="1"><stop stop-color="#f8f2e7"/><stop offset=".55" stop-color="#e7ddd3"/><stop offset="1" stop-color="#b9afaa"/></linearGradient>
      <linearGradient id="fbWarm" gradientUnits="userSpaceOnUse" x1="13" y1="130" x2="91" y2="10"><stop stop-color="#f16a44"/><stop offset=".65" stop-color="#f67243"/><stop offset="1" stop-color="#ffa659"/></linearGradient>
      <linearGradient id="fbCool" gradientUnits="userSpaceOnUse" x1="84" y1="78" x2="21" y2="130"><stop stop-color="#7dcbe5"/><stop offset=".55" stop-color="#459fe4"/><stop offset="1" stop-color="#4ab7f0"/></linearGradient>
      <pattern id="fbMesh" width="13" height="13" patternUnits="userSpaceOnUse"><path d="M0 13V0H13" stroke="#736e79" fill="none" stroke-width=".9" opacity=".32"/></pattern>
      <pattern id="fbDots" width="8" height="7" patternUnits="userSpaceOnUse"><path d="M1 3h2M4 6h1.3M7 2h.9" stroke="#514553" opacity=".42" stroke-width="1.25"/></pattern>
    </defs>
    <ellipse cx="16" cy="111" rx="171" ry="70" fill="url(#ht-shade)"/>
    <g transform="matrix(1 .48 0 1 -132 63.36)">
      <rect width="164" height="27" fill="#928a8c"/><rect width="164" y="16" height="11" fill="url(#fbDots)"/>
      <rect width="164" y="9" height="7" fill="#d3ac74"/><rect width="164" y="10" height="1" fill="#ffe1a3"/>
      <rect width="164" height="9" fill="#d8cdc0"/><rect width="164" height="2" fill="#eee7da"/>
      <rect x="126" y="-5" width="38" height="6" fill="#bd8957"/>
    </g>
    <g transform="matrix(1 -.48 0 1 32 142.08)">
      <rect width="132" height="27" fill="#645f6a"/><rect width="132" y="16" height="11" fill="url(#fbDots)"/>
      <rect width="132" y="9" height="7" fill="#af855a"/><rect width="132" height="9" fill="#9d9590"/>
      <rect y="-5" width="132" height="6" fill="#936744"/><path d="M22 -5v6M44 -5v6M66 -5v6M88 -5v6M110 -5v6" stroke="#694d37"/>
    </g>
    <g transform="matrix(1 .48 -1 .48 0 0)">
      <rect width="164" height="132" fill="url(#fbBed)"/><rect width="126" height="132" fill="url(#fbMesh)"/>
      <path d="M0 132V0H164" stroke="#fff5dd" stroke-width="2" fill="none"/>
      <rect class="fbGlow" width="126" height="132" fill="url(#ht-halo)"/>
      ${tube(hot,'fbWarm')}${tube(cold,'fbCool')}
      <g transform="translate(-5.21 -5.21)">${wood}</g>
    </g>
    <path d="M126 60.48v-5L-6 118.84v5z" fill="#af835d"/>
    <g class="fbPipes" stroke-linecap="round" fill="none">
      <path d="M-135 78.9L-119 69.6M-127 96.2L-98 79.68" stroke="#484050" stroke-width="8"/>
      <path d="M-135 78.9L-119 69.6" stroke="#ff9665" stroke-width="5"/>
      <path d="M-127 96.2L-98 79.68" stroke="#6ac4f2" stroke-width="5"/>
    </g>
    ${pipeFit(-119,69.6)}${pipeFit(-98,79.68)}
    <g class="htSteam" fill="none" stroke="#ffb17e" stroke-width="3.2" stroke-linecap="round">
      <path d="M-67 41q-9 -9 0 -18t0 -18M-45 32q-9 -9 0 -18t0 -18M-23 23q-9 -9 0 -18t0 -18"/>
    </g>
  </g>
  <text x="${16*scale}" y="${simple?250:199}">${label}</text></g>`;
}
function radiantLoop(simple) {
  return simple ? loop('circuit',[[215,202],[397,307],[485,256]],[[215,227],[397,332],[511,266]])
    : loop('circuit',[[191,235],[423,370],[484,334]],[[191,257],[423,392],[505,344]]);
}

export function heatingArt(c,t) {
  const bare = !c.boiler && !c.solar;
  const source = c.source === 'heat_pump' ? heatPump() : burner(c.source === 'oil');
  const tx = c.solar ? 393 : 476;
  const node = (x,y,content,label,offset,scale=1) => `<g transform="translate(${x} ${y})">
    <g transform="scale(${scale})">${content}</g><text y="${offset}">${label}</text></g>`;
  const custom = isMdiIcon(c.emitter);
  const floor = !custom && c.emitter !== 'radiator';
  const circuit = floor ? radiantLoop(bare) : bare
    ? loop('circuit',[[232,225],[398,321],[572,221]],[[232,252],[398,348],[572,248]])
    : loop('circuit',[[191,235],[410,362],[537,289]],[[191,258],[410,385],[537,312]]);
  const tankLoop = c.boiler ? loop('boiler',[[181,238],[tx-34,135-(tx-393)*.55]],[[181,261],[tx-34,158-(tx-393)*.55]]) : '';
  const solarLoop = !c.solar ? '' : c.boiler
    ? loop('solar',[[605,145],[525,99],[428,155]],[[605,168],[525,122],[428,178]])
    : loop('solar',[[602,134],[442,226],[620,329]],[[602,157],[482,226],[620,306]]);
  return `<svg class="htScene" viewBox="0 0 820 486" role="img" aria-label="${t.diagram}">
    ${defs}${circuit}${tankLoop}${solarLoop}
    ${c.boiler ? node(tx,205,tank(c.rod,c.solar),t.boiler,-178) : ''}
    ${c.solar ? node(662,173,solar(),t.solar,73) : ''}
    ${node(bare?180:146,bare?286:284,source,t[c.source],bare?117:95,bare?1.24:1)}
    ${floor ? radiantFloor(bare,t.floor) : node(bare?655:613,bare?338:386,
      custom ? customEmitter(c.emitter) : radiator(), custom ? t.circuit : t.radiator, bare?103:79, bare?1.16:1)}
  </svg>`;
}
