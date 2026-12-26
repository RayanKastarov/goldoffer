'use strict';
// Eight more website designs. Same rules as in site-design.js: every design has its own colours, letters, opening screen,
// scroll scene and offer cards, and while scrolling only transforms and opacity change.
const LOOKS = {
  coast: { bg: '#F1F9FE', ink: '#12324A', panel: '#FFFFFF', line: '#C3DCEB', a: '#FF6F5E', on: '#2F0A05', b: '#12324A', onb: '#F1F9FE', s: '#FFDDBF', si: '#4A2416', hf: "'Tenor Sans'", bf: "'Commissioner'", hw: 400, ls: '-.03em', lh: '1', r: '18px', rb: '999px', gf: 'Tenor+Sans&family=Commissioner:wght@400;500;600;700', light: 1 },
  velvet: { bg: '#2A0A18', ink: '#F9E9E6', panel: '#3A1325', line: '#65334A', a: '#F4BDA6', on: '#2A0A18', b: '#F9E9E6', onb: '#2A0A18', s: '#1A0510', si: '#F9E9E6', hf: "'Cormorant'", bf: "'Mulish'", hw: 500, ls: '-.025em', lh: '.9', r: '4px', rb: '2px', gf: 'Cormorant:wght@500;600&family=Mulish:wght@400;500;600;700' },
  blueprint: { bg: '#F4F8FD', ink: '#10285C', panel: '#FFFFFF', line: '#AFC4E6', a: '#D3221C', on: '#FFFFFF', b: '#10285C', onb: '#FFFFFF', s: '#10285C', si: '#EAF1FF', hf: "'Tektur'", bf: "'IBM Plex Sans'", hw: 600, ls: '-.025em', lh: '1', r: '0px', rb: '0px', gf: 'Tektur:wght@600&family=IBM+Plex+Sans:wght@400;500;600;700', light: 1 },
  scrapbook: { bg: '#DFE9E3', ink: '#1D2A25', panel: '#FFFFFF', line: '#B4C6BC', a: '#D3284A', on: '#FFFFFF', b: '#FFD84D', onb: '#2B2300', s: '#1D2A25', si: '#E7EFEA', hf: "'Caveat'", bf: "'Nunito Sans'", hw: 700, ls: '-.02em', lh: '.88', r: '3px', rb: '10px', gf: 'Caveat:wght@700&family=Nunito+Sans:wght@400;600;700;800', light: 1 },
  poster: { bg: '#BE1712', ink: '#FFF6EC', panel: '#9C100C', line: '#E8807A', a: '#FFE14D', on: '#2B0A00', b: '#160404', onb: '#FFF6EC', s: '#160404', si: '#FFF6EC', hf: "'Dela Gothic One'", bf: "'Golos Text'", hw: 400, ls: '-.035em', lh: '1', r: '0px', rb: '0px', gf: 'Dela+Gothic+One&family=Golos+Text:wght@400;500;600;700' },
  orchard: { bg: '#E6F3BC', ink: '#17361F', panel: '#F7FCE6', line: '#B4CD79', a: '#1F6B37', on: '#FFFFFF', b: '#FF9DBB', onb: '#3A0A1B', s: '#17361F', si: '#E6F3BC', hf: "'Philosopher'", bf: "'Manrope'", hw: 700, ls: '-.03em', lh: '.98', r: '28px', rb: '4px 22px', gf: 'Philosopher:wght@700&family=Manrope:wght@400;500;600;700;800', light: 1 },
  vitrine: { bg: '#D8F5EA', ink: '#08312A', panel: '#FFFFFF', line: '#9FD5C3', a: '#FF7A45', on: '#2B0D00', b: '#08312A', onb: '#D8F5EA', s: '#08312A', si: '#D8F5EA', hf: "'Wix Madefor Display'", bf: "'Wix Madefor Text'", hw: 800, ls: '-.055em', lh: '.95', r: '20px', rb: '14px', gf: 'Wix+Madefor+Display:wght@800&family=Wix+Madefor+Text:wght@400;500;600;700', light: 1 },
  storybook: { bg: '#BFE8FF', ink: '#10214B', panel: '#FFFFFF', line: '#86C8EC', a: '#FFCB2E', on: '#2B1D00', b: '#FF8478', onb: '#2A0505', s: '#17673F', si: '#FFFFFF', hf: "'Balsamiq Sans'", bf: "'Onest'", hw: 700, ls: '-.045em', lh: '1', r: '26px', rb: '18px', gf: 'Balsamiq+Sans:wght@700&family=Onest:wght@400;500;600;700', light: 1 }
};

