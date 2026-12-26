'use strict';
// The look of every website made from a template: /site/<name>, its offers, offer page, seller profile,
// saved offers, messages, brochure and order tracking. Sixteen templates (the second eight are in site-design-2.js), each with its own type, colours,
// opening screen, scroll scene and offer list. Data, forms and links come from server.js.

// a/on = main button, b/onb = second button colour, s/si = coloured section and its text, hf/bf = headline and body type
const LOOKS = {
  signature: { bg: '#FFFFFF', ink: '#231A2B', panel: '#F6F0F7', line: '#E2D7E5', a: '#B3246B', on: '#FFFFFF', b: '#231A2B', onb: '#FFFFFF', s: '#F3DCE6', si: '#231A2B', hf: "'Forum'", bf: "'Onest'", hw: 400, ls: '-.02em', lh: '.95', r: '22px', rb: '999px', gf: 'Forum&family=Onest:wght@400;500;600;700', light: 1 },
  atelier: { bg: '#F2F4EA', ink: '#20271A', panel: '#FFFFFF', line: '#CFD5C0', a: '#C23B22', on: '#FFFFFF', b: '#F1D06B', onb: '#20271A', s: '#2C3823', si: '#F2F4EA', hf: "'Yeseva One'", bf: "'Alegreya Sans'", hw: 400, ls: '-.015em', lh: '1', r: '6px', rb: '6px', gf: 'Yeseva+One&family=Alegreya+Sans:wght@400;500;700;800', light: 1 },
  editorial: { bg: '#F1F2F4', ink: '#0E0E10', panel: '#FFFFFF', line: '#0E0E10', a: '#DB3019', on: '#FFFFFF', b: '#0E0E10', onb: '#FFFFFF', s: '#0E0E10', si: '#F1F2F4', hf: "'Oranienbaum'", bf: "'Golos Text'", hw: 400, ls: '-.03em', lh: '.9', r: '0px', rb: '0px', gf: 'Oranienbaum&family=Golos+Text:wght@400;500;600;700', light: 1 },
  market: { bg: '#FFFFFF', ink: '#0B1B3F', panel: '#EEF2FB', line: '#C9D4EC', a: '#FFC928', on: '#0B1B3F', b: '#1746D1', onb: '#FFFFFF', s: '#1746D1', si: '#FFFFFF', hf: "'Sofia Sans Extra Condensed'", bf: "'Sofia Sans'", hw: 800, ls: '-.01em', lh: '.86', r: '10px', rb: '10px', up: 1, gf: 'Sofia+Sans+Extra+Condensed:wght@800&family=Sofia+Sans:wght@400;500;700;800', light: 1 },
  neon: { bg: '#0C0F14', ink: '#EEF3F6', panel: '#161B22', line: '#2C3540', a: '#FF4B3A', on: '#14060A', b: '#9BD8FF', onb: '#08131B', s: '#161B22', si: '#EEF3F6', hf: "'Exo 2'", bf: "'Exo 2'", hw: 800, ls: '-.03em', lh: '.92', r: '4px', rb: '4px', it: 1, gf: 'Exo+2:ital,wght@0,400;0,500;0,600;0,700;1,800' },
  mono: { bg: '#DADDDF', ink: '#101113', panel: '#E8EAEB', line: '#A9AFB3', a: '#101113', on: '#FFFFFF', b: '#FF5B2E', onb: '#101113', s: '#101113', si: '#E8EAEB', hf: "'Geologica'", bf: "'Geologica'", hw: 300, ls: '-.055em', lh: '.98', r: '0px', rb: '999px', gf: 'Geologica:wght@300;400;500;600', light: 1 },
  aurora: { bg: '#EDF3FF', ink: '#1D2650', panel: '#FFFFFF', line: '#CBD7F5', a: '#4A57E8', on: '#FFFFFF', b: '#FF8A78', onb: '#2A0D0A', s: '#DCE6FF', si: '#1D2650', hf: "'Montserrat Alternates'", bf: "'Nunito'", hw: 600, ls: '-.045em', lh: '1', r: '32px', rb: '999px', gf: 'Montserrat+Alternates:wght@600&family=Nunito:wght@400;600;700;800', light: 1 },
  arcade: { bg: '#5529CF', ink: '#FFFFFF', panel: '#6A3EE2', line: '#8D69F0', a: '#FFD93B', on: '#1E0B52', b: '#49E2AE', onb: '#0B2A1F', s: '#1E0B52', si: '#FFFFFF', hf: "'Unbounded'", bf: "'Rubik'", hw: 800, ls: '-.05em', lh: '1', r: '20px', rb: '14px', gf: 'Unbounded:wght@800&family=Rubik:wght@400;500;600;700' }
};

const MORE = require('./site-design-2');
Object.assign(LOOKS, MORE.LOOKS);

const hex = (v, d) => (/^#[0-9a-f]{6}$/i.test(String(v || '')) ? v : d);
const lum = (c) => { const n = parseInt(c.slice(1), 16), f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(n >> 16) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255); };

// The colour theme and font chosen in the builder are kept: "gold" and "sans" are the defaults and mean "as designed".
function lookOf(user, themes, fonts) {
  if (user.aiGenerated && user.aiPage && user.aiPage.html) {
    const p = user.aiPage.palette || {}, bg = hex(p.bg, '#10151b'), a = hex(p.a, '#e85729'), ink = hex(p.text, '#f3f4f6'), on = lum(a) > 0.32 ? '#101014' : '#FFFFFF';
    return { bg, ink, panel: hex(p.panel, '#1c2831'), line: 'color-mix(in srgb,' + ink + ' 22%,transparent)', a, on, b: ink, onb: bg, s: hex(p.panel, '#1c2831'), si: ink, hf: 'Inter', bf: 'Inter', hw: 700, ls: '-.03em', lh: '1.02', r: '16px', rb: '12px', gf: 'Inter:wght@400;500;600;700;800', light: lum(bg) > 0.4 };
  }
  const l = { ...(LOOKS[user.layout] || LOOKS.signature) };
  const t = user.theme && user.theme !== 'gold' && themes[user.theme], f = user.font && user.font !== 'sans' && fonts[user.font];
  if (t) { l.a = t.a; l.on = lum(t.a) > 0.2 ? '#101014' : '#FFFFFF'; l.at = l.light ? t.ink : t.a; }
  if (f) { l.hf = f.css.split(',')[0]; l.gf += '&family=' + f.gf; if (user.font !== 'display') l.up = 0; l.hw = f.css.includes('Oswald') ? 700 : f.css.includes('Caveat') ? 600 : f.css.includes('JetBrains') ? 600 : f.css.includes('Comfortaa') ? 700 : 800; }
  return l;
}

const vars = (l) => `:root{--bg:${l.bg};--ink:${l.ink};--panel:${l.panel};--line:${l.line};--a:${l.a};--on:${l.on};--at:${l.at || (lum(hex(l.a, '#888888')) > 0.35 && l.light ? l.ink : l.a)};--b:${l.b};--onb:${l.onb};--s:${l.s};--si:${l.si};--r:${l.r};--rb:${l.rb};--hf:${l.hf},'Segoe UI',sans-serif;--bf:${l.bf},system-ui,sans-serif;--soft:color-mix(in srgb,currentColor 84%,transparent);--mute:color-mix(in srgb,currentColor 74%,transparent);--top:0px;--vw:min(1vw,14.4px);--p:0}
body{font-family:var(--bf);background:var(--bg);color:var(--ink)}
h1,h2,h3,.bar b,.big{font-family:var(--hf);font-weight:${l.hw};letter-spacing:${l.ls};line-height:${l.lh}${l.up ? ';text-transform:uppercase' : ''}${l.it ? ';font-style:italic' : ''}}`;

