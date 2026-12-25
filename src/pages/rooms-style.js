/* One page for every area, with the same theme tokens as Home. */
export const ROOMS_CSS = `
:is(#rail,#tabs) [aria-controls="roomMenu"] .lb::after{content:"";display:inline-block;width:5px;height:5px;margin:0 2px 3px 5px;border-right:1.6px solid;border-bottom:1.6px solid;transform:rotate(45deg)}
#roomMenu{position:absolute;z-index:9;left:99px;width:318px;max-height:635px;overflow:auto;overscroll-behavior:contain;padding:8px;scrollbar-width:thin;background:linear-gradient(145deg,rgba(var(--oriel-sheet-a),.98),rgba(var(--oriel-sheet-b),.96));border-radius:25px}
#roomMenu[hidden],#pgRooms .ptitle{display:none!important}
#roomMenu button{border:0;border-radius:17px;width:100%;display:flex;align-items:center;text-align:left;gap:12px;min-height:50px;padding:10px 15px;background:none;color:inherit;font-size:17px;cursor:pointer;overflow-wrap:anywhere}
#roomMenu button:hover{background:rgba(var(--oriel-glass),.5)}
#roomMenu button[aria-current]{background:rgb(var(--oriel-accent-fill));color:rgb(var(--oriel-ink-on-accent))}
#roomMenu button .ic{flex-shrink:0} #roomMenu button .ic:last-child{margin-left:auto}
#roomMenu strong,.rmFloor{display:block;font-size:14px;font-weight:500;letter-spacing:.04em;color:rgba(var(--oriel-ink),.78);overflow-wrap:anywhere}
#roomMenu strong{margin:14px 14px 4px}
#pgRooms{inset:84px 20px 14px 100px}
#pgRooms:not(.off){display:flex;flex-direction:column;gap:10px}
#pgRooms button,#pgRooms select{font:inherit;color:inherit;cursor:pointer}
#pgRooms button:disabled,#pgRooms select:disabled{opacity:.52;cursor:default}
#pgRooms .rmTop{display:flex;align-items:center;gap:15px;padding:0 7px;min-height:60px}
#pgRooms .rmTitle{flex:1;min-width:0}
#pgRooms h2,#pgRooms h3,#pgRooms p{margin:0}
#pgRooms h2:focus{outline:none}
#pgRooms h2{font-size:34px;letter-spacing:-.02em;font-weight:350;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#pgRooms .rmSub{font-size:15px;font-weight:400;color:rgba(var(--oriel-ink),.76);overflow-wrap:anywhere}
#pgRooms .rmTop .rmSub{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#pgRooms .rmPick,#pgRooms .rmRound{border:none;background:rgb(var(--oriel-raised));min-height:46px;min-width:46px;border-radius:24px;display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:0 17px;font-size:16px}
#pgRooms .rmRound{width:46px;padding:0;flex-shrink:0}
#pgRooms .rmPick::after{content:"";width:7px;height:7px;margin:0 2px 4px 5px;border-right:2px solid;border-bottom:2px solid;transform:rotate(45deg)}
#pgRooms .rmBody{overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;flex:1;min-height:0;padding:4px 7px 25px}
#pgRooms .rmFloor{margin:6px 0 11px 4px;font-size:16px}
#pgRooms .rmFloor:not(:first-child){margin-top:24px}
#pgRooms .rmGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(265px,1fr));gap:16px}
#pgRooms .rmTile{text-align:left;padding:15px 18px;min-width:0;display:flex;flex-direction:column;gap:12px;box-shadow:0 10px 25px rgba(var(--oriel-shadow-glass),.14),inset 0 1px 0 rgba(var(--oriel-glass),.55)}
#pgRooms .rmTile:hover,#pgRooms .rmPick:hover,#pgRooms .rmRound:enabled:hover{background:rgba(var(--oriel-raised),.83)}
#pgRooms .rmRow{display:flex;gap:10px;align-items:center;min-width:0;width:100%}
#pgRooms .rmIntro{display:flex;flex-direction:column;align-items:flex-start;gap:9px;min-width:0;flex:1}
#pgRooms .rmArt{display:block;flex:none;width:min(47%,127px);aspect-ratio:121/86;border-radius:14px;overflow:hidden}
#pgRooms .rmPreview{min-height:76px;gap:16px}
#pgRooms .rmPreview .rmIcon{width:min(47%,127px);height:auto;aspect-ratio:121/86}
#pgRooms .rmPreview .rmIcon .ic{width:34px;height:34px}
#pgRooms .rmSummary .rmArt{width:195px;border-radius:18px}
#pgRooms .rmSummary .rmIntro{gap:15px}
#pgRooms .rmTile strong{font-size:20px;font-weight:500;letter-spacing:-.012em;flex:1;overflow-wrap:anywhere;line-height:1.15}
#pgRooms .rmIcon{display:grid;place-items:center;flex:none;width:44px;height:44px;background:rgba(var(--oriel-raised),.72);border-radius:16px}
#pgRooms .rmIcon .ic{width:24px;height:24px}
#pgRooms .rmTile .rmGo{width:10px;height:10px;border-top:1.7px solid;border-right:1.7px solid;transform:rotate(45deg);margin:0 4px;flex-shrink:0}
#pgRooms .rmTile .rmReadings{gap:5px;flex-direction:column;align-items:flex-start;min-width:0;overflow-wrap:anywhere}
#pgRooms .rmTile .rmBadge{font-size:13px;padding:5px 8px;min-height:28px}
#pgRooms .rmTile .rmValue{font-size:27px}
#pgRooms .rmTile .rmMoist{font-size:15px}
#pgRooms .rmReadings{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;flex:1}
#pgRooms .rmValue{font-size:32px;line-height:1.15;letter-spacing:-.03em;font-weight:300}
#pgRooms .rmMoist,#pgRooms .rmBadge{display:inline-flex;gap:5px;align-items:center;white-space:nowrap}
#pgRooms .rmMoist{font-size:18px}
#pgRooms .rmFacts{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
#pgRooms .rmBadge{max-width:100%;white-space:normal;overflow-wrap:anywhere;background:rgba(var(--oriel-raised),.68);border-radius:19px;padding:7px 10px;font-size:14px;min-height:32px}
#pgRooms .rmBadge .ic,#pgRooms .rmMoist .ic{width:17px;height:17px}
#pgRooms .rmOn{background:rgb(var(--oriel-accent-fill));color:rgb(var(--oriel-ink-on-accent))}
#pgRooms .rmWarn{background:rgb(var(--oriel-warn-bg-2));color:rgb(var(--oriel-warn-ink))}
#pgRooms .rmSummary{display:flex;flex-wrap:wrap;gap:15px 24px;align-items:center;padding:13px 22px;margin-bottom:14px}
#pgRooms .rmSummary .rmReadings{flex:0 1 auto}
#pgRooms .rmDetail{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(345px,100%),1fr));gap:14px;align-items:stretch}
#pgRooms .rmGroup{min-width:0;padding:15px 20px}
#pgRooms .rmGroup h3{display:flex;gap:9px;align-items:center;font-size:21px;font-weight:500;margin-bottom:7px}
#pgRooms .rmDevice{padding:6px 0 1px;display:flex;flex-direction:column;gap:9px}
#pgRooms .rmDevice+.rmDevice{margin-top:9px;border-top:1px solid rgba(var(--oriel-ink),.13)}
#pgRooms .rmInfo{padding:0;text-align:left;border:none;background:none;min-height:44px;min-width:0;flex:1;overflow-wrap:anywhere;font-size:17px;line-height:1.25}
#pgRooms .rmInfo:hover{text-decoration:underline}
#pgRooms .rmInfo small{display:block;margin-top:3px;font-size:14px;color:rgba(var(--oriel-ink),.74)}
#pgRooms .rmActions{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
#pgRooms .rmSet{display:flex;align-items:center;justify-content:space-between;font-size:26px;font-weight:350;gap:8px;padding:6px;background:rgba(var(--oriel-glass),.32);border-radius:32px}
#pgRooms .rmSelects{display:flex;flex-wrap:wrap;gap:10px}
#pgRooms .rmSelects label{font-size:14px;flex:1 1 120px;min-width:0}
#pgRooms select{display:block;width:100%;margin-top:5px;background:rgb(var(--oriel-raised));font-size:16px;color:rgb(var(--oriel-ink));height:46px;border-radius:16px;border:0;padding:0 8px}
#pgRooms .rmError{padding:10px 18px;border-radius:18px}
#pgRooms .rmError:empty{display:none}
#wrap.phone #pgRooms .rmTop{padding:0;gap:8px}
#wrap.phone #pgRooms .rmTop h2{font-size:25px}
#wrap.phone #pgRooms .rmPick{font-size:15px;padding:0 12px}
#wrap.phone #pgRooms .rmBody{flex:auto;overflow:visible;padding:0 0 8px}
#wrap.phone #pgRooms .rmGrid,#wrap.phone #pgRooms .rmDetail{gap:12px;grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr))}
#wrap.phone #pgRooms .rmGroup{padding:16px}
#wrap.phone #pgRooms .rmSummary .rmArt{width:min(43%,165px)}
#wrap.phone #pgRooms .rmSummary .rmIntro{display:contents}
#wrap.phone #pgRooms .rmSummary .rmReadings{flex:1}
#wrap.phone #pgRooms .rmSummary .rmFacts{width:100%}
#wrap.phone #pgRooms .rmSummary{padding:15px 18px;gap:10px}
#wrap.phone #roomMenu{left:12px;right:12px;width:auto;z-index:41;max-height:calc(100% - var(--hh) - var(--tb) - 16px);bottom:var(--tb);top:auto!important}
`;