const SIDE = 'max(24px,calc(50vw - 620px))';
const CSS = {
/* Coast: a photo above, a slow wave, and wooden shutters that open slat by slat. */
coast: `
.bar{background:var(--bg)}
.co-p{position:relative;height:min(52svh,620px);overflow:hidden}
.co-p>img,.co-p>video{width:100%;height:100%;object-fit:cover}
.co-w{position:absolute;left:0;bottom:-1px;width:200%;height:clamp(38px,6vw,92px);fill:var(--s);animation:cow 16s linear infinite}
@keyframes cow{to{transform:translateX(-50%)}}
.co-h{background:var(--s);color:var(--si);padding:clamp(12px,2vh,26px) ${SIDE} clamp(46px,8vh,88px);display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:26px clamp(30px,6vw,96px);align-items:end}
.co-h h1{font-size:min(clamp(3.2rem,9.4vw,9rem),calc(78*var(--vw)/var(--w)))}
.co-h p{font-size:clamp(1.14rem,1.5vw,1.36rem);line-height:1.5;margin-bottom:24px;white-space:pre-line}
.co-h small{display:block;margin-top:18px;font-size:1.02rem;font-weight:600}
.stage{--len:240vh;--rest:1;background:var(--b)}
.co-b{position:absolute;inset:0;transform:scale(calc(1.16 - var(--p)*.16));will-change:transform}
.co-s{position:absolute;inset:0;perspective:1500px}
.co-s>*{--q:clamp(0,calc(var(--p)*2.3 - var(--i)*.13),1);position:absolute;left:0;right:0;top:calc(var(--i)*12.5%);height:12.7%;overflow:hidden;transform:rotateX(calc(var(--q)*-96deg));transform-origin:50% 0;backface-visibility:hidden;opacity:calc((1 - var(--q))*9);will-change:transform;box-shadow:inset 0 1px 0 rgba(255,255,255,.35)}
.co-s img,.co-s video{position:absolute;left:0;top:calc(var(--i)*-100%);width:100%;height:800%;object-fit:cover}
.co-c{position:absolute;right:${SIDE};bottom:9vh;width:min(420px,calc(100% - 48px));padding:26px 28px;border-radius:var(--r);background:var(--bg);color:var(--ink);opacity:calc((var(--p) - .7)*7);transform:translateY(calc((1 - min(1,var(--p)*1.15))*70px))}
.co-c strong{display:block;font-family:var(--hf);font-weight:400;font-size:2rem;line-height:1.1;margin-bottom:6px}
.grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:52px 30px}
.pic{aspect-ratio:1/1;border-radius:18px 18px 50% 50%/18px 18px 17% 17%}
.in{padding:18px 4px 0}.in h3{font-size:1.62rem}
.meet{--mb:var(--b);--mi:var(--onb)}
@media(max-width:900px){.co-h{grid-template-columns:minmax(0,1fr)}.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:760px){.co-p{height:42svh}.co-h{padding-inline:18px}.co-h h1{font-size:min(17vw,calc(136vw/var(--w)))}.co-c{right:18px;width:calc(100% - 36px);bottom:98px}.grid{gap:30px 14px}.in h3{font-size:1.18rem}}`,

/* Velvet: photos in ovals like lockets; one of them opens until it fills the screen. */
velvet: `
:root{--av:var(--a);--avi:var(--on)}
h2{font-size:clamp(2.7rem,6vw,5.2rem)}h3{font-size:1.85rem}
.ve-h{position:relative;overflow-x:clip;min-height:min(calc(100svh - var(--top) - 68px),900px);display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:clamp(24px,4vw,64px);align-items:center;padding:36px ${SIDE}}
.ve-h h1{font-size:min(clamp(3.4rem,8.6vw,8.6rem),calc(48*var(--vw)/var(--w)));align-self:end;padding-bottom:6vh}
.ve-h .tx{align-self:start;padding-top:9vh}
.ve-h p{font-size:clamp(1.12rem,1.4vw,1.28rem);line-height:1.6;margin-bottom:26px;white-space:pre-line}
.ve-h small{display:block;margin-top:20px;font-size:1rem;color:var(--mute)}
.ve-o{position:relative;height:min(70vh,640px);aspect-ratio:.72;max-width:78vw}
.ve-o>div{position:absolute;inset:0;border-radius:50%;overflow:hidden}
.ve-o img,.ve-o video{width:100%;height:100%;object-fit:cover}
.ve-o::before,.ve-o::after{content:'';position:absolute;inset:-16px;border:1px solid var(--a);border-radius:50%;animation:ver 24s ease-in-out infinite alternate}
.ve-o::after{inset:-30px;opacity:.5;animation-direction:alternate-reverse}
@keyframes ver{from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}
.stage{--len:240vh;--rest:1;background:var(--s)}
.ve-i{--g:calc(.15 + min(1,var(--p)*1.3)*.85);position:absolute;left:50%;top:50%;width:150vmax;height:150vmax;margin:-75vmax 0 0 -75vmax;border-radius:50%;overflow:hidden;transform:scale(var(--g));will-change:transform;z-index:1}
.ve-i>*{position:absolute;left:50%;top:50%;width:100vw!important;height:100vh!important;margin:-50vh 0 0 -50vw;transform:scale(calc(1/var(--g)))}
.ve-s{position:absolute;top:50%;width:min(24vw,40vh);aspect-ratio:.72;margin-top:calc(min(24vw,40vh)*-.7);border-radius:50%;overflow:hidden;will-change:transform}
.ve-s.l{left:7vw;transform:translateX(calc(var(--p)*-90vw))}.ve-s.r{right:7vw;transform:translateX(calc(var(--p)*90vw))}
.ve-c{position:absolute;z-index:2;inset:auto 0 0;padding:32vh ${SIDE} 8vh;color:#F9E9E6;background:linear-gradient(transparent,rgba(26,5,16,.9));opacity:calc((var(--p) - .66)*6)}
.ve-c strong{display:block;font-family:var(--hf);font-weight:500;font-size:clamp(2.8rem,6.4vw,6rem);line-height:.95}.ve-c span{font-size:1.25rem}
.grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}
.pic{aspect-ratio:5/6}#offers .card:first-child:nth-last-child(odd){grid-column:1/-1}#offers .card:first-child:nth-last-child(odd) .pic{aspect-ratio:2/1}
.card:not(:has(.ph)) .in{position:absolute;inset:auto 0 0;padding:110px 26px 24px;color:#F9E9E6;background:linear-gradient(transparent,rgba(26,5,16,.55) 34%,rgba(26,5,16,.93));border-radius:0 0 4px 4px}
.in h3{font-size:2.2rem}.in .tag{color:var(--a);font-size:1.3rem}.in p{color:inherit;opacity:.92}.in .more{display:none}
.grid.list .card .in{position:static;padding:0;background:none}
.meet{--mb:var(--panel);--mi:var(--ink)}
.map iframe{filter:invert(.9) hue-rotate(180deg)}
@media(max-width:1000px){.ve-h{grid-template-columns:minmax(0,1fr);justify-items:center;text-align:center;gap:20px;min-height:0;padding-block:40px 60px}.ve-o{order:-1;height:min(48svh,460px)}.ve-h h1{padding:14px 0 0;font-size:min(clamp(3.4rem,15vw,7rem),calc(140vw/var(--w)))}.ve-h .tx{padding:0}.ve-h .actions{justify-content:center}}
@media(max-width:760px){.ve-c{padding-inline:18px;padding-bottom:98px}.grid{gap:12px}.pic{aspect-ratio:3/4}.card:not(:has(.ph)) .in{padding:70px 12px 12px;gap:2px}.in h3{font-size:1.36rem}.in .tag{font-size:1.05rem}.in p{display:none}#offers .card:first-child:nth-last-child(odd) .pic{aspect-ratio:4/3}.ve-s{width:30vw;margin-top:-21vw}.ve-s.l{left:-6vw}.ve-s.r{right:-6vw}}`,

/* Blueprint: squared paper and measuring lines; a photo is put together from six pieces. */
blueprint: `
body{background:linear-gradient(#DDE8F7 1px,transparent 1px) 0 0/32px 32px,linear-gradient(90deg,#DDE8F7 1px,transparent 1px) 0 0/32px 32px,var(--bg)}
.bar{border-bottom:2px solid var(--ink)}
.bp-h{padding:clamp(34px,7vh,84px) ${SIDE};display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:clamp(34px,5vw,84px);align-items:center}
.bp-h h1{font-size:min(clamp(2.8rem,7.4vw,7.2rem),calc(58*var(--vw)/var(--w)));margin:26px 0}
.bp-h p{font-size:clamp(1.14rem,1.5vw,1.34rem);line-height:1.5;margin-bottom:26px;max-width:44ch;white-space:pre-line}
.bp-d{display:flex;align-items:center;gap:14px;font-weight:600;color:var(--at);min-height:26px}
.bp-d::before,.bp-d::after{content:'';flex:1;height:14px;min-width:20px;border:solid currentColor;border-width:0 0 0 2px;background:linear-gradient(currentColor,currentColor) 0 50%/100% 2px no-repeat}
.bp-d::after{border-width:0 2px 0 0}
.bp-f{position:relative;margin:18px;aspect-ratio:1/1;max-height:66vh}
.bp-f>img,.bp-f>video{width:100%;height:100%;object-fit:cover}
.bp-f::before,.bp-f::after{content:'';position:absolute;inset:-18px;pointer-events:none;background:linear-gradient(var(--ink),var(--ink)) 0 0/44px 2px,linear-gradient(var(--ink),var(--ink)) 0 0/2px 44px,linear-gradient(var(--ink),var(--ink)) 100% 0/44px 2px,linear-gradient(var(--ink),var(--ink)) 100% 0/2px 44px,linear-gradient(var(--ink),var(--ink)) 0 100%/44px 2px,linear-gradient(var(--ink),var(--ink)) 0 100%/2px 44px,linear-gradient(var(--ink),var(--ink)) 100% 100%/44px 2px,linear-gradient(var(--ink),var(--ink)) 100% 100%/2px 44px;background-repeat:no-repeat}
.bp-f::after{display:none}
.stage{--len:250vh;--rest:1;background:linear-gradient(rgba(234,241,255,.09) 1px,transparent 1px) 0 0/32px 32px,linear-gradient(90deg,rgba(234,241,255,.09) 1px,transparent 1px) 0 0/32px 32px,var(--s);color:var(--si)}
.bp-a{position:absolute;left:50%;top:calc(50% + var(--top)/2 + 20px);width:min(1100px,82vw);height:70vh;transform:translate(-50%,-50%)}
.bp-a>*{position:absolute;left:calc(var(--c)*33.333%);top:calc(var(--r0)*50%);width:33.4%;height:50.1%}
.bp-a i{border:1px dashed rgba(234,241,255,.5)}
.bp-a div{--u:calc(1 - min(1,var(--p)*1.35));overflow:hidden;transform:translate3d(calc(var(--u)*var(--dx)*1vw),calc(var(--u)*var(--dy)*1vh),0) rotate(calc(var(--u)*var(--dr)*1deg)) scale(calc(1 - var(--u)*.22));will-change:transform}
.bp-a div img,.bp-a div video{position:absolute;width:300%;height:200%;max-width:none;left:calc(var(--c)*-100%);top:calc(var(--r0)*-100%)}
.bp-c{position:absolute;left:50%;bottom:7vh;transform:translate(-50%,calc((1 - min(1,var(--p)*1.1))*60px));min-width:min(340px,80vw);max-width:90vw;padding:18px 26px;background:var(--a);color:var(--on);display:flex;gap:6px 26px;justify-content:space-between;flex-wrap:wrap;opacity:calc((var(--p) - .74)*8)}
.bp-c strong{font-family:var(--hf);font-weight:600;font-size:1.5rem;line-height:1.1}.bp-c b{font-size:1.2rem}
.grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:24px}
.card{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);background:var(--panel);border:2px solid var(--ink)}
.pic{aspect-ratio:1/1;border-inline-end:2px solid var(--ink)}
.in{padding:20px 22px;grid-template-columns:minmax(0,1fr);align-content:space-between;gap:10px}.in h3{font-size:1.5rem}
.in .tag s{display:inline-block;font:500 1rem/1.2 var(--bf)}.in .tag{font-family:var(--hf);font-weight:600;font-size:1.5rem;order:4;white-space:normal;padding-top:12px;border-top:1px dashed var(--ink)}.in .more{display:none}
.grid.list .in .tag{border:0}
.glass{border:2px solid var(--ink)}.findus .glass{border:0}
@media(max-width:900px){.bp-h{grid-template-columns:minmax(0,1fr)}.bp-f{aspect-ratio:4/3;margin-inline:16px}.grid{grid-template-columns:minmax(0,1fr)}}
@media(max-width:760px){.bp-h{padding:28px 18px 44px;gap:44px}.bp-h h1{font-size:min(14.5vw,calc(112vw/var(--w)));margin:18px 0}.bp-a{width:88vw;height:62svh}.bp-c{bottom:96px}.card{grid-template-columns:42% minmax(0,1fr)}.in{padding:14px 15px}.in h3{font-size:1.16rem}.in .tag{font-size:1.18rem}.grid{gap:14px}}`,

/* Scrapbook: prints on a string, then a table where the photos land one by one. */
scrapbook: `
h2{font-size:clamp(3rem,6.6vw,5.8rem)}h3{font-size:2rem;line-height:1}
.bar b{font-size:1.9rem}
.sb-l{position:relative;overflow-x:clip;height:clamp(250px,40vh,400px);margin-top:-6px}
.sb-l svg{position:absolute;inset:0;width:100%;height:100%;fill:none;stroke:var(--ink);stroke-width:2;overflow:visible}
.sb-t{position:absolute;width:clamp(150px,18vw,250px);padding:10px 10px 36px;background:#FFFFFF;box-shadow:0 14px 30px rgba(20,40,30,.2);transform-origin:50% 0;animation:sbs 5s ease-in-out infinite alternate;--r1:-3deg;--r2:3deg}
.sb-t::before{content:'';position:absolute;left:50%;top:-14px;width:14px;height:34px;margin-left:-7px;border-radius:4px;background:var(--a);box-shadow:inset 0 -12px 0 rgba(0,0,0,.14)}
.sb-t figure{aspect-ratio:1/1.05;overflow:hidden}.sb-t img,.sb-t video{width:100%;height:100%;object-fit:cover}
.sb-t:nth-of-type(1){left:4vw;top:14%}.sb-t:nth-of-type(2){left:28vw;top:23%;animation-delay:-1.6s;--r1:4deg;--r2:-2deg}.sb-t:nth-of-type(3){right:28vw;top:23%;animation-delay:-3s;--r1:-4deg;--r2:2deg}.sb-t:nth-of-type(4){right:4vw;top:14%;animation-delay:-4.2s}
@keyframes sbs{from{transform:rotate(var(--r1))}to{transform:rotate(var(--r2))}}
.sb-h{text-align:center;padding:clamp(70px,11vh,120px) 24px clamp(50px,8vh,90px)}
.sb-h h1{font-size:min(clamp(4.4rem,13.6vw,13rem),calc(200*var(--vw)/var(--w)));line-height:.78;max-width:12ch;margin:0 auto}
.sb-h p{font-size:clamp(1.15rem,1.5vw,1.36rem);line-height:1.5;max-width:48ch;margin:30px auto 26px;white-space:pre-line}
.sb-h .actions{justify-content:center}.sb-h small{display:block;margin-top:20px;font-size:1rem;font-weight:700}
.stage{--len:320vh;--rest:1;background:var(--s)}
.sb-d>*{--q:clamp(0,calc(.5 + var(--p)*3.9 - var(--i)),1);--u:calc(1 - var(--q));position:absolute;left:50%;top:calc(50% + 30px);width:min(32vw,48vh);margin:calc(min(32vw,48vh)*-.62) 0 0 calc(min(32vw,48vh)*-.5);padding:12px 12px 16px;background:#FFFFFF;color:#1D2A25;box-shadow:0 26px 60px rgba(0,0,0,.42);transform:translate3d(calc(var(--x)*1vw + var(--u)*var(--x)*2.6vw),calc(var(--y)*1vh + var(--u)*var(--y)*5vh),0) rotate(calc(var(--z)*1deg + var(--u)*var(--z)*7deg)) scale(calc(1 + var(--u)*.5));will-change:transform;z-index:calc(1 + var(--i))}
.sb-d figure{aspect-ratio:1/1;overflow:hidden}.sb-d .cap{padding:12px 6px 0;font-weight:700}.sb-d strong{font-family:var(--hf);font-weight:700;font-size:clamp(1.5rem,2.3vw,2.2rem);line-height:.95}
.grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:52px 34px}
.card{background:#FFFFFF;color:#1D2A25;padding:12px 12px 20px;box-shadow:0 12px 28px rgba(20,40,30,.16)}
.card:nth-child(3n+1){rotate:-1.6deg}.card:nth-child(3n+2){rotate:1.1deg}.card:nth-child(3n){rotate:-.5deg}
.card::before{content:'';position:absolute;z-index:2;left:50%;top:-14px;width:92px;height:28px;margin-left:-46px;background:var(--b);opacity:.88;rotate:-3deg}
.card:nth-child(even)::before{background:#8FD0E8;rotate:2deg}
.pic{aspect-ratio:1/1;border-radius:0}.in{padding:16px 6px 0}.in h3{font-size:2rem;line-height:.95}.in .more{display:none}
.heart{top:14px}
.meet{--mb:var(--b);--mi:var(--onb)}
@media(hover:hover){.card{transition:rotate .3s,box-shadow .3s}.card:hover{rotate:0deg;box-shadow:0 22px 44px rgba(20,40,30,.24)}}
@media(max-width:900px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:760px){.sb-l{height:66vw;max-height:330px}.sb-t{width:38vw;padding:7px 7px 24px}.sb-t:nth-of-type(1){left:3vw}.sb-t:nth-of-type(2){left:31vw}.sb-t:nth-of-type(3){right:-8vw;top:16%}.sb-t:nth-of-type(4){display:none}.sb-h{padding:44px 18px 56px}.sb-h h1{font-size:min(25vw,calc(205vw/var(--w)))}
.sb-d>*{width:min(60vw,38svh);margin:calc(min(60vw,38svh)*-.62) 0 0 calc(min(60vw,38svh)*-.5);padding:9px 9px 12px;transform:translate3d(calc(var(--x)*.72vw + var(--u)*var(--x)*5vw),calc(var(--y)*1.28vh + var(--u)*var(--y)*6vh - 3vh),0) rotate(calc(var(--z)*1deg + var(--u)*var(--z)*6deg)) scale(calc(1 + var(--u)*.4))}
.grid{gap:34px 14px}.card{padding:8px 8px 14px}.card::before{width:60px;height:20px;margin-left:-30px;top:-10px}.in h3{font-size:1.5rem}.in{padding:10px 4px 0}}`,

/* Poster: a printed concert poster, a running line, and three columns of photos going up and down. */
poster: `
:root{--av:var(--a);--avi:var(--on);--soft:color-mix(in srgb,currentColor 95%,transparent);--mute:color-mix(in srgb,currentColor 90%,transparent)}
h2{font-size:clamp(2.1rem,5vw,4.4rem)}
.po-h{position:relative;overflow:hidden;min-height:min(calc(100svh - var(--top) - 132px),860px);display:flex;flex-direction:column;justify-content:flex-end;padding:clamp(40px,12vh,120px) ${SIDE} clamp(28px,5vh,52px)}
.po-o{position:absolute;right:max(-40px,calc(50vw - 720px));top:3vh;width:min(58vw,86vh);aspect-ratio:1;border-radius:50%;overflow:hidden;background:var(--bg)}
.po-o::before{content:'';position:absolute;inset:0;z-index:1;border-radius:50%;background:radial-gradient(circle at 34% 30%,rgba(255,225,77,.28),transparent 60%)}
.po-o img,.po-o video{width:100%;height:100%;object-fit:cover;filter:grayscale(1) contrast(1.3);mix-blend-mode:multiply}
.po-h h1{position:relative;font-size:min(clamp(3.2rem,12vw,11.6rem),calc(98*var(--vw)/var(--w)));line-height:.98;text-wrap:initial;max-width:11ch}
.po-r{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:22px 40px;align-items:end;margin-top:clamp(22px,4vh,44px)}
.po-r p{font-size:clamp(1.15rem,1.6vw,1.45rem);line-height:1.45;font-weight:500;max-width:44ch;white-space:pre-line}
.po-t{overflow:hidden;background:var(--a);color:var(--on);font-family:var(--hf);font-size:1.25rem;line-height:1;white-space:nowrap}
.po-t div{display:inline-flex;animation:pot 26s linear infinite}.po-t span{padding:20px 26px}.po-t span::after{content:'\\2605';margin-inline-start:52px}
@keyframes pot{to{transform:translateX(-50%)}}
.stage{--len:270vh;--rest:.4;background:var(--s);color:var(--si)}
.po-c{position:absolute;inset:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;padding:0 18px}
.po-c>div{display:grid;gap:18px;align-content:start;will-change:transform;--t:calc(4*(56vh + 18px) - 100vh - 18px)}
.po-c>div:nth-child(odd){transform:translateY(calc(var(--p)*var(--t)*-1))}.po-c>div:nth-child(even){transform:translateY(calc((var(--p) - 1)*var(--t)))}
.po-c a,.po-c>div>div{position:relative;height:56vh;overflow:hidden;display:block}
.po-c .cap{position:absolute;inset:auto 0 0;padding:70px 20px 18px;color:#FFF6EC;background:linear-gradient(transparent,rgba(22,4,4,.9));font-weight:700}
.po-c strong{font-family:var(--hf);font-weight:400;font-size:clamp(1.1rem,1.9vw,1.9rem);line-height:1.05}
.grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:26px}
.card{--cut:42%;display:grid;grid-template-columns:var(--cut) minmax(0,1fr);background:#FFF6EC;color:#160404}
.card::before,.card::after{content:'';position:absolute;z-index:2;left:var(--cut);width:30px;height:30px;margin-left:-15px;border-radius:50%;background:var(--bg)}
.card::before{top:-15px}.card::after{bottom:-15px}
.pic{aspect-ratio:1/1.1}.in{padding:26px 24px 22px 30px;grid-template-columns:minmax(0,1fr);align-content:space-between;gap:10px;border-inline-start:3px dashed var(--bg)}
.in h3{font-size:clamp(1.15rem,1.7vw,1.6rem);line-height:1.12}.in p{color:#4B2A26}.in .tag{order:4;font-family:var(--hf);font-weight:400;font-size:clamp(1.7rem,2.6vw,2.5rem);line-height:1;color:#BE1712;white-space:normal}.in .tag s{display:inline-block;font:500 1.05rem/1.2 var(--bf);color:#4B2A26}.bar b{font-size:1.16rem}.in .more{display:none}
.grid.list .in{border:0}.grid.list .card::before,.grid.list .card::after{display:none}
.meet{--mb:var(--a);--mi:var(--on);--soft:currentColor;--mute:currentColor}
@media(hover:hover){.card{transition:rotate .25s}.card:hover{rotate:-1deg}}
@media(max-width:900px){.po-r{grid-template-columns:minmax(0,1fr)}.grid{grid-template-columns:minmax(0,1fr)}}
@media(max-width:760px){.po-h{min-height:calc(100svh - 120px);padding:52vw 18px 30px}.po-o{width:104vw;right:-26vw;top:-6vw}.po-h h1{font-size:min(17vw,calc(116vw/var(--w)))}.po-t{font-size:1rem}.po-t span{padding:16px 18px}.po-c{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;padding:0 10px}.po-c>div{gap:10px;--t:calc(4*(46vh + 10px) - 100vh - 10px)}.po-c>div:nth-child(3){display:none}.po-c a,.po-c>div>div{height:46vh}.po-c .cap{padding:50px 12px 12px}.card{--cut:40%}.in{padding:18px 14px 16px 20px}.pic{aspect-ratio:auto;min-height:190px}.grid{gap:16px}}`,

/* Orchard: leaf shapes; four photos open like the petals of a flower. */
orchard: `
.or-h{padding:clamp(34px,6vh,70px) ${SIDE} clamp(50px,8vh,100px);display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:clamp(30px,5vw,80px);align-items:center}
.or-h h1{font-size:min(clamp(3.2rem,8.8vw,8.6rem),calc(58*var(--vw)/var(--w)))}
.or-h p{font-size:clamp(1.15rem,1.5vw,1.36rem);line-height:1.55;margin:24px 0 28px;max-width:44ch;white-space:pre-line}
.or-h small{display:block;margin-top:20px;font-size:1.02rem;font-weight:700}
.or-l{position:relative;height:min(70vh,640px)}
.or-l>div{position:absolute;overflow:hidden;transform-origin:0 100%;animation:orl 7s ease-in-out infinite alternate}
.or-l>div:nth-child(1){inset:0 0 12% 14%;border-radius:62% 0 62% 0}
.or-l>div:nth-child(2){left:0;bottom:0;width:46%;height:44%;border-radius:0 62% 0 62%;border:10px solid var(--bg);transform-origin:100% 100%;animation-delay:-3s;animation-direction:alternate-reverse}
.or-l img,.or-l video{width:100%;height:100%;object-fit:cover}
@keyframes orl{from{transform:rotate(-1.2deg)}to{transform:rotate(1.4deg)}}
.stage{--len:280vh;--rest:1;background:var(--s);color:var(--si)}
.or-f{position:absolute;inset:0;--pw:min(43vw,64vh);--pz:40.5vh;transform:rotate(calc((1 - min(1,var(--p)*1.2))*-26deg));will-change:transform}
.or-f>a,.or-f>div{--q:clamp(0,calc(.62 + var(--p)*3 - var(--i)*.72),1);position:absolute;left:50%;top:calc(50% + 32px);width:var(--pw);height:var(--pz);overflow:hidden;transform:rotate(calc((1 - var(--q))*-100deg)) scale(calc(.12 + var(--q)*.88));will-change:transform}
.or-f>:nth-child(1){margin:calc(var(--pz)*-1 - 5px) 0 0 5px;border-radius:92% 0 92% 0;transform-origin:0 100%}
.or-f>:nth-child(2){margin:5px 0 0 5px;border-radius:0 92% 0 92%;transform-origin:0 0}
.or-f>:nth-child(3){margin:5px 0 0 calc(var(--pw)*-1 - 5px);border-radius:92% 0 92% 0;transform-origin:100% 0}
.or-f>:nth-child(4){margin:calc(var(--pz)*-1 - 5px) 0 0 calc(var(--pw)*-1 - 5px);border-radius:0 92% 0 92%;transform-origin:100% 100%}
.or-f .cap{position:absolute;left:50%;top:50%;translate:-50% -50%;width:max-content;max-width:76%;justify-content:center;text-align:center;padding:12px 20px;border-radius:4px 18px;background:var(--si);color:var(--s);font-weight:700;opacity:calc((var(--p) - .72)*6)}
.or-f strong{font-family:var(--hf);font-size:clamp(1.05rem,1.6vw,1.5rem);line-height:1.1}
.grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:48px 32px}
.pic{aspect-ratio:1/1;border-radius:46% 0 46% 0}.card:nth-child(even) .pic{border-radius:0 46% 0 46%}
.in{padding:18px 6px 0}.in h3{font-size:1.72rem}.heart{top:auto;bottom:10px;inset-inline-end:auto;inset-inline-start:50%;margin-inline-start:-22px}
.go-stock-badge{top:auto;bottom:18px;inset-inline-start:auto;inset-inline-end:14px}
.meet{--mb:var(--b);--mi:var(--onb)}
@media(max-width:900px){.or-h{grid-template-columns:minmax(0,1fr)}.or-l{height:min(76vw,480px)}.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:760px){.or-h{padding:22px 18px 54px}.or-l{order:-1;height:74vw}.or-h h1{font-size:min(16.5vw,calc(128vw/var(--w)))}.or-f{--pw:46vw;--pz:36svh}.or-f .cap{padding:9px 12px;max-width:84%}.grid{gap:30px 14px}.in h3{font-size:1.22rem}.go-stock-badge{display:none}.go-stock-badge.is-out{display:block}}`,

/* Vitrine: the best offers stand on a shelf, then a round display turns in front of you. */
vitrine: `
.vi-h{padding:clamp(30px,6vh,72px) ${SIDE} 0;display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:24px clamp(30px,6vw,90px);align-items:end}
.vi-h h1{font-size:min(clamp(3rem,8.4vw,8.2rem),calc(82*var(--vw)/var(--w)))}
.vi-h p{font-size:clamp(1.12rem,1.4vw,1.28rem);line-height:1.5;margin-bottom:22px;white-space:pre-line}
.vi-s{display:grid;grid-template-columns:1.25fr .9fr 1.1fr .8fr;align-items:end;padding:clamp(28px,5vh,54px) ${SIDE} clamp(40px,7vh,80px)}
.vi-s>*{display:grid;text-decoration:none;color:inherit;min-width:0}
.vi-s figure{height:calc(var(--h)*1vh);max-height:calc(var(--h)*9px);margin:0 clamp(8px,1.4vw,20px);border-radius:20px 20px 0 0;overflow:hidden;background:var(--panel)}
.vi-s img,.vi-s video{width:100%;height:100%;object-fit:cover}
.vi-s .tg{height:108px;border-top:12px solid var(--ink);padding:0 clamp(8px,1.4vw,20px)}
.vi-s .tg span{display:grid;gap:2px;width:fit-content;max-width:100%;padding:13px 18px 14px;background:var(--panel);border-radius:0 0 14px 14px;box-shadow:0 12px 24px rgba(8,49,42,.12);font-weight:600;line-height:1.25}
.vi-s .tg b{font-size:1.28rem}
.stage{--len:320vh;--rest:0;background:var(--s);color:var(--si)}
.vi-w{position:absolute;inset:0;perspective:1500px;perspective-origin:50% 38%;--pw:min(44vw,58vh);--rr:calc(var(--pw)*1.32)}
.vi-g{position:absolute;left:50%;top:calc(50% + 34px);transform-style:preserve-3d;transform:translateZ(calc(var(--rr)*-1)) rotateX(-5deg) rotateY(calc(var(--p)*-315deg));will-change:transform}
.vi-g>*{position:absolute;width:var(--pw);height:calc(var(--pw)*1.22);margin:calc(var(--pw)*-.61) 0 0 calc(var(--pw)*-.5);border-radius:20px;overflow:hidden;background:var(--panel);color:var(--ink);display:grid;grid-template-rows:minmax(0,1fr) auto;transform:rotateY(calc(var(--i)*45deg)) translateZ(var(--rr));backface-visibility:hidden}
.vi-g figure{overflow:hidden}.vi-g .cap{padding:14px 18px;font-weight:700}.vi-g strong{font-size:1.16rem;line-height:1.15}
.grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}
.card{background:var(--panel);border-radius:20px;padding:10px 10px 16px}
.pic{aspect-ratio:1/1;border-radius:13px}.in{padding:14px 8px 0;grid-template-columns:minmax(0,1fr);gap:7px}.in h3{font-size:1.16rem;letter-spacing:-.03em;line-height:1.2}.in p{font-size:.96rem;-webkit-line-clamp:2}
.in .tag{justify-self:start;padding:6px 12px;border-radius:9px;background:var(--a);color:var(--on);font-size:1.05rem;order:3}.in .more{display:none}
.meet{--mb:var(--a);--mi:var(--on);--soft:currentColor;--mute:currentColor}
@media(hover:hover){.card{transition:transform .3s cubic-bezier(.2,.7,.2,1)}.card:hover{transform:translateY(-8px)}}
@media(max-width:1000px){.grid{grid-template-columns:repeat(3,minmax(0,1fr))}.vi-h{grid-template-columns:minmax(0,1fr)}}
@media(max-width:760px){.vi-h{padding:26px 18px 0}.vi-h h1{font-size:min(15.5vw,calc(122vw/var(--w)))}.vi-s{grid-template-columns:1.15fr .9fr;padding:28px 18px 46px;row-gap:26px}.vi-s figure{height:calc(var(--h)*.62vh);margin-inline:7px}.vi-s .tg{padding-inline:7px}.vi-s .tg span{padding:10px 12px;font-size:.95rem}.vi-w{--pw:min(70vw,40svh)}.vi-g>*{height:calc(var(--pw)*1.62);margin-top:calc(var(--pw)*-.84)}.grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.card{padding:7px 7px 13px;border-radius:17px}.pic{border-radius:11px}.in{padding:10px 6px 0}.in h3{font-size:1.04rem}}`,

/* Storybook: sky, hills and balloons; the photos stand up from an open book. */
storybook: `
.st-h{position:relative;overflow:hidden;min-height:min(calc(100svh - var(--top) - 68px),880px);padding:clamp(36px,8vh,90px) ${SIDE} 190px;display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:30px;align-items:center;background:linear-gradient(#BFE8FF,#E9F7FF 78%)}
.st-h>.tx{position:relative;z-index:4}
.st-h h1{font-size:min(clamp(3rem,8.2vw,7.8rem),calc(60*var(--vw)/var(--w)))}
.st-h p{font-size:clamp(1.15rem,1.5vw,1.36rem);line-height:1.5;margin:22px 0 26px;max-width:42ch;white-space:pre-line}
.st-h i{position:absolute;display:block}
.st-h .sun{right:38%;top:7%;width:min(13vw,150px);aspect-ratio:1;border-radius:50%;background:#FFCB2E}
.st-h .cl{width:190px;height:54px;border-radius:99px;background:#FFFFFF;animation:stc 34s linear infinite alternate}.st-h .cl::before{content:'';position:absolute;left:34px;top:-34px;width:78px;height:78px;border-radius:50%;background:#FFFFFF}.st-h .cl::after{content:'';position:absolute;left:92px;top:-20px;width:56px;height:56px;border-radius:50%;background:#FFFFFF}
.st-h .c1{left:-60px;top:13%}.st-h .c2{right:4%;top:44%;scale:.7;animation-duration:46s;animation-direction:alternate-reverse}
@keyframes stc{to{transform:translateX(22vw)}}
.st-h .h1,.st-h .h2,.st-h .h3{bottom:-190px;height:360px;border-radius:50%}
.st-h .h1{left:-14%;width:78%;background:#7CCB6E}.st-h .h2{right:-16%;width:86%;height:330px;background:#4BAA5C}.st-h .h3{left:10%;width:84%;height:260px;background:#1D7A4B}
.st-b{position:relative;z-index:3;height:min(62vh,560px)}
.st-b>div{position:absolute;animation:stb 6s ease-in-out infinite alternate}
.st-b figure{aspect-ratio:1;border-radius:50% 50% 46% 46%;overflow:hidden;border:8px solid #FFFFFF}
.st-b img,.st-b video{width:100%;height:100%;object-fit:cover}
.st-b>div::after{content:'';display:block;width:24%;aspect-ratio:1.2;margin:0 auto;border-radius:3px 3px 10px 10px;background:linear-gradient(#10214B,#10214B) 12% 0/2px 46% no-repeat,linear-gradient(#10214B,#10214B) 88% 0/2px 46% no-repeat,linear-gradient(#B8652A,#B8652A) 0 100%/100% 56% no-repeat}
.st-b>div:nth-child(1){right:4%;top:0;width:min(66%,370px)}.st-b>div:nth-child(2){left:0;bottom:2%;width:31%;animation-delay:-2.4s}.st-b>div:nth-child(3){right:-3%;bottom:-5%;width:25%;animation-delay:-4s}
.st-b>div:nth-child(2) figure{border-color:#FFCB2E}.st-b>div:nth-child(3) figure{border-color:#FF8478}
@keyframes stb{to{transform:translateY(-20px) rotate(2deg)}}
.stage{--len:320vh;--rest:1;background:#17673F;color:#FFFFFF}
.st-p{position:absolute;inset:0;perspective:1500px;perspective-origin:50% 12%;overflow:hidden}
.st-p::before{content:'';position:absolute;left:2vw;right:2vw;bottom:-3vh;height:76vh;transform:rotateX(58deg);transform-origin:50% 100%;border-radius:30px;background:linear-gradient(90deg,transparent calc(50% - 3px),rgba(16,33,75,.16) calc(50% - 3px) calc(50% + 3px),transparent calc(50% + 3px)),#FFF8E8;box-shadow:0 0 0 16px #10214B}
.st-p>*{--q:clamp(0,calc(.75 + var(--p)*3.5 - var(--i)*.95),1);position:absolute;left:calc(50% + var(--x)*1vw);bottom:calc(var(--y)*1vh);width:calc(var(--z)*min(1vw,1.5vh));transform-origin:50% 100%;transform:translateX(-50%) rotateX(calc((1 - var(--q))*86deg));backface-visibility:hidden;will-change:transform;opacity:min(1,calc(var(--q)*8));z-index:calc(1 + var(--i))}
.st-p figure{aspect-ratio:1/1.02;border:9px solid #FFFFFF;border-bottom:0;border-radius:30px 30px 0 0;overflow:hidden;box-shadow:0 -4px 34px rgba(8,40,24,.3)}
.st-p .cap{padding:11px 16px;background:#FFFFFF;color:#10214B;font-weight:700}.st-p strong{font-family:var(--hf);font-size:clamp(1.02rem,1.5vw,1.4rem);line-height:1.1}
.grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:34px 28px}
.card{background:var(--panel);border-radius:26px;padding:16px 16px 22px}
.pic{aspect-ratio:1/1;border-radius:58% 42% 46% 54%/48% 56% 44% 52%}.card:nth-child(even) .pic{border-radius:44% 56% 57% 43%/54% 45% 55% 46%}
.card:nth-child(4n+1){background:#FFE48D}.card:nth-child(4n+2){background:#FFC9C2}.card:nth-child(4n+3){background:#C9F0D2}.card{color:#10214B}
.in{padding:18px 6px 0}.in h3{font-size:1.5rem}.heart{top:4px;inset-inline-end:4px}
.meet{--mb:var(--a);--mi:var(--on);--soft:currentColor;--mute:currentColor}
@media(hover:hover){.card{transition:transform .3s}.card:hover{transform:rotate(-1deg) translateY(-5px)}}
@media(max-width:900px){.st-h{grid-template-columns:minmax(0,1fr);padding-bottom:150px}.st-b{height:min(84vw,460px);order:-1}.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.st-h .sun{right:auto;left:8%;top:5%}.st-h .c2{top:22%}}
@media(max-width:760px){.st-h{padding:20px 18px 120px;gap:8px}.st-b{height:82vw}.st-b>div:nth-child(1){right:8%;width:64%}.st-h h1{font-size:min(15.5vw,calc(122vw/var(--w)))}.st-h .h1,.st-h .h2,.st-h .h3{bottom:-230px}.st-p>*{width:calc(var(--z)*min(1.75vw,1.1svh));left:calc(50% + var(--x)*.62vw);bottom:calc(var(--y)*1svh + 5svh)}.grid{gap:14px}.card{border-radius:20px;padding:9px 9px 15px}.in{padding:12px 4px 0}.in h3{font-size:1.14rem}}`
};