// ---------------------------------------------------------------- shared parts
const BASE = `
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth;scroll-padding-top:calc(var(--top) + 60px);-webkit-text-size-adjust:100%}
body{font-size:17px;line-height:1.6;-webkit-font-smoothing:antialiased;overflow-x:clip;min-height:100vh;min-height:100dvh}
html:has(#go-hosted-branding){--top:38px}
img,video{display:block;max-width:100%}
a{color:inherit}
h1,h2,h3{overflow-wrap:break-word;text-wrap:balance}
h2{font-size:clamp(2.1rem,4.6vw,3.9rem)}
h3{font-size:1.45rem;line-height:1.15}
button,input,select,textarea{font:inherit;color:inherit}
button{cursor:pointer}
:focus-visible{outline:3px solid var(--at);outline-offset:3px}
.wrap{width:min(100% - 48px,1240px);margin-inline:auto;padding-block:clamp(56px,8vw,112px)}
.wrap .wrap{width:100%;padding-block:0}
main.wrap{padding-top:clamp(28px,4vw,56px)}
.sec-head{display:flex;align-items:end;justify-content:space-between;gap:12px 32px;flex-wrap:wrap;margin-bottom:clamp(26px,4vw,48px)}
.sec-head p,.sec-head span,.sub{color:var(--soft);max-width:52ch}
.findus .sec-head{align-items:start;text-align:start}
.none{padding:26px 0;color:var(--soft)}
.ok{background:#DDF5E4;color:#0D4524;padding:16px 20px;border-radius:var(--r);margin-bottom:24px;font-weight:600}
.ok a{color:#0D4524!important}
.ok.bad{background:#FBE0E0;color:#6E1420}
.prog{display:none}
.go-public-announcement{padding:11px 24px;background:var(--b);color:var(--onb);text-align:center;font-weight:600;font-size:.95rem}
/* top bar */
.bar{position:sticky;top:var(--top);z-index:60;display:flex;align-items:center;gap:20px;min-height:68px;padding:10px max(24px,calc(50vw - 620px));background:var(--bg);color:var(--ink)}
.bar-n{display:flex;align-items:center;gap:12px;min-width:0;text-decoration:none;margin-inline-end:auto}
.bar-n img{width:38px;height:38px;object-fit:cover;border-radius:min(var(--r),10px);flex:none}
.bar b{font-size:1.4rem;line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-block:.1em}
.bar nav{display:flex;align-items:center;gap:4px;flex:none}
.bar nav a{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 13px;text-decoration:none;font-weight:600;font-size:.98rem;border-radius:var(--rb)}
.bar nav a:hover{background:color-mix(in srgb,currentColor 9%,transparent)}
.bar svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
.nbadge{min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:var(--a);color:var(--on);font-size:.75rem;font-weight:700;display:inline-grid;place-items:center;line-height:1}
.nbadge:empty{display:none}
.bar-m{display:none;position:relative}
.bar-m summary{list-style:none;width:44px;height:44px;display:grid;place-items:center;cursor:pointer;border-radius:var(--rb)}
.bar-m summary::-webkit-details-marker{display:none}
.bar-m>div{position:absolute;inset-inline-end:0;top:52px;min-width:min(270px,80vw);padding:10px;background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:var(--r);box-shadow:0 24px 60px rgba(10,10,30,.28);display:grid}
.bar .bar-m a{min-height:50px;font-size:1.08rem}
/* buttons */
.actions{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
.abtn,.btn,.sp-btn,.share,.heart.lg{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:54px;padding:0 26px;border-radius:var(--rb);border:1.5px solid currentColor;background:transparent;color:inherit;font-family:var(--bf);font-weight:700;font-size:1.02rem;line-height:1.1;text-decoration:none;cursor:pointer;transition:background-color .2s,color .2s,border-color .2s}
:is(.abtn,.sp-btn,.share,.heart) svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
@media(hover:hover){.abtn:hover,.sp-btn:hover,.share:hover{background:color-mix(in srgb,currentColor 12%,transparent)}
.abtn.pri:hover,.btn:hover,.sp-btn.sp-primary:hover,.abtn.sec:hover{background:color-mix(in srgb,var(--c) 84%,var(--ct))}}
.abtn.pri,.btn,.sp-btn.sp-primary{--c:var(--a);--ct:var(--on);background:var(--a);color:var(--on);border-color:var(--a)}
.abtn.sec{--c:var(--b);--ct:var(--onb);background:var(--b);color:var(--onb);border-color:var(--b)}
/* photos and offers */
.ph,.cine-fallback{width:100%;height:100%;min-height:160px;display:grid;align-content:center;gap:6px;padding:22px;background:var(--s);color:var(--si);font-family:var(--hf);font-size:1.5rem;line-height:1.1;overflow:hidden}
.ph small{font:600 .85rem/1.3 var(--bf)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,290px),1fr));gap:clamp(20px,2.6vw,34px)}
.card{position:relative;display:flex;flex-direction:column;text-decoration:none;color:inherit;min-width:0}
.pic{position:relative;aspect-ratio:4/5;overflow:hidden;background:var(--panel);border-radius:var(--r)}
.pic img{width:100%;height:100%;object-fit:cover}
@media(hover:hover){.pic img{transition:transform .7s cubic-bezier(.2,.7,.2,1)}.card:hover .pic img{transform:scale(1.045)}}
.in{padding:16px 2px 0;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 18px;align-items:baseline}
.in h3{overflow-wrap:anywhere}
.in .tag{font-weight:700;font-size:1.12rem;white-space:nowrap}
.in .tag s{font-weight:400;opacity:.78;margin-inline-end:8px;font-size:.92em}
.pic .ph{min-height:0}
.in p{grid-column:1/-1;color:var(--soft);font-size:1rem;line-height:1.5;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
.in .more{grid-column:1/-1;font-weight:700;color:var(--at)}
.go-stock-badge{position:absolute;top:12px;inset-inline-start:12px;z-index:3;padding:6px 11px;border-radius:var(--rb);background:#FFFFFF;color:#17181C;font-size:.82rem;font-weight:700;line-height:1.2}
.go-stock-badge.is-out{background:#B3192E;color:#FFFFFF}
.heart{position:absolute;top:10px;inset-inline-end:10px;z-index:3;width:44px;height:44px;border-radius:50%;border:0;background:#FFFFFF;color:#17181C;display:grid;place-items:center}
.heart.on svg{fill:#D6244F;stroke:#D6244F}
.heart.lg{position:static;width:auto;height:auto;border-radius:var(--rb);background:transparent;color:inherit;border:1.5px solid currentColor}
.heart.lg .t::before{content:'Save'}.heart.lg.on .t::before{content:'Saved'}
.go-browse{margin-top:clamp(28px,4vw,52px)}
/* scroll scene: --p goes from 0 to 1 while the scene is on screen; only transforms move */
.stage{position:relative;height:var(--len,220vh)}
.stick-in{position:sticky;top:0;height:100vh;height:100svh;overflow:hidden}
:where(.stage a){color:inherit;text-decoration:none}
.stage img,.stage video{width:100%;height:100%;object-fit:cover}
.cap{display:flex;flex-wrap:wrap;gap:4px 18px;align-items:baseline;justify-content:space-between}
/* about, booking, questions, place */
.meet{--mb:var(--s);--mi:var(--si);background:var(--mb);color:var(--mi)}
.meet .abtn.sec{--c:var(--mi);--ct:var(--mb);background:var(--mi);color:var(--mb);border-color:var(--mi)}
.meet .wrap{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:clamp(30px,6vw,96px);align-items:center}
.meet h2{margin-bottom:22px}
.meet p{font-size:clamp(1.12rem,1.5vw,1.32rem);line-height:1.6;color:var(--soft);white-space:pre-line;overflow-wrap:anywhere}
.meet .actions{margin-top:30px}
.facts{display:grid;gap:0}
.facts div{display:grid;gap:2px;padding:18px 0;border-top:1px solid color-mix(in srgb,currentColor 28%,transparent)}
.facts b{font-size:1.22rem;font-weight:700;overflow-wrap:anywhere}
.facts span{color:var(--soft)}
.two-up{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);gap:clamp(28px,6vw,90px);align-items:start}
.two-up h2+p{margin-top:16px;color:var(--soft);max-width:42ch}
.form,.req form{display:grid;gap:12px}
.glass{background:var(--panel);border-radius:var(--r);padding:clamp(20px,3vw,36px);min-width:0}
label,.lbl{font-size:.98rem;font-weight:600}
input:not([type=checkbox]):not([type=radio]):not([type=range]),select,textarea{width:100%;min-height:52px;padding:13px 15px;border:1.5px solid color-mix(in srgb,var(--ink) 42%,transparent);border-radius:min(var(--r),14px);background:var(--bg);color:var(--ink);font-size:1rem}
textarea{resize:vertical;min-height:92px}
::placeholder{color:currentColor;opacity:.68}
input:focus,select:focus,textarea:focus{outline:3px solid var(--at);outline-offset:0;border-color:transparent}
.consent{display:flex;gap:12px;align-items:flex-start;font-weight:400;font-size:.95rem;line-height:1.45;color:var(--soft)}
.consent input{width:22px;height:22px;margin:0;flex:none;accent-color:var(--at)}
#bkSlots{display:flex;flex-wrap:wrap;gap:8px;min-height:44px;align-items:center;color:var(--soft)}
#bkSlots button{min-height:44px}
.faq details{border-top:1px solid var(--line)}
.faq details:last-child{border-bottom:1px solid var(--line)}
.faq summary{cursor:pointer;list-style:none;display:flex;justify-content:space-between;gap:20px;padding:21px 0;font-weight:700;font-size:1.16rem}
.faq summary::-webkit-details-marker{display:none}
.faq summary::after{content:'+';font-weight:400;font-size:1.6rem;line-height:1}
.faq details[open] summary::after{content:'\\2212'}
.faq p{padding:0 0 24px;color:var(--soft);max-width:66ch}
.about{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);gap:clamp(24px,4vw,60px)}
.about .glass{background:none;padding:0;border-radius:0}
.about h3{font-size:1.7rem}
.about .cat{color:var(--soft);margin:6px 0 20px}
.about>*{min-width:0}
.row{display:grid;grid-template-columns:110px minmax(0,1fr);gap:16px;padding:15px 0;border-top:1px solid var(--line)}
.row small{font-size:.98rem;color:var(--mute)}
.row div,.row a{white-space:pre-line;overflow-wrap:anywhere}
.map{height:clamp(300px,34vw,440px);border-radius:var(--r);overflow:hidden;background:var(--panel)}
.map iframe{width:100%;height:100%;border:0;display:block}
.mapbtn{display:inline-block;margin-top:14px;font-weight:700}
footer{display:flex;flex-wrap:wrap;gap:8px 30px;align-items:baseline;justify-content:space-between;padding:44px max(24px,calc(50vw - 620px));background:var(--s);color:var(--si)}
footer b{font-family:var(--hf);font-weight:inherit;font-size:1.5rem}
footer span{color:var(--soft)}
.go-stick{display:none}
/* one offer */
.crumb{display:inline-flex;align-items:center;gap:8px;min-height:44px;margin-bottom:14px;text-decoration:none;font-weight:600}
.crumb:hover{text-decoration:underline}
.detail{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:clamp(28px,5vw,76px);align-items:start}
.gal{position:sticky;top:calc(var(--top) + 88px);min-width:0}
.main{position:relative;aspect-ratio:1/1;max-height:76vh;width:100%;overflow:hidden;background:var(--panel);border-radius:var(--r)}
.main img{width:100%;height:100%;object-fit:cover;cursor:zoom-in}
.nav{position:absolute;top:50%;translate:0 -50%;width:48px;height:48px;border:0;border-radius:50%;background:#FFFFFF;color:#17181C;font-size:1.6rem;line-height:1}
.nav.p{left:14px}.nav.n{right:14px}
.thumbs{display:flex;gap:10px;margin-top:12px;overflow-x:auto;padding:3px}
.thumbs button{flex:0 0 78px;height:78px;padding:0;border:0;border-radius:min(var(--r),12px);overflow:hidden;opacity:.62;background:none}
.thumbs button.on{opacity:1;outline:3px solid var(--at);outline-offset:-3px}
.thumbs img{width:100%;height:100%;object-fit:cover}
.info{min-width:0}
.info h1{font-size:clamp(2.2rem,4.4vw,4rem);margin-bottom:18px}
.price{font-family:var(--hf);font-size:2.2rem;line-height:1.1}
.price s{font-size:.6em;opacity:.65;margin-inline-start:12px}
.go-detail-stock{margin:6px 0 24px;font-weight:600;color:var(--soft)}
.go-detail-stock.is-out{color:inherit;text-decoration:underline;text-decoration-color:#D22B41;text-decoration-thickness:3px;text-underline-offset:5px}
.info .actions{margin-bottom:26px}
.info .abtn.pri{flex:1 1 200px}
.seller{display:flex;align-items:center;gap:14px;padding:16px 0;margin-bottom:24px;border-block:1px solid var(--line);text-decoration:none}
.sav,.sp-avatar,.cav,.callav{display:grid;place-items:center;overflow:hidden;background:var(--b);color:var(--onb);font-weight:700;flex:none}
.sav{width:50px;height:50px;border-radius:min(var(--r),50%)}
.seller div{min-width:0}.seller b,.seller small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.seller small{font-size:.95rem;color:var(--soft)}
.seller em{margin-inline-start:auto;font-style:normal;font-weight:700;white-space:nowrap}
.short{font-size:1.2rem;line-height:1.5;margin-bottom:16px;overflow-wrap:anywhere}
.long{white-space:pre-line;color:var(--soft);margin-bottom:28px;overflow-wrap:anywhere}
.req{margin-top:30px;scroll-margin-top:110px}
.req h2{font-size:1.9rem;margin-bottom:18px}
.crow{display:grid;grid-template-columns:150px minmax(0,1fr) auto;gap:8px;margin-bottom:8px}
.cx{width:52px;border:1.5px solid var(--line);border-radius:min(var(--r),14px);background:none;font-size:1.3rem}
.addc{justify-self:start;border:0;background:none;font-weight:700;padding:8px 0;text-decoration:underline;text-underline-offset:4px}
.lb{position:fixed;inset:0;z-index:300;background:rgba(8,8,12,.94);display:none;place-items:center;padding:20px}
.lb.open{display:grid}.lb img{max-height:92vh;object-fit:contain}
.stick{display:none}
.more-of{margin-top:clamp(60px,9vw,120px)}
.more-of h2{margin-bottom:32px}
/* offers page */
.shop-top{display:grid;grid-template-columns:minmax(0,1fr) minmax(240px,380px);gap:20px 40px;align-items:end;margin-bottom:26px}
.shop-top h1{font-size:clamp(2.6rem,7vw,5.6rem)}
.shop-top p{color:var(--soft);margin-top:10px}
.fl{display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding-block:14px;margin-bottom:30px;border-block:1px solid var(--line)}
.fl select,.fl button{width:auto;min-height:46px;padding:0 15px;border:1.5px solid color-mix(in srgb,var(--ink) 42%,transparent);border-radius:var(--rb);background:var(--bg);color:var(--ink);font-weight:600;font-size:.96rem;max-width:210px}
.fl button.on{background:var(--b);color:var(--onb);border-color:var(--b)}
.go-price-range{display:flex;gap:8px}
.go-price-range label{display:flex;align-items:center;gap:8px;white-space:nowrap}
.fl .go-price-range input{width:104px;min-height:46px;padding:0 12px;border-radius:var(--rb)}
.fl .view{display:flex;gap:6px;margin-inline-start:auto}
.grid.list{grid-template-columns:1fr!important}
.grid.list .card{display:grid!important;grid-template-columns:minmax(96px,230px) minmax(0,1fr)!important;gap:clamp(16px,3vw,40px);align-items:center;margin:0!important;transform:none!important}
.grid.list .pic{aspect-ratio:4/3!important;grid-column:1!important;grid-row:1!important}
.grid.list .in{grid-column:2!important;grid-row:1!important;text-align:start}
@media(max-width:760px){.grid.list .card{grid-template-columns:112px minmax(0,1fr)!important}.grid.list .pic{aspect-ratio:1!important}}
/* seller profile */
.sp-wrap{width:min(100% - 48px,1240px);margin-inline:auto;padding:clamp(20px,3vw,40px) 0 110px}
.sp-back{display:inline-flex;min-height:44px;align-items:center;font-weight:600;text-decoration:none;margin-bottom:12px}
.sp-update{background:var(--b);color:var(--onb);padding:14px 20px;border-radius:var(--r);margin-bottom:18px;font-weight:600}
.sp-hero{padding:clamp(24px,5vw,64px);background:var(--s);color:var(--si);border-radius:var(--r);display:grid;gap:34px}
.sp-identity{display:grid;grid-template-columns:auto minmax(0,1fr);gap:clamp(18px,4vw,48px);align-items:center}
.sp-avatar{width:clamp(84px,14vw,190px);aspect-ratio:1;border-radius:min(var(--r),50%);font-family:var(--hf);font-size:clamp(1.8rem,4.6vw,4rem)}
.sp-avatar img{width:100%;height:100%;object-fit:cover}
.sp-intro h1{font-size:clamp(2.2rem,6vw,5.2rem)}
.sp-intro p{font-size:1.15rem;color:var(--soft);margin-top:10px}
.sp-proof{display:flex;flex-wrap:wrap;gap:6px 24px;margin-top:16px;font-weight:600}
.sp-hero .sp-avatar{background:var(--av,var(--b));color:var(--avi,var(--onb))}
.sp-buttons,.sp-about-actions{display:flex;flex-wrap:wrap;gap:12px}
.sp-tabs{position:sticky;top:calc(var(--top) + 68px);z-index:20;display:flex;gap:26px;background:var(--bg);border-bottom:1px solid var(--line);margin-top:22px;overflow-x:auto}
.sp-tabs a{padding:18px 0;font-weight:700;text-decoration:none;white-space:nowrap}
.sp-tabs a:hover{text-decoration:underline;text-underline-offset:6px;text-decoration-thickness:3px;text-decoration-color:var(--a)}
.sp-section{scroll-margin-top:150px;padding-top:clamp(44px,6vw,84px)}
.sp-section-head{display:flex;justify-content:space-between;align-items:end;flex-wrap:wrap;gap:14px 30px;margin-bottom:30px}
.sp-subtle{color:var(--soft);max-width:56ch}
.sp-about{display:grid;gap:26px}
.sp-about h3{margin-bottom:12px}
.sp-about p{font-size:1.2rem;line-height:1.6;max-width:62ch;white-space:pre-line;overflow-wrap:anywhere}
.sp-review-box{display:grid;grid-template-columns:minmax(190px,280px) minmax(0,1fr);gap:clamp(24px,5vw,70px);align-items:start}
.sp-review-summary{display:grid;gap:6px}
.sp-review-summary strong{font-family:var(--hf);font-weight:inherit;font-size:4.6rem;line-height:1}
.sp-review-summary>span{font-size:1.5rem;letter-spacing:.1em}
.sp-review-item{padding:20px 0;border-top:1px solid var(--line)}
.sp-review-item>div{display:flex;justify-content:space-between;gap:12px}
.sp-review-item p{margin:8px 0;white-space:pre-wrap;overflow-wrap:anywhere}
.sp-review-item small{color:var(--mute);font-size:.92rem}
.sp-bar{height:8px;border-radius:4px;background:color-mix(in srgb,var(--ink) 16%,transparent);overflow:hidden;margin:3px 0 9px}
.sp-bar i{display:block;height:100%;background:var(--at)}
.sp-overlay:not([hidden]){position:fixed;inset:0;z-index:300;background:rgba(8,8,14,.72);display:grid;place-items:center;padding:16px;overflow-y:auto}
.sp-dialog{width:min(100%,500px);max-height:calc(100dvh - 32px);overflow:auto;background:var(--panel);color:var(--ink);border-radius:var(--r);padding:26px}
.sp-modal-head{display:flex;justify-content:space-between;align-items:center;gap:14px;margin-bottom:10px}
.sp-modal-head h2{font-size:1.8rem}
.sp-modal-head button{width:46px;height:46px;flex:none;border:0;border-radius:50%;background:color-mix(in srgb,var(--ink) 10%,transparent)}
.sp-dialog label{display:grid;gap:6px;margin:14px 0}
.sp-dialog .sp-btn{width:100%}
.sp-mobile-actions{display:none}
/* messages */
body.mpage{height:100vh;height:100dvh;min-height:0;display:flex;flex-direction:column;overflow:hidden}
body.mpage .bar{position:relative;top:0;flex:none}
.mwrap{position:static;flex:1;min-height:0;padding:20px max(24px,calc(50vw - 620px)) 24px}
.msgr{height:100%;display:grid;grid-template-columns:340px minmax(0,1fr);background:var(--panel);color:var(--ink);border-radius:var(--r);overflow:hidden}
.mside{display:flex;flex-direction:column;min-width:0;min-height:0;border-inline-end:1px solid var(--line)}
.mside-h{padding:22px 20px 14px}.mside-h h2{font-size:1.9rem}
.mlist{flex:1;overflow-y:auto;overscroll-behavior:contain}
.citem{display:flex;gap:12px;align-items:center;width:100%;padding:14px 18px;border:0;border-top:1px solid var(--line);background:none;text-align:start}
.citem:hover{background:color-mix(in srgb,var(--ink) 6%,transparent)}
.citem.on{background:color-mix(in srgb,var(--a) 20%,transparent)}
.cav{width:48px;height:48px;border-radius:min(var(--r),50%)}.cav img{width:100%;height:100%;object-fit:cover}
.cmid{flex:1;min-width:0}.cmid :is(small,b,span){display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cmid :is(small,span){font-size:.92rem;color:var(--soft)}
.cend{display:grid;justify-items:end;gap:6px;font-size:.84rem;color:var(--mute);flex:none}
.mmain{display:flex;flex-direction:column;min-width:0;min-height:0}
.mempty{flex:1;display:grid;place-content:center;justify-items:center;gap:16px;text-align:center;padding:30px;color:var(--soft)}
.bigico svg{width:62px;height:62px;fill:none;stroke:var(--at);stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round}
.mpane{flex:1;display:flex;flex-direction:column;min-height:0}
.mhead{display:flex;align-items:center;gap:12px;padding:13px 18px;border-bottom:1px solid var(--line)}
.mtitle{flex:1;min-width:0}.mtitle b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:1.1rem}
.ibtn{width:48px;height:48px;border-radius:50%;border:1.5px solid color-mix(in srgb,currentColor 40%,transparent);background:none;display:inline-grid;place-items:center;flex:none;text-decoration:none}
.ibtn svg,.cbtn svg,.att-file svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
.ibtn.go{background:var(--a);color:var(--on);border-color:var(--a)}
.ibtn:disabled{opacity:.5}
.mback{display:none}
.moffer{display:flex;gap:12px;align-items:center;padding:10px 18px;border-bottom:1px solid var(--line);text-decoration:none}
.moffer img,.ph2{width:48px;height:48px;object-fit:cover;border-radius:min(var(--r),10px);display:grid;place-items:center;background:var(--b);color:var(--onb);font-weight:700;flex:none}
.moffer div{min-width:0}.moffer b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.moffer span{font-weight:700}
.mbody{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:18px;display:flex;flex-direction:column;gap:8px}
.mbody .hint{margin:auto;max-width:34ch;text-align:center;color:var(--soft)}
.dsep{align-self:center;font-size:.86rem;color:var(--mute);margin:10px 0 2px}
.bub{max-width:min(82%,560px);padding:11px 16px;border-radius:min(var(--r),20px);white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.45}
.bub small{display:block;margin-top:4px;font-size:.78rem;opacity:.8}
.bub.me{align-self:flex-end;background:var(--a);color:var(--on)}
.bub.them{align-self:flex-start;background:var(--bg);color:var(--ink)}
.bub.sys{align-self:center;font-size:.92rem;text-align:center}
.bub.sys small{display:inline;margin-inline-start:8px}
.att-img{max-height:290px;border-radius:min(var(--r),12px);margin-bottom:6px}
.att-file{display:flex;gap:10px;align-items:center;text-decoration:none;padding:6px 0}.att-file span{min-width:0;overflow-wrap:anywhere}
.mhint{padding:8px 18px;font-size:.92rem;color:var(--soft)}
.mcomposer{display:flex;gap:10px;align-items:flex-end;padding:12px 14px calc(12px + env(safe-area-inset-bottom));border-top:1px solid var(--line)}
.mcomposer textarea{flex:1;min-width:0;resize:none;min-height:48px;max-height:130px;padding:11px 16px;line-height:1.4}
.mnew{display:grid;gap:10px;padding:16px 18px calc(16px + env(safe-area-inset-bottom));border-top:1px solid var(--line);overflow-y:auto}
.mnew .two{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.chips{display:flex;flex-wrap:wrap;gap:8px}
.chips button{min-height:44px;padding:0 15px;border:1.5px solid color-mix(in srgb,currentColor 40%,transparent);border-radius:var(--rb);background:none;font-size:.95rem}
.err{color:#C0203A;font-weight:600;min-height:1em}.err:empty{display:none}
.callov{position:fixed;inset:0;z-index:320;background:var(--s);color:var(--si);display:none;place-items:center;padding:24px}
.callov.open{display:grid}
.callbox{text-align:center;width:min(380px,100%)}
.callav{width:128px;height:128px;margin:0 auto 24px;border-radius:min(var(--r),50%);font-family:var(--hf);font-size:3rem}
.callbox h3{font-size:2rem;margin-bottom:8px}.callbox p{min-height:1.6em}
.callbtns{display:flex;gap:22px;justify-content:center;margin-top:36px}
.cbtn{width:68px;height:68px;border-radius:50%;border:0;display:inline-grid;place-items:center;background:color-mix(in srgb,currentColor 20%,transparent)}
.cbtn.red{background:#D22B41;color:#FFFFFF}.cbtn.red svg{transform:rotate(135deg)}
.cbtn.green{background:#1C9A57;color:#FFFFFF}.cbtn.on{background:#FFFFFF;color:#17181C}
.toast{position:fixed;left:50%;bottom:24px;translate:-50% 0;z-index:330;background:#17181C;color:#FFFFFF;padding:13px 20px;border-radius:12px;max-width:90vw}
.ringb{position:fixed;left:16px;right:16px;top:calc(var(--top) + 76px);z-index:250;padding:16px;text-align:center;font-weight:700;text-decoration:none;background:var(--b);color:var(--onb);border-radius:var(--r)}
/* order tracking */
.track{max-width:720px}
.track h1{font-size:clamp(2.2rem,6vw,4rem);margin:10px 0 12px}
.steps{list-style:none;margin:34px 0}
.steps li{display:grid;grid-template-columns:34px minmax(0,1fr) auto;gap:16px;align-items:center;padding:16px 0;border-top:1px solid var(--line);color:var(--mute)}
.steps li i{width:34px;height:34px;border-radius:50%;border:2px solid currentColor;display:grid;place-items:center;font-style:normal;font-weight:700}
.steps li.done{color:inherit;font-weight:700}.steps li.done i{background:var(--a);color:var(--on);border-color:var(--a)}
/* brochure */
.bk-wrap{width:min(100% - 32px,680px);margin-inline:auto;padding:clamp(20px,4vw,48px) 0 90px}
.bk-stage{perspective:1900px}
.bk-book{position:relative;aspect-ratio:3/4}
.bk-leaf{position:absolute;inset:0;transform-origin:left center;transform-style:preserve-3d;transition:transform .9s cubic-bezier(.45,.05,.25,1)}
.bk-leaf.turned{transform:rotateY(-180deg)}
.bk-front,.bk-rear{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden;background:var(--panel);color:var(--ink);border-radius:min(var(--r),14px);box-shadow:0 18px 50px rgba(10,12,30,.22)}
.bk-rear{transform:rotateY(180deg);background:var(--s)}
.bk-cover{height:100%;padding:11%;display:flex;flex-direction:column;justify-content:flex-end;gap:16px;background:var(--s);color:var(--si)}
.bk-cover h1,.bk-cover h2{font-size:clamp(2.5rem,9vw,4.9rem)}
.bk-face{width:122%;max-width:none;margin:-14% -11% auto;height:52%;object-fit:cover}
.bk-face+.bk-kicker{margin:0}
.bk-cover p{font-size:1.2rem;max-width:28ch}
.bk-kicker{margin-bottom:auto;font-weight:700;font-size:1.1rem}
.bk-valid,.bk-count{font-weight:600}
.bk-cta{align-self:flex-start;display:inline-flex;align-items:center;min-height:54px;padding:0 26px;border-radius:var(--rb);background:var(--a);color:var(--on);font-weight:700;text-decoration:none}
.bk-page{height:100%;padding:5% 6%;display:flex;flex-direction:column}
.bk-head{display:flex;justify-content:space-between;gap:12px;font-weight:700;font-size:.95rem;padding-bottom:10px;border-bottom:1px solid var(--line)}
.bk-grid{flex:1;min-height:0;display:grid;grid-template:1fr 1fr/1fr 1fr;gap:4%;margin:4% 0 2%}
.bk-item{display:flex;flex-direction:column;gap:5px;min-height:0;text-decoration:none}
.bk-pic{position:relative;flex:1;min-height:0;overflow:hidden;border-radius:min(var(--r),10px);background:var(--s);color:var(--si);display:grid;place-items:center}
.bk-pic img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.bk-ph{font-size:2rem}
.bk-item strong{font-size:clamp(.82rem,2.4vw,1.05rem);line-height:1.2;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.bk-price{font-size:clamp(.88rem,2.6vw,1.1rem)}.bk-price s{opacity:.7;margin-inline-end:7px}.bk-price em{font-style:normal;font-weight:800}
.bk-pct,.bk-out{position:absolute;top:8px;padding:4px 9px;background:#B3192E;color:#FFFFFF;font-style:normal;font-size:.82rem;font-weight:700;border-radius:6px}.bk-pct{right:8px}.bk-out{left:8px}
.bk-foot{text-align:center;font-size:.88rem;color:var(--soft)}
.bk-ctrl{display:flex;align-items:center;justify-content:center;gap:20px;margin-top:28px;font-weight:700}
.bk-ctrl button{min-height:52px;min-width:112px;border:0;border-radius:var(--rb);background:var(--b);color:var(--onb);font-weight:700}
.bk-ctrl button:disabled{opacity:.4;cursor:default}
body .go-owner-banner a{color:#FFFFFF!important}
/* gentle arrival of sections */
@media(prefers-reduced-motion:no-preference){.rv{opacity:0;transform:translateY(28px);transition:opacity .7s var(--d,0ms),transform .8s cubic-bezier(.2,.7,.2,1) var(--d,0ms)}.rv.in-view{opacity:1;transform:none}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}.stage{height:auto!important}.stage .stick-in{position:relative}.stage{--p:var(--rest,.5)!important}}
@media(max-width:900px){.meet .wrap,.two-up,.about,.detail{grid-template-columns:minmax(0,1fr)}.gal{position:static}.main{max-height:none}
.mwrap{padding:0}.msgr{grid-template-columns:minmax(0,1fr);border-radius:0}.msgr[data-view=list] .mmain,.msgr[data-view=thread] .mside{display:none}.mside{border:0}.mback{display:inline-grid}}
@media(max-width:760px){body{font-size:16.5px}
.wrap,.sp-wrap{width:calc(100% - 36px)}
.bar{padding:8px 18px;min-height:60px;gap:8px}.bar b{font-size:1.22rem}.bar .hide-m,.navi .lab{display:none}.bar nav a.navi{position:relative;width:44px;padding:0;justify-content:center}.bar nav a.navi:not(:has(svg)){width:auto;padding:0 8px;font-size:.84rem}.navi .nbadge{position:absolute;top:2px;inset-inline-end:0}.bar-m{display:block}
.grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:26px 14px}
.in{padding-top:10px;grid-template-columns:minmax(0,1fr)}.in h3{font-size:1.12rem}.in p{-webkit-line-clamp:2;font-size:.95rem}
.pic .ph{padding:12px;font-size:1.02rem}.pic .ph small{font-size:.78rem}
.go-stock-badge{top:8px;inset-inline-start:8px;padding:5px 9px}.heart{top:4px;inset-inline-end:4px}
.abtn{padding-inline:20px}
.row{grid-template-columns:92px minmax(0,1fr)}
.crow{grid-template-columns:minmax(0,1fr) auto}.crow select{grid-column:1/-1}
.shop-top{grid-template-columns:minmax(0,1fr)}
.fl{flex-wrap:nowrap;overflow-x:auto;margin-inline:-18px;padding-inline:18px}.fl>*{flex:none}
.sp-hero{margin-inline:-18px;border-radius:0}.sp-tabs{top:calc(var(--top) + 60px)}.sp-review-box{grid-template-columns:minmax(0,1fr)}.sp-buttons .sp-btn{flex:1 1 40%}
.sp-mobile-actions,.stick,.go-stick:not(:empty){position:fixed;inset:auto 0 0;z-index:70;display:flex;align-items:center;gap:10px;padding:10px 18px calc(10px + env(safe-area-inset-bottom));background:var(--panel);color:var(--ink);border-top:1px solid var(--line)}
.sp-mobile-actions .sp-btn{flex:1;min-height:48px;padding:0 8px;font-size:.94rem;white-space:nowrap}
.stick b{margin-inline-end:auto;font-size:1.2rem}
:is(.stick,.go-stick) a{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 20px;border-radius:var(--rb);background:var(--a);color:var(--on);font-weight:700;text-decoration:none}
.go-stick a{flex:1 1 auto;padding:0 8px;white-space:nowrap;font-size:.94rem}.go-stick:not(:empty){gap:6px;padding-inline:12px}:is(.stick .alt,.go-stick .sec){background:none;color:inherit;border:1.5px solid currentColor}
body.offerpage footer,body.sellerprofile footer,body:has(.go-stick:not(:empty)) footer{padding-bottom:120px}
footer{padding-inline:18px}.mnew .two{grid-template-columns:1fr}}
`;

