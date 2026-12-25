import { ENERGY as E } from '../theme/fixed.js';

export const EV_CSS = `
#evWrap{position:absolute;left:calc(100px + var(--dx,0px));top:84px;width:1156px;display:grid;grid-template-rows:380px 74px 172px 34px;gap:12px;font-variant-numeric:tabular-nums}
#evWrap button,#evWrap select{color:inherit;font:inherit;cursor:pointer}
#evWrap button{background:none;border:0;padding:0}
#evWrap [hidden]{display:none!important}
#evWrap button:disabled,#evWrap select:disabled{opacity:.45;cursor:default}
#evWrap :focus-visible{outline:2px solid rgb(var(--oriel-accent-ink));outline-offset:2px}
#evWrap .evTop{display:grid;grid-template-columns:300px 1fr 300px}
#evWrap .evSources{display:grid;grid-template-rows:1fr 1fr;gap:16px}
#evWrap .evSource{display:flex;align-items:center;gap:4px;padding:8px 14px 8px 4px;min-width:0}
#evWrap .evSource .art{flex:none;width:46%;height:auto}
#evWrap .evSource>div{min-width:0;flex:1}
#evWrap .evLabel{display:block;font-size:12px;font-weight:500;letter-spacing:.085em;text-transform:uppercase;opacity:.76}
#evWrap .evFigure{font-size:36px;font-weight:300;letter-spacing:-.03em;line-height:1.2;margin:3px 0}
#evWrap .evUnit{font-size:.46em;font-weight:350;letter-spacing:0;opacity:.76;margin-left:4px}
#evWrap .evNote{font-size:13px;font-weight:400;line-height:1.3;opacity:.8}
#evWrap .evPill{display:inline-flex;align-items:center;gap:6px;max-width:100%;padding:5px 10px;border-radius:20px;font-size:13px;line-height:1.15;background:rgba(var(--oriel-raised),.7)}
#evWrap .evPill .ic{width:16px;height:16px;flex:none}
#evWrap .evPill.good{background:${E.pillExport}}
#evWrap .evPill.sun{background:${E.pillSolar}}
#evWrap .evTrunc{display:block;min-width:0;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#evWrap .evCenter{position:relative;text-align:center;padding-top:6px;min-width:0}
#evVehicle{max-width:76%;margin:auto;font-size:17px;font-weight:500}
#evWrap #evPower{font-size:44px;font-weight:250;line-height:1.1;margin:4px 0 2px}
#evWrap #evState{position:relative;z-index:1;margin-top:8px;padding:7px 18px;font-size:14px;max-width:72%}
#evCar{position:absolute;bottom:0;left:0;width:100%;pointer-events:none}
#evCar .evFlow{opacity:0;stroke-width:5;stroke-dasharray:.1 11;animation:evTransfer 1s linear infinite}
#evWrap.active .evFlow{opacity:1}
@keyframes evTransfer{to{stroke-dashoffset:-22.2}}
@media(prefers-reduced-motion:reduce){#evCar .evFlow{animation:none}}
#evWrap .evBattery{display:flex;flex-direction:column;position:relative;padding:20px;gap:12px;min-width:0}
#evWrap .evBattery .art{position:absolute;right:9px;top:10px;width:104px;height:auto}
#evWrap #evSoc{font-size:48px;margin:2px 0 6px}
#evWrap .evRange{font-size:16px;max-width:64%;line-height:1.35}
#evWrap .evTrack{height:9px;position:relative;background:rgba(var(--oriel-on-dark),.16);border-radius:8px}
#evTrackFill{display:block;height:100%;border-radius:8px;background:rgb(var(--oriel-accent))}
#evMarker{position:absolute;top:-3px;height:15px;width:2px;border-radius:2px;background:rgb(var(--oriel-on-dark))}
#evWrap .evPair{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:15px;min-width:0}
#evWrap .evPair b{font-size:18px;font-weight:450}
#evWrap .evTarget{margin-top:auto}
#evWrap .evBattery .evPair:last-child{padding-top:12px;border-top:1px solid rgba(var(--oriel-on-dark),.19)}
#evWrap .evStats{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}
#evWrap .evStat{border-radius:21px;padding:10px 15px;min-width:0;display:flex;flex-direction:column;justify-content:space-between}
#evWrap .evStat .evNote{display:flex;gap:7px;align-items:center}
#evWrap .evNote .ic{width:17px;height:17px;flex:none}
#evWrap .evStat .evFigure{font-size:23px;font-weight:400;margin:0}
#evWrap .evStat .evUnit{font-size:13px}
#evWrap [data-info]{cursor:pointer}
#evWrap .evPanels{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
#evWrap .evPanel{padding:14px 18px;display:flex;flex-direction:column;justify-content:space-between;gap:6px;min-width:0}
#evWrap .evHeading{display:flex;align-items:center;justify-content:space-between;font-size:15px;font-weight:550;gap:8px}
#evWrap .evPanel .evPair{min-height:44px}
#evWrap .evPanel .evPair>span:first-child{font-size:14px;flex-shrink:0}
#evWrap .evValue{min-width:0;font-size:17px;font-weight:450}
#evWrap .evStep{display:flex;align-items:center;gap:8px}
#evWrap .evStep span{text-align:center;min-width:64px}
#evWrap .evStep button,#evWrap .evSwitch,#evWrap select{display:inline-flex;align-items:center;justify-content:center;min-width:44px;height:44px;background:rgba(var(--oriel-raised),.8);border:none;border-radius:23px}
#evWrap select{font-size:15px;padding:0 12px;width:100%;max-width:100%;background:rgb(var(--oriel-raised))}
#evWrap #evMode{min-width:0}
#evWrap .evSwitch{padding:0 17px;gap:7px;font-size:14px}
#evWrap .evSwitch.on{background:rgb(var(--oriel-accent-fill));color:rgb(var(--oriel-ink-on-accent))}
#evWrap .evCtl{display:flex;align-items:center;min-width:0;max-width:64%}
#evWrap .evChart{position:relative;flex:1;min-height:85px}
#evWrap .evChart svg{width:100%;height:100%;position:absolute}
#evWrap .evEmpty{position:absolute;inset:0;display:grid;place-items:center;opacity:.75;font-size:14px}
#evWrap .evTimes{display:flex;justify-content:space-between;font-size:12px;opacity:.78}
#evWrap .evFooter{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:4px 10px;border-radius:18px;font-size:13px}
#evWrap .evFooter>span{display:flex;align-items:center;gap:6px;min-width:0}
#evWrap .evFooter .ic{width:16px;height:16px;flex:none}
#evWrap .evDot{display:block;width:8px;height:8px;border-radius:50%;background:currentColor;opacity:.48;flex:none}
#evWrap .evDot.on{background:${E.batt};opacity:1}
#evWrap #evError{padding:4px 10px;background:rgb(var(--oriel-warn-bg-2));color:rgb(var(--oriel-warn-ink));border-radius:15px}
#wrap.phone #pgEV>.ptitle{display:none}
#wrap.phone #evWrap{position:static;width:auto;display:flex;flex-direction:column;gap:12px}
#wrap.phone #evWrap .evTop{display:flex;flex-direction:column;gap:12px}
#wrap.phone #evWrap .evCenter{order:-2;padding:4px 0 0}
#wrap.phone #evCar{position:relative;margin:-5px auto 0;width:100%;max-width:490px}
#wrap.phone #evCar>g{display:none}
#wrap.phone #evWrap .evBattery{order:-1;gap:8px;padding:17px 20px}
#wrap.phone #evWrap #evSoc{font-size:40px}
#wrap.phone #evWrap .evBattery .art{width:85px}
#wrap.phone #evWrap .evTarget{margin-top:5px}
#wrap.phone #evWrap .evSources{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:auto;gap:10px}
#wrap.phone #evWrap .evSource{flex-direction:column;text-align:center;padding:12px 5px 14px;gap:6px}
#wrap.phone #evWrap .evSource .art{width:96px;height:91px}
#wrap.phone #evWrap .evSource>div{width:100%}
#wrap.phone #evWrap .evSource .evFigure{font-size:28px}
#wrap.phone #evWrap .evStats{grid-template-columns:repeat(2,minmax(0,1fr))}
#wrap.phone #evWrap .evStat{gap:7px;min-height:76px;padding:12px}
#wrap.phone #evWrap .evStat:last-child{grid-column:span 2}
#wrap.phone #evWrap .evPanels{grid-template-columns:1fr;gap:12px}
#wrap.phone #evWrap .evPanel{min-height:158px;gap:10px}
#wrap.phone #evWrap .evPanel .evPair{gap:5px}
#wrap.phone #evWrap .evStep{gap:3px}
#wrap.phone #evWrap .evFooter{flex-wrap:wrap;padding:9px 14px}
`;