// Opening screen + scroll scene. c: name, story, line, hours, actions, pics[4], offers, count
const OPEN = ({ esc, eur, media, cap, open, shut }) => {
  const under = (c) => { const t = [c.line, c.hours].filter(Boolean).map(esc).join('<br>'); return t ? `<small>${t}</small>` : ''; };
  const scene = (c, inner, style = '') => `<section class="stage" data-sc${style ? ` style="${style}"` : ''}><div class="stick-in">${inner}</div></section>`;
  const note = (m, cls) => (m.title ? `${open(m, '', cls)}<strong>${esc(m.title)}</strong>${m.price ? `<b>${eur(m.price)}</b>` : ''}${shut(m)}` : '');
  const wave = 'M0 60C120 100 240 100 360 60S600 20 720 60 960 100 1080 60 1320 20 1440 60';
  return {
    coast: (c) => `<section class="co-p">${media(c.pics[0], '', true)}<svg class="co-w" viewBox="0 0 2880 120" preserveAspectRatio="none" aria-hidden="true"><path d="${wave}s240 40 360 0 240-40 360 0 240 40 360 0 240-40 360 0V120H0Z"/></svg></section><section class="co-h"><h1>${esc(c.name)}</h1><div><p>${esc(c.story)}</p>${c.actions}${under(c)}</div></section>`
      + scene(c, `<div class="co-b">${media(c.pics[2])}</div>${note(c.pics[2], 'co-c')}<div class="co-s" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<div style="--i:${i}">${media(c.pics[1])}</div>`).join('')}</div>`),
    velvet: (c) => `<section class="ve-h"><h1>${esc(c.name)}</h1><div class="ve-o"><div>${media(c.pics[0], '', true)}</div></div><div class="tx"><p>${esc(c.story)}</p>${c.actions}${under(c)}</div></section>`
      + scene(c, `<div class="ve-s l" aria-hidden="true">${media(c.pics[2])}</div><div class="ve-s r" aria-hidden="true">${media(c.pics[3])}</div><div class="ve-i">${media(c.pics[1])}</div>${c.pics[1].title ? `${open(c.pics[1], '', 've-c')}<strong>${esc(c.pics[1].title)}</strong>${c.pics[1].price ? `<span>${eur(c.pics[1].price)}</span>` : ''}${shut(c.pics[1])}` : ''}`),
    blueprint: (c) => { const D = [[-26, -30, -14], [3, -46, 8], [28, -24, 16], [-30, 26, 12], [-4, 44, -9], [25, 32, -15]], at = (i) => `--c:${i % 3};--r0:${i > 2 ? 1 : 0}`;
      return `<section class="bp-h"><div>${c.line ? `<div class="bp-d">${esc(c.line)}</div>` : ''}<h1>${esc(c.name)}</h1><p>${esc(c.story)}</p>${c.actions}</div><div><div class="bp-f">${media(c.pics[0], '', true)}</div>${c.hours ? `<div class="bp-d" style="margin-top:34px">${esc(c.hours)}</div>` : ''}</div></section>`
        + scene(c, `<div class="bp-a" aria-hidden="true">${D.map((d, i) => `<i style="${at(i)}"></i>`).join('')}${D.map((d, i) => `<div style="${at(i)};--dx:${d[0]};--dy:${d[1]};--dr:${d[2]}">${media(c.pics[1])}</div>`).join('')}</div>${note(c.pics[1], 'bp-c')}`); },
    scrapbook: (c) => `<section class="sb-l" aria-hidden="true"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path vector-effect="non-scaling-stroke" d="M-2 4Q50 40 102 4"/></svg>${c.pics.slice(0, 4).map((m) => `<div class="sb-t"><figure>${media(m, '', true)}</figure></div>`).join('')}</section><section class="sb-h"><h1>${esc(c.name)}</h1><p>${esc(c.story)}</p>${c.actions}${under(c)}</section>`
      + scene(c, `<div class="sb-d">${c.pics.slice(0, 4).map((m, i) => `${open(m, `--i:${i};--x:${[-23, 21, -15, 26][i]};--y:${[-12, -15, 13, 14][i]};--z:${[-6, 5, 4, -5][i]}`)}<figure>${media(m)}</figure>${cap(m)}${shut(m)}`).join('')}</div>`),
    poster: (c) => { const t = [c.line, c.hours, c.count ? c.count + ' offers' : '', c.name].filter(Boolean).map((x) => `<span>${esc(x)}</span>`).join(''), p = c.pics, col = (a) => `<div>${a.map((i) => p[i % p.length]).map((m) => `${open(m)}${media(m)}${cap(m)}${shut(m)}`).join('')}</div>`;
      return `<section class="po-h"><div class="po-o" aria-hidden="true">${media(p[0], '', true)}</div><h1>${esc(c.name)}</h1><div class="po-r"><p>${esc(c.story)}</p>${c.actions}</div></section><section class="po-t" aria-label="${esc([c.line, c.hours].filter(Boolean).join(', '))}"><div aria-hidden="true">${t}${t}${t}${t}</div></section>`
        + scene(c, `<div class="po-c">${col([1, 2, 3, 0])}${col([3, 0, 1, 2])}${col([2, 1, 0, 3])}</div>`); },
    orchard: (c) => `<section class="or-h"><div><h1>${esc(c.name)}</h1><p>${esc(c.story)}</p>${c.actions}${under(c)}</div><div class="or-l" aria-hidden="true"><div>${media(c.pics[0], '', true)}</div><div>${media(c.pics[1], '', true)}</div></div></section>`
      + scene(c, `<div class="or-f">${c.pics.slice(0, 4).map((m, i) => `${open(m, '--i:' + i)}${media(m)}${cap(m)}${shut(m)}`).join('')}</div>`),
    vitrine: (c) => `<section class="vi-h"><h1>${esc(c.name)}</h1><div><p>${esc(c.story)}</p>${c.actions}</div></section><section class="vi-s">${c.pics.slice(0, 4).map((m, i) => `${open(m, '--h:' + [44, 34, 39, 30][i])}<figure>${media(m, '', true)}</figure><div class="tg">${m.title ? `<span>${esc(m.title)}${m.price ? `<b>${eur(m.price)}</b>` : ''}</span>` : ''}</div>${shut(m)}`).join('')}</section>`
      + scene(c, `<div class="vi-w"><div class="vi-g">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const m = c.pics[i % c.pics.length]; return `${open(m, '--i:' + i)}<figure>${media(m)}</figure>${cap(m)}${shut(m)}`; }).join('')}</div></div>`),
    storybook: (c) => `<section class="st-h"><i class="sun"></i><i class="cl c1"></i><i class="cl c2"></i><i class="h1"></i><i class="h2"></i><i class="h3"></i><div class="tx"><h1>${esc(c.name)}</h1><p>${esc(c.story)}</p>${c.actions}</div><div class="st-b" aria-hidden="true">${c.pics.slice(0, 3).map((m) => `<div><figure>${media(m, '', true)}</figure></div>`).join('')}</div></section>`
      + scene(c, `<div class="st-p">${[3, 0, 2, 1].map((n, i) => { const m = c.pics[n] || c.pics[0]; return `${open(m, `--i:${i};--x:${[-20, 21, -31, 6][i]};--y:${[37, 34, 9, 5][i]};--z:${[25, 27, 32, 35][i]}`)}<figure>${media(m)}</figure>${cap(m)}${shut(m)}`; }).join('')}</div>`)
  };
};
module.exports = { LOOKS, CSS, OPEN, BAR: { poster: 'bg' } };