// ---------------------------------------------------------------- the eight templates
const CSS = {
/* Signature: an arched photo in the middle of the page grows until you walk through it. */
signature: `
.grid.list .pic{border-radius:var(--r)}.grid.list .card{text-align:start}
.stage{--len:250vh;--rest:0}
.sg-t{position:absolute;inset:calc(var(--top) + 5vh) 24px auto;z-index:2;text-align:center;transform:translateY(calc(var(--p)*-70vh))}
.sg-t h1{font-size:min(clamp(3rem,9vw,9rem),20vh,calc(140*var(--vw)/var(--w)));line-height:.86}
.sg-t p{max-width:46ch;margin:18px auto 0;font-size:1.15rem;color:var(--soft)}
.sg-arch{position:absolute;left:50%;bottom:0;width:100vw;height:100svh;margin-left:-50vw;transform-origin:50% 100%;transform:scale(calc(.5 + min(1,var(--p)*1.6)*.85));border-radius:50vw 50vw 0 0;overflow:hidden;will-change:transform;background:var(--s)}
.sg-t .actions{justify-content:center;margin-top:22px}
.sg-side{position:absolute;bottom:0;width:21vw;height:46svh;overflow:hidden;border-radius:14vw 14vw 0 0;will-change:transform}
.sg-side.l{left:4vw;transform:translateX(calc(var(--p)*-60vw))}.sg-side.r{right:4vw;height:36svh;transform:translateX(calc(var(--p)*60vw))}
.sg-c{position:absolute;inset:auto 0 0;z-index:3;padding:34vh max(24px,calc(50vw - 620px)) 60px;color:#FFFFFF;background:linear-gradient(transparent,rgba(24,12,28,.82));opacity:calc((var(--p) - .62)*5);transform:translateY(calc((1 - min(1,var(--p)*1.3))*60px))}
.sg-c strong{display:block;font-family:var(--hf);font-weight:400;font-size:clamp(2.2rem,5.4vw,5rem);line-height:1}
.sg-c span{font-size:1.2rem}
.sg-a{display:flex;flex-wrap:wrap;justify-content:center;gap:12px 40px;align-items:center;padding:34px 24px;background:var(--s);color:var(--si)}
.grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:56px 34px}
.pic{aspect-ratio:3/4;border-radius:50% 50% 22px 22px/36% 36% 3% 3%}
.card{text-align:center}.in{grid-template-columns:1fr;gap:6px}.in h3{font-size:1.8rem}
.go-stock-badge{top:auto;bottom:12px;inset-inline-start:50%;translate:-50% 0}.heart{top:auto;bottom:10px}
.sec-head{flex-direction:column;align-items:center;text-align:center}.sp-section-head{text-align:start}
.meet{--mb:var(--ink);--mi:var(--bg)}
.go-browse{display:flex;justify-content:center}.grid~.none,.sec-head~.none{text-align:center}
@media(max-width:900px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:760px){.sg-side,.sg-t .abtn:nth-child(n+3){display:none}.sg-t{inset-block-start:calc(var(--top) + 5vh)}.sg-t h1{font-size:min(16vw,calc(150vw/var(--w)))}.sg-t p{font-size:1.05rem;line-height:1.45}.sg-arch{transform:scale(calc(.52 + min(1,var(--p)*1.6)*.84))}.grid{gap:34px 14px}.in h3{font-size:1.35rem}.go-stock-badge{display:none}.go-stock-badge.is-out{display:block}}`,

/* Atelier: two photo doors that swing open into the room; the offers read like a menu. */
atelier: `
.bar{background:var(--s);color:var(--si)}
.at-h{background:var(--s);color:var(--si);padding:clamp(30px,6vh,74px) max(24px,calc(50vw - 620px)) clamp(48px,9vh,96px);display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:30px clamp(30px,6vw,96px);align-items:end}
.at-h h1{font-size:min(clamp(3.2rem,9.4vw,9rem),calc(72*var(--vw)/var(--w)))}
.at-h p{font-size:clamp(1.15rem,1.6vw,1.4rem);line-height:1.5;color:var(--soft);margin-bottom:26px;white-space:pre-line}
.at-h small{display:block;margin-top:18px;font-size:1.05rem;font-weight:700;color:var(--b)}
.stage{--len:240vh;--rest:.7;background:var(--s)}
.at-in{position:absolute;inset:0;transform:scale(calc(1.18 - var(--p)*.18));will-change:transform}
.at-dr{position:absolute;inset:0;perspective:1700px}
.at-d{position:absolute;top:0;bottom:0;width:50%;overflow:hidden;will-change:transform;backface-visibility:hidden}
.at-d img,.at-d video{position:absolute;top:0;width:200%;max-width:none;height:100%}
.at-d.l{left:0;transform-origin:0 50%;transform:rotateY(calc(min(1,var(--p)*1.45)*-96deg));box-shadow:inset -3px 0 0 var(--s)}.at-d.l img,.at-d.l video{left:0}
.at-d.r{right:0;transform-origin:100% 50%;transform:rotateY(calc(min(1,var(--p)*1.45)*96deg));box-shadow:inset 3px 0 0 var(--s)}.at-d.r img,.at-d.r video{right:0}
.at-c{position:absolute;left:max(24px,calc(50vw - 620px));bottom:8vh;width:min(430px,calc(100% - 48px));padding:26px 28px;background:var(--b);color:var(--onb);opacity:calc((var(--p) - .6)*6);transform:translateY(calc((1 - min(1,var(--p)*1.25))*80px))}
.at-c strong{display:block;font-family:var(--hf);font-weight:400;font-size:2.1rem;line-height:1.08;margin-bottom:8px}
.grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:0 clamp(30px,6vw,90px)}
.card{display:grid;grid-template-columns:132px minmax(0,1fr);gap:22px;padding:24px 0;border-top:1px solid var(--line);align-items:center}
.pic{aspect-ratio:1}
.in{padding:0}.in h3{font-size:1.65rem;display:flex;align-items:baseline;gap:12px}.in h3::after{content:'';flex:1;min-width:14px;border-bottom:2px dotted var(--line)}
.in .tag{font-family:var(--hf);font-size:1.45rem;font-weight:400;text-align:end}.in .tag s{display:block;margin:0;font-size:.7em}.in .more{display:none}
.go-stock-badge{display:none}.go-stock-badge.is-out{display:block;top:6px;inset-inline-start:6px}.heart{top:2px;inset-inline-end:2px;background:none;color:#FFFFFF;filter:drop-shadow(0 0 2px rgba(0,0,0,.8))}
.meet{--mb:var(--b);--mi:var(--onb)}
@media(max-width:900px){.at-h{grid-template-columns:minmax(0,1fr)}}
@media(max-width:760px){.grid{grid-template-columns:minmax(0,1fr)}.card{grid-template-columns:96px minmax(0,1fr);gap:16px;padding:16px 0}.in{grid-template-columns:minmax(0,1fr) auto}.in h3{font-size:1.18rem}.in .tag{font-size:1.1rem}.in h3::after{display:none}.at-h h1{font-size:min(17vw,calc(130vw/var(--w)))}.at-c{left:18px;width:calc(100% - 36px);bottom:96px}}`,

/* Editorial: a masthead across the page, a cover photo, then a lookbook that slides sideways. */
editorial: `
:root{--av:var(--a);--avi:var(--on)}
.bar{border-bottom:1.5px solid var(--ink)}
.ed-m{padding:0 24px;border-bottom:1.5px solid var(--ink);overflow:hidden;text-align:center}
.ed-m h1{font-size:min(27vw,calc(196vw/var(--n)));line-height:.92;padding:.05em 0 .1em;white-space:nowrap}
.long-name .ed-m h1{white-space:normal;font-size:min(13vw,calc(170vw/var(--w)))}
.ed-g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr) minmax(0,1fr);min-height:min(72vh,760px)}
.ed-g>div{padding:28px 24px;display:flex;flex-direction:column;gap:22px;min-width:0}
.ed-g>div:first-child{border-inline-end:1.5px solid var(--ink)}.ed-g>div:last-child{border-inline-start:1.5px solid var(--ink)}
.ed-g .cov{padding:0;position:relative;overflow:hidden;min-height:420px}
.ed-g .cov img,.ed-g .cov video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.ed-g p{font-size:1.18rem;line-height:1.5}
.ed-g .actions{flex-direction:column;align-items:stretch}
.ed-l{list-style:none}.ed-l a{display:grid;gap:2px;padding:14px 0;border-bottom:1px solid color-mix(in srgb,var(--ink) 30%,transparent);text-decoration:none}
.ed-l b{font-family:var(--hf);font-weight:400;font-size:1.7rem;line-height:1.05}.ed-l a:hover b{color:var(--at)}
.stage{--len:calc(100vh + var(--k)*62vw);--rest:0;border-top:1.5px solid var(--ink)}
.ed-t{position:absolute;inset:0;display:flex;align-items:center;gap:5vw;padding:var(--top) 5vw 0;width:max-content;transform:translate3d(calc(var(--p)*(-100% + 100vw)),0,0);will-change:transform}
.ed-t>*{flex:none;width:clamp(260px,36vw,620px);display:grid;gap:14px}
.ed-t>*:nth-child(even){width:clamp(220px,27vw,440px);translate:0 7vh}
.ed-t figure{height:62vh;overflow:hidden}.ed-t>*:nth-child(even) figure{height:46vh}
.ed-t .cap{font-size:1.1rem;font-weight:600}.ed-t .cap strong{font-family:var(--hf);font-weight:400;font-size:2rem;line-height:1}
.ed-t h2{align-self:center;width:auto;font-size:clamp(3.6rem,11vw,11rem);max-width:5ch}
.grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:0;border-block-start:1.5px solid var(--ink);border-inline-start:1.5px solid var(--ink)}
.card{padding:18px;border:solid var(--ink);border-width:0 1.5px 1.5px 0}.pic{aspect-ratio:4/5}.in h3{font-size:2rem}
.in .more{display:none}.heart{background:none;color:#FFFFFF;filter:drop-shadow(0 0 3px rgba(0,0,0,.7))}
.sec-head h2,.sp-section h2,.about h3{font-size:clamp(2.8rem,7vw,6rem)}.about h3{font-size:2.4rem}
@media(max-width:900px){.ed-g{grid-template-columns:minmax(0,1fr)}.ed-g .cov{order:-1;aspect-ratio:4/5;max-height:76vh}.ed-g>div:first-child,.ed-g>div:last-child{border:0;border-bottom:1.5px solid var(--ink)}.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:760px){.ed-m{padding:0 14px}.ed-m h1{font-size:min(38vw,calc(182vw/var(--n)))}.long-name .ed-m h1{font-size:min(18vw,calc(170vw/var(--w)))}.stage{--len:calc(100vh + var(--k)*90vw)}.ed-t>*{width:74vw}.ed-t>*:nth-child(even){width:62vw}.card{padding:10px}.in h3{font-size:1.4rem}.grid{gap:0}}`,

/* Market: lettering from the side of a van, big phone number, offers as sticky boards with price tags. */
market: `
:root{--av:var(--a);--avi:var(--on)}.bar b{font-size:1.9rem}
.bar{background:var(--s);color:var(--si)}
.mk-h{background:var(--s);color:var(--si);display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);min-height:min(82vh,820px)}
.mk-h>div:first-child{padding:clamp(28px,5vw,64px) 28px clamp(28px,5vw,60px) max(24px,calc(50vw - 620px));display:flex;flex-direction:column;justify-content:center;gap:24px;min-width:0}
.mk-h h1{font-size:min(clamp(4.6rem,14.5vw,14rem),calc(88*var(--vw)/var(--w)));line-height:.8}
.mk-h p{font-size:clamp(1.18rem,1.6vw,1.45rem);line-height:1.45;max-width:40ch;color:var(--soft)}
.mk-h .pho{position:relative;overflow:hidden;clip-path:polygon(12% 0,100% 0,100% 100%,0 100%)}
.mk-h .pho img,.mk-h .pho video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.mk-h .abtn{min-height:62px;font-size:1.15rem}.mk-h .abtn.sec{border-color:currentColor}
.grid.list .in{padding-top:0}.grid.list .in .tag{position:static;justify-self:start}
.mk-f{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));background:var(--a);color:var(--on)}
.mk-f div{padding:22px 24px;font-weight:700;font-size:1.15rem;text-align:center}
.stage{--rest:0}.mk-b{height:auto!important;padding-block:clamp(40px,6vw,80px)}
.mk-b>*{position:sticky;top:calc(var(--top) + 84px + var(--i)*14px);display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);width:min(100% - 48px,1240px);height:min(66vh,600px);margin:0 auto 26px;border-radius:18px;overflow:hidden;background:var(--c1);color:var(--c2);box-shadow:0 -10px 30px rgba(11,27,63,.14)}
.mk-b>*>div{padding:clamp(22px,4vw,52px);display:flex;flex-direction:column;justify-content:space-between;gap:16px;min-width:0}
.mk-b strong{font-family:var(--hf);font-weight:800;text-transform:uppercase;font-size:clamp(2.6rem,5vw,4.9rem);line-height:.88;overflow-wrap:anywhere}
.mk-b b{font-family:var(--hf);font-size:clamp(2.6rem,5vw,5rem);line-height:.9}
.mk-b p{font-size:1.15rem;margin-top:14px}
.mk-b figure{overflow:hidden}
.mk-b>*:nth-child(3n+1){--c1:#1746D1;--c2:#FFFFFF}.mk-b>*:nth-child(3n+2){--c1:#FFC928;--c2:#0B1B3F}.mk-b>*:nth-child(3n){--c1:#0B1B3F;--c2:#FFFFFF}
.pic{aspect-ratio:1/1;overflow:visible;background:none}.pic img,.pic .ph{border-radius:var(--r);background:var(--panel)}.card:hover .pic img{transform:none!important}
.in{grid-template-columns:minmax(0,1fr);position:relative;padding-top:34px}.in h3{font-size:2.1rem;line-height:.95}
.in .tag{position:absolute;top:-30px;inset-inline-end:-6px;padding:8px 18px 8px 34px;background:var(--a);color:var(--on);font-family:var(--hf);font-size:2.1rem;line-height:1;clip-path:polygon(0 50%,20px 0,100% 0,100% 100%,20px 100%);z-index:3}
.in .tag s{font-size:.62em}
@media(max-width:900px){.mk-h{grid-template-columns:minmax(0,1fr);min-height:0}.mk-h>div:first-child{padding:24px 24px 34px}.mk-h .pho{height:52vw;min-height:260px;clip-path:polygon(0 12%,100% 0,100% 100%,0 100%)}}
@media(max-width:760px){.mk-h h1{font-size:min(27vw,calc(162vw/var(--w)))}.mk-f{grid-template-columns:1fr}.mk-f div{padding:13px 18px}.mk-f div+div{border-top:1px solid color-mix(in srgb,currentColor 25%,transparent)}
.mk-b>*{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;height:66svh;width:calc(100% - 36px);top:calc(var(--top) + 70px + var(--i)*10px)}.mk-b figure{order:-1}.mk-b>*>div{padding:18px 20px 20px;gap:8px}.mk-b p{display:none}.in .tag{font-size:1.6rem;padding:7px 12px 7px 26px;top:-24px}.in{padding-top:24px}.in h3{font-size:1.6rem}}`,

/* Neon: a showroom at night. Photos stand up from the floor one after another. */
neon: `
.bar{background:rgba(12,15,20,.94)}
.ne-h{position:relative;min-height:calc(100svh - var(--top) - 68px);display:flex;flex-direction:column;justify-content:flex-end;overflow:hidden}
.ne-h>img,.ne-h>video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.ne-h::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(12,15,20,.1) 20%,rgba(12,15,20,.62) 58%,#0C0F14 96%)}
.ne-h>div{position:relative;z-index:2;padding:34vh max(24px,calc(50vw - 620px)) 30px;color:#EEF3F6}
.ne-h h1{font-size:min(clamp(3.2rem,11.5vw,11rem),calc(128*var(--vw)/var(--w)));margin-left:-.03em}
.ne-h p{font-size:clamp(1.15rem,1.6vw,1.4rem);max-width:48ch;margin:18px 0 26px}
.ne-s{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));border-block:1px solid var(--line);padding:0 max(24px,calc(50vw - 620px))}
.ne-s div{padding:20px 0;font-weight:600;font-size:1.08rem}
.stage{--len:calc(100vh + var(--k)*85vh);--rest:0}
.ne-f{position:absolute;inset:0;perspective:1100px;perspective-origin:50% 30%}
.ne-f>*{--q:clamp(0,calc(var(--p)*var(--m) - var(--i) + 1),1);position:absolute;inset:0;transform-origin:50% 100%;transform:translateY(calc((1 - var(--q))*88%)) rotateX(calc((1 - var(--q))*74deg));overflow:hidden;will-change:transform;backface-visibility:hidden}
.ne-f>*::after{content:'';position:absolute;inset:0;background:linear-gradient(transparent 50%,rgba(12,15,20,.88))}
.ne-f .cap{position:absolute;z-index:2;left:max(24px,calc(50vw - 620px));right:max(24px,calc(50vw - 620px));bottom:7vh;color:#EEF3F6;align-items:end}
.ne-f strong{font-family:var(--hf);font-weight:800;font-style:italic;font-size:clamp(2.2rem,6.4vw,6rem);line-height:.95;letter-spacing:-.03em}
.ne-f b{font-size:clamp(1.3rem,2.4vw,2.1rem)}
.grid{grid-template-columns:minmax(0,1fr);gap:14px}
.card{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);background:var(--panel);border-radius:var(--r);overflow:hidden}
.pic{aspect-ratio:21/9;border-radius:0}.in{padding:clamp(20px,3vw,42px);align-content:center;grid-template-columns:minmax(0,1fr);gap:10px}.in h3{font-size:clamp(1.6rem,2.8vw,2.7rem)}.in .tag{font-size:1.5rem;color:var(--b)}
.card:nth-child(even){grid-template-columns:minmax(0,1fr) minmax(0,1.6fr)}.card:nth-child(even) .pic{order:2}
.meet{--mb:var(--b);--mi:var(--onb)}
.map iframe{filter:invert(.9) hue-rotate(180deg)}
.main{aspect-ratio:4/3}
@media(max-width:760px){.ne-h{min-height:calc(100svh - 60px)}.ne-h h1{font-size:min(17vw,calc(132vw/var(--w)))}.ne-h>div{padding:20vh 18px 96px}.ne-s{grid-template-columns:1fr 1fr;gap:0 18px;padding-inline:18px}.card.card{grid-template-columns:minmax(0,1fr)}.card:nth-child(even) .pic{order:0}.pic{aspect-ratio:16/10}.in{padding:16px 18px 22px;grid-template-columns:minmax(0,1fr) auto}.in h3{font-size:1.3rem}.in .tag{font-size:1.15rem;text-align:end}.in .tag s{display:block;margin:0}.ne-f .cap{left:18px;right:18px;bottom:104px}}`,

/* Mono: large light type, a list of works, and a block of photos that turns as you scroll. */
mono: `
.sp-hero .sp-primary,.sp-hero .sp-primary:hover{background:var(--b);color:var(--onb);border-color:var(--b)}
.mo-h{padding:clamp(40px,9vh,110px) max(24px,calc(50vw - 620px)) 40px}
.mo-h h1{font-size:min(clamp(3.4rem,12vw,12rem),calc(132*var(--vw)/var(--w)));margin-left:-.05em}
.mo-r{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:30px clamp(30px,7vw,110px);margin-top:clamp(30px,7vh,84px);align-items:end}
.mo-r p{font-size:clamp(1.3rem,2.1vw,2rem);line-height:1.32;letter-spacing:-.02em}
.mo-w{height:min(62vh,640px);overflow:hidden}.mo-w img,.mo-w video{width:100%;height:116%;object-fit:cover}
.stage{--len:calc(100vh + var(--k)*70vh);--rest:0;background:var(--s);color:var(--si)}
.mo-x{position:absolute;inset:var(--top) 0 0;display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:5vw;align-items:center;padding:0 max(24px,calc(50vw - 620px));--h:62vh}
.mo-v{perspective:1500px;height:var(--h)}
.mo-c{position:relative;height:100%;transform-style:preserve-3d;transform:translateZ(calc(var(--h)/-2)) rotateX(calc(var(--p)*var(--k)*90deg));will-change:transform}
.mo-c>*{position:absolute;inset:0;overflow:hidden;backface-visibility:hidden;transform:rotateX(calc(var(--i)*-90deg)) translateZ(calc(var(--h)/2))}
.mo-l{position:relative;height:var(--h);overflow:hidden}
.mo-l>div{height:100%;transform:translateY(calc(var(--p)*var(--k)*-100%));will-change:transform}
.mo-l>div>*{height:100%;display:flex;flex-direction:column;justify-content:center;gap:14px}
.mo-l strong{font-weight:300;font-size:clamp(2rem,4vw,4rem);line-height:1.02;letter-spacing:-.05em}.mo-l b{font-weight:500;font-size:1.4rem}
.grid{grid-template-columns:minmax(0,1fr);gap:0}
.card{display:grid;grid-template-columns:minmax(0,1fr) 220px;gap:30px;align-items:center;padding:22px 0;border-top:1px solid var(--line)}
.card:last-child{border-bottom:1px solid var(--line)}
.pic{grid-column:2;grid-row:1;aspect-ratio:16/10}.in{grid-column:1;grid-row:1;padding:0;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr) auto;align-items:center;gap:8px 30px}
.in h3{font-size:clamp(1.7rem,3.6vw,3.3rem);line-height:1.02}.in p{grid-column:auto}.in .tag{order:3;font-weight:500}.in .more{display:none}
.go-stock-badge{display:none}.go-stock-badge.is-out{display:block}.heart{top:0;inset-inline-end:0;background:none;color:#FFFFFF;filter:drop-shadow(0 0 2px rgba(0,0,0,.8))}
@media(hover:hover){.card{transition:padding .35s}.card:hover{padding-inline:26px;background:var(--panel)}}
.meet{--mb:var(--b);--mi:var(--onb)}
@media(max-width:900px){.in{grid-template-columns:minmax(0,1fr) auto}.in p{grid-column:1/-1}.in .tag{order:0}}
@media(max-width:760px){.mo-h{padding-inline:18px}.mo-h h1{font-size:min(21vw,calc(142vw/var(--w)))}.mo-r{grid-template-columns:minmax(0,1fr)}.mo-w{height:52vh}.mo-x{--h:44svh;grid-template-columns:minmax(0,1fr);align-content:center;gap:10px;padding:0 18px}.mo-l{height:20svh}.mo-l>div>*{justify-content:start;gap:8px}.grid{gap:0}.card{grid-template-columns:minmax(0,1fr) 112px;gap:16px;padding:16px 0}.pic{aspect-ratio:1}.in{grid-template-columns:minmax(0,1fr)}.in h3{font-size:1.45rem}}`,

/* Aurora: soft shapes and light colours; photos float towards you and past you. */
aurora: `
body{background:linear-gradient(180deg,#DCE7FF 0,#F7E9F3 900px,var(--bg) 1700px) no-repeat,var(--bg)}
.bar{margin:14px auto 0;width:min(100% - 32px,1240px);padding:8px 12px 8px 24px;top:calc(var(--top) + 12px);background:#FFFFFF;border-radius:999px;box-shadow:0 10px 34px rgba(60,80,170,.14)}
.au-h{position:relative;min-height:calc(94svh - 90px);display:grid;place-content:center;justify-items:center;text-align:center;padding:60px 24px}
.au-h h1{font-size:min(clamp(3rem,9.4vw,9rem),calc(86*var(--vw)/var(--w)));max-width:min(11ch,54vw)}
.au-h p{font-size:clamp(1.15rem,1.7vw,1.45rem);line-height:1.5;max-width:44ch;margin:24px 0 32px}
.au-h .actions{justify-content:center;max-width:520px;margin-inline:auto}
.au-o{position:absolute;overflow:hidden;border-radius:50%;animation:auf 9s ease-in-out infinite alternate}
.au-o img,.au-o video{width:100%;height:100%;object-fit:cover}
.au-o.o1{left:5vw;top:9%;width:17vw;height:17vw}.au-o.o2{right:4vw;top:4%;width:13vw;height:18vw;border-radius:99px;animation-delay:-3s}.au-o.o3{left:9vw;bottom:7%;width:12vw;height:16vw;border-radius:99px;animation-delay:-5s}.au-o.o4{right:8vw;bottom:8%;width:18vw;height:18vw;animation-delay:-7s}
@keyframes auf{to{transform:translateY(-18px) rotate(3deg)}}
.stage{--len:calc(100vh + var(--k)*75vh);--rest:.34}
.au-z{position:absolute;inset:0;perspective:900px;transform-style:preserve-3d}
.au-z>*{--zn:calc(var(--p)*(var(--m) - .74)*1300 - var(--i)*1300);--z:calc(var(--zn)*1px);position:absolute;left:50%;top:50%;width:min(60vw,820px);height:min(64vh,600px);margin:calc(min(64vh,600px)/-2) 0 0 calc(min(60vw,820px)/-2);transform:translate3d(calc(var(--x)*23vw),calc(var(--y)*7vh),var(--z));opacity:min(1,calc((750 - var(--zn))/170));will-change:transform,opacity}
.au-z figure{height:100%;border-radius:44px;overflow:hidden;box-shadow:0 30px 90px rgba(50,60,140,.25)}
.au-z .cap{position:absolute;left:20px;right:20px;bottom:20px;padding:16px 24px;border-radius:26px;background:#FFFFFF;color:#1D2650;font-weight:700;font-size:1.1rem}
.au-z strong{font-family:var(--hf);font-weight:600;font-size:1.45rem;letter-spacing:-.03em}
.grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:34px}
.card{background:var(--panel);border-radius:44px;padding:14px;box-shadow:0 18px 50px rgba(60,80,170,.1)}.card:nth-child(even){translate:0 56px}.grid{padding-bottom:56px}
.card:nth-child(3n+2){background:#FFE4DE;color:#2A1712}.card:nth-child(3n){background:#D9F3EA;color:#0F2E25}
.pic{aspect-ratio:5/4}.in{padding:20px 14px 14px}.in h3{font-size:1.7rem}
.sp-section .card{translate:none}.meet{background:none;color:inherit}.meet .wrap{background:var(--s);color:var(--si);border-radius:56px;padding:clamp(28px,5vw,76px)}
footer{background:#FFFFFF;color:var(--ink)}
@media(max-width:760px){.bar{padding:6px 8px 6px 18px}.au-h{min-height:calc(92svh - 70px);padding:30px 18px}.au-h h1{font-size:min(15.5vw,calc(128vw/var(--w)));max-width:11ch}.au-o.o1{width:28vw;height:28vw;top:3%}.au-o.o2{width:22vw;height:30vw;top:1%}.au-o.o3{width:24vw;height:32vw;bottom:1%}.au-o.o4{width:30vw;height:30vw;bottom:2%}.au-h{align-content:center}
.au-z>*{width:80vw;height:56svh;margin:-28svh 0 0 -40vw;transform:translate3d(calc(var(--x)*16vw),calc(var(--y)*7vh),var(--z))}.au-z .cap{left:12px;right:12px;bottom:12px;padding:12px 18px;border-radius:22px}
.grid{gap:14px}.card{border-radius:26px;padding:8px}.card:nth-child(even){translate:0 24px}.pic{border-radius:20px;aspect-ratio:1}.in{padding:12px 8px 8px}.in h3{font-size:1.04rem}.meet .wrap{width:calc(100% - 24px);border-radius:36px}}`,

/* Arcade: a table of trading cards. They start face down and turn over as you scroll. */
arcade: `
.bar{background:var(--s);color:var(--si)}
.ar-h{position:relative;overflow:hidden;padding:clamp(40px,8vh,90px) max(24px,calc(50vw - 620px)) clamp(50px,9vh,110px);display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:40px;align-items:center}
.ar-h h1{font-size:min(clamp(2.6rem,8.6vw,8.2rem),calc(52*var(--vw)/var(--w)));color:var(--a);line-height:1.02}
.ar-h p{font-size:clamp(1.15rem,1.6vw,1.4rem);line-height:1.5;margin:22px 0 28px;max-width:42ch}
.ar-p{position:relative;height:min(62vh,560px)}
.ar-p>*{position:absolute;width:62%;aspect-ratio:3/4;border:10px solid #FFFFFF;border-radius:26px;overflow:hidden;box-shadow:0 26px 50px rgba(20,5,70,.4)}
.ar-p img,.ar-p video{width:100%;height:100%;object-fit:cover}
.ar-p>*:nth-child(1){left:0;top:0;transform:rotate(-7deg)}.ar-p>*:nth-child(2){right:0;bottom:0;transform:rotate(6deg)}
.stage{--len:260vh;--rest:1;background:var(--s);color:var(--si)}
.ar-d{position:absolute;inset:var(--top) 0 0;perspective:1600px;--cw:min(25vw,50vh);--ch:calc(var(--cw)*1.4)}
.ar-d>*{--q:clamp(0,calc(var(--p)*(var(--m) + 1.2) - var(--i)*.8),1);position:absolute;left:50%;top:50%;width:var(--cw);height:var(--ch);margin:calc(var(--ch)/-2) 0 0 calc(var(--cw)/-2);transform-style:preserve-3d;transform:translateX(calc(var(--o)*var(--q)*(var(--cw) + 2.4vw))) rotateZ(calc(var(--o)*(3deg - var(--q)*0deg))) rotateY(calc(180deg - var(--q)*180deg));z-index:calc(10 - var(--i));will-change:transform}
.ar-d>*>*{position:absolute;inset:0;border-radius:24px;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;border:9px solid #FFFFFF;background:#FFFFFF}
.ar-d .bk{transform:rotateY(180deg);background:repeating-conic-gradient(#FFD93B 0 25%,#FF6FA5 0 50%) 0 0/84px 84px}
.ar-d .fr{display:grid;grid-template-rows:minmax(0,1fr) auto;color:#1E0B52}
.ar-d figure{overflow:hidden;border-radius:14px}.ar-d .cap{padding:14px 8px 8px;font-weight:700;font-size:1.05rem}.ar-d strong{font-family:var(--hf);font-size:clamp(1rem,1.5vw,1.4rem);line-height:1.15;letter-spacing:-.04em}
.grid{gap:28px}.card{background:#FFFFFF;color:#1E0B52;border-radius:24px;padding:10px}
.pic{aspect-ratio:1;border-radius:15px}.in{padding:16px 8px 8px}.in h3{font-size:1.25rem;line-height:1.2}.in{grid-template-columns:minmax(0,1fr);gap:9px}.in .tag{justify-self:start;padding:5px 11px;border-radius:10px;background:var(--a);color:var(--on);white-space:normal}.in .more{color:inherit}
.card:nth-child(4n+2){background:#FFD93B}.card:nth-child(4n+3){background:#49E2AE}.card:nth-child(4n){background:#FF9CC0}.card:nth-child(4n+2) .tag{background:#1E0B52;color:#FFFFFF}
@media(hover:hover){.card{transition:transform .25s}.card:hover{transform:rotate(-1.5deg) translateY(-6px)}.card:nth-child(even):hover{transform:rotate(1.5deg) translateY(-6px)}}
.meet{--mb:var(--b);--mi:var(--onb)}
h2{font-size:clamp(1.9rem,3.8vw,3.3rem)}.info h1,.track h1{font-size:clamp(1.8rem,3.4vw,3.1rem)}.sp-intro h1,.shop-top h1{font-size:clamp(1.9rem,5vw,4.2rem)}.req h2,.sp-modal-head h2{font-size:1.4rem}.bar b{font-size:1.1rem}footer b{font-size:1.15rem}
@media(max-width:900px){.ar-h{grid-template-columns:minmax(0,1fr)}.ar-p{height:80vw;max-height:520px}}
@media(max-width:760px){.ar-h{padding-inline:18px}.ar-h h1{font-size:min(14vw,calc(102vw/var(--w)))}.bar b{font-size:1rem}
.ar-d{--cw:min(64vw,42svh)}.ar-d>*{transform:translate3d(calc(var(--o)*var(--q)*11vw),calc(var(--o)*var(--q)*13svh),0) rotateZ(calc(var(--o)*var(--q)*7deg)) rotateY(calc(180deg - var(--q)*180deg));z-index:var(--i)}
.grid{gap:14px}.card{border-radius:18px;padding:7px}.in{padding:10px 5px 6px}.in h3{font-size:.86rem}.in .tag s{display:block;margin:0}}`
};

