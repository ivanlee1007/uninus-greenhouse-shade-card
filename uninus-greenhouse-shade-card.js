/* UNiNUS Greenhouse Shade Card v0.10.0 | MIT */
var j=Object.freeze(["shade"]),q=Object.freeze([{value:"auto",label:"\u81EA\u52D5\u8DDF\u96A8 HA \u4E3B\u984C"},{value:"light",label:"\u4EAE\u8272"},{value:"dark",label:"\u6697\u8272"}]),it=new Set(q.map(i=>i.value)),z=Object.freeze({type:"custom:uninus-greenhouse-shade-card",title:"",theme:"auto",device_type:"shade",cover:"",covers:[],groups:[],light_sensor:"",automation:"",threshold_open:"",threshold_close:"",scale_max:24e3,unit:"lx",light_label:"",rules_text:"",rules_font_size:0,show_gauge:!0,show_last_action:!0,show_confidence:!0,draggable_thresholds:!0,show_details:!1}),K=Object.freeze({columns:"full",min_columns:4}),nt=/^[a-z_]+\.[a-z0-9_]+$/,lt=new Set(["calibrated","estimated","unknown"]),ct=Object.keys(z).filter(i=>i!=="type");function G(i){return typeof i=="string"&&nt.test(i.trim())}function Z(i){let t=typeof i=="string"?i.trim():"",e=t.indexOf(".");return e>0?t.slice(0,e):""}function p(i,t=""){return typeof i=="string"?i.trim():t}function k(i,t){return typeof i=="boolean"?i:t}function C(...i){for(let t of i){if(t==null||t==="")continue;let e=Number(t);if(Number.isFinite(e))return e}return null}function N(i,t){if(!Array.isArray(i))return G(t)?[String(t).trim()]:[];let e=new Set,a=[];for(let o of i){let r=String(o??"").trim();if(r===""){a.push(r);continue}G(r)&&!e.has(r)&&(e.add(r),a.push(r))}return a}function dt(i){return Array.isArray(i)?i.map(t=>{let e=t&&typeof t=="object"?t:{};return{name:p(e.name),light_label:p(e.light_label),covers:N(e.covers,e.cover),light_sensor:p(e.light_sensor),threshold_open:p(e.threshold_open),threshold_close:p(e.threshold_close),automation:p(e.automation)}}):[]}function m(i){let t=i&&typeof i=="object"?i:{},e=Number(t.scale_max),a=Number(t.rules_font_size);return{type:z.type,title:p(t.title),theme:it.has(t.theme)?t.theme:"auto",device_type:j.includes(t.device_type)?t.device_type:"shade",cover:p(t.cover),covers:N(t.covers,t.cover),groups:dt(t.groups),light_sensor:p(t.light_sensor),automation:p(t.automation),threshold_open:p(t.threshold_open),threshold_close:p(t.threshold_close),scale_max:Number.isFinite(e)&&e>0?Math.round(e):z.scale_max,unit:p(t.unit,z.unit),light_label:p(t.light_label),rules_text:p(t.rules_text),rules_font_size:Number.isFinite(a)&&a>0?Math.round(a):0,show_gauge:k(t.show_gauge,!0),show_last_action:k(t.show_last_action,!0),show_confidence:k(t.show_confidence,!0),draggable_thresholds:k(t.draggable_thresholds,!0),show_details:k(t.show_details,!1)}}function J(i){return{...m(i)}}function Q(i,t){let e={...m(i)},{property:a,value:o}=t||{};return ct.includes(a)&&(e[a]=o),m(e)}function _(i){let t=i&&typeof i=="object"?i:{},e=Array.isArray(t.groups)?t.groups:[],a=(o,r)=>{let s=p(o);return s!==""?s:p(r)};return e.length>0?e.map(o=>({name:p(o.name),light_label:p(o.light_label),covers:N(o.covers,o.cover),light_sensor:a(o.light_sensor,t.light_sensor),threshold_open:a(o.threshold_open,t.threshold_open),threshold_close:a(o.threshold_close,t.threshold_close),automation:a(o.automation,t.automation)})):[{name:"",light_label:"",covers:N(t.covers,t.cover),light_sensor:p(t.light_sensor),threshold_open:p(t.threshold_open),threshold_close:p(t.threshold_close),automation:p(t.automation)}]}function tt(i,t){let e=i||{},o=(Array.isArray(t.covers)&&t.covers.length?t.covers:t.cover?[t.cover]:[]).filter(G).map(c=>{let d=e[c],h=d&&d.attributes||{},v=C(h.coverage_position),f=C(h.current_position);v===null&&f!==null&&(v=100-f);let D=lt.has(h.position_confidence)?h.position_confidence:d?"estimated":"unknown",L=d?.state==="opening"||d?.state==="closing",b=h.friendly_name,x=typeof b=="string"&&b.trim()?b.trim():c;return{entity:c,name:x,coverage:v,openness:f,confidence:D,moving:L,state:d?.state??null}}),r=e[t.light_sensor],s=e[t.threshold_open],n=e[t.threshold_close],l=e[t.automation];return{deviceType:"shade",covers:o,hasCover:o.length>0,moving:o.some(c=>c.moving),lux:C(r?.state),lightName:typeof r?.attributes?.friendly_name=="string"?r.attributes.friendly_name:null,openTh:C(s?.state),closeTh:C(n?.state),lastTriggered:l?.attributes?.last_triggered??null,hasAutomation:!!l,automationState:l?.state??null,automationOn:l?.state==="on"}}var ut=Object.freeze({shade:tt});function H(i,t,e){return(ut[i]||tt)(t,e)}function ht(i,t){return!Number.isFinite(i)||!Number.isFinite(t)?null:{low:Math.min(i,t),high:Math.max(i,t)}}function U(i,t,e){let a=ht(t,e);return!a||!Number.isFinite(i)?"unknown":i<a.low?"green":i>a.high?"red":"amber"}function M(i){if(!Number.isFinite(i))return{big:"\u2014",sub:"\u4F4D\u7F6E\u672A\u77E5",unknown:!0};let t=Math.round(i);return i<=10?{big:"\u5168\u958B",sub:"\u7121\u906E\u852D\u90E8\u7F72",unknown:!1}:i>=90?{big:"\u5168\u95DC",sub:"\u5B8C\u5168\u90E8\u7F72",unknown:!1}:{big:"\u534A\u958B",sub:`\u906E\u852D\u90E8\u7F72 ${t}%`,unknown:!1}}function V(i){return{calibrated:"\u5DF2\u6821\u6B63",estimated:"\u4F30\u7B97",unknown:"\u672A\u77E5"}[i]||"\u672A\u77E5"}function y(i){return Number.isFinite(i)?Number(i).toLocaleString("en-US"):"\u2014"}function pt(i,t){if(!i)return{time:"\u2014",ago:""};let e=new Date(i);if(Number.isNaN(e.getTime()))return{time:"\u2014",ago:""};let a=String(e.getHours()).padStart(2,"0"),o=String(e.getMinutes()).padStart(2,"0"),s=(t?new Date(t):new Date).getTime()-e.getTime(),n=Math.round(s/6e4),l="";return n>=0&&n<1?l="\u525B\u89F8\u767C":n>=1&&n<60?l=`${n} \u5206\u9418\u524D`:n>=60&&n<1440?l=`${Math.round(n/60)} \u5C0F\u6642\u524D`:l=`${Math.floor(n/1440)} \u5929\u524D`,{time:`${a}:${o}`,ago:l}}function gt(i){let t=i||[];if(t.length===0)return"\u2014";if(t.length===1)return M(t[0].coverage).big;let e=0,a=0,o=0,r=0;for(let n of t){let l=n.coverage;if(!Number.isFinite(l)){r+=1;continue}l<=10?e+=1:l>=90?o+=1:a+=1}let s=[];return e&&s.push(`${e} \u5168\u958B`),a&&s.push(`${a} \u534A\u958B`),o&&s.push(`${o} \u5168\u95DC`),r&&s.push(`${r} \u672A\u77E5`),`${t.length} \u906E\u852D\uFF1A${s.join(" \xB7 ")}`}function et(i,t){let e=U(i.lux,i.openTh,i.closeTh),a={green:"\u5149\u7167\u4F4E\u65BC\u958B\u555F\u9580\u6ABB",amber:"\u5149\u7167\u5728\u9072\u6EEF\u5340 \xB7 \u7DAD\u6301",red:"\u5149\u7167\u9AD8\u65BC\u95DC\u9589\u9580\u6ABB",unknown:"\u5149\u7167\u6216\u9580\u6ABB\u8CC7\u6599\u4E0D\u5B8C\u6574"}[e],o=gt(i.covers),r=pt(i.lastTriggered,t);return{zone:e,reason:a,result:o,time:r.time,ago:r.ago,derived:!0}}function ft(i){let t=String(i).match(/^(-?)(\d+)(\.\d+)?$/);return t?t[1]+t[2].replace(/\B(?=(\d{3})+(?!\d))/g,",")+(t[3]||""):String(i)}function at(i,t){return typeof i!="string"||i.indexOf("{{")===-1?i:i.replace(/\{\{\s*states\(\s*['"]([^'"]+)['"]\s*\)\s*(?:\.\s*attributes\s*\.\s*([A-Za-z0-9_]+)\s*)?\}\}/g,(e,a,o)=>{let r=t&&typeof t=="object"?t[a]:null;if(!r)return"\u2014";let s=o?r.attributes?r.attributes[o]:void 0:r.state;return s==null||s===""?"\u2014":ft(s)})}var u=i=>String(i??"").replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t]),w=500,ot=2e3,mt={green:"var(--causal-green)",amber:"var(--causal-amber)",red:"var(--causal-red)",unknown:"var(--secondary-text-color,#51636c)"},vt={green:"\u652F\u6301\u958B\u555F",amber:"\u7DAD\u6301\uFF08\u9072\u6EEF\uFF09",red:"\u652F\u6301\u95DC\u9589",unknown:"\u8CC7\u6599\u4E0D\u8DB3"},bt='<svg class="la-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/></svg>',T=class extends HTMLElement{static styles=`
    :host{display:block;min-width:0;container-type:inline-size}
    .causal-card{--fs:clamp(16px,4cqw,22px);--causal-green:#1f883d;--causal-amber:#c2810a;--causal-red:#d93a3a;
      position:relative;display:block;width:100%;box-sizing:border-box;padding:14px 16px 11px;border-radius:16px;
      background:var(--card-background-color,#fff);color:var(--primary-text-color,#15262e);
      border:1px solid var(--divider-color,rgba(20,40,50,.1));box-shadow:var(--material-card-shadow,0 2px 6px rgba(20,40,50,.12));
      font-family:var(--paper-font-body1_-_font-family,"Noto Sans TC","Microsoft JhengHei",system-ui,sans-serif)}
    .causal-card *{box-sizing:border-box}
    .causal-card.theme-light{--card-background-color:#ffffff;--primary-text-color:#15262e;--secondary-text-color:#51636c;--divider-color:rgba(20,40,50,.1);--primary-color:#0a6ed1;--secondary-background-color:#eef1f3;--material-card-shadow:0 2px 6px rgba(20,40,50,.12);--causal-green:#1f883d;--causal-amber:#c2810a;--causal-red:#d93a3a}
    .causal-card.theme-dark{--card-background-color:oklch(20% 0.025 255);--primary-text-color:oklch(96% 0.01 255);--secondary-text-color:oklch(80% 0.025 255);--divider-color:oklch(31% 0.03 255);--primary-color:oklch(76% 0.135 235);--secondary-background-color:oklch(24% 0.025 255);--material-card-shadow:0 8px 28px rgba(0,0,0,.5);--causal-green:oklch(77% 0.17 162);--causal-amber:oklch(83% 0.15 85);--causal-red:oklch(71% 0.19 25);--cc-fab-a:#7f98ab;--cc-fab-b:#587488;--cc-fab-c:#486579;--cc-fab-edge:#a2b8c8}
    /* Dark-UI elevation ladder (current dark-UI guidance): ONE hue (blue-indigo 255), whisper chroma, each nesting level ~4-5 OKLCH lightness points lighter \u2014 page-floor darkest, card, then raised groups; crisp 1px borders (~1.2-1.6:1) draw boundaries instead of rainbow hues or harsh shadows. Decision log stays at group level with a whisper cyan tint + accent edge. Light mode untouched. */
    .causal-card.theme-dark .group-sec{background:oklch(24.5% 0.025 255);border-color:oklch(33% 0.03 255);box-shadow:inset 0 1px 0 oklch(100% 0 0 / .04)}
    .causal-card.theme-dark .la{background:color-mix(in srgb, var(--primary-color) 5%, oklch(24.5% 0.025 255));border-color:oklch(40% 0.06 235);border-left-color:var(--primary-color)}
    /* Quiet-the-normal: with a calm reading the status/calibration badges go neutral, so only amber/red (action needed) stand out. Green stays reserved for the live result and the reading. */
    .causal-card.theme-dark .status.green{background:color-mix(in srgb,var(--primary-text-color,#15262e) 7%,transparent);color:var(--secondary-text-color,#51636c)}
    .causal-card.theme-dark .conf.calibrated{background:color-mix(in srgb,var(--primary-text-color,#15262e) 7%,transparent);color:var(--secondary-text-color,#51636c)}
    .hdr{display:flex;align-items:center;gap:8px;margin-bottom:11px}
    .hdr .ico{width:calc(var(--fs)*1.2);height:calc(var(--fs)*1.2);flex:0 0 calc(var(--fs)*1.2);color:var(--causal-amber)}
    .hdr .title{font-size:calc(var(--fs)*1.15);font-weight:800;letter-spacing:.5px}
    .hdr .pills{margin-left:auto;display:flex;gap:6px}
    .hp{font-size:calc(var(--fs)*0.62);font-weight:700;padding:3px 9px;border-radius:999px;letter-spacing:.3px;white-space:nowrap}
    .hp.auto{background:color-mix(in srgb,var(--causal-green) 16%,transparent);color:var(--causal-green)}
    .hp.idle{background:color-mix(in srgb,var(--primary-text-color,#15262e) 8%,transparent);color:var(--secondary-text-color,#51636c)}
    .hp.moving{background:color-mix(in srgb,var(--causal-amber) 18%,transparent);color:var(--causal-amber)}
    .hp.auto-off{background:color-mix(in srgb,var(--primary-text-color,#15262e) 10%,transparent);color:var(--secondary-text-color,#51636c)}
    button.hp{border:0;font-family:inherit;cursor:pointer;transition:filter .12s,transform .08s}
    button.hp:hover{filter:brightness(1.1)}
    button.hp:active{transform:scale(.95)}
    button.hp:focus-visible{outline:2px solid var(--primary-color,#03a9f4);outline-offset:2px}
    .auto-confirm-overlay{position:absolute;inset:0;z-index:30;display:grid;place-items:center;border-radius:16px}
    .auto-confirm-backdrop{position:absolute;inset:0;background:rgba(15,30,40,.5);border-radius:16px}
    .auto-confirm-dialog{position:relative;z-index:1;width:min(280px,86%);padding:14px;border-radius:12px;background:var(--card-background-color,#fff);color:var(--primary-text-color,#15262e);box-shadow:0 10px 34px rgba(0,0,0,.32);font-size:calc(var(--fs)*0.7)}
    .auto-confirm-dialog h3{margin:0 0 6px;font-size:calc(var(--fs)*0.85)}
    .auto-confirm-dialog p{margin:0 0 12px;color:var(--secondary-text-color,#51636c);line-height:1.55}
    .auto-confirm-dialog .scope{margin:0 0 12px;font-size:calc(var(--fs)*0.7);font-weight:700;color:var(--causal-amber);background:color-mix(in srgb,var(--causal-amber) 12%,transparent);border-radius:7px;padding:5px 8px}
    .auto-confirm-actions{display:flex;gap:8px;justify-content:flex-end}
    .auto-confirm-actions button{font:inherit;font-size:calc(var(--fs)*0.7);font-weight:700;padding:6px 13px;border-radius:8px;border:1px solid var(--divider-color,#bbb);background:var(--secondary-background-color,#eee);color:var(--primary-text-color,#15262e);cursor:pointer}
    .auto-confirm-actions .confirm-off{background:var(--causal-red);border-color:var(--causal-red);color:#fff}
    .auto-confirm-actions .confirm-th{background:var(--primary-color,#0a6ed1);border-color:var(--primary-color,#0a6ed1);color:#fff}
    .auto-confirm-actions button:focus-visible{outline:2px solid var(--primary-color,#03a9f4);outline-offset:2px}
    .pos{display:flex;gap:calc(var(--fs)*0.8);align-items:center;margin:0 0 12px}
    .glyph{position:relative;width:calc(var(--fs)*2.6);height:calc(var(--fs)*3.35);flex:0 0 calc(var(--fs)*2.6)}
    .glyph .roller{position:absolute;top:0;left:0;right:0;height:calc(var(--fs)*0.42);border-radius:4px;z-index:2;background:linear-gradient(180deg,#bcc9d0,#94a6af);box-shadow:0 1px 2px rgba(20,40,50,.2)}
    .glyph .stage{position:absolute;top:calc(var(--fs)*0.42);left:0;right:0;bottom:0}
    .glyph .fabric{position:absolute;top:0;left:3px;right:3px;height:0;border-radius:0 0 2px 2px;background:linear-gradient(180deg,var(--cc-fab-a,#5b7682),var(--cc-fab-b,#3e5b67) 55%,var(--cc-fab-c,#33505c));box-shadow:0 3px 7px rgba(20,40,50,.22);transition:height .5s cubic-bezier(.2,.8,.2,1)}
    .glyph .fabric::after{content:"";position:absolute;left:0;right:0;bottom:0;height:2.5px;background:var(--cc-fab-edge,#27424d);border-radius:0 0 2px 2px}
    .glyph.unknown .fabric{opacity:.32}
    .pos-txt{min-width:0}
    .pos-txt .big-row{display:flex;align-items:baseline;gap:7px}
    .pos-txt .big{font-size:calc(var(--fs)*1.4);font-weight:800;line-height:1.05}
    .conf{font-size:calc(var(--fs)*0.6);font-weight:700;padding:1.5px 7px;border-radius:999px;white-space:nowrap}
    .conf.calibrated{background:color-mix(in srgb,var(--causal-green) 14%,transparent);color:var(--causal-green)}
    .conf.estimated{background:color-mix(in srgb,var(--primary-text-color,#15262e) 8%,transparent);color:var(--secondary-text-color,#51636c)}
    .conf.unknown{background:color-mix(in srgb,var(--causal-red) 12%,transparent);color:var(--causal-red)}
    .pos-txt .sub{font-size:calc(var(--fs)*0.65);color:var(--secondary-text-color,#51636c);margin-top:3px;line-height:1.5}
    .sec-lbl{font-size:calc(var(--fs)*0.68);font-weight:700;color:var(--secondary-text-color,#51636c);margin:0 0 6px;letter-spacing:.3px}
    .covers{display:flex;flex-direction:column;gap:2px;margin:0 0 13px}
    .cov{display:flex;align-items:center;gap:11px;padding:7px 4px;border-radius:9px}
    .cov + .cov{border-top:1px solid var(--divider-color,rgba(20,40,50,.1))}
    .cov .glyph{width:calc(var(--fs)*1.35);height:calc(var(--fs)*1.8);flex:0 0 calc(var(--fs)*1.35)}
    .cov .glyph .roller{height:calc(var(--fs)*0.22)}
    .cov .glyph .stage{top:calc(var(--fs)*0.22)}
    .cov-txt{min-width:0;flex:1}
    .cov-name{font-size:calc(var(--fs)*0.85);font-weight:700;line-height:1.2}
    .cov-pos{font-size:calc(var(--fs)*0.72);color:var(--secondary-text-color,#51636c);margin-top:1px}
    .cov-pos b{color:var(--primary-text-color,#15262e);font-weight:700}
    .g-head{display:flex;align-items:center;gap:9px;flex-wrap:wrap;margin-bottom:7px}
    .g-cap{font-size:calc(var(--fs)*0.68);color:var(--secondary-text-color,#51636c)}
    .g-val{font-size:calc(var(--fs)*1.35);font-weight:800;line-height:1}
    .g-val small{font-size:calc(var(--fs)*0.7);font-weight:600;color:var(--secondary-text-color,#51636c);margin-left:2px}
    .g-head .status{margin-left:auto}
    .status{display:inline-flex;align-items:center;gap:6px;font-size:calc(var(--fs)*0.7);font-weight:700;padding:3px 11px;border-radius:999px}
    .status .d{width:8px;height:8px;border-radius:50%;background:currentColor}
    .status.green{background:color-mix(in srgb,var(--causal-green) 13%,transparent);color:var(--causal-green)}
    .status.amber{background:color-mix(in srgb,var(--causal-amber) 15%,transparent);color:var(--causal-amber)}
    .status.red{background:color-mix(in srgb,var(--causal-red) 13%,transparent);color:var(--causal-red)}
    .status.unknown{background:color-mix(in srgb,var(--primary-text-color,#15262e) 8%,transparent);color:var(--secondary-text-color,#51636c)}
    .gauge-wrap{position:relative;height:62px;margin:2px 0 6px;-webkit-user-select:none;user-select:none}
    .gauge{position:absolute;left:0;right:0;top:28px;height:12px;border-radius:6px;box-shadow:inset 0 1px 2px rgba(20,40,50,.18);background:color-mix(in srgb,var(--primary-text-color,#15262e) 8%,transparent)}
    .gchip{position:absolute;top:1px;transform:translateX(-50%);font-size:calc(var(--fs)*0.6);font-weight:700;white-space:nowrap;padding:1px 7px;border-radius:999px;background:var(--card-background-color,#fff);box-shadow:0 1px 3px rgba(20,40,50,.18);pointer-events:none;z-index:4;border:1px solid var(--divider-color,rgba(20,40,50,.1));transition:transform .18s cubic-bezier(.34,1.5,.64,1),box-shadow .18s}
    .gchip.o{color:var(--causal-green)} .gchip.c{color:var(--causal-red)}
    .gchip.flash{color:#fff}
    .gchip.o.flash{background:var(--causal-green);border-color:var(--causal-green)}
    .gchip.c.flash{background:var(--causal-red);border-color:var(--causal-red)}
    .gchip.live{transform:translateX(-50%) scale(1.22);font-weight:800;z-index:5}
    .gchip.o.live{box-shadow:0 3px 12px color-mix(in srgb,var(--causal-green) 45%,transparent)}
    .gchip.c.live{box-shadow:0 3px 12px color-mix(in srgb,var(--causal-red) 45%,transparent)}
    .grip{position:absolute;top:12px;width:28px;height:44px;margin-left:-14px;z-index:3;touch-action:none;background:transparent;border:0;box-shadow:none}
    .grip::before{content:"";position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:7px;height:32px;border-radius:4px;border:1.5px solid #fff;box-shadow:0 1px 4px rgba(20,40,50,.4)}
    .grip.o::before{background:var(--causal-green)} .grip.c::before{background:var(--causal-red)}
    .grip.draggable{cursor:grab}
    .grip.draggable:active{cursor:grabbing}
    .grip.draggable:active::before{filter:brightness(1.12)}
    .grip.draggable:focus-visible::before{outline:2px solid var(--primary-color,#03a9f4);outline-offset:2px}
    .grip::after{content:"";position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:2px;height:12px;border-radius:1px;background:rgba(255,255,255,.85);pointer-events:none}
    .grip[aria-disabled=true]{cursor:default}
    .grip[aria-disabled=true]::before{opacity:.72}
    .needle{position:absolute;top:16px;width:2px;height:24px;margin-left:-1px;background:var(--primary-text-color,#15262e);border-radius:2px;box-shadow:0 0 0 1px var(--card-background-color,#fff);z-index:5;pointer-events:none}
    .needle::after{content:"\u76EE\u524D";position:absolute;top:100%;left:50%;transform:translateX(-50%);margin-top:2px;font-size:calc(var(--fs)*0.52);font-weight:700;color:var(--card-background-color,#fff);background:var(--primary-text-color,#15262e);border-radius:3px;padding:0 4px;white-space:nowrap;line-height:1.6}
    .g-edge{position:absolute;top:45px;left:0;font-size:calc(var(--fs)*0.58);color:var(--secondary-text-color,#51636c)}
    .g-edge.max{left:auto;right:0}
    .la{background:color-mix(in srgb,var(--primary-color,#0a6ed1) 5%,transparent);border:1px solid color-mix(in srgb,var(--primary-color,#0a6ed1) 15%,transparent);border-left:3px solid var(--primary-color,#0a6ed1);border-radius:9px;padding:7px 11px}
    .la-top{display:flex;align-items:baseline;gap:8px;margin-bottom:5px}
    .la-lbl{font-size:calc(var(--fs)*0.62);color:var(--secondary-text-color,#51636c);font-weight:700}
    .la-time{margin-left:auto;font-size:calc(var(--fs)*0.62);color:var(--secondary-text-color,#51636c)}
    .la-cause{display:flex;align-items:center;gap:7px;flex-wrap:wrap;font-size:calc(var(--fs)*0.7)}
    .la-reason{display:flex;align-items:center;gap:5px}
    .la-sun{width:calc(var(--fs)*0.74);height:calc(var(--fs)*0.74);flex:0 0 calc(var(--fs)*0.74);color:var(--causal-amber)}
    .la-arw{color:var(--secondary-text-color,#7d93a6);font-weight:700}
    .la .pill{font-size:calc(var(--fs)*0.62);font-weight:700;padding:2.5px 9px;border-radius:999px}
    .la .pill.done{background:color-mix(in srgb,var(--causal-green) 14%,transparent);color:var(--causal-green)}
    details{margin-top:9px;border-top:1px solid var(--divider-color,rgba(20,40,50,.1));padding-top:7px}
    summary{cursor:pointer;font-size:calc(var(--fs)*0.66);color:var(--secondary-text-color,#51636c);list-style:none}
    summary::-webkit-details-marker{display:none}
    summary::before{content:"\u25B8 ";color:var(--primary-color,#0a6ed1)}
    .more{font-size:calc(var(--fs)*0.62);color:var(--secondary-text-color,#51636c);line-height:1.6;margin-top:6px;white-space:pre-line}
    .more b{color:var(--primary-text-color,#15262e)}
    .empty{padding:8px 2px;color:var(--secondary-text-color,#51636c);font-size:calc(var(--fs)*0.7);line-height:1.6}
    .group-sec{background:color-mix(in srgb,var(--primary-text-color,#15262e) 3%,transparent);border:1px solid var(--divider-color,rgba(20,40,50,.12));border-radius:11px;padding:11px 13px;margin:0 0 10px}
    .grp-head{display:flex;align-items:center;gap:8px;margin-bottom:4px}
    .grp-name{font-size:calc(var(--fs)*0.64);font-weight:800;padding:2.5px 10px;border-radius:999px;background:color-mix(in srgb,var(--primary-color,#0a6ed1) 13%,transparent);color:var(--primary-color,#0a6ed1)}
    .grp-pills{margin-left:auto;display:flex;gap:6px}
  `;constructor(){super(),this.attachShadow({mode:"open"}),this._config=m({}),this._hass=null,this._draft={o:null,c:null},this._groupDrafts={},this._dragging=null,this._commitTimers={},this._flashTimers={},this._confirmAutoOff=!1,this._autoPending=!1,this._confirmTh=null,this._dragOriginal=null,this.shadowRoot.addEventListener("click",t=>this._onClick(t))}set hass(t){this._hass=t,this._dragging?this._paintGauge(this._dragging.gi):(this._reconcileDraft(),this._render())}get hass(){return this._hass}setConfig(t){this._config=m(t),this._render()}connectedCallback(){this._render()}disconnectedCallback(){for(let t of Object.values(this._commitTimers))clearTimeout(t);for(let t of Object.values(this._flashTimers))clearTimeout(t)}static getConfigElement(){return document.createElement("uninus-greenhouse-shade-card-editor")}static getStubConfig(){return{type:"custom:uninus-greenhouse-shade-card",title:"\u5916\u906E\u852D",device_type:"shade",cover:"cover.wai_zhe_yin",light_sensor:"sensor.si_qu_guang_zhao_du_ping_jun_zhi",automation:"automation.outer_shade",threshold_open:"input_number.outer_shade_open_th",threshold_close:"input_number.outer_shade_close_th"}}static getGridOptions(){return K}_state(){return H(this._config.device_type,this._hass&&this._hass.states,this._config)}_thresholds(t,e){let a=e||this._draft;return{open:a.o??t.openTh,close:a.c??t.closeTh}}_canWrite(){return!!(this._hass&&typeof this._hass.callService=="function"&&this._hass.user&&this._hass.user.is_admin===!0)}_canDrag(){return this._config.draggable_thresholds&&this._canWrite()}_reconcileDraft(){let t=this._state();this._draft.o!=null&&t.openTh===this._draft.o&&(this._draft.o=null),this._draft.c!=null&&t.closeTh===this._draft.c&&(this._draft.c=null);let e=_(this._config).length>1?this._groupStates():[];for(let a of Object.keys(this._groupDrafts)){let o=this._groupDrafts[a],r=e[Number(a)];!o||!r||(o.o!=null&&r.state.openTh===o.o&&(o.o=null),o.c!=null&&r.state.closeTh===o.c&&(o.c=null))}}_draftFor(t){return t==null?this._draft:this._groupDrafts[t]||(this._groupDrafts[t]={o:null,c:null})}_groupCtx(t){if(t==null)return{gi:null,state:this._state(),draft:this._draft,root:this.shadowRoot,openEntity:this._config.threshold_open,closeEntity:this._config.threshold_close,groupName:""};let e=_(this._config)[t]||{},a=this._groupStates()[t]||{};return{gi:t,state:a.state,draft:this._draftFor(t),root:this.shadowRoot.querySelector(`.group-sec[data-group="${t}"]`)||this.shadowRoot,openEntity:e.threshold_open,closeEntity:e.threshold_close,groupName:e.name||""}}_resolveThemeClass(t){return t.theme==="dark"?"theme-dark":t.theme==="light"?"theme-light":this._haDark()?"theme-dark":"theme-light"}_haDark(){try{let t=getComputedStyle(document.documentElement),e=t.getPropertyValue("--card-background-color").trim()||getComputedStyle(this).getPropertyValue("--card-background-color").trim()||t.getPropertyValue("--primary-background-color").trim();if(!e)return window.matchMedia("(prefers-color-scheme: dark)").matches;let a,o,r;if(e[0]==="#")e.length>=7?(a=parseInt(e.slice(1,3),16),o=parseInt(e.slice(3,5),16),r=parseInt(e.slice(5,7),16)):e.length>=4&&(a=parseInt(e[1]+e[1],16),o=parseInt(e[2]+e[2],16),r=parseInt(e[3]+e[3],16));else{let s=e.match(/[\d.]+/g);s&&s.length>=3&&(a=+s[0],o=+s[1],r=+s[2])}return a==null||isNaN(a)||isNaN(o)||isNaN(r)?window.matchMedia("(prefers-color-scheme: dark)").matches:(.299*a+.587*o+.114*r)/255<.5}catch{return window.matchMedia("(prefers-color-scheme: dark)").matches}}_render(){if(!this.shadowRoot)return;let t=this._config;if(_(t).length>1){this._renderMulti(t);return}let e=this._state(),a=t.title||(e.hasCover?"\u906E\u852D":"\u906E\u852D\u56E0\u679C\u5361"),o=this._canDrag(),r=e.covers.length===0&&!t.light_sensor,s=this._resolveThemeClass(t),n=this.shadowRoot.querySelector("details"),l=n?n.open:!1,c;if(r?c='<div class="empty">\u5C1A\u672A\u8A2D\u5B9A\u4F86\u6E90 entity\u3002\u8ACB\u7DE8\u8F2F\u5361\u7247\uFF0C\u9078\u64C7\u906E\u852D Cover \u8207\u6C7A\u7B56\u5149\u7167 sensor\u3002</div>':c=this._renderBody(e,o),this.shadowRoot.innerHTML=`<style>${this.constructor.styles}</style>
      <div class="causal-card ${s}" part="card">
        <div class="hdr">
          <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="3" rx="1"/><path d="M6 6.5v8.5h12V6.5"/><path d="M6 9.5h12M6 12.5h12"/><path d="M12 15v3.4"/><circle cx="12" cy="19.6" r="1.1"/></svg>
          <span class="title">${u(a)}</span>
          <span class="pills">${this._renderPills(e)}</span>
        </div>
        ${c}
        ${this._confirmAutoOff?this._renderAutoOffConfirm():""}
        ${this._confirmTh?this._renderThresholdConfirm():""}
      </div>`,r||(this._attachInteractions(),this._paintGauge()),l){let d=this.shadowRoot.querySelector("details");d&&(d.open=!0)}}_renderPills(t){let e="";if(t.hasAutomation){let o=t.automationOn,r=o?"auto":"auto-off",s=o?"\u81EA\u52D5":"\u81EA\u52D5\u505C\u6B62";this._canWrite()&&!this._autoPending?e=`<button type="button" class="hp ${r}" data-action="toggle-automation" aria-pressed="${o}" title="${o?"\u9EDE\u64CA\u95DC\u9589\u81EA\u52D5\u63A7\u5236":"\u9EDE\u64CA\u6062\u5FA9\u81EA\u52D5\u63A7\u5236"}">${s}</button>`:e=`<span class="hp ${r}">${s}</span>`}let a=t.moving?'<span class="hp moving">\u79FB\u52D5\u4E2D</span>':'<span class="hp idle">\u5F85\u6A5F</span>';return e+a}_lightCaption(t){let a=(this._config.light_label||"").trim()||(t.lightName||"").trim();return a?`\u6C7A\u7B56\u5149\u7167 \xB7 ${a}`:"\u6C7A\u7B56\u5149\u7167"}_renderBody(t,e){let a=this._config,o=t.covers||[],r=o.length===1?this._renderSingleCover(o[0],a):this._renderCoverList(o,a),s=a.show_gauge?this._renderGauge(t,e):"",n=a.show_last_action?this._renderLastAction(t):"",l=a.show_details?this._renderDetails(t):"";return`${r}${s}${n}${l}`}_renderSingleCover(t,e){let a=M(t.coverage),o=e.show_confidence?`<span class="conf ${t.coverage==null?"unknown":t.confidence}">${V(t.coverage==null?"unknown":t.confidence)}</span>`:"";return`
      <div class="pos">
        <div class="glyph ${a.unknown?"unknown":""}"><div class="roller"></div><div class="stage"><div class="fabric" data-fabric style="height:${a.unknown?0:Math.max(0,Math.min(100,t.coverage))}%"></div></div></div>
        <div class="pos-txt">
          <div class="big-row"><span class="big" data-big>${u(a.big)}</span>${o}</div>
          <div class="sub" data-sub>${u(a.sub)}</div>
        </div>
      </div>`}_renderCoverRows(t,e){return t.map(a=>{let o=M(a.coverage),r=e.show_confidence?`<span class="conf ${a.coverage==null?"unknown":a.confidence}">${V(a.coverage==null?"unknown":a.confidence)}</span>`:"";return`<div class="cov">
        <div class="glyph ${o.unknown?"unknown":""}"><div class="roller"></div><div class="stage"><div class="fabric" style="height:${o.unknown?0:Math.max(0,Math.min(100,a.coverage))}%"></div></div></div>
        <div class="cov-txt"><div class="cov-name">${u(a.name)}</div><div class="cov-pos"><b>${u(o.big)}</b> \xB7 ${u(o.sub)}</div></div>
        ${r}
      </div>`}).join("")}_renderCoverList(t,e){return`<div class="sec-lbl">\u906E\u852D\u72C0\u614B\uFF08${t.length}\uFF09</div><div class="covers">${this._renderCoverRows(t,e)}</div>`}_renderGauge(t,e){let a=this._config,o=e?"":'aria-disabled="true"',r=e?"draggable":"",s=a.scale_max>=1e3?`${Math.round(a.scale_max/1e3)}k`:String(a.scale_max);return`
      <div class="g-head">
        <span class="g-cap">${u(this._lightCaption(t))}</span>
        <span class="g-val" data-gval>\u2014</span>
        <span class="status unknown" data-status><i class="d"></i><span class="status-txt" data-status-txt>\u8F09\u5165\u4E2D</span></span>
      </div>
      <div class="gauge-wrap">
        <div class="gauge" data-gauge></div>
        <span class="gchip o" data-chip-o>\u2014</span>
        <span class="gchip c" data-chip-c>\u2014</span>
        <div class="grip o ${r}" data-grip="o" role="slider" tabindex="${e?0:-1}" aria-label="\u958B\u555F\u9580\u6ABB ${u(a.unit)}" aria-valuemin="0" aria-valuemax="${a.scale_max}" ${o}></div>
        <div class="grip c ${r}" data-grip="c" role="slider" tabindex="${e?0:-1}" aria-label="\u95DC\u9589\u9580\u6ABB ${u(a.unit)}" aria-valuemin="0" aria-valuemax="${a.scale_max}" ${o}></div>
        <div class="needle" data-needle></div>
        <span class="g-edge">0</span>
        <span class="g-edge max">${u(s)}</span>
      </div>`}_renderLastAction(t){let e=et(t),a=[e.time,e.ago].filter(Boolean).join(" \xB7 ");return`
      <div class="la">
        <div class="la-top"><span class="la-lbl">\u6700\u5F8C\u52D5\u4F5C \xB7 \u5149\u7167\u6C7A\u7B56</span><span class="la-time">${u(a)}</span></div>
        <div class="la-cause">
          <span class="la-reason">${bt}${u(e.reason)}</span>
          <span class="la-arw">\u2192</span>
          <span class="pill done">\u25CF ${u(e.result)}</span>
        </div>
      </div>`}_renderDetails(t){let e=this._config,o=at((e.rules_text||"").trim()||"\u6C7A\u7B56\u5149\u7167\u4F4E\u65BC\u958B\u555F\u9580\u6ABB\u6301\u7E8C \u2192 \u958B\uFF1B\u9AD8\u65BC\u95DC\u9589\u9580\u6ABB\u6301\u7E8C \u2192 \u95DC\uFF08\u9072\u6EEF\u5340\u5167\u7DAD\u6301\uFF09\u3002",this._hass?.states);return`
      <details><summary>\u898F\u5247</summary><div class="more"${e.rules_font_size>0?` style="font-size:${e.rules_font_size}px"`:""}>${u(o)}</div></details>`}_groupStates(){let t=_(this._config),e=this._hass&&this._hass.states;return t.map(a=>({group:a,state:H(this._config.device_type,e,a)}))}_renderMulti(t){if(!this.shadowRoot)return;let e=this._resolveThemeClass(t),a=this._groupStates(),o=t.title||"\u906E\u852D",r=a.reduce((d,h)=>d+h.state.covers.length,0),s=this.shadowRoot.querySelector("details"),n=s?s.open:!1,l=a.map((d,h)=>this._renderGroupSection(h,d,t)).join(""),c=t.show_details?this._renderDetails(a[0].state):"";if(this.shadowRoot.innerHTML=`<style>${this.constructor.styles}</style>
      <div class="causal-card ${e}" part="card">
        <div class="hdr">
          <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="3" rx="1"/><path d="M6 6.5v8.5h12V6.5"/><path d="M6 9.5h12M6 12.5h12"/><path d="M12 15v3.4"/><circle cx="12" cy="19.6" r="1.1"/></svg>
          <span class="title">${u(o)}</span>
          <span class="pills"><span class="hp idle">${a.length} \u5149\u6E90 \xB7 ${r} \u906E\u852D</span></span>
        </div>
        ${l}
        ${c}
        ${this._confirmAutoOff?this._renderAutoOffConfirm():""}
        ${this._confirmTh?this._renderThresholdConfirm():""}
      </div>`,n){let d=this.shadowRoot.querySelector("details");d&&(d.open=!0)}this._attachInteractions(),a.forEach((d,h)=>this._paintGauge(h))}_renderGroupSection(t,e,a){let{group:o,state:r}=e,s=t===0,n="";if(r.hasAutomation){let f=r.automationOn;this._canWrite()&&!this._autoPending?n=`<button type="button" class="hp ${f?"auto":"auto-off"}" data-action="toggle-automation" data-group="${t}" aria-pressed="${f}" title="${f?"\u9EDE\u64CA\u95DC\u9589\u81EA\u52D5\u63A7\u5236":"\u9EDE\u64CA\u6062\u5FA9\u81EA\u52D5\u63A7\u5236"}">${f?"\u81EA\u52D5":"\u81EA\u52D5\u505C\u6B62"}</button>`:n=`<span class="hp ${f?"auto":"auto-off"}">${f?"\u81EA\u52D5":"\u81EA\u52D5\u505C\u6B62"}</span>`}let l=r.moving?'<span class="hp moving">\u79FB\u52D5\u4E2D</span>':'<span class="hp idle">\u5F85\u6A5F</span>',c=`<div class="grp-head">
        ${o.name?`<span class="grp-name">${u(o.name)}</span>`:""}
        <span class="grp-pills">${n}${l}</span>
      </div>`,d=a.show_gauge?this._renderGroupGauge(t,r,a,o):"",h=r.covers.length?`<div class="covers">${this._renderCoverRows(r.covers,a)}</div>`:"",v=a.show_last_action?this._renderLastAction(r):"";return`<div class="group-sec${s?" first":""}" data-group="${t}">
        ${c}${d}${h}${v}
      </div>`}_renderGroupGauge(t,e,a,o){let r=this._canDrag(),s=r?"":'aria-disabled="true"',n=r?"draggable":"",l=a.scale_max||24e3,c=l>=1e3?`${Math.round(l/1e3)}k`:String(l),h=(o&&o.light_label||"").trim()||(e.lightName||"").trim(),v=h?`\u6C7A\u7B56\u5149\u7167 \xB7 ${h}`:"\u6C7A\u7B56\u5149\u7167";return`
      <div class="g-head">
        <span class="g-cap">${u(v)}</span>
        <span class="g-val" data-gval>\u2014</span>
        <span class="status unknown" data-status><i class="d"></i><span class="status-txt" data-status-txt>\u8F09\u5165\u4E2D</span></span>
      </div>
      <div class="gauge-wrap">
        <div class="gauge" data-gauge></div>
        <span class="gchip o" data-chip-o>\u2014</span>
        <span class="gchip c" data-chip-c>\u2014</span>
        <div class="grip o ${n}" data-grip="o" data-group-index="${t}" role="slider" tabindex="${r?0:-1}" aria-label="\u958B\u555F\u9580\u6ABB ${u(a.unit)}" aria-valuemin="0" aria-valuemax="${l}" ${s}></div>
        <div class="grip c ${n}" data-grip="c" data-group-index="${t}" role="slider" tabindex="${r?0:-1}" aria-label="\u95DC\u9589\u9580\u6ABB ${u(a.unit)}" aria-valuemin="0" aria-valuemax="${l}" ${s}></div>
        <div class="needle" data-needle></div>
        <span class="g-edge">0</span>
        <span class="g-edge max">${u(c)}</span>
      </div>`}_paintGauge(t=null){let e=this._groupCtx(t),a=e.root;if(!a||!a.querySelector("[data-gauge]"))return;let o=this._config,r=e.state,{open:s,close:n}=this._thresholds(r,e.draft),l=o.scale_max||24e3,c=F=>Number.isFinite(F)?Math.max(0,Math.min(100,F/l*100)):0,d=c(s),h=c(n),v=c(r.lux),f=U(r.lux,s,n),D=a.querySelector("[data-gauge]"),L=this._resolveThemeClass(o)==="theme-dark",b,x,$;L?f==="unknown"?b=x=$=55:(b=f==="green"?88:40,x=f==="amber"?88:40,$=f==="red"?88:40):(b=72,x=78,$=72),D.style.background=`linear-gradient(90deg,
      color-mix(in srgb, var(--causal-green) ${b}%, transparent) 0%,
      color-mix(in srgb, var(--causal-green) ${b}%, transparent) ${d}%,
      color-mix(in srgb, var(--causal-amber) ${x}%, transparent) ${d}%,
      color-mix(in srgb, var(--causal-amber) ${x}%, transparent) ${h}%,
      color-mix(in srgb, var(--causal-red) ${$}%, transparent) ${h}%,
      color-mix(in srgb, var(--causal-red) ${$}%, transparent) 100%)`;let W=a.querySelector("[data-needle]");W&&(W.style.left=`${v}%`);let R=a.querySelector('[data-grip="o"]'),I=a.querySelector('[data-grip="c"]');R&&(R.style.left=`${d}%`,Number.isFinite(s)&&R.setAttribute("aria-valuenow",String(s))),I&&(I.style.left=`${h}%`,Number.isFinite(n)&&I.setAttribute("aria-valuenow",String(n)));let S=a.querySelector("[data-chip-o]"),E=a.querySelector("[data-chip-c]");S&&(S.style.left=`${d}%`,S.classList.contains("flash")||(S.textContent=`${y(s)} \u958B\u555F`)),E&&(E.style.left=`${h}%`,E.classList.contains("flash")||(E.textContent=`${y(n)} \u95DC\u9589`));let X=a.querySelector("[data-status]"),Y=a.querySelector("[data-status-txt]");X&&(X.className=`status ${f}`),Y&&(Y.textContent=vt[f]);let P=a.querySelector("[data-gval]");P&&(P.innerHTML=`${y(r.lux)}<small>${u(o.unit)}</small>`,P.style.color=mt[f])}_attachInteractions(){this.shadowRoot.querySelectorAll("[data-grip]").forEach(e=>{let a=e.dataset.grip,o=e.dataset.groupIndex,r=o!=null&&o!==""?Number(o):null;e.addEventListener("pointerdown",s=>this._onPointerDown(s,e,a,r)),e.addEventListener("pointermove",s=>this._onPointerMove(s,a,r)),e.addEventListener("pointerup",s=>this._onPointerUp(s,e,a,r)),e.addEventListener("pointercancel",s=>this._onPointerUp(s,e,a,r)),e.addEventListener("keydown",s=>this._onKeydown(s,e,a,r))})}_valueFromPointer(t,e,a=null){let r=this._groupCtx(a).root.querySelector("[data-gauge]");if(!r)return null;let s=r.getBoundingClientRect();if(!s.width)return null;let l=(t.clientX-s.left)/s.width*(this._config.scale_max||24e3);return this._clampThreshold(e,Math.round(l/w)*w,a)}_clampThreshold(t,e,a=null){let o=this._groupCtx(a),r=this._config.scale_max||24e3,{open:s,close:n}=this._thresholds(o.state,o.draft),l=Math.max(0,Math.min(r,e));if(t==="o"){let c=Number.isFinite(n)?n-ot:r;l=Math.min(l,c)}else{let c=Number.isFinite(s)?s+ot:0;l=Math.max(l,c)}return Math.max(0,Math.min(r,l))}_onPointerDown(t,e,a,o=null){if(!this._canDrag())return;t.preventDefault(),this._dragging={gi:o,which:a};let r=this._groupCtx(o);this._dragOriginal=a==="o"?r.state.openTh:r.state.closeTh;try{e.setPointerCapture(t.pointerId)}catch{}let s=this._valueFromPointer(t,a,o);s!=null&&(r.draft[a]=s,this._paintGauge(o));let n=r.root.querySelector(a==="o"?"[data-chip-o]":"[data-chip-c]");n&&n.classList.add("live")}_onPointerMove(t,e,a=null){if(!this._dragging||this._dragging.which!==e||this._dragging.gi!==a)return;let o=this._valueFromPointer(t,e,a);o!=null&&(this._groupCtx(a).draft[e]=o,this._paintGauge(a))}_onPointerUp(t,e,a,o=null){if(!this._dragging||this._dragging.which!==a||this._dragging.gi!==o)return;this._dragging=null;try{e.releasePointerCapture(t.pointerId)}catch{}let r=this._groupCtx(o).root.querySelector(a==="o"?"[data-chip-o]":"[data-chip-c]");r&&r.classList.remove("live");let s=this._groupCtx(o).draft[a],n=this._dragOriginal;if(this._dragOriginal=null,s==null||s===n){this._groupCtx(o).draft[a]=null,this._paintGauge(o);return}this._confirmTh={which:a,value:s,original:n,gi:o},this._render()}_onKeydown(t,e,a,o=null){if(!this._canDrag())return;let r=0;if(t.key==="ArrowRight"||t.key==="ArrowUp")r=w;else if(t.key==="ArrowLeft"||t.key==="ArrowDown")r=-w;else if(t.key==="PageUp")r=w*4;else if(t.key==="PageDown")r=-w*4;else return;t.preventDefault();let s=this._groupCtx(o),{open:n,close:l}=this._thresholds(s.state,s.draft),c=a==="o"?n:l;if(!Number.isFinite(c))return;let d=this._clampThreshold(a,c+r,o);s.draft[a]=d,this._paintGauge(o),this._commitThreshold(a,o),this._flashChip(a,o)}_commitThreshold(t,e=null){let a=e==null?t:`${e}:${t}`;clearTimeout(this._commitTimers[a]),this._commitTimers[a]=setTimeout(()=>{let o=this._groupCtx(e).draft[t];o!=null&&this._writeThreshold(t,o,e)},350)}_writeThreshold(t,e,a=null){let o=this._groupCtx(a),r=t==="o"?o.openEntity:o.closeEntity;!r||!this._hass||typeof this._hass.callService!="function"||Promise.resolve(this._hass.callService("input_number","set_value",{entity_id:r,value:e})).catch(s=>{o.draft[t]=null,this._paintGauge(a),this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:`\u9580\u6ABB\u5BEB\u5165\u5931\u6557\uFF1A${s&&s.message?s.message:s}`},bubbles:!0,composed:!0}))})}_flashChip(t,e=null){let o=this._groupCtx(e).root.querySelector(t==="o"?"[data-chip-o]":"[data-chip-c]");if(!o)return;o.classList.add("flash"),o.textContent="\u2713 \u5DF2\u5BEB\u5165";let r=e==null?t:`${e}:${t}`;clearTimeout(this._flashTimers[r]),this._flashTimers[r]=setTimeout(()=>{o.classList.remove("flash"),this._paintGauge(e)},1200)}_commitThresholdConfirm(){if(!this._confirmTh)return;let{which:t,value:e,gi:a}=this._confirmTh;this._confirmTh=null,this._render(),this._writeThreshold(t,e,a),this._flashChip(t,a)}_dismissThresholdConfirm(){if(!this._confirmTh)return;let{which:t,gi:e}=this._confirmTh;this._confirmTh=null,this._groupCtx(e).draft[t]=null,this._render()}_renderThresholdConfirm(){let{which:t,value:e,original:a,gi:o}=this._confirmTh,r=t==="o"?"\u958B\u555F\u9580\u6ABB":"\u95DC\u9589\u9580\u6ABB",s=u(this._config.unit),n="";if(o!=null){let l=((_(this._config)[o]||{}).name||"").trim();l&&(n=`<div class="scope">\u26A0 ${u(l)}</div>`)}else{let l=(this._state().covers||[]).length;n=l>1?`<div class="scope">\u26A0 \u5957\u7528\u5168\u90E8 ${l} \u500B\u906E\u852D\uFF08\u5171\u7528\u9580\u6ABB\uFF09</div>`:""}return`<div class="auto-confirm-overlay">
      <div class="auto-confirm-backdrop" data-action="cancel-th"></div>
      <div class="auto-confirm-dialog" role="dialog" aria-modal="true" aria-label="\u8B8A\u66F4\u9580\u6ABB\u78BA\u8A8D">
        <h3>\u8B8A\u66F4\u9580\u6ABB\uFF1F</h3>
        <p>\u78BA\u5B9A\u5C07\u3010${r}\u3011\u5F9E ${y(a)} \u8ABF\u6574\u70BA ${y(e)} ${s}\uFF1F</p>
        ${n}
        <div class="auto-confirm-actions">
          <button type="button" class="confirm-th" data-action="confirm-th">\u78BA\u8A8D\u8B8A\u66F4</button>
          <button type="button" data-action="cancel-th">\u53D6\u6D88</button>
        </div>
      </div>
    </div>`}_onClick(t){let e=t.target.closest?.("[data-action]"),a=e?.dataset.action;if(a)if(a==="toggle-automation"){let o=e.dataset.group;this._onToggleAutomation(o!=null&&o!==""?Number(o):void 0)}else a==="confirm-auto-off"?this._commitAutomation(!1,this._confirmAutoOff?this._confirmAutoOff.group:void 0):a==="cancel-auto-off"?this._dismissAutoOff():a==="confirm-th"?this._commitThresholdConfirm():a==="cancel-th"&&this._dismissThresholdConfirm()}_onToggleAutomation(t){if(this._autoPending)return;let e=t==null?this._state():(this._groupStates()[t]||{}).state;e&&(e.automationOn?(this._confirmAutoOff={group:t},this._render()):this._commitAutomation(!0,t))}_dismissAutoOff(){this._confirmAutoOff=!1,this._render()}async _commitAutomation(t,e){this._confirmAutoOff=!1;let a=e==null?this._config.automation:(_(this._config)[e]||{}).automation;if(!a||!this._canWrite()){this._render();return}this._autoPending=!0,this._render();try{let o=Z(a)||"automation";await this._hass.callService(o,t?"turn_on":"turn_off",{entity_id:a})}catch(o){this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:`\u81EA\u52D5\u5316${t?"\u555F\u7528":"\u505C\u7528"}\u5931\u6557\uFF1A${o&&o.message?o.message:o}`},bubbles:!0,composed:!0}))}finally{this._autoPending=!1,this._render()}}_renderAutoOffConfirm(){let t=this._confirmAutoOff?this._confirmAutoOff.group:void 0,e=t!=null&&(_(this._config)[t]||{}).name||"",a=e?`<div class="scope">\u26A0 ${u(e)}</div>`:"";return`<div class="auto-confirm-overlay">
      <div class="auto-confirm-backdrop" data-action="cancel-auto-off"></div>
      <div class="auto-confirm-dialog" role="dialog" aria-modal="true" aria-label="\u95DC\u9589\u81EA\u52D5\u63A7\u5236\u78BA\u8A8D">
        <h3>\u95DC\u9589\u81EA\u52D5\u63A7\u5236\uFF1F</h3>
        <p>${e?`${u(e)}\u906E\u852D`:"\u906E\u852D"}\u5C07\u6539\u70BA\u624B\u52D5\u8ABF\u6574\uFF0C\u4E0D\u518D\u4F9D\u5149\u7167\u81EA\u52D5\u958B\u95DC\u3002</p>
        ${a}
        <div class="auto-confirm-actions">
          <button type="button" class="confirm-off" data-action="confirm-auto-off">\u78BA\u8A8D\u95DC\u9589</button>
          <button type="button" data-action="cancel-auto-off">\u53D6\u6D88</button>
        </div>
      </div>
    </div>`}};var g=i=>String(i??"").replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t]),_t={shade:"\u906E\u852D\uFF08shade\uFF09"},A=class extends HTMLElement{static styles=`
    :host{display:block;color:var(--primary-text-color,#15262e);font-family:var(--paper-font-body1_-_font-family,system-ui,sans-serif)}
    .editor{display:grid;gap:14px;padding:4px}
    .section{display:grid;gap:11px;padding:14px;border:1px solid var(--divider-color,#ddd);border-radius:14px;background:var(--card-background-color,#fff)}
    h3{margin:0;font-size:15px}
    .hint{margin:0;font-size:11px;color:var(--secondary-text-color,#51636c);line-height:1.5}
    .grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
    .field{display:grid;gap:5px;min-width:0}
    .field.full{grid-column:1/-1}
    label{font-size:11px;color:var(--secondary-text-color,#51636c)}
    input,select{width:100%;min-width:0;height:40px;box-sizing:border-box;padding:0 10px;border:1px solid var(--divider-color,#bbb);border-radius:9px;background:var(--card-background-color,#fff);color:var(--primary-text-color,#15262e);font:inherit}
    textarea{width:100%;min-width:0;box-sizing:border-box;padding:8px 10px;border:1px solid var(--divider-color,#bbb);border-radius:9px;background:var(--card-background-color,#fff);color:var(--primary-text-color,#15262e);font:inherit;line-height:1.5;resize:vertical;min-height:56px}
    ha-entity-picker{display:block;min-width:0}
    .switch{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px}
    .switch input{width:18px;height:18px}
    .cov-list{display:grid;gap:8px}
    .cov-row{display:flex;gap:8px;align-items:center}
    .cov-row ha-entity-picker,.cov-row input{flex:1;min-width:0}
    .icon-btn{flex:0 0 auto;width:34px;height:34px;border-radius:8px;border:1px solid var(--divider-color,#bbb);background:var(--card-background-color,#fff);color:var(--secondary-text-color,#51636c);cursor:pointer;font-size:15px;line-height:1}
    .icon-btn:hover{border-color:var(--error-color,#d33);color:var(--error-color,#d33)}
    .add-btn{justify-self:start;margin-top:2px;padding:7px 13px;border-radius:9px;border:1px dashed var(--divider-color,#bbb);background:transparent;color:var(--primary-color,#03a9f4);cursor:pointer;font:inherit;font-size:12px;font-weight:700}
    .add-btn:hover{border-style:solid;border-color:var(--primary-color,#03a9f4)}
    .grp-list{display:grid;gap:10px}
    .grp-box{display:grid;gap:8px;padding:10px;border:1px solid var(--divider-color,#ddd);border-radius:10px;background:var(--secondary-background-color,#f7f9fa)}
    .grp-box-head{display:flex;gap:8px;align-items:center}
    .grp-box-head input{flex:1;min-width:0}
    .grp-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:2px}
    @media(max-width:560px){.grid{grid-template-columns:1fr}.field.full{grid-column:auto}}
  `;constructor(){super(),this.attachShadow({mode:"open"}),this._config=m({}),this._hass=null,this._boundChange=t=>this._handleChange(t),this._boundClick=t=>this._handleClick(t),this.shadowRoot.addEventListener("change",this._boundChange),this.shadowRoot.addEventListener("value-changed",this._boundChange),this.shadowRoot.addEventListener("click",this._boundClick)}set hass(t){let e=!this._hass;this._hass=t,e?this._render():this.shadowRoot?.querySelectorAll("ha-entity-picker").forEach(a=>{a.hass=t})}get hass(){return this._hass}setConfig(t){this._config=m(t),this._render()}connectedCallback(){this._render()}_emit(t){this._config=m(t),this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:J(this._config)},bubbles:!0,composed:!0})),this._render()}_handleChange(t){let e=t.target.closest?.(".cov-row[data-group-index]");if(e){if(t.target.localName==="ha-entity-picker"&&t.type!=="value-changed")return;let l=Number(e.dataset.groupIndex),c=[...this._config.groups||[]],d={...c[l]||{}},h=[...d.covers||[]];h[Number(e.dataset.coverIndex)]=t.detail?.value??t.target.value??"",d.covers=h,c[l]=d,this._emit({...this._config,groups:c});return}let a=t.target.closest?.("[data-group-field]");if(a){if(a.localName==="ha-entity-picker"&&t.type!=="value-changed")return;let l=Number(a.dataset.groupIndex),c=[...this._config.groups||[]],d={...c[l]||{}};d[a.dataset.groupField]=t.detail?.value??a.value??"",c[l]=d,this._emit({...this._config,groups:c});return}let o=t.target.closest?.(".cov-row[data-cover-index]");if(o){if(t.target.localName==="ha-entity-picker"&&t.type!=="value-changed")return;let l=[...this._config.covers||[]];l[Number(o.dataset.coverIndex)]=t.detail?.value??t.target.value??"",this._emit({...this._config,covers:l});return}let r=t.target.closest?.("[data-property]")||t.target;if(!r?.dataset?.property||r.localName==="ha-entity-picker"&&t.type!=="value-changed")return;let s=r.dataset.valueType,n=t.detail?.value??(s==="boolean"?r.checked:r.value??"");r.dataset.number==="true"&&(n=Number(n)),this._emit(Q(this._config,{property:r.dataset.property,value:n}))}_handleClick(t){let e=t.target.closest?.("[data-action]");if(!e)return;let a=e.dataset.action,o=[...this._config.groups||[]];if(a==="add-group")o.length===0?this._emit({...this._config,groups:[{name:"",covers:[...this._config.covers||[]]}],covers:[]}):(o.push({name:"",covers:[]}),this._emit({...this._config,groups:o}));else if(a==="remove-group")o.splice(Number(e.dataset.groupIndex),1),this._emit({...this._config,groups:o});else if(a==="add-group-cover"){let r=Number(e.dataset.groupIndex),s={...o[r]||{}};s.covers=[...s.covers||[],""],o[r]=s,this._emit({...this._config,groups:o})}else if(a==="remove-group-cover"){let r=Number(e.dataset.groupIndex),s={...o[r]||{}},n=[...s.covers||[]];n.splice(Number(e.dataset.coverIndex),1),s.covers=n,o[r]=s,this._emit({...this._config,groups:o})}else if(a==="use-single-group"){let r=[];for(let s of o)for(let n of s.covers||[])n&&!r.includes(n)&&r.push(n);this._emit({...this._config,covers:r,groups:[]})}else if(a==="add-cover"){let r=[...this._config.covers||[]];r.push(""),this._emit({...this._config,covers:r})}else if(a==="remove-cover"){let r=[...this._config.covers||[]];r.splice(Number(e.dataset.coverIndex),1),this._emit({...this._config,covers:r})}}_text(t,e,a,o=!1){return`<div class="field ${o?"full":""}"><label>${g(e)}</label><input data-property="${t}" value="${g(a)}"></div>`}_textarea(t,e,a,o=""){return`<div class="field full"><label>${g(e)}</label><textarea data-property="${t}" rows="3" placeholder="${g(o)}">${g(a)}</textarea></div>`}_entity(t,e,a,o=[]){let r=g(o.join(",")),s=o.length?"":"allow-custom-entity";return customElements.get("ha-entity-picker")?`<div class="field"><ha-entity-picker data-property="${t}" data-value="${g(a)}" data-label="${g(e)}" data-domains="${r}" ${s} show-entity-id></ha-entity-picker></div>`:`<div class="field"><label>${g(e)}</label><input data-property="${t}" value="${g(a)}" placeholder="domain.entity"></div>`}_coverField(t){return`<div class="field full">
      <label>\u906E\u852D Cover\uFF08\u53EF\u591A\u9078 \u2014 \u5171\u7528\u4E0B\u65B9\u5149\u7167\uFF0F\u9580\u6ABB\uFF0F\u81EA\u52D5\u5316\uFF09</label>
      <div class="cov-list">${(t||[]).map((o,r)=>`
      <div class="cov-row" data-cover-index="${r}">
        ${this._coverPicker(o)}
        <button type="button" class="icon-btn" data-action="remove-cover" data-cover-index="${r}" title="\u79FB\u9664\u9019\u500B\u906E\u852D" aria-label="\u79FB\u9664\u9019\u500B\u906E\u852D">\u2715</button>
      </div>`).join("")||'<p class="hint">\u5C1A\u672A\u9078\u64C7\u906E\u852D Cover\uFF0C\u9EDE\u4E0B\u65B9\u6309\u9215\u65B0\u589E\u3002</p>'}</div>
      <button type="button" class="add-btn" data-action="add-cover">\uFF0B \u65B0\u589E\u906E\u852D</button>
    </div>`}_coverPicker(t){return customElements.get("ha-entity-picker")?`<ha-entity-picker data-value="${g(t)}" data-label="\u906E\u852D Cover" data-domains="cover" show-entity-id></ha-entity-picker>`:`<input value="${g(t)}" placeholder="cover.entity">`}_groupField(t){let e=t||[];return e.length===0?`<div class="field full">
        <p class="hint">\u76EE\u524D\u70BA\u55AE\u4E00\u7FA4\u7D44\u6A21\u5F0F\uFF1A\u4F7F\u7528\u4E0A\u65B9\u300C\u906E\u852D Cover\u300D\uFF0B\u5168\u57DF\u8CC7\u6599\u4F86\u6E90\u3002\u65B0\u589E\u7FA4\u7D44\u5207\u63DB\u5230\u591A\u7FA4\u7D44\u6A21\u5F0F\uFF08\u6BCF\u7D44\u53EF\u7368\u7ACB\u5149\u6E90\uFF0F\u9580\u6ABB\uFF0F\u81EA\u52D5\u5316\uFF09\u3002</p>
        <button type="button" class="add-btn" data-action="add-group">\uFF0B \u65B0\u589E\u7FA4\u7D44\uFF08\u5207\u63DB\u591A\u7FA4\u7D44\uFF09</button>
      </div>`:`<div class="field full">
      <p class="hint">\u591A\u7FA4\u7D44\u6A21\u5F0F\uFF1A\u6BCF\u7D44\u7368\u7ACB\u6C7A\u7B56\uFF08\u5149\u6E90\uFF0F\u9580\u6ABB\uFF0F\u81EA\u52D5\u5316\uFF0F\u906E\u852D\uFF09\u3002\u7A7A\u767D\u6B04\u4F4D\u7E7C\u627F\u4E0A\u65B9\u300C\u5168\u57DF\u9ED8\u8A8D\u300D\u3002</p>
      <div class="grp-list">${e.map((o,r)=>this._groupBox(o,r)).join("")}</div>
      <div class="grp-actions">
        <button type="button" class="add-btn" data-action="add-group">\uFF0B \u65B0\u589E\u7FA4\u7D44</button>
        <button type="button" class="add-btn" data-action="use-single-group">\u56DE\u5230\u55AE\u4E00\u7FA4\u7D44</button>
      </div>
    </div>`}_groupBox(t,e){let o=(t.covers||[]).map((r,s)=>`
      <div class="cov-row" data-group-index="${e}" data-cover-index="${s}">
        ${this._coverPicker(r)}
        <button type="button" class="icon-btn" data-action="remove-group-cover" data-group-index="${e}" data-cover-index="${s}" title="\u79FB\u9664\u9019\u500B\u906E\u852D" aria-label="\u79FB\u9664\u9019\u500B\u906E\u852D">\u2715</button>
      </div>`).join("");return`<div class="grp-box" data-group-index="${e}">
      <div class="grp-box-head">
        <input data-group-field="name" data-group-index="${e}" value="${g(t.name||"")}" placeholder="\u7FA4\u7D44\u540D\u7A31\uFF08\u4F8B\uFF1A\u5317\u5340\uFF09" aria-label="\u7FA4\u7D44\u540D\u7A31">
        <button type="button" class="icon-btn" data-action="remove-group" data-group-index="${e}" title="\u79FB\u9664\u9019\u500B\u7FA4\u7D44" aria-label="\u79FB\u9664\u9019\u500B\u7FA4\u7D44">\u2715</button>
      </div>
      <label>\u906E\u852D Cover\uFF08\u4E00\u8D77\u52D5\u4F5C\uFF09</label>
      <div class="cov-list">${o||'<p class="hint">\u5C1A\u672A\u9078\u64C7\u906E\u852D Cover\u3002</p>'}</div>
      <button type="button" class="add-btn" data-action="add-group-cover" data-group-index="${e}">\uFF0B \u65B0\u589E\u906E\u852D</button>
      <div class="field"><label>\u5149\u7167\u540D\u7A31\uFF08\u9810\u8A2D\u7528 sensor \u540D\u7A31\uFF09</label><input data-group-field="light_label" data-group-index="${e}" value="${g(t.light_label||"")}" placeholder="\u7A7A\u767D\uFF1D\u7528 sensor \u540D\u7A31"></div>
      <div class="grid">
        ${this._groupEntity(e,"light_sensor","\u6C7A\u7B56\u5149\u7167 \xB7 \u7A7A\u767D\uFF1D\u7E7C\u627F\u5168\u57DF",t.light_sensor,["sensor"])}
        ${this._groupEntity(e,"threshold_open","\u958B\u555F\u9580\u6ABB \xB7 \u7A7A\u767D\uFF1D\u7E7C\u627F\u5168\u57DF",t.threshold_open,["input_number"])}
        ${this._groupEntity(e,"threshold_close","\u95DC\u9589\u9580\u6ABB \xB7 \u7A7A\u767D\uFF1D\u7E7C\u627F\u5168\u57DF",t.threshold_close,["input_number"])}
        ${this._groupEntity(e,"automation","\u81EA\u52D5\u5316 \xB7 \u7A7A\u767D\uFF1D\u7E7C\u627F\u5168\u57DF",t.automation,["automation","switch"])}
      </div>
    </div>`}_groupEntity(t,e,a,o,r){let s=g((r||[]).join(","));return customElements.get("ha-entity-picker")?`<div class="field"><ha-entity-picker data-group-field="${e}" data-group-index="${t}" data-value="${g(o||"")}" data-label="${g(a)}" data-domains="${s}" allow-custom-entity show-entity-id></ha-entity-picker></div>`:`<div class="field"><label>${g(a)}</label><input data-group-field="${e}" data-group-index="${t}" value="${g(o||"")}" placeholder="\u7A7A\u767D\uFF1D\u7E7C\u627F"></div>`}_toggle(t,e,a){return`<label class="switch"><span>${g(e)}</span><input type="checkbox" data-property="${t}" data-value-type="boolean" ${a?"checked":""}></label>`}_render(){if(!this.shadowRoot)return;let t=this._config;this.shadowRoot.innerHTML=`<style>${this.constructor.styles}</style><div class="editor">
      <section class="section"><h3>\u5167\u5BB9</h3><div class="grid">
        ${this._text("title","\u6A19\u984C",t.title,!0)}
        <div class="field"><label>\u88DD\u7F6E\u578B\u5225</label><select data-property="device_type">${j.map(e=>`<option value="${e}" ${e===t.device_type?"selected":""}>${g(_t[e]||e)}</option>`).join("")}</select></div>
        <div class="field"><label>\u80CC\u666F\u4E3B\u984C</label><select data-property="theme">${q.map(e=>`<option value="${e.value}" ${e.value===t.theme?"selected":""}>${g(e.label)}</option>`).join("")}</select></div>
      </div></section>

      <section class="section"><h3>${t.groups.length?"\u8CC7\u6599\u4F86\u6E90\uFF08\u5168\u57DF\u9ED8\u8A8D\uFF09":"\u8CC7\u6599\u4F86\u6E90"}</h3>
        <p class="hint">${t.groups.length?"\u4EE5\u4E0B\u70BA\u5168\u57DF\u9ED8\u8A8D\u503C\uFF1B\u5404\u7FA4\u7D44\u7684\u7A7A\u767D\u6B04\u4F4D\u7E7C\u627F\u9019\u88E1\u3002":"\u6BCF\u9805\u7528 entity picker \u9078\u64C7\uFF08\u4F9D domain \u904E\u6FFE\uFF09\uFF0C\u4E0D\u9700\u8981\u624B\u6253 entity id\u3002"}</p>
        <div class="grid">
          ${t.groups.length===0?this._coverField(t.covers):""}
          ${this._entity("light_sensor","\u6C7A\u7B56\u5149\u7167 \xB7 sensor.*",t.light_sensor,["sensor"])}
          ${this._entity("automation","\u81EA\u52D5\u5316 \xB7 automation.*\uFF0Fswitch.*",t.automation,["automation","switch"])}
          ${this._entity("threshold_open","\u958B\u555F\u9580\u6ABB \xB7 input_number.*",t.threshold_open,["input_number"])}
          ${this._entity("threshold_close","\u95DC\u9589\u9580\u6ABB \xB7 input_number.*",t.threshold_close,["input_number"])}
        </div>
      </section>

      <section class="section"><h3>\u63A7\u5236\u7FA4\u7D44\uFF08\u9032\u968E\uFF09</h3>
        <div class="grid">${this._groupField(t.groups)}</div>
      </section>

      <section class="section"><h3>\u5149\u7167\u523B\u5EA6</h3><div class="grid">
        ${this._text("light_label","\u5149\u7167\u540D\u7A31\uFF08\u9810\u8A2D\u7528 sensor \u540D\u7A31\uFF0C\u53EF\u81EA\u8A02\uFF09",t.light_label,!0)}
        <div class="field"><label>\u523B\u5EA6\u6700\u5927\u503C\uFF08scale_max\uFF09</label><input type="number" min="1" step="1" data-number="true" data-property="scale_max" value="${t.scale_max}"></div>
        ${this._text("unit","\u55AE\u4F4D",t.unit)}
      </div></section>

      <section class="section"><h3>\u898F\u5247\u8AAA\u660E\uFF08\u8A73\u7D30\u62BD\u5C5C\uFF09</h3><div class="grid">
        ${this._textarea("rules_text","\u898F\u5247\u5167\u5BB9\uFF08\u7559\u7A7A\uFF1D\u7528\u9810\u8A2D\u6587\u5B57\uFF09",t.rules_text,"\u6C7A\u7B56\u5149\u7167\u4F4E\u65BC\u958B\u555F\u9580\u6ABB\u6301\u7E8C \u2192 \u958B\uFF1B\u9AD8\u65BC\u95DC\u9589\u9580\u6ABB\u6301\u7E8C \u2192 \u95DC\uFF08\u9072\u6EEF\u5340\u5167\u7DAD\u6301\uFF09\u3002")}
        <div class="field"><label>\u898F\u5247\u6587\u5B57\u5927\u5C0F\uFF08px\uFF0C0\uFF1D\u81EA\u52D5\uFF09</label><input type="number" min="0" step="1" data-number="true" data-property="rules_font_size" value="${t.rules_font_size}"></div>
      </div></section>

      <section class="section"><h3>\u986F\u793A\u9078\u9805</h3><div class="grid">
        ${this._toggle("show_gauge","\u5149\u7167\u5100\u8868\uFF08\u542B\u53EF\u62D6\u66F3\u9580\u6ABB\uFF09",t.show_gauge)}
        ${this._toggle("show_last_action","\u6700\u5F8C\u52D5\u4F5C\uFF08\u56E0\u679C\u93C8\uFF09",t.show_last_action)}
        ${this._toggle("show_confidence","\u4F4D\u7F6E\u53EF\u4FE1\u5EA6\u5FBD\u7AE0",t.show_confidence)}
        ${this._toggle("draggable_thresholds","\u9580\u6ABB\u53EF\u65BC\u9762\u677F\u62D6\u66F3\uFF08\u50C5\u7BA1\u7406\u54E1\uFF09",t.draggable_thresholds)}
        ${this._toggle("show_details","\u8A73\u7D30\uFF08\u898F\u5247\uFF09",t.show_details)}
      </div></section>
    </div>`,this.shadowRoot.querySelectorAll("ha-entity-picker").forEach(e=>{e.hass=this.hass,e.value=e.dataset.value||"",e.label=e.dataset.label||"";let a=(e.dataset.domains||"").split(",").filter(Boolean);a.length&&(e.includeDomains=a)})}};var O="uninus-greenhouse-shade-card",rt="uninus-greenhouse-shade-card-editor",st="uninus-greenhouse-causal-card",xt="0.10.0";customElements.get(rt)||customElements.define(rt,A);customElements.get(O)||customElements.define(O,T);var B=class extends T{};customElements.get(st)||customElements.define(st,B);window.customCards=window.customCards||[];window.customCards.some(i=>i.type===O)||window.customCards.push({type:O,name:"UNiNUS Greenhouse Shade Card",description:"Greenhouse shade card \u2014 shows why a facility device (shade) is in its current state, with draggable light thresholds.",preview:!0,documentationURL:"https://github.com/ivanlee1007/uninus-greenhouse-shade-card"});console.info(`%c UNiNUS GREENHOUSE SHADE CARD %c v${xt} `,"color:#10241d;background:#ffd54a;font-weight:800;padding:3px 6px","color:#fff;background:#18382e;padding:3px 6px");
