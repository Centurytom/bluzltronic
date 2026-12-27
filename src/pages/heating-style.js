export const HEATING_CSS = `
#htWrap{--hot:#ff9067;--cold:#74c9f3;--ok:#83d8aa;position:absolute;left:calc(100px + var(--dx,0px));top:84px;width:1156px;height:692px;display:grid;grid-template-columns:818px 320px;grid-template-rows:56px minmax(0,1fr) auto;column-gap:18px;row-gap:12px;font-variant-numeric:tabular-nums}
#htWrap [hidden]{display:none!important}
#htWrap [data-ht-info]{cursor:pointer}
#htWrap [data-ht-info]:focus-visible{outline:2px solid currentColor;border-radius:8px;outline-offset:3px}
#htWrap .htHead,#htWrap .htName,#htWrap .htLegend,#htWrap .htLegend span,#htWrap .htPanelTitle,#htWrap .htRow,#htWrap .htSub,#htWrap .htRodRow>span:first-child{display:flex;align-items:center}
#htWrap .htHead{justify-content:space-between;padding:0 20px 0 14px}
#htWrap .htName{gap:16px;font-size:36px;font-weight:350;letter-spacing:-.03em}
#htWrap [data-ht-state]{display:inline-flex;align-items:center;gap:6px;letter-spacing:0;font-size:13px;font-weight:450;white-space:nowrap;line-height:1.15}
#htWrap [data-ht-state]::before{content:"";width:7px;height:7px;border-radius:50%;background:currentColor;opacity:.5}
#htWrap [data-ht-state].htActive::before{background:var(--ok);box-shadow:0 0 9px #67d89955;opacity:1}
#htWrap .htName [data-ht-state]{background:rgba(var(--oriel-glass),.26);border:1px solid rgba(var(--oriel-glass),.35);padding:7px 12px;border-radius:18px;gap:8px;font-size:14px}
#htWrap .htLegend{gap:21px;font-size:15px}
#htWrap .htLegend span{gap:9px}
#htWrap .htLegend svg{width:30px}
#htWrap .htHot{color:var(--hot)}
#htWrap .htCold{color:var(--cold)}
#htWrap .htLegend .htCold{transform:rotate(180deg)}
#htWrap .htDrawing{display:grid;place-items:center;min-height:0;min-width:0}
#htWrap .htScene{width:100%;height:100%;min-height:0;overflow:visible}
#htWrap .htScene text{fill:currentColor;text-anchor:middle;font-size:18px;font-weight:450}
#htWrap .htSide{grid-column:2;grid-row:1/4;display:flex;flex-direction:column;gap:14px}
#htWrap .htPanel{flex:1;display:flex;min-height:0;max-height:342px;flex-direction:column;justify-content:center;gap:10px;padding:17px 21px}
#htWrap .htPanel:has(em){gap:6px}
#htWrap .htPanelTitle{font-size:19px;letter-spacing:-.015em;font-weight:500;gap:9px}
#htWrap .htPanelTitle .ic{width:22px;height:22px}
#htWrap .htPanelTitle>span{margin-left:auto}
#htWrap .htPanelTitle:has(.htMode){gap:7px;min-height:26px}
#htWrap .htMode{position:relative;display:inline-flex;align-items:center;margin-left:auto;gap:7px;padding:5px 10px 5px 9px;border-radius:20px;background:rgba(var(--oriel-glass),.25);border:1px solid rgba(var(--oriel-ink),.16);height:28px;flex-shrink:0}
#htWrap .htMode::after{content:"";width:5px;height:5px;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:translateY(-1px) rotate(45deg)}
#htWrap .htMode select{position:absolute;inset:-8px 0;width:100%;height:44px;opacity:0;cursor:pointer;font:inherit;font-size:16px}
#htWrap .htMode [data-ht-state]{font-size:12px;gap:5px}
#htWrap .htMode .htManual.htActive::before{background:rgb(var(--oriel-accent));box-shadow:none}
#htWrap .htMode:focus-within{outline:2px solid currentColor;outline-offset:3px}
#htWrap .htMode:hover{background:rgba(var(--oriel-glass),.42)}
#htWrap .htPair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:15px;margin:4px 0 3px}
#htWrap .htSub{font-size:14px;font-weight:400;gap:7px;line-height:1.4;opacity:.81;white-space:nowrap}
#htWrap .htSub i{width:8px;height:8px;background:currentColor;border-radius:50%}
#htWrap .htVal,#htWrap .htMetric [data-ht]{font-size:35px;font-weight:350;letter-spacing:-.032em;line-height:1.27;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#htWrap small{font-size:.54em;letter-spacing:0;font-weight:400;margin-left:4px;opacity:.8}
#htWrap em{display:block;font-style:normal;font-size:11px;font-weight:400;letter-spacing:0;opacity:.75}
#htWrap .htRow{min-height:23px;gap:8px;line-height:1.2;font-size:15px}
#htWrap .htPair+.htRow{padding-top:10px;border-top:1px solid rgba(var(--oriel-ink),.15)}
#htWrap .htRow>span:first-child{opacity:.79}
#htWrap .htRow>b{font-weight:500;margin-left:auto;max-width:64%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
#htWrap .htRow small{font-size:.87em}
#htWrap .htRow em{display:inline;margin-left:5px}
#htWrap .htRodRow>span:first-child{gap:4px}
#htWrap .htRodRow{flex-wrap:wrap}
#htWrap .htRodRow .ic{width:16px;height:16px}
#htWrap .htRodRow span[data-ht-state]{margin-left:auto}
#htWrap .htStats{display:flex;align-items:center;justify-content:space-evenly;min-height:110px;padding:14px 0}
#htWrap .htMetric{flex:1 1 0;min-width:0;text-align:center;padding:0 6px}
#htWrap .htMetric+.htMetric{border-left:1px solid rgba(var(--oriel-ink),.14)}
#htWrap .htMetric .htSub{justify-content:center;margin-bottom:3px}
#htWrap .htStats.htOil .htSub{white-space:normal;text-wrap:balance}
#htWrap .htStats.htOil .htMetric:not(:only-child) .htSub{min-height:2.8em}
#htWrap .htMetric [data-ht]{font-size:30px}
#htWrap .fbFloor .fbWater{opacity:0}
#htWrap.htOn-circuit .fbFloor .fbWater{opacity:.94;animation:fbPulse 1.5s linear infinite}
#htWrap .fbGlow{opacity:0}
#htWrap.htOn-circuit .fbGlow{opacity:.78}
#htWrap.htOff-circuit .fbFloor .fbPipes{opacity:.64}
@keyframes fbPulse{to{stroke-dashoffset:-40}}
#htWrap .htFlow{stroke:#fff8e4;opacity:0}
#htWrap .htLoop{opacity:.63}
#htWrap.htOff-circuit .ht-circuit,#htWrap.htOff-boiler .ht-boiler,#htWrap.htOff-solar .ht-solar{opacity:.38}
#htWrap.htOn-circuit .ht-circuit,#htWrap.htOn-boiler .ht-boiler,#htWrap.htOn-solar .ht-solar{opacity:1}
#htWrap.htOn-circuit .ht-circuit .htFlow,#htWrap.htOn-boiler .ht-boiler .htFlow,#htWrap.htOn-solar .ht-solar .htFlow{opacity:.95;animation:htWater 1.15s linear infinite}
#htWrap .htLamp{fill:#827984}
#htWrap.htOn-running .htLamp{fill:#90efac}
#htWrap .htTankLight .htLamp{fill:#827984}
#htWrap.htOn-boiler .htTankLight .htLamp{fill:#90efac}
#htWrap.htOn-running .htFan{animation:htRotate 3.8s linear infinite}
#htWrap .htSteam,#htWrap .htBurn,#htWrap .htRadLight{opacity:0}
#htWrap.htOn-running .htBurn{opacity:1}
#htWrap.htOn-running .htFlame{animation:htFlicker 1.1s ease-in-out infinite alternate}
#htWrap.htOn-circuit .htSteam{animation:htRise 3.3s ease-in-out infinite}
#htWrap.htOn-circuit .htRadLight{opacity:.62}
#htWrap .htRod path{stroke:#64576a}
#htWrap.htOn-rod .htRod path{stroke:#fff3b1;filter:drop-shadow(0 0 4px #ff740c);animation:htWarm 1.7s ease-in-out infinite alternate}
#htWrap.htOn-rod .htRod circle{fill:#ff9f45}
#htWrap .htSun{opacity:.35}
#htWrap.htOn-solar .htSun{opacity:1}
#htWrap.htOn-solar .htShine{animation:htGlint 2.4s ease-in-out infinite alternate}
@keyframes htGlint{from{opacity:.08}to{opacity:.33}}
@keyframes htWater{to{stroke-dashoffset:-32}}
@keyframes htRotate{to{transform:rotate(360deg)}}
@keyframes htFlicker{to{transform:scale(.88,1.14) rotate(5deg)}}
@keyframes htWarm{from{opacity:.35}to{opacity:.88}}
@keyframes htRise{0%{opacity:0;transform:translateY(4px)}50%{opacity:.76}100%{opacity:0;transform:translateY(-13px)}}
@media (prefers-reduced-motion:reduce){#htWrap .htScene *{animation:none!important}}
#wrap.phone #pgHeating>.ptitle{display:none}
#wrap.phone #htWrap{position:static;width:auto;height:auto;display:flex;flex-direction:column;gap:12px}
#wrap.phone #htWrap .htHead{padding:0 4px;flex-wrap:wrap;gap:10px}
#wrap.phone #htWrap .htName{font-size:28px;gap:12px;justify-content:space-between;width:100%}
#wrap.phone #htWrap .htName [data-ht-state]{font-size:13px;padding:6px 10px}
#wrap.phone #htWrap .htLegend{font-size:13px;gap:16px}
#wrap.phone #htWrap .htLegend svg{width:24px}
#wrap.phone #htWrap .htDrawing{padding:6px 0}
#wrap.phone #htWrap .htScene{height:auto}
#wrap.phone #htWrap .htScene text{font-size:26px}
#wrap.phone #htWrap .htSide{gap:12px}
#wrap.phone #htWrap .htPanel{padding:18px 20px;flex:auto;max-height:none}
#wrap.phone #htWrap .htVal{font-size:clamp(28px,8.8vw,35px)}
#wrap.phone #htWrap .htMetric [data-ht]{font-size:clamp(23px,7vw,30px)}
#wrap.phone #htWrap .htSub{font-size:13px}
@media (max-width:359px){
  #wrap.phone #htWrap .htPanelTitle:has(.htMode){font-size:16px;gap:5px}
  #wrap.phone #htWrap .htPanelTitle:has(.htMode) .ic{width:18px}
  #wrap.phone #htWrap .htMode{padding-inline:7px;gap:5px}
}
#wrap.phone #htWrap .htStats{display:grid;grid-template-columns:1fr 1fr;gap:12px;order:2}
#wrap.phone #htWrap .htMetric:nth-child(odd){border:0}
#wrap.phone #htWrap .htMetric:last-child:nth-child(odd){grid-column:1/-1}
`;