// ---------------------------------------------------------------- markup
Object.assign(CSS, MORE.CSS);

module.exports = function siteDesign({ esc, eur, themes, fonts, icons }) {
  const css = (user) => { const ai = !!(user.aiGenerated && user.aiPage && user.aiPage.html), l = lookOf(user, themes, fonts); return vars(l) + BASE + (ai ? '.pic{aspect-ratio:4/3}.meet{--mb:var(--panel);--mi:var(--ink)}' : (CSS[user.layout] || CSS.signature)); };
  const fontHref = (user) => 'https://fonts.googleapis.com/css2?family=' + lookOf(user, themes, fonts).gf + '&display=swap';
  const barColor = (user) => { const l = lookOf(user, themes, fonts); return ['atelier', 'market', 'arcade'].includes(user.layout) ? l.s : l.bg; };

  const media = (m, cls = '', now = false) => {
    if (!m || !m.src) return `<div class="cine-fallback ${cls}">${esc((m && m.title) || '')}</div>`;
    return /\.(mp4|webm|ogg)(?:$|[?#])/i.test(m.src)
      ? `<video class="${cls}" src="${esc(m.src)}" autoplay muted loop playsinline preload="metadata"></video>`
      : `<img class="${cls}" src="${esc(m.src)}" alt="${esc(m.title || '')}" decoding="async"${now ? ' fetchpriority="high"' : ' loading="lazy"'}>`;
  };
  const cap = (m) => (m.title ? `<div class="cap"><strong>${esc(m.title)}</strong>${m.price ? `<b>${eur(m.price)}</b>` : ''}</div>` : '');
  const open = (m, style = '', cls = '') => (m.href ? `<a class="${cls}" href="${m.href}" style="${style}">` : `<div class="${cls}" style="${style}">`);
  const shut = (m) => (m.href ? '</a>' : '</div>');

  // Opening screen + scroll scene of each template. c: name, story, line, hours, actions(kind), pics[4], offers, count
  const OPEN = {
    signature: (c) => `<section class="stage" data-sc><div class="stick-in"><div class="sg-side l">${media(c.pics[1])}</div><div class="sg-side r">${media(c.pics[2])}</div><div class="sg-arch">${media(c.pics[0], '', true)}</div><div class="sg-t"><h1>${esc(c.name)}</h1><p>${esc(c.story)}</p>${c.actions}</div>${c.pics[0].title ? `${open(c.pics[0], '', 'sg-c')}<strong>${esc(c.pics[0].title)}</strong>${c.pics[0].price ? `<span>${eur(c.pics[0].price)}</span>` : ''}${shut(c.pics[0])}` : ''}</div></section><section class="sg-a">${c.line ? `<b>${esc(c.line)}</b>` : ''}${c.hours ? `<span>${esc(c.hours)}</span>` : ''}</section>`,
    atelier: (c) => `<section class="at-h"><h1>${esc(c.name)}</h1><div><p>${esc(c.story)}</p>${c.actions}<small>${[c.line, c.hours].filter(Boolean).map(esc).join('<br>')}</small></div></section><section class="stage" data-sc><div class="stick-in"><div class="at-in">${media(c.pics[1])}</div>${c.pics[1].title ? `${open(c.pics[1], '', 'at-c')}<strong>${esc(c.pics[1].title)}</strong>${c.pics[1].price ? `<b>${eur(c.pics[1].price)}</b>` : ''}${shut(c.pics[1])}` : ''}<div class="at-dr" aria-hidden="true"><div class="at-d l">${media(c.pics[0], '', true)}</div><div class="at-d r">${media(c.pics[0], '', true)}</div></div></div></section>`,
    editorial: (c) => `<section class="ed-m"><h1>${esc(c.name)}</h1></section><section class="ed-g"><div><p>${esc(c.story)}</p>${c.actions}</div><div class="cov">${media(c.pics[0], '', true)}</div><div><b>${esc([c.line, c.hours].filter(Boolean).join('. '))}</b><ul class="ed-l">${c.offers.slice(0, 5).map((o) => `<li><a href="${o.href}"><b>${esc(o.title)}</b><span>${eur(o.price)}</span></a></li>`).join('')}</ul></div></section><section class="stage" data-sc style="--k:${c.pics.length}"><div class="stick-in"><div class="ed-t">${c.pics.slice(1).concat(c.pics[0]).map((m) => `${open(m)}<figure>${media(m)}</figure>${cap(m)}${shut(m)}`).join('')}</div></div></section>`,
    market: (c) => `<section class="mk-h"><div><h1>${esc(c.name)}</h1><p>${esc(c.story)}</p>${c.actions}</div><div class="pho">${media(c.pics[0], '', true)}</div></section><section class="mk-f">${[c.line, c.hours, c.count ? c.count + ' offers' : ''].filter(Boolean).map((x) => `<div>${esc(x)}</div>`).join('')}</section>${c.offers.length ? `<section class="stage mk-b">${c.offers.slice(0, 3).map((o, i) => `<a href="${o.href}" style="--i:${i}"><div><span><strong>${esc(o.title)}</strong><p>${esc(o.text)}</p></span><b>${eur(o.price)}</b></div><figure>${media(o.src ? o : { ...c.pics[i + 1], title: o.title })}</figure></a>`).join('')}</section>` : ''}`,
    neon: (c) => `<section class="ne-h">${media(c.pics[0], '', true)}<div><h1>${esc(c.name)}</h1><p>${esc(c.story)}</p>${c.actions}</div></section><section class="ne-s">${[c.line, c.hours, c.count ? c.count + ' offers' : ''].filter(Boolean).map((x) => `<div>${esc(x)}</div>`).join('')}</section><section class="stage" data-sc style="--k:${c.pics.length - 1};--m:${c.pics.length - 2 + 0.25}"><div class="stick-in"><div class="ne-f">${c.pics.slice(1).map((m, i) => `${open(m, '--i:' + i)}${media(m)}${cap(m)}${shut(m)}`).join('')}</div></div></section>`,
    mono: (c) => `<section class="mo-h"><h1>${esc(c.name)}</h1><div class="mo-r"><p>${esc(c.story)}</p><div>${c.actions}</div></div></section><section class="mo-w">${media(c.pics[0], '', true)}</section><section class="stage" data-sc style="--k:${c.pics.length - 1}"><div class="stick-in"><div class="mo-x"><div class="mo-v"><div class="mo-c">${c.pics.map((m, i) => `${open(m, '--i:' + i)}${media(m)}${shut(m)}`).join('')}</div></div><div class="mo-l"><div>${c.pics.map((m) => `<div><strong>${esc(m.title || c.name)}</strong>${m.price ? `<b>${eur(m.price)}</b>` : ''}</div>`).join('')}</div></div></div></div></section>`,
    aurora: (c) => `<section class="au-h">${c.pics.map((m, i) => `<div class="au-o o${i + 1}" aria-hidden="true">${media(m, '', true)}</div>`).join('')}<h1>${esc(c.name)}</h1><p>${esc(c.story)}</p>${c.actions}</section><section class="stage" data-sc style="--k:${c.pics.length};--m:${c.pics.length}"><div class="stick-in"><div class="au-z">${c.pics.map((m, i) => `${open(m, `--i:${i};--x:${[-0.5, 0.55, -0.3, 0][i]};--y:${[0, -0.6, 0.7, 0][i]};z-index:${9 - i}`)}<figure>${media(m)}</figure>${cap(m)}${shut(m)}`).join('')}</div></div></section>`,
    arcade: (c) => { const n = Math.min(3, c.pics.length), d = c.pics.slice(1, 4).length === 3 ? c.pics.slice(1, 4) : c.pics.slice(0, n); return `<section class="ar-h"><div><h1>${esc(c.name)}</h1><p>${esc(c.story)}</p>${c.actions}</div><div class="ar-p" aria-hidden="true"><div>${media(c.pics[0], '', true)}</div><div>${media(c.pics[1], '', true)}</div></div></section><section class="stage" data-sc style="--m:${d.length - 1}"><div class="stick-in"><div class="ar-d">${d.map((m, i) => `${open(m, `--i:${i};--o:${i - (d.length - 1) / 2}`)}<div class="bk"></div><div class="fr"><figure>${media(m)}</figure>${cap(m)}</div>${shut(m)}`).join('')}</div></div></section>`; }
  };

  Object.assign(OPEN, MORE.OPEN({ esc, eur, media, cap, open, shut }));

  function home(user, d) {
    const u = '/site/' + esc(user.slug), name = String(user.siteName || ''), words = name.split(/\s+/);
    const c = { name, story: d.story, line: d.line, hours: d.hours, count: d.offers.length, offers: d.offers, pics: d.pics, actions: d.actions };
    const longest = Math.max(4, ...words.map((w) => w.length));
    const intro = (OPEN[user.layout] || OPEN.signature)(c);
    const facts = [[d.offers.length || '', 'Offers'], [user.city, 'Location'], [d.hours, 'Hours'], [user.verificationStatus === 'approved' ? 'Verified seller' : '', 'GoldOffer Studio']].filter((f) => f[0]);
    return `<div class="${name.length > 16 ? 'long-name' : 'short-name'}" style="--n:${Math.max(4, name.length)};--w:${longest}">${intro}</div>
<section class="wrap" id="offers"><div class="sec-head"><h2>Offers</h2>${d.offers.length ? `<span>${d.offers.length} available</span>` : ''}</div>
${d.sent}${d.cards ? `<div class="grid">${d.cards}</div><div class="go-browse"><a class="abtn sec" href="${u}/offers">Browse all offers</a></div>` : '<p class="none">No offers yet. Please check back soon.</p>'}</section>
<section class="meet"><div class="wrap rv"><div><h2>Meet ${esc(d.seller)}</h2><p>${esc(d.story)}</p><div class="actions"><a class="abtn sec" href="${u}/profile">View seller profile</a></div></div><div class="facts">${facts.map((f) => `<div><b>${esc(f[0])}</b><span>${esc(f[1])}</span></div>`).join('')}</div></div></section>
${d.book}${d.faq}
<section class="wrap findus" id="about"><div class="sec-head"><h2>Find us</h2></div>${d.about}</section>`;
  }

  function bar(user, kind) {
    const s = '/site/' + esc(user.slug), br = user.brochure && user.brochure.enabled;
    const links = (kind === 'home' ? `<a class="hide-m" href="${s}/offers">Offers</a><a class="hide-m" href="#about">Find us</a>` : `<a class="hide-m" href="${s}/offers">All offers</a>`) + (br ? `<a class="hide-m" href="${s}/brochure">Brochure</a>` : '') + `<a class="hide-m" href="${s}/profile">Seller profile</a>`;
    return `<header class="bar"><a class="bar-n" href="${s}">${user.logoUrl ? `<img src="${esc(user.logoUrl)}" alt="">` : ''}<b>${esc(user.siteName)}</b></a><nav>${links}<a class="navi" href="${s}/favorites" aria-label="Saved offers">${icons.heart}<span class="lab">Saved</span><span class="nbadge" id="favCount"></span></a><a class="navi" href="${s}/messages" aria-label="Messages">${icons.msg}<span class="lab">Messages</span><span class="nbadge" id="msgBadge"></span></a><details class="bar-m"><summary aria-label="Menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg></summary><div>${links.replace(/ class="hide-m"/g, '')}${kind === 'home' ? '' : `<a href="${s}">Home</a>`}</div></details></nav></header>`;
  }
  return { css, fontHref, barColor, home, bar, LOOKS };
};
module.exports.LOOKS = LOOKS;
module.exports.lookOf = lookOf;
