(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=e=>Math.round(e*60),t=[`P`,`1F`,`2F`,`3F`,`4F`,`R`],n=e=>e*3,r=.0625,i=1.3,a=1.5,o=1.5,s=.9,c=.3,l=1.25,u=1.45,d=2*l/324,f=.26,p=1.1,m=.45,h=.25,g=.125,_=e(2),v=e(1),y=e(1.5),b=.0625,x=.9,S=2.4,C=.35,w=e(2),T=e(3),E=e(.5),D=.045,O=1.55,k=.85,A=.03,j=e(5),ee=e(4),M=e(.5),te=e(2),ne=e(2.5),re=e(1),ie=e(.4),ae=e(2),oe=.1,se=e(10),ce=e(10),le=e(3),ue=e(20),de=e(5),fe=e(15),pe=e(60),me=e(150),he=e(20),ge=e(80),_e=e(.75),ve=e(.45),ye=.3,be=e(1),xe=e(1.5),Se=.028,Ce=.024,we=e(3),Te=e(10),N={spy:100,stylishKill:300,package:500,powerup:50,clear:1e3,timePerSecond:10,timeLimitSeconds:300,coin:50,walker:-200,cop:-500,joke:1};function Ee(e){if(e.screen===`title`)return`title`;if(e.screen!==`play`)return null;if(e.scene===`store`&&e.store)return e.store.booth?`bonus`:e.store.id;let t=e.mall.agent;return t.mode===`dying`?null:t.inCar||t.onRoof?`elevator`:e.alarm?`alarm`:`mall`}function De(e){if(e.screen!==`play`||e.scene!==`mall`||e.overlay)return!1;let t=e.mall.agent.inCar??e.mall.agent.onRoof;return!!t&&e.mall.cars.some(e=>e.id===t&&e.moving)}var P=(e,t,n=.18,r={})=>({voice:`pulse`,freq:e,length:t,volume:n,duty:.25,...r}),F=(e,t,n=.3,r={})=>({voice:`triangle`,freq:e,length:t,volume:n,...r}),Oe=(e,t,n=.2,r={})=>({voice:`noise`,freq:e,length:t,volume:n,hold:.2,...r}),I=(e,t,n,r=.16,i=.25)=>e.map((e,a)=>P(e,n,r,{at:a*t,duty:i})),L={shot:[P(950,.09,.14,{to:180}),Oe(9e3,.05,.1)],enemyShot:[P(420,.13,.13,{to:90,duty:.125}),Oe(4e3,.07,.1)],jump:[P(220,.16,.12,{to:620,duty:.5})],land:[F(120,.07,.35,{to:60}),Oe(900,.05,.12)],ding:[F(1318.5,.6,.28,{hold:.05}),P(2637,.35,.05,{hold:.02,duty:.5})],crush:[Oe(700,.38,.35,{to:150}),F(110,.3,.45,{to:35})],lamp:[P(1500,.35,.1,{to:260,duty:.125})],glass:[Oe(15e3,.09,.25),Oe(11e3,.14,.18,{at:.07}),P(3100,.08,.07,{at:.03}),P(2500,.1,.06,{at:.12}),Oe(13e3,.18,.1,{at:.17})],tick:[P(1760,.025,.08,{duty:.5})],powerup:I([392,523,659,784,1047,1319],.045,.07),hurt:[Oe(2500,.12,.22),P(300,.18,.14,{to:80})],death:[...I([659,622,587,554,523,392],.09,.11,.17,.5),F(196,.45,.35,{at:.55,to:55})],door:[F(180,.08,.35,{to:90}),F(240,.1,.3,{at:.09,to:130})],blip:[P(880,.045,.11,{duty:.5})],whistle:[P(2350,.18,.11,{vibrato:32,hold:.9}),P(2350,.34,.12,{at:.23,vibrato:32,hold:.9})],ping:[P(2794,.09,.09,{duty:.125,hold:.05}),P(4186,.14,.05,{at:.01,duty:.125,hold:.02})],coin:[P(988,.06,.13,{duty:.5}),P(1319,.22,.13,{at:.055,duty:.5,hold:.2})],zip:[Oe(3e3,.55,.1,{to:11e3,hold:.8}),P(260,.55,.05,{to:780,duty:.125,hold:.8})],thud:[F(95,.16,.55,{to:40}),Oe(600,.1,.22)],chime:[F(784,.4,.22,{hold:.2}),F(659,.4,.22,{at:.24,hold:.2}),F(523,.65,.24,{at:.48,hold:.2})],smoke:[Oe(1800,.45,.2,{to:300,hold:.35})],shriek:[P(900,.16,.16,{to:1900,vibrato:24}),P(1900,.3,.15,{at:.15,to:700,vibrato:18})],buzzer:[P(110,.42,.2,{duty:.5,hold:.95}),P(117,.42,.16,{duty:.5,hold:.95})],pause:I([988,740,988],.06,.07,.12,.5),beep:[P(1175,.13,.16,{duty:.5,hold:.8})],splash:[Oe(5200,.3,.14,{to:1500,hold:.3})],extraLife:I([659,784,1319,1047,1175,1568],.085,.1),shutter:[Oe(420,3.8,.13,{to:330,hold:.92}),F(55,3.8,.2,{hold:.92})],shutterClick:[Oe(2200,.03,.1)],konami:I([523,659,784,1047,784,1047,1319,1568],.06,.09,.17)},ke={C:0,D:2,E:4,F:5,G:7,A:9,B:11};function Ae(e){let t=/^([A-G])([#b]?)(\d)$/.exec(e);if(!t)throw Error(`bad note ${e}`);return ke[t[1]]+(t[2]===`#`?1:t[2]===`b`?-1:0)+(Number(t[3])+1)*12}function je(e){let t=[],n=0;for(let r of e.split(/[\s|]+/).filter(Boolean)){let[e,i]=r.split(`:`),a=i?Number(i):1;if(!(a>0))throw Error(`bad length in ${r}`);e!==`r`&&t.push({step:n,length:a,note:e===`k`||e===`s`||e===`h`||e===`c`?e:Ae(e)}),n+=a}return{events:t,length:n}}var Me=(e,t)=>Array(t).fill(e).join(` `),Ne=(e,t)=>t.map(t=>{let n=`${t.slice(0,-1)}${Number(t.slice(-1))+1}`;return e.replaceAll(`@`,t).replaceAll(`^`,n)}).join(` `),Pe=(e,t,n=1)=>e.map(e=>{let r=e.split(`,`);return t.map(e=>`${r[e]}:${n}`).join(` `)}).join(` `),Fe={title:{bpm:126,grid:4,volume:.9,duty:[.25,.5],p1:`G4:2 C5:2 E5:2 G5:6 E5:2 G5:2 A5:6 G5:2 F5:4 E5:4 D5:2 E5:2 F5:2 A5:6 G5:2 F5:2 G5:12 r:4 G4:2 C5:2 E5:2 G5:6 A5:2 B5:2 C6:6 B5:2 A5:4 F5:4 E5:2 F5:2 G5:4 D5:4 B4:4 C5:12 r:4`,p2:Pe([`E4,G4,C5`,`F4,A4,C5`,`F4,A4,D5`,`G4,B4,D5`,`E4,G4,C5`,`F4,A4,C5`,`G4,B4,D5`,`E4,G4,C5`],[0,1,2,1,0,1,2,1],2),tri:Ne(`@:3 @:1 ^:2 @:2 @:3 @:1 ^:2 @:2`,[`C3`,`F2`,`D3`,`G2`,`C3`,`F2`,`G2`,`C3`]),noise:Me(`k:2 h:2 s:2 h:2 k:2 k:2 s:2 h:1 h:1`,8)},mall:{bpm:62,grid:2,volume:.34,duty:[.125,.5],hold:[.5,1],p1:`r:8 r:6 E6:2 r:8 r:8 r:4 B5:1 r:3 r:8 r:8 r:2 G5:2 r:4`,p2:`E4:8 G4:8 D4:8 F#4:8 C4:8 E4:8 B3:8 D4:8`,tri:`C3:8 r:8 B2:8 r:8 A2:8 r:8 G2:8 r:4 B2:4`,noise:`r:64`},alarm:{bpm:160,grid:4,volume:.8,duty:[.25,.125],p1:[Me(`E5:4 A#5:4`,4),`B4:2 r:2 B4:1 B4:1 D5:2 E5:4 r:4`,`G5:2 r:2 F#5:2 r:2 F5:4 E5:4`,Me(`B5:4 F5:4`,2),`E5:2 D#5:2 D5:2 C#5:2 C5:2 B4:2 A#4:2 A4:2`,Me(`E5:4 A#5:4`,4)].join(` `),p2:Me(`r:2 E4:1 r:1 r:2 G4:1 r:1 r:2 F#4:1 r:1 r:2 F4:1 r:1`,8),tri:Ne(`@:2 @:2 ^:2 @:2 @:1 @:1 ^:2 @:2 ^:2`,[`E2`,`E2`,`E2`,`G2`,`E2`,`C3`,`B2`,`A#2`]),noise:Me(`k:2 h:1 h:1 s:2 h:1 k:1 k:2 h:2 s:2 h:1 h:1`,8)},elevator:{bpm:94,grid:4,volume:.55,duty:[.5,.5],hold:[.85,.5],p1:`r:2 G4:3 C5:3 E5:4 D5:4 C5:6 A4:2 r:2 C5:6 r:2 D5:3 F5:3 A5:4 G5:4 F5:3 E5:3 D5:6 r:4`,p2:`r:3 E4:2 r:3 G4:2 r:6 r:3 F4:2 r:3 A4:2 r:6 r:3 F4:2 r:3 A4:2 r:6 r:3 F4:2 r:3 B4:2 r:6`,tri:Ne(`@:6 ^:2 @:6 ^:2`,[`C3`,`A2`,`D3`,`G2`]),noise:Me(`h:3 h:1 r:2 h:2`,8)},forever:{bpm:118,grid:4,volume:.75,duty:[.25,.125],p1:`E5:2 r:1 E5:1 G5:2 A5:2 r:2 G5:2 E5:2 D5:2 E5:3 D5:1 C5:2 A4:6 r:4 C5:2 r:1 C5:1 D5:2 E5:2 r:2 G5:2 A5:2 C6:2 B5:3 A5:1 G5:2 E5:6 r:4`,p2:Me(`r:2 C5:1 r:3 C5:1 r:1 r:2 E5:1 r:3 E5:1 r:1`,4),tri:Ne(`@:2 ^:2 @:2 ^:2 @:2 ^:2 @:2 ^:2`,[`A2`,`F2`,`D2`,`E2`]),noise:Me(`k:2 h:2 s:2 h:2 k:2 h:2 s:2 h:1 h:1`,4)},radio:{bpm:134,grid:4,volume:.65,duty:[.125,.25],p1:[Pe([`A4,C5,E5`,`G4,B4,D5`,`F4,A4,C5`,`E4,G#4,B4`],[0,1,2,1,2,0,1,2,0,1,2,1,2,1,0,1]),Pe([`A5,E5,C5`,`B5,G5,D5`,`C6,A5,F5`,`B5,G#5,E5`],[0,2,1,2,0,2,1,2,0,1,2,1,0,1,2,0])].join(` `),p2:Me(`r:4 E5:2 r:6 D5:2 r:2 r:4 C5:2 r:6 B4:2 r:2`,4),tri:Ne(`@:4 r:2 @:2 ^:4 r:4`,[`A2`,`G2`,`F2`,`E2`,`A2`,`G2`,`F2`,`E2`]),noise:Me(`h:1 h:1 r:1 h:1 s:2 h:2 h:1 h:1 r:1 h:1 s:2 r:2`,8)},kgb:{bpm:152,grid:2,volume:.65,duty:[.125,.125],hold:[.55,.35],p1:`D5:2 F5:2 A5:2 G5:4 F5:1 E5:1 F5:2 E5:2 D5:2 C#5:4 A4:2 D5:2 F5:2 A5:2 A#5:4 A5:1 G5:1 A5:2 E5:2 C#5:2 D5:6 F5:2 A5:2 C6:2 A#5:4 G5:2 E5:2 G5:2 A#5:2 A5:4 F5:2 G5:2 A#5:2 D6:2 C#6:4 A5:2 E5:2 G5:2 C#5:2 D5:4 r:2`,p2:Me(`r:2 A4:2 A4:2 r:2 A#4:2 A#4:2 r:2 A4:2 A4:2 r:2 G4:2 G4:2`,4),tri:Ne(`@:2 r:4`,[`D3`,`G2`,`D3`,`A2`,`D3`,`G2`,`A2`,`D3`,`F2`,`G2`,`C3`,`F2`,`G2`,`A2`,`A2`,`D3`]),noise:`r:96`},hotspy:{bpm:140,grid:4,volume:.75,duty:[.5,.25],p1:`F5:2 A5:2 C6:2 A5:2 F5:2 A5:2 C6:4 D6:2 C6:2 A#5:2 A5:2 G5:4 E5:4 G5:2 A#5:2 C6:2 A#5:2 G5:2 E5:2 C5:4 F5:1 G5:1 A5:2 G5:2 E5:2 F5:4 r:4 A5:2 A5:1 A#5:1 C6:4 A5:2 F5:2 D5:4 A#5:2 A#5:1 C6:1 D6:4 A#5:2 G5:2 D5:4 C6:2 B5:2 C6:2 E6:2 D6:2 C6:2 A#5:2 G5:2 A5:4 C6:4 F5:4 r:4`,p2:Me(`r:2 A4:2 r:2 A4:2 r:2 A4:2 r:2 A4:2 r:2 G4:2 r:2 G4:2 r:2 G4:2 r:2 G4:2`,4),tri:Ne(`@:2 r:2 ^:2 r:2 @:2 r:2 ^:2 r:2`,[`F2`,`C3`,`C3`,`F2`,`D3`,`G2`,`C3`,`F2`]),noise:Me(`k:2 s:2 k:2 s:2`,16)},footlock:{bpm:112,grid:4,volume:.8,duty:[.5,.25],p1:`A#4:3 A#4:1 D5:4 F5:4 A#5:4 G5:6 F5:2 D#5:4 G5:4 F5:3 F5:1 D5:4 A#4:4 D5:4 C5:8 r:2 C5:2 D5:2 D#5:2 F5:3 F5:1 F5:4 G5:4 A5:4 A#5:6 G5:2 D#5:4 G5:4 F5:4 D5:4 C5:4 A4:4 A#4:8 r:8`,p2:Me(`r:4 F4:2 r:2 r:4 F4:2 r:2 r:4 G4:2 r:2 r:4 G4:2 r:2`,4),tri:Ne(`@:4 ^:4 @:4 ^:4`,[`A#2`,`D#2`,`A#2`,`F2`,`F2`,`D#2`,`F2`,`A#2`]),noise:Me(`k:2 h:1 h:1 s:2 s:1 s:1 k:2 k:2 s:1 s:1 s:1 s:1`,8)},sambaddy:{bpm:128,grid:4,volume:.75,duty:[.25,.25],p1:[Me(`E4:2 E4:1 r:1 G4:2 E4:1 r:1 A4:2 A#4:1 A4:1 G4:2 D4:2`,3),`E4:2 E4:1 r:1 B4:2 A4:2 G4:2 F#4:2 E4:4`,Me(`B5:4 A5:2 G5:2 E5:4 D5:2 E5:2`,2),`G5:4 A5:4 B5:4 D6:4`,`E6:8 r:8`].join(` `),p2:[Me(`B3:2 B3:1 r:1 D4:2 B3:1 r:1 E4:2 F4:1 E4:1 D4:2 A3:2`,4),Me(`E4:4 r:4 G4:4 r:4`,4)].join(` `),tri:Ne(`@:2 @:2 @:2 @:2 @:2 @:2 ^:2 @:2`,[`E2`,`E2`,`E2`,`E2`,`C3`,`C3`,`D3`,`E2`]),noise:Me(`k:2 h:2 s:2 h:2 k:2 k:2 s:2 h:2`,8)},crook:{bpm:102,grid:4,volume:.6,duty:[.5,.5],hold:[.8,.45],p1:`r:2 F5:3 E5:3 D5:2 A4:6 r:2 D5:3 F5:3 E5:2 B4:6 r:2 E5:3 G5:3 B5:2 G5:6 A5:3 G5:3 E5:4 C5:6 r:2 A5:3 G5:3 F5:2 D5:6 r:2 B5:3 A5:3 G5:2 F5:6 E5:6 B4:4 D5:6 C5:10 r:6`,p2:Me(`r:3 F4:3 r:2 F4:2 r:6 r:3 F4:3 r:2 F4:2 r:6 r:3 E4:3 r:2 E4:2 r:6 r:3 E4:3 r:2 C#4:2 r:6`,2),tri:Ne(`@:6 @:2 ^:6 @:2`,[`D3`,`G2`,`C3`,`A2`,`D3`,`G2`,`C3`,`C3`]),noise:Me(`h:3 h:3 h:2 h:2 h:3 h:3`,8)},sharper:{bpm:70,grid:4,volume:.55,duty:[.5,.125],hold:[1,.8],p1:`B4:16 C#5:8 A4:8 G#4:16 B4:8 E5:8 D#5:16 C#5:16 B4:8 G#4:8 A4:16`,p2:Pe([`E5,G#5,B5`,`A5,C#6,E6`,`C#5,E5,G#5`,`B4,E5,G#5`,`G#4,B4,D#5`,`A4,C#5,E5`,`E5,G#5,B5`,`F#5,A5,C#6`],[0,1,2,1,0,1,2,1],2),tri:`E3:16 A2:16 C#3:16 E3:16 G#2:16 A2:16 E3:16 F#2:16`,noise:Me(`r:12 h:4`,8)},spenders:{bpm:150,grid:4,volume:.7,duty:[.125,.25],p1:`E5:1 E5:1 E5:1 E5:1 F5:1 F5:1 G#5:1 G#5:1 A5:1 A5:1 G#5:1 G#5:1 F5:1 F5:1 E5:2 B4:1 B4:1 C5:1 C5:1 D5:1 D5:1 E5:1 E5:1 F5:4 E5:4 A5:1 A5:1 A5:1 A5:1 B5:1 B5:1 C6:1 C6:1 B5:1 B5:1 A5:1 A5:1 G#5:2 F5:2 E5:2 D5:1 D5:1 C5:2 B4:1 B4:1 E5:4 r:4`,p2:Me(`r:2 G#4:2 r:2 G#4:2 r:2 B4:2 r:2 B4:2`,4),tri:Ne(`@:3 @:1 ^:2 @:2 @:2 ^:2 @:2 ^:2`,[`E2`,`E2`,`A2`,`E2`]),noise:Me(`k:2 h:2 s:2 k:1 k:1 h:2 k:2 s:2 h:2`,4)},gamestonk:{bpm:172,grid:4,volume:.65,duty:[.25,.125],p1:`C5:1 E5:1 G5:1 C6:1 r:1 G5:1 C6:2 D6:2 B5:2 G5:4 A5:1 C6:1 E6:2 D6:1 C6:1 A5:2 G5:4 r:4 F5:1 A5:1 C6:1 F6:1 r:1 C6:1 F6:2 E6:2 C6:2 A5:4 G5:2 A5:2 B5:2 D6:2 C6:4 r:4`,p2:Pe([`E4,G4,C5`,`E4,A4,C5`,`F4,A4,C5`,`G4,B4,D5`],[0,2,1,2,0,2,1,2,0,2,1,2,0,2,1,2]),tri:Ne(`@:2 ^:2 @:2 ^:2 @:2 ^:2 @:1 @:1 ^:2`,[`C3`,`A2`,`F2`,`G2`]),noise:Me(`k:1 h:1 h:1 k:1 s:1 h:1 k:1 h:1`,8)},bonus:{bpm:120,grid:4,volume:.8,duty:[.5,.25],p1:`G5:3 E5:3 C5:2 D5:4 E5:4 D5:3 B4:3 G4:2 B4:4 D5:4 C5:2 E5:2 A5:4 G5:2 E5:2 C5:4 A4:2 C5:2 F5:4 E5:2 D5:6 G5:3 E5:3 C5:2 D5:4 G5:4 B5:3 A5:3 G5:2 D5:8 E5:2 A5:2 C6:4 B5:2 A5:2 G5:4 F5:4 A5:4 G5:8`,p2:Pe([`E4,G4,C5`,`D4,G4,B4`,`E4,A4,C5`,`F4,A4,C5`,`E4,G4,C5`,`D4,G4,B4`,`E4,A4,C5`,`F4,A4,C5`],[0,1,2,1,0,1,2,1],2),tri:Ne(`@:3 @:3 ^:2 @:3 @:3 ^:2`,[`C3`,`G2`,`A2`,`F2`,`C3`,`G2`,`A2`,`F2`]),noise:Me(`k:2 h:2 s:2 h:1 k:1 r:1 k:1 h:2 s:2 h:2`,8)}},Ie={clear:{bpm:138,grid:4,volume:1,duty:[.25,.5],p1:`C5:2 E5:2 G5:2 C6:4 r:2 A5:2 B5:2 C6:3 B5:1 C6:2 D6:2 E6:10`,p2:`E4:2 G4:2 C5:2 E5:4 r:2 F5:2 G5:2 A5:3 G5:1 A5:2 B5:2 C6:10`,tri:`C3:6 G2:6 F2:6 G2:6 C3:10`,noise:`s:1 s:1 s:1 s:1 k:2 r:6 s:2 s:2 k:3 r:1 s:1 s:1 s:2 c:10`},gameover:{bpm:84,grid:4,volume:1,duty:[.5,.25],p1:`G5:4 D#5:4 C5:4 B4:2 C5:2 G#4:6 G4:10`,p2:`D#5:4 C5:4 G4:4 F4:4 D#4:6 D4:10`,tri:`C3:4 G#2:4 F2:4 G2:4 F2:6 C2:10`,noise:`r:32`},itemget:{bpm:120,grid:4,volume:1,duty:[.25,.25],p1:`A4:1 C#5:1 E5:1 A5:1 B4:1 D5:1 F#5:1 B5:1 C#5:1 E5:1 G#5:1 C#6:1 E6:8`,p2:`r:2 A4:4 B4:4 E5:2 C#6:8`,tri:`A2:4 B2:4 C#3:4 A3:8`,noise:`r:12 c:8`},package:{bpm:150,grid:4,volume:1,duty:[.25,.5],p1:`F5:1 F5:1 F5:1 F5:3 D5:2 E5:2 F5:2 E5:1 F5:9`,p2:`C5:1 C5:1 C5:1 C5:3 A#4:2 C5:2 C5:2 C5:1 C5:9`,tri:`F3:6 A#2:2 C3:2 F3:12`,noise:`k:1 k:1 k:1 s:3 s:4 s:2 s:1 c:9`}},Le=.18,Re=e=>440*2**((e-69)/12);function ze(e){let t=[`p1`,`p2`,`tri`,`noise`].map(t=>({name:t,...je(e[t])}));return{song:e,voices:t,length:Math.max(...t.map(e=>e.length)),stepSeconds:60/e.bpm/e.grid}}var Be=class{track=null;playing=null;bus=null;nextStep=0;nextTime=0;hum=null;duckUntil=0;cache=new Map;engine;constructor(e){this.engine=e}handle(e){if(this.engine.ready){if(e.type===`sfx`)for(let t of L[e.name])this.engine.play(t);else e.type===`jingle`&&this.jingle(ze(Ie[e.name]))}}jingle(e){let t=this.engine.context.currentTime+.05;for(let n=0;n<e.length;n++)this.scheduleStep(e,n,t+n*e.stepSeconds,this.engine.effects);this.duckUntil=t+e.length*e.stepSeconds}scheduleStep(e,t,n,r){let{song:i}=e;for(let a of e.voices)for(let o of a.events){if(o.step!==t)continue;let s=o.length*e.stepSeconds;if(typeof o.note!=`number`){let e={k:[500,.09,.3],s:[5e3,.1,.17],h:[14e3,.03,.07],c:[9e3,.5,.15]}[o.note];this.engine.play({voice:`noise`,freq:e[0],length:e[1],volume:e[2]*i.volume,hold:.1},r,n),o.note===`k`&&this.engine.play({voice:`triangle`,freq:130,to:45,length:.09,volume:.35*i.volume},r,n)}else if(a.name===`tri`)this.engine.play({voice:`triangle`,freq:Re(o.note),length:s*.95,volume:.3*i.volume,hold:.75},r,n);else{let e=a.name===`p2`;this.engine.play({voice:`pulse`,freq:Re(o.note),length:s*.95,volume:(e?.065:.12)*i.volume,duty:i.duty[+!!e],hold:i.hold?.[+!!e]??.65},r,n)}}}update(e,t){let n=this.engine.context;if(!n||!this.engine.ready)return;let r=t===void 0?e?Ee(e):null:t;if(r!==this.track){this.track=r;let e=this.bus;if(e&&(e.gain.setTargetAtTime(0,n.currentTime,.03),setTimeout(()=>e.disconnect(),400)),this.bus=null,this.playing=null,r){let e=this.cache.get(r);e||this.cache.set(r,e=ze(Fe[r])),this.playing=e,this.bus=n.createGain(),this.bus.connect(this.engine.music),this.nextStep=0,this.nextTime=n.currentTime+.08}}if(this.playing&&this.bus){let t=e?.overlay===`pause`?.28:n.currentTime<this.duckUntil?.15:1;for(this.bus.gain.setTargetAtTime(t,n.currentTime,.05),this.nextTime<n.currentTime-.2&&(this.nextTime=n.currentTime+.05);this.nextTime<n.currentTime+Le;)this.scheduleStep(this.playing,this.nextStep,this.nextTime,this.bus),this.nextStep=(this.nextStep+1)%this.playing.length,this.nextTime+=this.playing.stepSeconds}this.updateHum(!!e&&De(e))}updateHum(e){let t=this.engine.context;if(!this.hum){if(!e)return;let n=t.createOscillator(),r=t.createGain();n.type=`sawtooth`,n.frequency.value=58,r.gain.value=0;let i=t.createBiquadFilter();i.type=`lowpass`,i.frequency.value=220,n.connect(i).connect(r).connect(this.engine.effects),n.start(),this.hum={osc:n,gain:r}}this.hum.gain.gain.setTargetAtTime(e?.2:0,t.currentTime,.08)}},Ve=class{context=null;music;effects;master;waves=new Map;noise=null;failed=!1;muted=!1;unlock(){if(!this.failed)try{if(!this.context){let e=window.AudioContext??window.webkitAudioContext;if(!e){this.failed=!0;return}let t=new e;this.master=t.createGain(),this.master.gain.value=this.muted?0:.85;let n=t.createDynamicsCompressor();this.master.connect(n).connect(t.destination),this.music=t.createGain(),this.music.gain.value=.5,this.music.connect(this.master),this.effects=t.createGain(),this.effects.gain.value=.75,this.effects.connect(this.master),this.noise=this.makeNoise(t),this.context=t}this.context.state===`suspended`&&this.context.resume().catch(()=>{})}catch{this.failed=!0,this.context=null}}get ready(){return!!this.context&&this.context.state===`running`}setMuted(e){this.muted=e,this.context&&(this.master.gain.value=e?0:.85)}makeNoise(e){let t=e.createBuffer(1,e.sampleRate,e.sampleRate),n=t.getChannelData(0),r=1;for(let e=0;e<n.length;e++){if(e%4==0){let e=(r^r>>1)&1;r=r>>1|e<<14}n[e]=r&1?.7:-.7}return t}pulse(e,t){let n=this.waves.get(t);if(!n){let r=new Float32Array(32),i=new Float32Array(32);for(let e=1;e<32;e++)r[e]=Math.sin(2*Math.PI*e*t)/(Math.PI*e),i[e]=(1-Math.cos(2*Math.PI*e*t))/(Math.PI*e);n=e.createPeriodicWave(r,i),this.waves.set(t,n)}return n}play(e,t=this.effects,n){let r=this.context;if(r&&r.state===`running`)try{let i=n??r.currentTime+(e.at??0)+.005,a=i+e.length,o=r.createGain(),s=e.hold??.6;o.gain.setValueAtTime(0,i),o.gain.linearRampToValueAtTime(e.volume,i+.004),o.gain.setValueAtTime(e.volume,i+Math.max(.005,e.length*s)),o.gain.linearRampToValueAtTime(0,a),o.connect(t);let c;if(e.voice===`noise`){let t=r.createBufferSource();t.buffer=this.noise,t.loop=!0,t.playbackRate.setValueAtTime(Math.max(.02,e.freq/4e3),i),e.to&&t.playbackRate.linearRampToValueAtTime(Math.max(.02,e.to/4e3),a),c=t}else{let t=r.createOscillator();if(e.voice===`triangle`?t.type=`triangle`:t.setPeriodicWave(this.pulse(r,e.duty??.5)),t.frequency.setValueAtTime(e.freq,i),e.to&&t.frequency.exponentialRampToValueAtTime(Math.max(20,e.to),a),e.vibrato){let n=r.createOscillator(),o=r.createGain();n.frequency.value=e.vibrato,o.gain.value=e.freq*.04,n.connect(o).connect(t.frequency),n.start(i),n.stop(a)}c=t}c.connect(o),c.start(i),c.stop(a+.02),c.onended=()=>o.disconnect()}catch{}}},He=[`up`,`down`,`left`,`right`,`a`,`b`,`select`,`start`],Ue=()=>({up:!1,down:!1,left:!1,right:!1,a:!1,b:!1,select:!1,start:!1}),We=()=>({held:Ue(),pressed:Ue()});function Ge(e,t){let n=We();for(let r of e)n.held[r]=!0,n.pressed[r]=!t?.held[r];return n}var Ke=e=>He.some(t=>e.pressed[t]),qe=24,Je=class{sources=new Map;counts={up:0,down:0,left:0,right:0,a:0,b:0,select:0,start:0};queue=[];current=Ue();press(e,t){this.sources.has(e)||(this.sources.set(e,t),this.counts[t]++===0&&this.queue.push({button:t,down:!0}))}release(e){let t=this.sources.get(e);t!==void 0&&(this.sources.delete(e),--this.counts[t]===0&&this.queue.push({button:t,down:!1}))}has(e){return this.sources.has(e)}releaseAll(){for(let e of[...this.sources.keys()])this.release(e)}clear(){this.sources.clear(),this.queue=[],this.current=Ue();for(let e of He)this.counts[e]=0}step(){let e=Ue(),t=new Set,n=!1;for(;this.queue.length;){let r=this.queue[0];if(t.has(r.button)||r.down&&n&&this.queue.length<qe)break;this.queue.shift(),t.add(r.button),r.down&&(n=!0,this.current[r.button]||(e[r.button]=!0)),this.current[r.button]=r.down}return{held:{...this.current},pressed:e}}},Ye=1e3/60;function Xe(e=5){let t=0;return{advance(n){if(!(n>0))return 0;let r=Math.abs(n-16.666666666666668)<.8?Ye:n;t+=r;let i=Math.floor(t/Ye+1e-6);return i>e?(i=e,t=0):t=Math.max(0,t-i*Ye),i},reset(){t=0}}}var Ze={name:`FLICKERSOFT`,presents:`PRESENTS`},Qe={logoTop:`MALL`,logoBottom:`ACTION`,subtitle:`A SHOPPING MALL ESPIONAGE`,credit:`(C) 2026 FLICKERSOFT`,highScore:`HIGH SCORE`,pressStart:`PRESS START`,hint:`ARROWS/WASD MOVE  Z/J SHOOT  X/K JUMP, SEARCH  SHIFT MAP  ENTER PAUSE`,blackFriday:`BLACK FRIDAY!`,discount:`70% OFF EVERYTHING`},$e={score:`SCORE`,packages:`PKG`,alarm:`ALARM`},et=[`P - PARKING. REMEMBER B7.`,`1F - SHOES, BOOKS & BORIS`,`2F - MUSIC, SNACKS & DISCO`,`3F - TOYS, VIDEO, MORE SPIES`,`4F - FASHION & GADGETS, SPIES`,`R - ROOFTOP. NO LOITERING`],tt={alarm:`ALARM! SECURITY ALERTED`,packagesLeft:e=>`PACKAGES LEFT: ${e}`,packageFound:e=>`PACKAGE ${e}/6`,allPackages:`ALL 6! GET TO THE CAR ON P`,trap:`IT'S A TRAP!`,nothing:`NOTHING HERE`,gotItem:e=>`YOU GOT: ${e}`,sideB:`NOW PLAYING: SIDE B`,closed:`SORRY, WE'RE CLOSED`,cleared:`ALREADY CLEANED OUT`,extraLife:`EXTRA LIFE!`,goldCoin:`GOLD COIN! EXTRA LIFE!`,kioskBusy:`KIOSK REBOOTING...`,photoSaved:`PHOTO STRIP SAVED`,blackFriday:`BLACK FRIDAY! 70% OFF`},nt={occupied:`OCCUPIED!!`,hey:`HEY!`,cop:`HEY! STOP RIGHT THERE!`,detained:`DETAINED! -500`},rt={search:`PRESS X TO SEARCH`,searching:`SEARCHING…`,exit:`WALK OUT THE DOOR TO LEAVE`},it={crtOn:`CRT ON`,crtOff:`CRT OFF`,soundOn:`SOUND ON`,soundOff:`SOUND OFF`},at=[`I WAS JUST BROWSING!`,`WHAT'S YOUR RETURN POLICY?!`,`I HAD A COUPON!`,`TELL MY CAT...`,`NOT THE FACE!`,`I WAS ON MY LUNCH BREAK!`,`WORTH IT. 70% OFF.`,`MY RECEIPT...`],ot=[`...NICE WEATHER.`,`GOING DOWN? ME TOO.`,`*AWKWARD COUGH*`,`THIS IS MY FLOOR, ACTUALLY`],st={kgb:[{speaker:0,text:`DIMITRI, HE'S HERE!`},{speaker:1,text:`DA! HIDE THE TEDDIES!`}],forever:[{speaker:0,text:`IT'S NOT A DISGUISE.`},{speaker:1,text:`IT'S A LOOK, SERGEI.`}],radio:[{speaker:0,text:`YOU'LL NEED BATTERIES.`},{speaker:`bot`,text:`BEEP. NOT INCLUDED.`}],hotspy:[{speaker:0,text:`WANT FRIES WITH THAT?`}],footlock:[{speaker:0,text:`THESE ARE MY GETAWAY SHOES`},{speaker:1,text:`BOTH LEFT FEET, COMRADE`}],sambaddy:[{speaker:0,text:`TURN IT UP, BORIS!`}],crook:[{speaker:0,text:`TRY THE MASSAGE CHAIR...`}],sharper:[{speaker:`bot`,text:`BEEP. PLEASE DON'T TOUCH.`}],spenders:[{speaker:0,text:`WHOA... THE LAVA LAMP...`}]},ct=[`IT'S DANGEROUS TO GO`,`ALONE! TAKE THIS.`],lt=[`EXPIRED COUPON`,`PRE-OWNED STRATEGY GUIDE`,`PET ROCK`,`MOOD RING`,`1 SHARE (DOWN 99%)`],ut=`PHOTO STRIP`,dt=[[`ATTENTION SHOPPERS:`,`CLEANUP ON 3F. AGAIN.`],[`FREE SAMPLES AT HOT SPY.`,`NOT POISONED. PROBABLY.`],[`WILL THE OWNER OF A BLACK VAN`,`MARKED 'NOT SPIES' PLEASE MOVE IT.`],[`LOST CHILD AT THE 2F KIOSK.`,`SAYS HIS NAME IS AGENT 7.`],[`BLOCKBLUSTER IS STILL CLOSED.`,`BE KIND, REWIND.`],[`THE MALL CLOSES AT 9.`,`SPIES CLOSE AT NEVER.`],[`A REMINDER: SECURITY IS WATCHING.`,`MOSTLY TV.`]],ft=[[`LOCAL AGENT FINDS 6`,`PACKAGES, STILL NO`,`PARKING`],[`SPIES FOILED; FOOD COURT`,`SALES UP 300%`],[`MAN ZIPLINES ONTO ROOF.`,`SECURITY 'NOT SURPRISED'`],[`MALL WALKERS DEMAND`,`APOLOGY FOR 'HEY!'`,`INCIDENT`],[`GAMESTONK SHARE PRICE`,`DOWN ANOTHER 99%`]],pt=[{caption:[`FEELING CUTE,`,`MIGHT DELETE LATER`],comment:`MOM: SO PROUD OF U`},{caption:[`FIRST DAY ON THE JOB!`,`#BLESSED`],comment:`BOSS: DELETE THIS`},{caption:[`MALL RAT? NO.`,`MALL AGENT.`],comment:`MOM: WEAR A JACKET`},{caption:[`ZIPLINE WAS $0.`,`PARKING WAS $12.`],comment:`DAD: TOLD U SO`},{caption:[`OUTFIT OF THE DAY:`,`TRENCHCOAT, AGAIN`],comment:`FOREVER12: 20% OFF!`},{caption:[`NO SPIES WERE HARMED`,`IN THIS SELFIE. YET.`],comment:`DIMITRI: :(`},{caption:[`ROOFTOP VIBES`,`#UNDERCOVER`],comment:`HQ: WHY IS IT PUBLIC`},{caption:[`DON'T TELL HQ, I'M`,`HERE FOR PRETZELS`],comment:`HQ: WE CAN SEE THIS`},{caption:[`GOLDEN HOUR.`,`LICENSE TO CHILL.`],comment:`MOM: CALL YOUR MOTHER`},{caption:[`SECRET MISSION.`,`PLEASE LIKE & SHARE`],comment:`HQ: ...SERIOUSLY?`}],mt=[{caption:[`MISSION COMPLETE.`,`ALSO BOUGHT SOCKS.`],comment:`MOM: WHAT COLOR?`},{caption:[`6 PACKAGES.`,`0 RECEIPTS. #WIN`],comment:`RETURNS DESK: NO`},{caption:[`SAVED THE WORLD.`,`STILL NO PARKING.`],comment:`DAD: TYPICAL`},{caption:[`SPIES: 0`,`ME: 1 #MALLRAT`],comment:`BORIS: REMATCH?`},{caption:[`GETAWAY CAR:`,`WOOD PANELING. ICONIC`],comment:`HQ: RETURN THE CAR`},{caption:[`TREATED MYSELF TO A`,`CINNABOMB. EARNED IT.`],comment:`MOM: EAT A VEGGIE`},{caption:[`HQ SAID KEEP IT QUIET`,`SO HERE IS A POST`],comment:`HQ: YOU'RE FIRED`},{caption:[`FOUND A PET ROCK.`,`HIS NAME IS KEVIN.`],comment:`KEVIN: ...`},{caption:[`BRB, RETURNING 6`,`SUSPICIOUS PACKAGES`],comment:`MALL COP: WAIT WHAT`},{caption:[`SEE YOU NEXT LOOP,`,`FOOD COURT`],comment:`HOT SPY: ♥♥♥`}],ht={app:`SPYGRAM`,handle:`AGENT_REDCOAT`,likes:`LIKES`,skip:`PRESS ANY BUTTON`},gt={title:`MALL DIRECTORY`,package:`PACKAGE`,cleared:`CLEARED`,shop:`POWER-UP`,closed:`CLOSED`,you:`YOU`,car:`GETAWAY CAR`,items:`ITEMS:`,noItems:`NOTHING YET`,close:`SELECT: CLOSE`,kioskTitle:`YOU ARE HERE`,kioskNext:`NEXT PACKAGE:`,kioskDone:`ALL FOUND! GO TO P`},_t={forever:`FOREVER`,radio:`RADIO`,crook:`CROOK`,gamestonk:`STONK`,kgb:`KGB`,blockbluster:`VIDEO`,spenders:`SPENDER`,sambaddy:`BADDY`,sharper:`SHARPER`,hotspy:`HOT SPY`,circuit:`CIRCUIT`,footlock:`FOOT`,borderline:`BOOKS`},vt={pause:`PAUSE`,resume:`PRESS START TO RESUME`},yt={title:`MODEL GALLERY`,hint:`ARROWS TURN  Z/X PAGE  SHIFT SPIN  WHEEL ZOOM`},bt={title:`CONTINUE?`,left:e=>`CONTINUES LEFT: ${e}`,press:`PRESS START`},xt={typewriter:[`ATTENTION SHOPPERS:`,`THE MALL IS NOW CLOSED`],title:`GAME OVER`,score:`SCORE`,highScore:`HIGH SCORE`},St={title:`MISSION COMPLETE!`,packages:`PACKAGES`,timeBonus:`TIME BONUS`,clearBonus:`CLEAR BONUS`,total:`SCORE`,loop:e=>`LOOP ${e}`,skip:`PRESS START`},Ct={masthead:`THE DAILY MALL`,dateline:`EVENING EDITION - 25 CENTS`,photo:`AGENT FLEES IN WAGON`},wt={forLease:`FOR LEASE`,closingSale:`CLOSING SALE`,toTheMoon:`TO THE MOON`,vhs:`VHS`,discount:`70% OFF`},Tt=1e3,Et=1001,Dt=1002,Ot=1003,kt=1004,At=1005,jt=1006,Mt=1007,Nt=1008,Pt=1009,Ft=1010,It=1011,Lt=1012,Rt=1013,zt=1014,Bt=1015,Vt=1016,Ht=1017,Ut=1018,Wt=1020,Gt=35902,Kt=35899,qt=1021,Jt=1022,Yt=1023,Xt=1026,Zt=1027,Qt=1028,$t=1029,en=1030,tn=1031,nn=1033,rn=33776,an=33777,on=33778,sn=33779,cn=35840,ln=35841,un=35842,dn=35843,fn=36196,pn=37492,mn=37496,hn=37488,gn=37489,_n=37490,vn=37491,yn=37808,bn=37809,xn=37810,Sn=37811,Cn=37812,wn=37813,Tn=37814,En=37815,Dn=37816,On=37817,kn=37818,An=37819,jn=37820,Mn=37821,Nn=36492,Pn=36494,Fn=36495,In=36283,Ln=36284,Rn=36285,zn=36286,Bn=2300,Vn=2301,Hn=2302,Un=2303,Wn=2400,Gn=2401,Kn=2402,qn=3200,Jn=`srgb`,Yn=`srgb-linear`,Xn=`linear`,Zn=`srgb`,Qn=7680,$n=35044,er=2e3;function tr(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function nr(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function rr(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function ir(){let e=rr(`canvas`);return e.style.display=`block`,e}var ar={};function or(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function sr(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function R(...e){e=sr(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function z(...e){e=sr(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function cr(...e){let t=e.join(` `);t in ar||(ar[t]=!0,R(...e))}function lr(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var ur={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},dr=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},fr=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),pr=Math.PI/180,mr=180/Math.PI;function hr(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(fr[e&255]+fr[e>>8&255]+fr[e>>16&255]+fr[e>>24&255]+`-`+fr[t&255]+fr[t>>8&255]+`-`+fr[t>>16&15|64]+fr[t>>24&255]+`-`+fr[n&63|128]+fr[n>>8&255]+`-`+fr[n>>16&255]+fr[n>>24&255]+fr[r&255]+fr[r>>8&255]+fr[r>>16&255]+fr[r>>24&255]).toLowerCase()}function gr(e,t,n){return Math.max(t,Math.min(n,e))}function _r(e,t){return(e%t+t)%t}function vr(e,t,n){return(1-n)*e+n*t}function yr(e){return 2**Math.floor(Math.log(e)/Math.LN2)}function br(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function xr(e,t){if(t.constructor===Float32Array)return e;let n=br(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function Sr(e,t){if(t.constructor===Float32Array)return e;let n=br(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var Cr=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=gr(this.x,e.x,t.x),this.y=gr(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=gr(this.x,e,t),this.y=gr(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(gr(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(gr(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},wr=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:R(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(gr(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},B=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Er.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Er.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=gr(this.x,e.x,t.x),this.y=gr(this.y,e.y,t.y),this.z=gr(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=gr(this.x,e,t),this.y=gr(this.y,e,t),this.z=gr(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(gr(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Tr.copy(this).projectOnVector(e),this.sub(Tr)}reflect(e){return this.sub(Tr.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(gr(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Tr=new B,Er=new wr,V=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return cr(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(Dr.makeScale(e,t)),this}rotate(e){return cr(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(Dr.makeRotation(-e)),this}translate(e,t){return cr(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(Dr.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Dr=new V,Or=new V().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),kr=new V().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Ar(){let e={enabled:!0,workingColorSpace:Yn,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=Mr(e.r),e.g=Mr(e.g),e.b=Mr(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=Nr(e.r),e.g=Nr(e.g),e.b=Nr(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?Xn:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[Yn]:{primaries:t,whitePoint:r,transfer:Xn,toXYZ:Or,fromXYZ:kr,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:Jn},outputColorSpaceConfig:{drawingBufferColorSpace:Jn}},[Jn]:{primaries:t,whitePoint:r,transfer:Zn,toXYZ:Or,fromXYZ:kr,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:Jn}}}),e}var jr=Ar();function Mr(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function Nr(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var Pr,Fr=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Pr===void 0&&(Pr=rr(`canvas`)),Pr.width=e.width,Pr.height=e.height;let t=Pr.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=Pr}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=rr(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=Mr(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(Mr(t[e]/255)*255):t[e]=Mr(t[e]);return{data:t,width:e.width,height:e.height}}return R(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},Ir=0,Lr=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Ir++}),this.uuid=hr(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(Rr(r[t].image)):e.push(Rr(r[t]))}else e=Rr(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function Rr(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?Fr.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(R(`Texture: Unable to serialize Texture.`),{})}var zr=0,Br=new B,Vr=class e extends dr{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=Et,i=Et,a=jt,o=Nt,s=Yt,c=Pt,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:zr++}),this.uuid=hr(),this.name=``,this.source=new Lr(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new Cr(0,0),this.repeat=new Cr(1,1),this.center=new Cr(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new V,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Br).x}get height(){return this.source.getSize(Br).y}get depth(){return this.source.getSize(Br).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){R(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?R(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Tt:e.x-=Math.floor(e.x);break;case Et:e.x=e.x<0?0:1;break;case Dt:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case Tt:e.y-=Math.floor(e.y);break;case Et:e.y=e.y<0?0:1;break;case Dt:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Vr.DEFAULT_IMAGE=null,Vr.DEFAULT_MAPPING=300,Vr.DEFAULT_ANISOTROPY=1;var Hr=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,r=.707106781,i=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(n=.707106781,r=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=gr(this.x,e.x,t.x),this.y=gr(this.y,e.y,t.y),this.z=gr(this.z,e.z,t.z),this.w=gr(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=gr(this.x,e,t),this.y=gr(this.y,e,t),this.z=gr(this.z,e,t),this.w=gr(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(gr(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Ur=class extends dr{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:jt,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Hr(0,0,e,t),this.scissorTest=!1,this.viewport=new Hr(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new Vr({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:jt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new Lr(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},Wr=class extends Ur{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Gr=class extends Vr{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=Ot,this.minFilter=Ot,this.wrapR=Et,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},Kr=class extends Vr{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=Ot,this.minFilter=Ot,this.wrapR=Et,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},qr=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/Jr.setFromMatrixColumn(e,0).length(),i=1/Jr.setFromMatrixColumn(e,1).length(),a=1/Jr.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Xr,e,Zr)}lookAt(e,t,n){let r=this.elements;return ei.subVectors(e,t),ei.lengthSq()===0&&(ei.z=1),ei.normalize(),Qr.crossVectors(n,ei),Qr.lengthSq()===0&&(Math.abs(n.z)===1?ei.x+=1e-4:ei.z+=1e-4,ei.normalize(),Qr.crossVectors(n,ei)),Qr.normalize(),$r.crossVectors(ei,Qr),r[0]=Qr.x,r[4]=$r.x,r[8]=ei.x,r[1]=Qr.y,r[5]=$r.y,r[9]=ei.y,r[2]=Qr.z,r[6]=$r.z,r[10]=ei.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],ee=r[14],M=r[3],te=r[7],ne=r[11],re=r[15];return i[0]=a*x+o*T+s*k+c*M,i[4]=a*S+o*E+s*A+c*te,i[8]=a*C+o*D+s*j+c*ne,i[12]=a*w+o*O+s*ee+c*re,i[1]=l*x+u*T+d*k+f*M,i[5]=l*S+u*E+d*A+f*te,i[9]=l*C+u*D+d*j+f*ne,i[13]=l*w+u*O+d*ee+f*re,i[2]=p*x+m*T+h*k+g*M,i[6]=p*S+m*E+h*A+g*te,i[10]=p*C+m*D+h*j+g*ne,i[14]=p*w+m*O+h*ee+g*re,i[3]=_*x+v*T+y*k+b*M,i[7]=_*S+v*E+y*A+b*te,i[11]=_*C+v*D+y*j+b*ne,i[15]=_*w+v*O+y*ee+b*re,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=Jr.set(r[0],r[1],r[2]).length(),o=Jr.set(r[4],r[5],r[6]).length(),s=Jr.set(r[8],r[9],r[10]).length();i<0&&(a=-a),Yr.copy(this);let c=1/a,l=1/o,u=1/s;return Yr.elements[0]*=c,Yr.elements[1]*=c,Yr.elements[2]*=c,Yr.elements[4]*=l,Yr.elements[5]*=l,Yr.elements[6]*=l,Yr.elements[8]*=u,Yr.elements[9]*=u,Yr.elements[10]*=u,t.setFromRotationMatrix(Yr),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=er,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=er,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Jr=new B,Yr=new qr,Xr=new B(0,0,0),Zr=new B(1,1,1),Qr=new B,$r=new B,ei=new B,ti=new qr,ni=new wr,ri=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(gr(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-gr(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(gr(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-gr(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(gr(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-gr(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:R(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return ti.makeRotationFromQuaternion(e),this.setFromRotationMatrix(ti,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return ni.setFromEuler(this),this.setFromQuaternion(ni,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};ri.DEFAULT_ORDER=`XYZ`;var ii=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},ai=0,oi=new B,si=new wr,ci=new qr,li=new B,ui=new B,di=new B,fi=new wr,pi=new B(1,0,0),mi=new B(0,1,0),hi=new B(0,0,1),gi={type:`added`},_i={type:`removed`},vi={type:`childadded`,child:null},yi={type:`childremoved`,child:null},bi=class e extends dr{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:ai++}),this.uuid=hr(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new B,n=new ri,r=new wr,i=new B(1,1,1);function a(){r.setFromEuler(n,!1)}function o(){n.setFromQuaternion(r,void 0,!1)}n._onChange(a),r._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new qr},normalMatrix:{value:new V}}),this.matrix=new qr,this.matrixWorld=new qr,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ii,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return si.setFromAxisAngle(e,t),this.quaternion.multiply(si),this}rotateOnWorldAxis(e,t){return si.setFromAxisAngle(e,t),this.quaternion.premultiply(si),this}rotateX(e){return this.rotateOnAxis(pi,e)}rotateY(e){return this.rotateOnAxis(mi,e)}rotateZ(e){return this.rotateOnAxis(hi,e)}translateOnAxis(e,t){return oi.copy(e).applyQuaternion(this.quaternion),this.position.add(oi.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(pi,e)}translateY(e){return this.translateOnAxis(mi,e)}translateZ(e){return this.translateOnAxis(hi,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(ci.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?li.copy(e):li.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),ui.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ci.lookAt(ui,li,this.up):ci.lookAt(li,ui,this.up),this.quaternion.setFromRotationMatrix(ci),r&&(ci.extractRotation(r.matrixWorld),si.setFromRotationMatrix(ci),this.quaternion.premultiply(si.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(z(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(gi),vi.child=e,this.dispatchEvent(vi),vi.child=null):z(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(_i),yi.child=e,this.dispatchEvent(yi),yi.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),ci.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),ci.multiply(e.parent.matrixWorld)),e.applyMatrix4(ci),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(gi),vi.child=e,this.dispatchEvent(vi),vi.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ui,e,di),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ui,fi,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}};bi.DEFAULT_UP=new B(0,1,0),bi.DEFAULT_MATRIX_AUTO_UPDATE=!0,bi.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var xi=class extends bi{constructor(){super(),this.isGroup=!0,this.type=`Group`}},Si={type:`move`},Ci=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new xi,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new xi,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new B,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new B),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new xi,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new B,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new B,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n),i!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this})));o!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Si)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new xi;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},wi={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},Ti={h:0,s:0,l:0},Ei={h:0,s:0,l:0};function Di(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var H=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Jn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,jr.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=jr.workingColorSpace){return this.r=e,this.g=t,this.b=n,jr.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=jr.workingColorSpace){if(e=_r(e,1),t=gr(t,0,1),n=gr(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=Di(i,r,e+1/3),this.g=Di(i,r,e),this.b=Di(i,r,e-1/3)}return jr.colorSpaceToWorking(this,r),this}setStyle(e,t=Jn){function n(t){t!==void 0&&parseFloat(t)<1&&R(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:R(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);R(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Jn){let n=wi[e.toLowerCase()];return n===void 0?R(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Mr(e.r),this.g=Mr(e.g),this.b=Mr(e.b),this}copyLinearToSRGB(e){return this.r=Nr(e.r),this.g=Nr(e.g),this.b=Nr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Jn){return jr.workingToColorSpace(Oi.copy(this),e),Math.round(gr(Oi.r*255,0,255))*65536+Math.round(gr(Oi.g*255,0,255))*256+Math.round(gr(Oi.b*255,0,255))}getHexString(e=Jn){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=jr.workingColorSpace){jr.workingToColorSpace(Oi.copy(this),t);let n=Oi.r,r=Oi.g,i=Oi.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)s=0,c=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=jr.workingColorSpace){return jr.workingToColorSpace(Oi.copy(this),t),e.r=Oi.r,e.g=Oi.g,e.b=Oi.b,e}getStyle(e=Jn){jr.workingToColorSpace(Oi.copy(this),e);let t=Oi.r,n=Oi.g,r=Oi.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(Ti),this.setHSL(Ti.h+e,Ti.s+t,Ti.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Ti),e.getHSL(Ei);let n=vr(Ti.h,Ei.h,t),r=vr(Ti.s,Ei.s,t),i=vr(Ti.l,Ei.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Oi=new H;H.NAMES=wi;var ki=class extends bi{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ri,this.environmentIntensity=1,this.environmentRotation=new ri,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Ai=new B,ji=new B,Mi=new B,Ni=new B,Pi=new B,Fi=new B,Ii=new B,Li=new B,Ri=new B,zi=new B,Bi=new Hr,Vi=new Hr,Hi=new Hr,Ui=class e{constructor(e=new B,t=new B,n=new B){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),Ai.subVectors(e,t),r.cross(Ai);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){Ai.subVectors(r,t),ji.subVectors(n,t),Mi.subVectors(e,t);let a=Ai.dot(Ai),o=Ai.dot(ji),s=Ai.dot(Mi),c=ji.dot(ji),l=ji.dot(Mi),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,Ni)!==null&&Ni.x>=0&&Ni.y>=0&&Ni.x+Ni.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,Ni)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,Ni.x),s.addScaledVector(a,Ni.y),s.addScaledVector(o,Ni.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return Bi.setScalar(0),Vi.setScalar(0),Hi.setScalar(0),Bi.fromBufferAttribute(e,t),Vi.fromBufferAttribute(e,n),Hi.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(Bi,i.x),a.addScaledVector(Vi,i.y),a.addScaledVector(Hi,i.z),a}static isFrontFacing(e,t,n,r){return Ai.subVectors(n,t),ji.subVectors(e,t),Ai.cross(ji).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Ai.subVectors(this.c,this.b),ji.subVectors(this.a,this.b),Ai.cross(ji).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;Pi.subVectors(r,n),Fi.subVectors(i,n),Li.subVectors(e,n);let s=Pi.dot(Li),c=Fi.dot(Li);if(s<=0&&c<=0)return t.copy(n);Ri.subVectors(e,r);let l=Pi.dot(Ri),u=Fi.dot(Ri);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(Pi,a);zi.subVectors(e,i);let f=Pi.dot(zi),p=Fi.dot(zi);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(Fi,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return Ii.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(Ii,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(Pi,a).addScaledVector(Fi,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Wi=class{constructor(e=new B(1/0,1/0,1/0),t=new B(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Ki.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Ki.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Ki.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,Ki):Ki.fromBufferAttribute(r,t),Ki.applyMatrix4(e.matrixWorld),this.expandByPoint(Ki);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),qi.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),qi.copy(e.boundingBox)),qi.applyMatrix4(e.matrixWorld),this.union(qi)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Ki),Ki.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(ea),ta.subVectors(this.max,ea),Ji.subVectors(e.a,ea),Yi.subVectors(e.b,ea),Xi.subVectors(e.c,ea),Zi.subVectors(Yi,Ji),Qi.subVectors(Xi,Yi),$i.subVectors(Ji,Xi);let t=[0,-Zi.z,Zi.y,0,-Qi.z,Qi.y,0,-$i.z,$i.y,Zi.z,0,-Zi.x,Qi.z,0,-Qi.x,$i.z,0,-$i.x,-Zi.y,Zi.x,0,-Qi.y,Qi.x,0,-$i.y,$i.x,0];return!ia(t,Ji,Yi,Xi,ta)||(t=[1,0,0,0,1,0,0,0,1],!ia(t,Ji,Yi,Xi,ta))?!1:(na.crossVectors(Zi,Qi),t=[na.x,na.y,na.z],ia(t,Ji,Yi,Xi,ta))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Ki).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Ki).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(Gi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Gi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Gi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Gi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Gi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Gi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Gi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Gi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Gi)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Gi=[new B,new B,new B,new B,new B,new B,new B,new B],Ki=new B,qi=new Wi,Ji=new B,Yi=new B,Xi=new B,Zi=new B,Qi=new B,$i=new B,ea=new B,ta=new B,na=new B,ra=new B;function ia(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){ra.fromArray(e,a);let o=i.x*Math.abs(ra.x)+i.y*Math.abs(ra.y)+i.z*Math.abs(ra.z),s=t.dot(ra),c=n.dot(ra),l=r.dot(ra);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var aa=new B,oa=new Cr,sa=0,ca=class extends dr{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:sa++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=$n,this.updateRanges=[],this.gpuType=Bt,this.version=0,this._normalizationScale=e===void 0?void 0:br(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)oa.fromBufferAttribute(this,t),oa.applyMatrix3(e),this.setXY(t,oa.x,oa.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)aa.fromBufferAttribute(this,t),aa.applyMatrix3(e),this.setXYZ(t,aa.x,aa.y,aa.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)aa.fromBufferAttribute(this,t),aa.applyMatrix4(e),this.setXYZ(t,aa.x,aa.y,aa.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)aa.fromBufferAttribute(this,t),aa.applyNormalMatrix(e),this.setXYZ(t,aa.x,aa.y,aa.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)aa.fromBufferAttribute(this,t),aa.transformDirection(e),this.setXYZ(t,aa.x,aa.y,aa.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?xr(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?Sr(e,this.array):Math.round(e*t)}},la=class extends ca{constructor(e,t,n){super(new Uint16Array(e),t,n)}},ua=class extends ca{constructor(e,t,n){super(new Uint32Array(e),t,n)}},da=class extends ca{constructor(e,t,n){super(new Float32Array(e),t,n)}},fa=new Wi,pa=new B,ma=new B,ha=class{constructor(e=new B,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?fa.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;pa.subVectors(e,this.center);let t=pa.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(pa,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(ma.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(pa.copy(e.center).add(ma)),this.expandByPoint(pa.copy(e.center).sub(ma))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},ga=0,_a=new qr,va=new bi,ya=new B,ba=new Wi,xa=new Wi,Sa=new B,Ca=class e extends dr{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:ga++}),this.uuid=hr(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(tr(e)?ua:la)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new V().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return _a.makeRotationFromQuaternion(e),this.applyMatrix4(_a),this}rotateX(e){return _a.makeRotationX(e),this.applyMatrix4(_a),this}rotateY(e){return _a.makeRotationY(e),this.applyMatrix4(_a),this}rotateZ(e){return _a.makeRotationZ(e),this.applyMatrix4(_a),this}translate(e,t,n){return _a.makeTranslation(e,t,n),this.applyMatrix4(_a),this}scale(e,t,n){return _a.makeScale(e,t,n),this.applyMatrix4(_a),this}lookAt(e){return va.lookAt(e),va.updateMatrix(),this.applyMatrix4(va.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ya).negate(),this.translate(ya.x,ya.y,ya.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new da(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&R(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Wi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)z(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new B(-1/0,-1/0,-1/0),new B(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];ba.setFromBufferAttribute(n),this.morphTargetsRelative?(Sa.addVectors(this.boundingBox.min,ba.min),this.boundingBox.expandByPoint(Sa),Sa.addVectors(this.boundingBox.max,ba.max),this.boundingBox.expandByPoint(Sa)):(this.boundingBox.expandByPoint(ba.min),this.boundingBox.expandByPoint(ba.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&z(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ha);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)z(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new B,1/0);else if(e){let n=this.boundingSphere.center;if(ba.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];xa.setFromBufferAttribute(n),this.morphTargetsRelative?(Sa.addVectors(ba.min,xa.min),ba.expandByPoint(Sa),Sa.addVectors(ba.max,xa.max),ba.expandByPoint(Sa)):(ba.expandByPoint(xa.min),ba.expandByPoint(xa.max))}ba.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)Sa.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(Sa));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)Sa.fromBufferAttribute(a,t),o&&(ya.fromBufferAttribute(e,t),Sa.add(ya)),r=Math.max(r,n.distanceToSquared(Sa))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&z(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){z(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new ca(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new B,s[e]=new B;let l=new B,u=new B,d=new B,f=new Cr,p=new Cr,m=new Cr,h=new B,g=new B;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new B,b=new B,x=new B,S=new B;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new ca(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new B,i=new B,a=new B,o=new B,s=new B,c=new B,l=new B,u=new B;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Sa.fromBufferAttribute(e,t),Sa.normalize(),e.setXYZ(t,Sa.x,Sa.y,Sa.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new ca(a,r,i)}if(this.index===null)return R(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},wa=new B,Ta=new B,Ea=new V,Da=class{constructor(e=new B(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=wa.subVectors(n,t).cross(Ta.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(wa),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Ea.getNormalMatrix(e),r=this.coplanarPoint(wa).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Oa=0,ka=class extends dr{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Oa++}),this.uuid=hr(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new H(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Qn,this.stencilZFail=Qn,this.stencilZPass=Qn,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){R(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?R(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new H().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new Da().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new Cr().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Cr().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},Aa=new B,ja=new B,Ma=new B,Na=new B,Pa=class{constructor(e=new B,t=new B(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Aa)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Aa.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Aa.copy(this.origin).addScaledVector(this.direction,t),Aa.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){ja.copy(e).add(t).multiplyScalar(.5),Ma.copy(t).sub(e).normalize(),Na.copy(this.origin).sub(ja);let i=e.distanceTo(t)*.5,a=-this.direction.dot(Ma),o=Na.dot(this.direction),s=-Na.dot(Ma),c=Na.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(ja).addScaledVector(Ma,d),f}intersectSphere(e,t){if(e.radius<0)return null;Aa.subVectors(e.center,this.origin);let n=Aa.dot(this.direction),r=Aa.dot(Aa)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,Aa)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,ee,M;if(y>=b&&y>=x?(w=s,D=u,A=p,M=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,ee=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,ee=_)):b>=x?(w=c,D=d,A=m,M=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,ee=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,ee=v)):(w=l,D=f,A=h,M=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,ee=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,ee=g)),w===0)return null;let te=S/w,ne=C/w,re=1/w,ie=T-te*D,ae=E-ne*D,oe=O-te*A,se=k-ne*A,ce=j-te*M,le=ee-ne*M,ue=ce*se-le*oe,de=ie*le-ae*ce,fe=oe*ae-se*ie;if(r){if(ue<0||de<0||fe<0)return null}else if((ue<0||de<0||fe<0)&&(ue>0||de>0||fe>0))return null;let pe=ue+de+fe;if(pe===0)return null;let me=re*(ue*D+de*A+fe*M);return(pe>0?me<0:me>0)?null:this.at(me/pe,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Fa=class extends ka{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new H(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ri,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Ia=new qr,La=new Pa,Ra=new ha,za=new B,Ba=new B,Va=new B,Ha=new B,Ua=new B,Wa=new B,Ga=new B,Ka=new B,qa=class extends bi{constructor(e=new Ca,t=new Fa){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){Wa.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(Ua.fromBufferAttribute(s,e),a?Wa.addScaledVector(Ua,r):Wa.addScaledVector(Ua.sub(t),r))}t.add(Wa)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ra.copy(n.boundingSphere),Ra.applyMatrix4(i),La.copy(e.ray).recast(e.near),Ra.containsPoint(La.origin)===!1&&(La.intersectSphere(Ra,za)===null||La.origin.distanceToSquared(za)>(e.far-e.near)**2)||(Ia.copy(i).invert(),La.copy(e.ray).applyMatrix4(Ia),(n.boundingBox===null||La.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,La)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);r=Ya(this,p,e,n,c,l,u,a,d,f),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);r=Ya(this,a,e,n,c,l,u,i,s,f),r&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;r=Ya(this,p,e,n,c,l,u,a,s,d),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;r=Ya(this,a,e,n,c,l,u,i,o,d),r&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function Ja(e,t,n,r,i,a,o,s){let c;if(c=t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s),c===null)return null;Ka.copy(s),Ka.applyMatrix4(e.matrixWorld);let l=n.ray.origin.distanceTo(Ka);return l<n.near||l>n.far?null:{distance:l,point:Ka.clone(),object:e}}function Ya(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,Ba),e.getVertexPosition(c,Va),e.getVertexPosition(l,Ha);let u=Ja(e,t,n,r,Ba,Va,Ha,Ga);if(u){let e=new B;Ui.getBarycoord(Ga,Ba,Va,Ha,e),i&&(u.uv=Ui.getInterpolatedAttribute(i,s,c,l,e,new Cr)),a&&(u.uv1=Ui.getInterpolatedAttribute(a,s,c,l,e,new Cr)),o&&(u.normal=Ui.getInterpolatedAttribute(o,s,c,l,e,new B),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new B,materialIndex:0};Ui.getNormal(Ba,Va,Ha,t.normal),u.face=t,u.barycoord=e}return u}var Xa=class extends Vr{constructor(e=null,t=1,n=1,r,i,a,o,s,c=Ot,l=Ot,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Za=new ha,Qa=new Cr(.5,.5),$a=new B,eo=class{constructor(e=new Da,t=new Da,n=new Da,r=new Da,i=new Da,a=new Da){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=er,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Za.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Za.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Za)}intersectsSprite(e){return Za.center.set(0,0,0),Za.radius=.7071067811865476+Qa.distanceTo(e.center),Za.applyMatrix4(e.matrixWorld),this.intersectsSphere(Za)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if($a.x=r.normal.x>0?e.max.x:e.min.x,$a.y=r.normal.y>0?e.max.y:e.min.y,$a.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint($a)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},to=new qr,no=class e{constructor(){this.coordinateSystem=er,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];to.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new eo),n[e].setFromProjectionMatrix(to,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new eo),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},ro=class extends Vr{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},io=class extends Vr{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},ao=class extends Vr{constructor(e,t,n=zt,r,i,a,o=Ot,s=Ot,c,l=Xt,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Lr(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},oo=class extends ao{constructor(e,t=zt,n=301,r,i,a=Ot,o=Ot,s,c=Xt){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},so=class extends Vr{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},co=class e extends Ca{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new da(c,3)),this.setAttribute(`normal`,new da(l,3)),this.setAttribute(`uv`,new da(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new B;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},lo=class e extends Ca{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new B,l=new Cr;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new da(a,3)),this.setAttribute(`normal`,new da(o,3)),this.setAttribute(`uv`,new da(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},uo=class e extends Ca{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;_(),a===!1&&(e>0&&v(!0),t>0&&v(!1)),this.setIndex(l),this.setAttribute(`position`,new da(u,3)),this.setAttribute(`normal`,new da(d,3)),this.setAttribute(`uv`,new da(f,2));function _(){let a=new B,_=new B,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v}function v(n){let i=p,a=new Cr,m=new B,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},fo=class e extends Ca{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new da(p,3)),this.setAttribute(`normal`,new da(m,3)),this.setAttribute(`uv`,new da(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},po=class e extends Ca{constructor(e=.5,t=1,n=32,r=1,i=0,a=Math.PI*2){super(),this.type=`RingGeometry`,this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:r,thetaStart:i,thetaLength:a},n=Math.max(3,n),r=Math.max(1,r);let o=[],s=[],c=[],l=[],u=e,d=(t-e)/r,f=new B,p=new Cr;for(let e=0;e<=r;e++){for(let e=0;e<=n;e++){let r=i+e/n*a;f.x=u*Math.cos(r),f.y=u*Math.sin(r),s.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/t+1)/2,p.y=(f.y/t+1)/2,l.push(p.x,p.y)}u+=d}for(let e=0;e<r;e++){let t=e*(n+1);for(let e=0;e<n;e++){let r=e+t,i=r,a=r+n+1,s=r+n+2,c=r+1;o.push(i,a,c),o.push(a,s,c)}}this.setIndex(o),this.setAttribute(`position`,new da(s,3)),this.setAttribute(`normal`,new da(c,3)),this.setAttribute(`uv`,new da(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}},mo=class e extends Ca{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new B,d=new B,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new da(p,3)),this.setAttribute(`normal`,new da(m,3)),this.setAttribute(`uv`,new da(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},ho=class e extends Ca{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new B,f=new B,p=new B;for(let s=0;s<=n;s++){let m=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;f.x=(e+t*Math.cos(m))*Math.cos(o),f.y=(e+t*Math.cos(m))*Math.sin(o),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(o),d.y=e*Math.sin(o),p.subVectors(f,d).normalize(),l.push(p.x,p.y,p.z),u.push(a/r),u.push(s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,a=(r+1)*(e-1)+t,o=(r+1)*e+t;s.push(n,i,o),s.push(i,a,o)}this.setIndex(s),this.setAttribute(`position`,new da(c,3)),this.setAttribute(`normal`,new da(l,3)),this.setAttribute(`uv`,new da(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};function go(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(vo(i))i.isRenderTargetTexture?(R(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(vo(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function _o(e){let t={};for(let n=0;n<e.length;n++){let r=go(e[n]);for(let e in r)t[e]=r[e]}return t}function vo(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function yo(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function bo(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:jr.workingColorSpace}var xo={clone:go,merge:_o},So=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Co=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,wo=class extends ka{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=So,this.fragmentShader=Co,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=go(e.uniforms),this.uniformsGroups=yo(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new H().setHex(r.value);break;case`v2`:this.uniforms[n].value=new Cr().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new B().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new Hr().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new V().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new qr().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},To=class extends wo{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},Eo=class extends ka{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type=`MeshLambertMaterial`,this.color=new H(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new H(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new Cr(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ri,this.combine=0,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Do=class extends ka{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=qn,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Oo=class extends ka{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function ko(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function Ao(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var jo=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],i=t[n-1],i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},Mo=class extends jo{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Wn,endingEnd:Wn}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case Gn:i=e,o=2*t-n;break;case Kn:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case Gn:a=e,s=2*n-t;break;case Kn:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},No=class extends jo{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},Po=class extends jo{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},Fo=class extends jo{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=Ro(n,t,g,y,r);i[p]=Io(x,o,_,b,m)}return i}};function Io(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function Lo(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function Ro(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=Io(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=Lo(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var zo=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=ko(t,this.TimeBufferType),this.values=ko(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:ko(e.times,Array),values:ko(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),Ao(e.settings)&&(n.settings={inTangents:ko(e.settings.inTangents,Array),outTangents:ko(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Po(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new No(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Mo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Fo(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Bn:t=this.InterpolantFactoryMethodDiscrete;break;case Vn:t=this.InterpolantFactoryMethodLinear;break;case Hn:t=this.InterpolantFactoryMethodSmooth;break;case Un:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return R(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Bn;case this.InterpolantFactoryMethodLinear:return Vn;case this.InterpolantFactoryMethodSmooth:return Hn;case this.InterpolantFactoryMethodBezier:return Un}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;Ao(this.settings)&&(Bo(this.settings.inTangents,e),Bo(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;Ao(this.settings)&&(Vo(this.settings.inTangents,e),Vo(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(z(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(z(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){z(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){z(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&nr(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){z(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===Hn,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,Ao(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function Bo(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function Vo(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}zo.prototype.ValueTypeName=``,zo.prototype.TimeBufferType=Float32Array,zo.prototype.ValueBufferType=Float32Array,zo.prototype.DefaultInterpolation=Vn;var Ho=class extends zo{constructor(e,t,n){super(e,t,n)}};Ho.prototype.ValueTypeName=`bool`,Ho.prototype.ValueBufferType=Array,Ho.prototype.DefaultInterpolation=Bn,Ho.prototype.InterpolantFactoryMethodLinear=void 0,Ho.prototype.InterpolantFactoryMethodSmooth=void 0;var Uo=class extends zo{constructor(e,t,n,r){super(e,t,n,r)}};Uo.prototype.ValueTypeName=`color`;var Wo=class extends zo{constructor(e,t,n,r){super(e,t,n,r)}};Wo.prototype.ValueTypeName=`number`;var Go=class extends jo{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)wr.slerpFlat(i,0,a,c-o,a,c,s);return i}},Ko=class extends zo{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new Go(this.times,this.values,this.getValueSize(),e)}};Ko.prototype.ValueTypeName=`quaternion`,Ko.prototype.InterpolantFactoryMethodSmooth=void 0;var qo=class extends zo{constructor(e,t,n){super(e,t,n)}};qo.prototype.ValueTypeName=`string`,qo.prototype.ValueBufferType=Array,qo.prototype.DefaultInterpolation=Bn,qo.prototype.InterpolantFactoryMethodLinear=void 0,qo.prototype.InterpolantFactoryMethodSmooth=void 0;var Jo=class extends zo{constructor(e,t,n,r){super(e,t,n,r)}};Jo.prototype.ValueTypeName=`vector`;var Yo=class extends bi{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new H(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Xo=class extends Yo{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(bi.DEFAULT_UP),this.updateMatrix(),this.groundColor=new H(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Zo=new qr,Qo=new B,$o=new B,es=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Cr(512,512),this.mapType=Pt,this.map=null,this.mapPass=null,this.matrix=new qr,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new eo,this._frameExtents=new Cr(1,1),this._viewportCount=1,this._viewports=[new Hr(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Qo.setFromMatrixPosition(e.matrixWorld),t.position.copy(Qo),$o.setFromMatrixPosition(e.target.matrixWorld),t.lookAt($o),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){Zo.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Zo,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(Zo)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},ts=new B,ns=new wr,rs=new B,is=class extends bi{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new qr,this.projectionMatrix=new qr,this.projectionMatrixInverse=new qr,this.coordinateSystem=er,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(ts,ns,rs),rs.x===1&&rs.y===1&&rs.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ts,ns,rs.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(ts,ns,rs),rs.x===1&&rs.y===1&&rs.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ts,ns,rs.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},as=new B,os=new Cr,ss=new Cr,cs=class extends is{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=mr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(pr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return mr*2*Math.atan(Math.tan(pr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){as.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(as.x,as.y).multiplyScalar(-e/as.z),as.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(as.x,as.y).multiplyScalar(-e/as.z)}getViewSize(e,t){return this.getViewBounds(e,os,ss),t.subVectors(ss,os)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(pr*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},ls=class extends is{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},us=class extends es{constructor(){super(new ls(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},ds=class extends Yo{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(bi.DEFAULT_UP),this.updateMatrix(),this.target=new bi,this.shadow=new us}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},fs=-90,ps=1,ms=class extends bi{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new cs(fs,ps,e,t);r.layers=this.layers,this.add(r);let i=new cs(fs,ps,e,t);i.layers=this.layers,this.add(i);let a=new cs(fs,ps,e,t);a.layers=this.layers,this.add(a);let o=new cs(fs,ps,e,t);o.layers=this.layers,this.add(o);let s=new cs(fs,ps,e,t);s.layers=this.layers,this.add(s);let c=new cs(fs,ps,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},hs=class extends cs{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},gs=`\\[\\]\\.:\\/`,_s=RegExp(`[\\[\\]\\.:\\/]`,`g`),vs=`[^\\[\\]\\.:\\/]`,ys=`[^`+gs.replace(`\\.`,``)+`]`,bs=`((?:WC+[\\/:])*)`.replace(`WC`,vs),xs=`(WCOD+)?`.replace(`WCOD`,ys),Ss=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,vs),Cs=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,vs),ws=RegExp(`^`+bs+xs+Ss+Cs+`$`),Ts=[`material`,`materials`,`bones`,`map`],Es=class{constructor(e,t,n){let r=n||Ds.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Ds=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(_s,``)}static parseTrackName(e){let t=ws.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);Ts.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){R(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){z(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){z(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){z(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){z(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){z(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){z(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){z(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){z(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){z(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){z(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ds.Composite=Es,Ds.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},Ds.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},Ds.prototype.GetterByBindingType=[Ds.prototype._getValue_direct,Ds.prototype._getValue_array,Ds.prototype._getValue_arrayElement,Ds.prototype._getValue_toArray],Ds.prototype.SetterByBindingTypeAndVersioning=[[Ds.prototype._setValue_direct,Ds.prototype._setValue_direct_setNeedsUpdate,Ds.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ds.prototype._setValue_array,Ds.prototype._setValue_array_setNeedsUpdate,Ds.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ds.prototype._setValue_arrayElement,Ds.prototype._setValue_arrayElement_setNeedsUpdate,Ds.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ds.prototype._setValue_fromArray,Ds.prototype._setValue_fromArray_setNeedsUpdate,Ds.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}};function Os(e,t,n,r){let i=ks(r);switch(n){case qt:return e*t;case Qt:case $t:return e*t/i.components*i.byteLength;case en:case tn:return e*t*2/i.components*i.byteLength;case Jt:return e*t*3/i.components*i.byteLength;case Yt:case nn:return e*t*4/i.components*i.byteLength;case rn:case an:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case on:case sn:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case ln:case dn:return Math.max(e,16)*Math.max(t,8)/4;case cn:case un:return Math.max(e,8)*Math.max(t,8)/2;case fn:case pn:case hn:case gn:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case mn:case _n:case vn:case yn:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case bn:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case xn:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case Sn:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case Cn:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case wn:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case Tn:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case En:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case Dn:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case On:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case kn:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case An:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case jn:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case Mn:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case Nn:case Pn:case Fn:return Math.ceil(e/4)*Math.ceil(t/4)*16;case In:case Ln:return Math.ceil(e/4)*Math.ceil(t/4)*8;case Rn:case zn:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function ks(e){switch(e){case Pt:case Ft:return{byteLength:1,components:1};case Lt:case It:case Vt:return{byteLength:2,components:1};case Ht:case Ut:return{byteLength:2,components:4};case zt:case Rt:case Bt:return{byteLength:4,components:1};case Gt:case Kt:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`187`}})),typeof window<`u`&&(window.__THREE__?R(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`187`);function As(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function js(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var U={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},W={common:{diffuse:{value:new H(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new V},alphaMap:{value:null},alphaMapTransform:{value:new V},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new V}},envmap:{envMap:{value:null},envMapRotation:{value:new V},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new V}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new V}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new V},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new V},normalScale:{value:new Cr(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new V},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new V}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new V}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new V}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new H(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new H(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new V},alphaTest:{value:0},uvTransform:{value:new V}},sprite:{diffuse:{value:new H(0xffffff)},opacity:{value:1},center:{value:new Cr(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new V},alphaMap:{value:null},alphaMapTransform:{value:new V},alphaTest:{value:0}}},Ms={basic:{uniforms:_o([W.common,W.specularmap,W.envmap,W.aomap,W.lightmap,W.fog]),vertexShader:U.meshbasic_vert,fragmentShader:U.meshbasic_frag},lambert:{uniforms:_o([W.common,W.specularmap,W.envmap,W.aomap,W.lightmap,W.emissivemap,W.bumpmap,W.normalmap,W.displacementmap,W.fog,W.lights,{emissive:{value:new H(0)},envMapIntensity:{value:1}}]),vertexShader:U.meshlambert_vert,fragmentShader:U.meshlambert_frag},phong:{uniforms:_o([W.common,W.specularmap,W.envmap,W.aomap,W.lightmap,W.emissivemap,W.bumpmap,W.normalmap,W.displacementmap,W.fog,W.lights,{emissive:{value:new H(0)},specular:{value:new H(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:U.meshphong_vert,fragmentShader:U.meshphong_frag},standard:{uniforms:_o([W.common,W.envmap,W.aomap,W.lightmap,W.emissivemap,W.bumpmap,W.normalmap,W.displacementmap,W.roughnessmap,W.metalnessmap,W.fog,W.lights,{emissive:{value:new H(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:U.meshphysical_vert,fragmentShader:U.meshphysical_frag},toon:{uniforms:_o([W.common,W.aomap,W.lightmap,W.emissivemap,W.bumpmap,W.normalmap,W.displacementmap,W.gradientmap,W.fog,W.lights,{emissive:{value:new H(0)}}]),vertexShader:U.meshtoon_vert,fragmentShader:U.meshtoon_frag},matcap:{uniforms:_o([W.common,W.bumpmap,W.normalmap,W.displacementmap,W.fog,{matcap:{value:null}}]),vertexShader:U.meshmatcap_vert,fragmentShader:U.meshmatcap_frag},points:{uniforms:_o([W.points,W.fog]),vertexShader:U.points_vert,fragmentShader:U.points_frag},dashed:{uniforms:_o([W.common,W.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:U.linedashed_vert,fragmentShader:U.linedashed_frag},depth:{uniforms:_o([W.common,W.displacementmap]),vertexShader:U.depth_vert,fragmentShader:U.depth_frag},normal:{uniforms:_o([W.common,W.bumpmap,W.normalmap,W.displacementmap,{opacity:{value:1}}]),vertexShader:U.meshnormal_vert,fragmentShader:U.meshnormal_frag},sprite:{uniforms:_o([W.sprite,W.fog]),vertexShader:U.sprite_vert,fragmentShader:U.sprite_frag},background:{uniforms:{uvTransform:{value:new V},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:U.background_vert,fragmentShader:U.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new V}},vertexShader:U.backgroundCube_vert,fragmentShader:U.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:U.cube_vert,fragmentShader:U.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:U.equirect_vert,fragmentShader:U.equirect_frag},distance:{uniforms:_o([W.common,W.displacementmap,{referencePosition:{value:new B},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:U.distance_vert,fragmentShader:U.distance_frag},shadow:{uniforms:_o([W.lights,W.fog,{color:{value:new H(0)},opacity:{value:1}}]),vertexShader:U.shadow_vert,fragmentShader:U.shadow_frag}};Ms.physical={uniforms:_o([Ms.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new V},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new V},clearcoatNormalScale:{value:new Cr(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new V},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new V},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new V},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new V},sheen:{value:0},sheenColor:{value:new H(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new V},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new V},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new V},transmissionSamplerSize:{value:new Cr},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new V},attenuationDistance:{value:0},attenuationColor:{value:new H(0)},specularColor:{value:new H(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new V},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new V},anisotropyVector:{value:new Cr},anisotropyMap:{value:null},anisotropyMapTransform:{value:new V}}]),vertexShader:U.meshphysical_vert,fragmentShader:U.meshphysical_frag};var Ns={r:0,b:0,g:0},Ps=new qr,Fs=new V;Fs.set(-1,0,0,0,1,0,0,0,1);function Is(e,t,n,r,i,a){let o=new H(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t){let r=!1,i=p(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function h(t,n){let i=p(n);i&&i.isCubeTexture?(l===void 0&&(l=new qa(new co(1,1,1),new wo({name:`BackgroundCubeMaterial`,uniforms:go(Ms.backgroundCube.uniforms),vertexShader:Ms.backgroundCube.vertexShader,fragmentShader:Ms.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(Ps.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(Fs),l.material.toneMapped=jr.getTransfer(i.colorSpace)!==Zn,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new qa(new fo(2,2),new wo({name:`BackgroundMaterial`,uniforms:go(Ms.background.uniforms),vertexShader:Ms.background.vertexShader,fragmentShader:Ms.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=jr.getTransfer(i.colorSpace)!==Zn,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))}function g(t,r){t.getRGB(Ns,bo(e)),n.buffers.color.setClear(Ns.r,Ns.g,Ns.b,r,a)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:m,addToRenderList:h,dispose:_}}function Ls(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function Rs(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function zs(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(R(`WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),f=n.logarithmicDepthBuffer===!0&&d===!1;n.reversedDepthBuffer===!0&&d===!1&&R(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&d===!0&&R(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=e.getParameter(e.MAX_SAMPLES),S=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:x,samples:S}}function Bs(e){let t=this,n=null,r=0,i=!1,a=!1,o=new Da,s=new V,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var Vs=class extends Wr{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new ro(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new co(5,5,5),i=new wo({name:`CubemapFromEquirect`,uniforms:go(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new qa(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=jt),new ms(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},Hs=256,Us=3,Ws=20,Gs=256,Ks=16,qs=3,Js=new B,Ys=new H,Xs=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new ms(1,10,null),this._boxMesh=new qa(new co(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=Js}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(Ys));let h=new ms(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=rc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=nc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Hs,yr(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?Hs:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=Zs(e,!1,!1),n=Math.log2(e)-Us;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Zs(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=rc()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=nc()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=$s(),this._integrationMaterial=ec());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/Ks);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-qs)a.roughness.value=s,this._renderCube(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(Gs*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._renderCube(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=tc());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(i,0,n)}};function Zs(e,t,n){return new Vs(e,{minFilter:Nt,generateMipmaps:t,type:Vt,colorSpace:Yn,depthBuffer:n})}function Qs(e,t,n){return new wo({name:e,uniforms:t,vertexShader:U.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function $s(){return Qs(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Gs}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function ec(){return Qs(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Ks}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function tc(){return Qs(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Ws}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function nc(){return Qs(`PMREMEquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function rc(){return Qs(`PMREMCubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function ic(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return s(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new Vs(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new Xs(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new Xs(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function ac(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&cr(`WebGLRenderer: `+e+` extension not supported.`),t}}}function oc(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t}function u(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function d(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.array.length/3-1:n.array.length,s=new(r.count>=65535?ua:la)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}function f(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&d(e)}else d(e);return a.get(e)}function p(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}return{get:l,update:u,getWireframeAttribute:f,dispose:p}}function sc(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function cc(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:z(`WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function lc(e,t,n){let r=new WeakMap,i=new Hr;function a(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new Gr(h,p,m,u);g.type=Bt,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new Cr(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}return{update:a}}function uc(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var dc={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function fc(e,t,n,r,i,a){let o=new Wr(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new Ca;u.setAttribute(`position`,new da([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new da([0,2,0,0,2,0],2));let d=new To({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new qa(u,d),p=new ls(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new Wr(t,n,{type:Vt,depthBuffer:!1,stencilBuffer:!1}),c=new Wr(t,n,{type:Vt,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new ao(t,n),a===!0&&(l.format=Zt,l.type=Wt)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e,t){e.toneMapping=_,g=!0;let n=o,r=s;for(let i=0;i<y.length;i++){let a=y[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},jr.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=dc[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),u.dispose(),d.dispose()}}var pc=new Vr,mc=new ao(1,1),hc=new oo(1),gc=new Gr,_c=new Kr,vc=new ro,yc=[],bc=[],xc=new Float32Array(16),Sc=new Float32Array(9),Cc=new Float32Array(4);function wc(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=yc[i];if(a===void 0&&(a=new Float32Array(i),yc[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function Tc(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function Ec(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function Dc(e,t){let n=bc[t];n===void 0&&(n=new Int32Array(t),bc[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function Oc(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function kc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Tc(n,t))return;e.uniform2fv(this.addr,t),Ec(n,t)}}function Ac(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(Tc(n,t))return;e.uniform3fv(this.addr,t),Ec(n,t)}}function jc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Tc(n,t))return;e.uniform4fv(this.addr,t),Ec(n,t)}}function Mc(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Tc(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),Ec(n,t)}else{if(Tc(n,r))return;Cc.set(r),e.uniformMatrix2fv(this.addr,!1,Cc),Ec(n,r)}}function Nc(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Tc(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),Ec(n,t)}else{if(Tc(n,r))return;Sc.set(r),e.uniformMatrix3fv(this.addr,!1,Sc),Ec(n,r)}}function Pc(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Tc(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),Ec(n,t)}else{if(Tc(n,r))return;xc.set(r),e.uniformMatrix4fv(this.addr,!1,xc),Ec(n,r)}}function Fc(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function Ic(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Tc(n,t))return;e.uniform2iv(this.addr,t),Ec(n,t)}}function Lc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(Tc(n,t))return;e.uniform3iv(this.addr,t),Ec(n,t)}}function Rc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Tc(n,t))return;e.uniform4iv(this.addr,t),Ec(n,t)}}function zc(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function Bc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Tc(n,t))return;e.uniform2uiv(this.addr,t),Ec(n,t)}}function Vc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(Tc(n,t))return;e.uniform3uiv(this.addr,t),Ec(n,t)}}function Hc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Tc(n,t))return;e.uniform4uiv(this.addr,t),Ec(n,t)}}function Uc(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function Wc(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_2D_SHADOW?Uc(mc):pc,n.setTexture2D(t||a,i)}function Gc(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||_c,i)}function Kc(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_CUBE_SHADOW?Uc(hc):vc,n.setTextureCube(t||a,i)}function qc(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||gc,i)}function Jc(e){switch(e){case 5126:return Oc;case 35664:return kc;case 35665:return Ac;case 35666:return jc;case 35674:return Mc;case 35675:return Nc;case 35676:return Pc;case 5124:case 35670:return Fc;case 35667:case 35671:return Ic;case 35668:case 35672:return Lc;case 35669:case 35673:return Rc;case 5125:return zc;case 36294:return Bc;case 36295:return Vc;case 36296:return Hc;case 35678:case 36198:case 36298:case 36306:case 35682:return Wc;case 35679:case 36299:case 36307:return Gc;case 35680:case 36300:case 36308:case 36293:return Kc;case 36289:case 36303:case 36311:case 36292:return qc}}function Yc(e,t){e.uniform1fv(this.addr,t)}function Xc(e,t){let n=wc(t,this.size,2);e.uniform2fv(this.addr,n)}function Zc(e,t){let n=wc(t,this.size,3);e.uniform3fv(this.addr,n)}function Qc(e,t){let n=wc(t,this.size,4);e.uniform4fv(this.addr,n)}function $c(e,t){let n=wc(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function el(e,t){let n=wc(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function tl(e,t){let n=wc(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function nl(e,t){e.uniform1iv(this.addr,t)}function rl(e,t){e.uniform2iv(this.addr,t)}function il(e,t){e.uniform3iv(this.addr,t)}function al(e,t){e.uniform4iv(this.addr,t)}function ol(e,t){e.uniform1uiv(this.addr,t)}function sl(e,t){e.uniform2uiv(this.addr,t)}function cl(e,t){e.uniform3uiv(this.addr,t)}function ll(e,t){e.uniform4uiv(this.addr,t)}function ul(e,t,n){let r=this.cache,i=t.length,a=Dc(n,i);Tc(r,a)||(e.uniform1iv(this.addr,a),Ec(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?Uc(mc):pc;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function dl(e,t,n){let r=this.cache,i=t.length,a=Dc(n,i);Tc(r,a)||(e.uniform1iv(this.addr,a),Ec(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||_c,a[e])}function fl(e,t,n){let r=this.cache,i=t.length,a=Dc(n,i);Tc(r,a)||(e.uniform1iv(this.addr,a),Ec(r,a));let o;o=this.type===e.SAMPLER_CUBE_SHADOW?Uc(hc):vc;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function pl(e,t,n){let r=this.cache,i=t.length,a=Dc(n,i);Tc(r,a)||(e.uniform1iv(this.addr,a),Ec(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||gc,a[e])}function ml(e){switch(e){case 5126:return Yc;case 35664:return Xc;case 35665:return Zc;case 35666:return Qc;case 35674:return $c;case 35675:return el;case 35676:return tl;case 5124:case 35670:return nl;case 35667:case 35671:return rl;case 35668:case 35672:return il;case 35669:case 35673:return al;case 5125:return ol;case 36294:return sl;case 36295:return cl;case 36296:return ll;case 35678:case 36198:case 36298:case 36306:case 35682:return ul;case 35679:case 36299:case 36307:return dl;case 35680:case 36300:case 36308:case 36293:return fl;case 36289:case 36303:case 36311:case 36292:return pl}}var hl=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Jc(t.type)}},gl=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=ml(t.type)}},_l=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},vl=/(\w+)(\])?(\[|\.)?/g;function yl(e,t){e.seq.push(t),e.map[t.id]=t}function bl(e,t,n){let r=e.name,i=r.length;for(vl.lastIndex=0;;){let a=vl.exec(r),o=vl.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){yl(n,l===void 0?new hl(s,e,t):new gl(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new _l(s),yl(n,e)),n=e}}}var xl=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);bl(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function Sl(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var Cl=37297,wl=0;function Tl(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var El=new V;function Dl(e){jr._getMatrix(El,jr.workingColorSpace,e);let t=`mat3( ${El.elements.map(e=>e.toFixed(4))} )`;switch(jr.getTransfer(e)){case Xn:return[t,`LinearTransferOETF`];case Zn:return[t,`sRGBTransferOETF`];default:return R(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function Ol(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+Tl(e.getShaderSource(t),r)}return i}function kl(e,t){let n=Dl(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}var Al={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function jl(e,t){let n=Al[t];return n===void 0?(R(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var Ml=new B;function Nl(){return jr.getLuminanceCoefficients(Ml),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${Ml.x.toFixed(4)}, ${Ml.y.toFixed(4)}, ${Ml.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function Pl(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(Ll).join(`
`)}function Fl(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function Il(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function Ll(e){return e!==``}function Rl(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function zl(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Bl=/^[ \t]*#include +<([\w\d./]+)>/gm;function Vl(e){return e.replace(Bl,Hl)}function Hl(e,t){let n=U[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return Vl(n)}var Ul=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Wl(e){return e.replace(Ul,Gl)}function Gl(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function Kl(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var ql={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function Jl(e){return ql[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var Yl={302:`ENVMAP_MODE_REFRACTION`};function Xl(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:Yl[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var Zl={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function Ql(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:Zl[e.combine]||`ENVMAP_BLENDING_NONE`}function $l(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=Jl(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=Xl(n),d=Ql(n),f=Pl(n),p=Fl(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(Ll).join(`
`),h.length>0&&(h+=`
`),g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(Ll).join(`
`),g.length>0&&(g+=`
`)):(h=[Kl(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(Ll).join(`
`),g=[Kl(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:U.tonemapping_pars_fragment,n.toneMapping===0?``:jl(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,U.colorspace_pars_fragment,kl(`linearToOutputTexel`,n.outputColorSpace),Nl(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(Ll).join(`
`)),o=Vl(o),o=Rl(o,n),o=zl(o,n),s=Vl(s),s=Rl(s,n),s=zl(s,n),o=Wl(o),s=Wl(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=Sl(i,i.VERTEX_SHADER,v),x=Sl(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=Ol(i,b,`vertex`),n=Ol(i,x,`fragment`);z(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):R(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new xl(i,m),w=Il(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,Cl)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=wl++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var eu=0,tu=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new nu(e),t.set(e,n)),n}},nu=class{constructor(e){this.id=eu++,this.code=e,this.usedTimes=0}};function ru(e){return e===1030||e===37490||e===36285}function iu(e,t,n,r,i,a){let o=new ii,s=new tu,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(i,o,l,u,m,h){let g=u.fog,_=m.geometry,v=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,b=t.get(i.envMap||v,y),x=f[i.type],S=r.precision;i.precision!==null&&(S=r.getMaxPrecision(i.precision),S!==i.precision&&R(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,S,`instead.`));let C=_.morphAttributes.position||_.morphAttributes.normal||_.morphAttributes.color,w=C===void 0?0:C.length,T=0;_.morphAttributes.position!==void 0&&(T=1),_.morphAttributes.normal!==void 0&&(T=2),_.morphAttributes.color!==void 0&&(T=3);let E,D,O,k;if(x){let e=Ms[x];E=e.vertexShader,D=e.fragmentShader}else{E=i.vertexShader,D=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),O=e.id,k=t.id}let A=e.getRenderTarget(),j=e.state.buffers.depth.getReversed(),ee=m.isInstancedMesh===!0,M=m.isBatchedMesh===!0,te=!!i.map,ne=!!i.matcap,re=!!b,ie=re&&b.isPMREMTexture===!0,ae=!!i.aoMap,oe=!!i.lightMap,se=!!i.bumpMap&&i.wireframe===!1,ce=!!i.normalMap,le=!!i.displacementMap,ue=!!i.emissiveMap,de=!!i.metalnessMap,fe=!!i.roughnessMap,pe=i.anisotropy>0,me=i.clearcoat>0,he=i.diffuseRoughness>0,ge=i.dispersion>0,_e=i.retroreflectivity>0,ve=i.iridescence>0,ye=i.sheen>0,be=i.transmission>0,xe=pe&&!!i.anisotropyMap,Se=me&&!!i.clearcoatMap,Ce=me&&!!i.clearcoatNormalMap,we=me&&!!i.clearcoatRoughnessMap,Te=he&&!!i.diffuseRoughnessMap,N=ve&&!!i.iridescenceMap,Ee=ve&&!!i.iridescenceThicknessMap,De=ye&&!!i.sheenColorMap,P=ye&&!!i.sheenRoughnessMap,F=!!i.specularMap,Oe=!!i.specularColorMap,I=!!i.specularIntensityMap,L=be&&!!i.transmissionMap,ke=be&&!!i.thicknessMap,Ae=!!i.gradientMap,je=!!i.alphaMap,Me=i.alphaTest>0,Ne=!!i.alphaHash,Pe=!!i.extensions,Fe=0;i.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(Fe=e.toneMapping);let Ie=ie?b.isCompressedCubeTexture?b.image[0].mipmaps:b.mipmaps:null,Le={shaderID:x,shaderType:i.type,shaderName:i.name,vertexShader:E,fragmentShader:D,defines:i.defines,customVertexShaderID:O,customFragmentShaderID:k,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:S,batching:M,batchingColor:M&&m._colorsTexture!==null,instancing:ee,instancingColor:ee&&m.instanceColor!==null,instancingMorph:ee&&m.morphTexture!==null,outputColorSpace:A===null?e.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:jr.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:te,matcap:ne,envMap:re,envMapMode:re&&b.mapping,envMapPMREM:ie,envMapMaxLod:ie?Ie.length-1:null,envMapSize:ie?Ie[0].width:null,aoMap:ae,lightMap:oe,bumpMap:se,normalMap:ce,displacementMap:le,emissiveMap:ue,normalMapObjectSpace:ce&&i.normalMapType===1,normalMapTangentSpace:ce&&i.normalMapType===0,packedNormalMap:ce&&i.normalMapType===0&&ru(i.normalMap.format),metalnessMap:de,roughnessMap:fe,anisotropy:pe,anisotropyMap:xe,clearcoat:me,clearcoatMap:Se,clearcoatNormalMap:Ce,clearcoatRoughnessMap:we,diffuseRoughness:he,diffuseRoughnessMap:Te,dispersion:ge,retroreflection:_e,iridescence:ve,iridescenceMap:N,iridescenceThicknessMap:Ee,sheen:ye,sheenColorMap:De,sheenRoughnessMap:P,specularMap:F,specularColorMap:Oe,specularIntensityMap:I,transmission:be,transmissionMap:L,thicknessMap:ke,gradientMap:Ae,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:je,alphaTest:Me,alphaHash:Ne,combine:i.combine,mapUv:te&&p(i.map.channel),aoMapUv:ae&&p(i.aoMap.channel),lightMapUv:oe&&p(i.lightMap.channel),bumpMapUv:se&&p(i.bumpMap.channel),normalMapUv:ce&&p(i.normalMap.channel),displacementMapUv:le&&p(i.displacementMap.channel),emissiveMapUv:ue&&p(i.emissiveMap.channel),metalnessMapUv:de&&p(i.metalnessMap.channel),roughnessMapUv:fe&&p(i.roughnessMap.channel),anisotropyMapUv:xe&&p(i.anisotropyMap.channel),clearcoatMapUv:Se&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:Ce&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:we&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:Te&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:N&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:Ee&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:De&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:P&&p(i.sheenRoughnessMap.channel),specularMapUv:F&&p(i.specularMap.channel),specularColorMapUv:Oe&&p(i.specularColorMap.channel),specularIntensityMapUv:I&&p(i.specularIntensityMap.channel),transmissionMapUv:L&&p(i.transmissionMap.channel),thicknessMapUv:ke&&p(i.thicknessMap.channel),alphaMapUv:je&&p(i.alphaMap.channel),vertexTangents:!!_.attributes.tangent&&(ce||pe),vertexNormals:!!_.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!_.attributes.color&&_.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!_.attributes.uv&&(te||je),fog:!!g,useFog:i.fog===!0,fogExp2:!!g&&g.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||_.attributes.normal===void 0&&ce===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:j,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:_.attributes.position!==void 0,morphTargets:_.morphAttributes.position!==void 0,morphNormals:_.morphAttributes.normal!==void 0,morphColors:_.morphAttributes.color!==void 0,morphTargetsCount:w,morphTextureStride:T,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:Fe,decodeVideoTexture:te&&i.map.isVideoTexture===!0&&jr.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:ue&&i.emissiveMap.isVideoTexture===!0&&jr.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:Pe&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(Pe&&i.extensions.multiDraw===!0||M)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return Le.vertexUv1s=c.has(1),Le.vertexUv2s=c.has(2),Le.vertexUv3s=c.has(3),c.clear(),Le}function h(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(g(n,t),_(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function g(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function _(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}function v(e){let t=f[e.type],n;if(t){let e=Ms[t];n=xo.clone(e.uniforms)}else n=e.uniforms;return n}function y(t,n){let r=u.get(n);return r===void 0?(r=new $l(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r}function b(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}}function x(e){s.remove(e)}function S(){s.dispose()}return{getParameters:m,getProgramCacheKey:h,getUniforms:v,acquireProgram:y,releaseProgram:b,releaseShaderCache:x,programs:l,dispose:S}}function au(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function ou(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function su(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function cu(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l,u){u.reversedDepth===!0&&(c=-c);let d=s(e,t,a,o,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||ou),r.length>1&&r.sort(t||su),i.length>1&&i.sort(t||su)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function lu(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new cu,e.set(t,[i])):n>=r.length?(i=new cu,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function uu(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new B,color:new H};break;case`SpotLight`:n={position:new B,direction:new B,color:new H,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new B,color:new H,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new B,skyColor:new H,groundColor:new H};break;case`RectAreaLight`:n={color:new H,position:new B,halfWidth:new B,halfHeight:new B}}return e[t.id]=n,n}}}function du(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Cr};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Cr,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var fu=0;function pu(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function mu(e){let t=new uu,n=du(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new B);let i=new B,a=new qr,o=new qr;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(pu);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=W.LTC_FLOAT_1,r.rectAreaLTC2=W.LTC_FLOAT_2):(r.rectAreaLTC1=W.LTC_HALF_1,r.rectAreaLTC2=W.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=fu++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}}return{setup:s,setupView:c,state:r}}function hu(e){let t=new mu(e),n=[],r=[],i=[];function a(e){u.camera=e,n.length=0,r.length=0,i.length=0}function o(e){e.isLightProbeGrid?i.push(e):n.push(e)}function s(e){r.push(e)}function c(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)}function l(e){t.setupView(n,e)}let u={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:u,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:s}}function gu(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new hu(e),t.set(n,[a])):r>=i.length?(a=new hu(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var _u=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,vu=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,yu=[new B(1,0,0),new B(-1,0,0),new B(0,1,0),new B(0,-1,0),new B(0,0,1),new B(0,0,-1)],bu=[new B(0,-1,0),new B(0,-1,0),new B(0,0,1),new B(0,0,-1),new B(0,-1,0),new B(0,-1,0)],xu=new qr,Su=new B,Cu=new B;function wu(e,t,n){let r=new eo,i=new Cr,a=new Cr,o=new Hr,s=new Do,c=new Oo,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new wo({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Cr},radius:{value:4}},vertexShader:_u,fragmentShader:vu}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new Ca;m.setAttribute(`position`,new ca(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new qa(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(R(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){R(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){R(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new Wr(i.x,i.y,{format:en,type:Vt,minFilter:jt,magFilter:jt,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new ao(i.x,i.y,Bt),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=Xt,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=Ot,d.map.depthTexture.magFilter=Ot}else l.isPointLight?(d.map=new Vs(i.x),d.map.depthTexture=new oo(i.x,zt)):(d.map=new Wr(i.x,i.y),d.map.depthTexture=new ao(i.x,i.y,zt)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=Xt,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=jt,d.map.depthTexture.magFilter=jt):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=Ot,d.map.depthTexture.magFilter=Ot);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);let _=d.camera.layers.mask&0xfffffffe?d.camera.layers:s.layers;for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),Su.setFromMatrixPosition(l.matrixWorld),e.position.copy(Su),Cu.copy(e.position),Cu.add(yu[t]),e.up.copy(bu[t]),e.lookAt(Cu),e.updateMatrixWorld(),n.makeTranslation(-Su.x,-Su.y,-Su.z),xu.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(xu,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),b(n,s,i,l,_,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new Wr(i.x,i.y,{format:en,type:Vt}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=y(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)b(l[e],i,a,o,s,c)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function Tu(e,t){function n(){let t=!1,n=new Hr,r=null,i=new Hr(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?de(e.DEPTH_TEST):fe(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=ur[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?de(e.STENCIL_TEST):fe(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let a=new n,o=new r,s=new i,c={},l=new WeakMap,u={},d={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new H(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,j=null,ee=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),M=!1,te=0,ne=e.getParameter(e.VERSION);ne.indexOf(`WebGL`)===-1?ne.indexOf(`OpenGL ES`)!==-1&&(te=parseFloat(/^OpenGL ES (\d)/.exec(ne)[1]),M=te>=2):(te=parseFloat(/^WebGL (\d)/.exec(ne)[1]),M=te>=1);let re=null,ie={},ae=e.getParameter(e.SCISSOR_BOX),oe=e.getParameter(e.VIEWPORT),se=new Hr().fromArray(ae),ce=new Hr().fromArray(oe);function le(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let ue={};ue[e.TEXTURE_2D]=le(e.TEXTURE_2D,e.TEXTURE_2D,1),ue[e.TEXTURE_CUBE_MAP]=le(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),ue[e.TEXTURE_2D_ARRAY]=le(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),ue[e.TEXTURE_3D]=le(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),de(e.DEPTH_TEST),o.setFunc(3),be(!1),xe(1),de(e.CULL_FACE),ve(0);function de(t){u[t]!==!0&&(e.enable(t),u[t]=!0)}function fe(t){u[t]!==!1&&(e.disable(t),u[t]=!1)}function pe(t,n){return f[t]!==n&&(e.bindFramebuffer(t,n),f[t]=n,t===e.DRAW_FRAMEBUFFER&&(f[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(f[e.DRAW_FRAMEBUFFER]=n),!0)}function me(t,n){let r=m,i=!1;if(t){r=p.get(n),r===void 0&&(r=[],p.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function he(t){return h!==t&&(e.useProgram(t),h=t,!0)}let ge={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};ge[103]=e.MIN,ge[104]=e.MAX;let _e={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function ve(t,n,r,i,a,o,s,c,l,u){if(t===0)g===!0&&(fe(e.BLEND),g=!1);else if(g===!1&&(de(e.BLEND),g=!0),t!==5){if(t!==_||u!==E){if((v!==100||x!==100)&&(e.blendEquation(e.FUNC_ADD),v=100,x=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:z(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:z(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:z(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:z(`WebGLState: Invalid blending: `,t)}y=null,b=null,S=null,C=null,w.set(0,0,0),T=0,_=t,E=u}}else a||=n,o||=r,s||=i,(n!==v||a!==x)&&(e.blendEquationSeparate(ge[n],ge[a]),v=n,x=a),(r!==y||i!==b||o!==S||s!==C)&&(e.blendFuncSeparate(_e[r],_e[i],_e[o],_e[s]),y=r,b=i,S=o,C=s),(c.equals(w)===!1||l!==T)&&(e.blendColor(c.r,c.g,c.b,l),w.copy(c),T=l),_=t,E=!1}function ye(t,n){t.side===2?fe(e.CULL_FACE):de(e.CULL_FACE);let r=t.side===1;n&&(r=!r),be(r),t.blending===1&&t.transparent===!1?ve(0):ve(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),o.setFunc(t.depthFunc),o.setTest(t.depthTest),o.setMask(t.depthWrite),a.setMask(t.colorWrite);let i=t.stencilWrite;s.setTest(i),i&&(s.setMask(t.stencilWriteMask),s.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),s.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),Ce(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?de(e.SAMPLE_ALPHA_TO_COVERAGE):fe(e.SAMPLE_ALPHA_TO_COVERAGE)}function be(t){D!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),D=t)}function xe(t){t===0?fe(e.CULL_FACE):(de(e.CULL_FACE),t!==O&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),O=t}function Se(t){t!==k&&(M&&e.lineWidth(t),k=t)}function Ce(t,n,r){t?(de(e.POLYGON_OFFSET_FILL),(A!==n||j!==r)&&(A=n,j=r,o.getReversed()&&(n=-n,r=-r),e.polygonOffset(n,r))):fe(e.POLYGON_OFFSET_FILL)}function we(t){t?de(e.SCISSOR_TEST):fe(e.SCISSOR_TEST)}function Te(t){t===void 0&&(t=e.TEXTURE0+ee-1),re!==t&&(e.activeTexture(t),re=t)}function N(t,n,r){r===void 0&&(r=re===null?e.TEXTURE0+ee-1:re);let i=ie[r];i===void 0&&(i={type:void 0,texture:void 0},ie[r]=i),(i.type!==t||i.texture!==n)&&(re!==r&&(e.activeTexture(r),re=r),e.bindTexture(t,n||ue[t]),i.type=t,i.texture=n)}function Ee(){let t=ie[re];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function De(){try{e.compressedTexImage2D(...arguments)}catch(e){z(`WebGLState:`,e)}}function P(){try{e.compressedTexImage3D(...arguments)}catch(e){z(`WebGLState:`,e)}}function F(){try{e.texSubImage2D(...arguments)}catch(e){z(`WebGLState:`,e)}}function Oe(){try{e.texSubImage3D(...arguments)}catch(e){z(`WebGLState:`,e)}}function I(){try{e.compressedTexSubImage2D(...arguments)}catch(e){z(`WebGLState:`,e)}}function L(){try{e.compressedTexSubImage3D(...arguments)}catch(e){z(`WebGLState:`,e)}}function ke(){try{e.texStorage2D(...arguments)}catch(e){z(`WebGLState:`,e)}}function Ae(){try{e.texStorage3D(...arguments)}catch(e){z(`WebGLState:`,e)}}function je(){try{e.texImage2D(...arguments)}catch(e){z(`WebGLState:`,e)}}function Me(){try{e.texImage3D(...arguments)}catch(e){z(`WebGLState:`,e)}}function Ne(t){return d[t]===void 0?e.getParameter(t):d[t]}function Pe(t,n){d[t]!==n&&(e.pixelStorei(t,n),d[t]=n)}function Fe(t){se.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),se.copy(t))}function Ie(t){ce.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),ce.copy(t))}function Le(t,n){let r=l.get(n);r===void 0&&(r=new WeakMap,l.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))}function Re(t,n,r){let i=l.get(n).get(t);c[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),c[i]=r)}function ze(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},d={},re=null,ie={},f={},c={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new H(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,j=null,se.set(0,0,e.canvas.width,e.canvas.height),ce.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:de,disable:fe,bindFramebuffer:pe,drawBuffers:me,useProgram:he,setBlending:ve,setMaterial:ye,setFlipSided:be,setCullFace:xe,setLineWidth:Se,setPolygonOffset:Ce,setScissorTest:we,activeTexture:Te,bindTexture:N,unbindTexture:Ee,compressedTexImage2D:De,compressedTexImage3D:P,texImage2D:je,texImage3D:Me,pixelStorei:Pe,getParameter:Ne,updateUBOMapping:Le,uniformBlockBinding:Re,texStorage2D:ke,texStorage3D:Ae,texSubImage2D:F,texSubImage3D:Oe,compressedTexSubImage2D:I,compressedTexSubImage3D:L,scissor:Fe,viewport:Ie,reset:ze}}function Eu(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Cr,u=new WeakMap,d=new Set,f,p=new WeakMap,m=new Set,h=new FinalizationRegistry(e=>m.delete(e)),g=!1;try{g=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function _(e,t){return g?new OffscreenCanvas(e,t):rr(`canvas`)}function v(e,t,n){let r=1,i=Ce(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=_(n,a));let o=t?_(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),R(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&R(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function y(e){return e.generateMipmaps}function b(t){e.generateMipmap(t)}function x(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function S(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];R(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&(c=t.get(`EXT_texture_norm16`),c||R(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?Xn:jr.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function C(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,R(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function w(e,t){return y(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function T(e){let t=new WeakRef(e);r.get(e).__ref=t,m.add(t),h.register(e,t,t)}function E(e){let t=r.get(e).__ref;t!==void 0&&(m.delete(t),h.unregister(t))}function D(e){k(e.target)}function O(e){A(e.target)}function k(e){e.removeEventListener(`dispose`,D),E(e),j(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function A(e){e.removeEventListener(`dispose`,O),E(e),M(e)}function j(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&ee(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}function ee(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}function M(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&k(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}let te=0;function ne(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function re(t,i){let a=r.get(t);if(t.isVideoTexture&&xe(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)R(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)R(`WebGLRenderer: Texture marked for update but image is incomplete`);else{fe(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function ie(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?pe(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let ae={[Tt]:e.REPEAT,[Et]:e.CLAMP_TO_EDGE,[Dt]:e.MIRRORED_REPEAT},oe={[Ot]:e.NEAREST,[kt]:e.NEAREST_MIPMAP_NEAREST,[At]:e.NEAREST_MIPMAP_LINEAR,[jt]:e.LINEAR,[Mt]:e.LINEAR_MIPMAP_NEAREST,[Nt]:e.LINEAR_MIPMAP_LINEAR},se={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function ce(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&R(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,ae[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,ae[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,ae[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,oe[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,oe[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,se[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function le(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,D),T(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=ne(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&ee(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function ue(e,t,n){return Math.floor(Math.floor(e/n)/t)}function de(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=ue(n.start,r.width,4),c=ue(t.start,r.width,4);n.start<=i+1&&a===c&&ue(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function fe(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=le(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=jr.getPrimaries(jr.workingColorSpace),r=o.colorSpace===``?null:jr.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let t=v(o.image,!1,i.maxTextureSize);t=Se(o,t);let r=a.convert(o.format,o.colorSpace),p=a.convert(o.type),m=S(o.internalFormat,r,p,o.normalized,o.colorSpace,o.isVideoTexture);ce(c,o);let h,g=o.mipmaps,_=o.isVideoTexture!==!0,x=f.__version===void 0||l===!0,T=u.dataReady,E=w(o,t);if(o.isDepthTexture)m=C(o.format===Zt,o.type),x&&(_?n.texStorage2D(e.TEXTURE_2D,1,m,t.width,t.height):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,null));else if(o.isDataTexture){if(g.length>0){_&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data);o.generateMipmaps=!1}else _?(x&&n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height),T&&de(o,t,r,p)):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,t.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){_&&x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,g[0].width,g[0].height,t.depth);for(let i=0,a=g.length;i<a;i++)if(h=g[i],o.format!==1023){if(r!==null){if(_){if(T){if(o.layerUpdates.size>0){let t=Os(h.width,h.height,o.format,o.type);for(let a of o.layerUpdates){let o=h.data.subarray(a*t/h.data.BYTES_PER_ELEMENT,(a+1)*t/h.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,a,h.width,h.height,1,r,o)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,h.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,h.data,0,0)}else R(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else _?T&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,p,h.data):n.texImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,r,p,h.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{_&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],o.format===1023?_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data):r===null?R(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):_?T&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,h.data):n.compressedTexImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,h.data)}}else if(o.isDataArrayTexture){if(_){if(x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,t.width,t.height,t.depth),T){if(o.layerUpdates.size>0){let i=Os(t.width,t.height,o.format,o.type);for(let a of o.layerUpdates){let o=t.data.subarray(a*i/t.data.BYTES_PER_ELEMENT,(a+1)*i/t.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,t.width,t.height,1,r,p,o)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,m,t.width,t.height,t.depth,0,r,p,t.data)}else if(o.isData3DTexture)_?(x&&n.texStorage3D(e.TEXTURE_3D,E,m,t.width,t.height,t.depth),T&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)):n.texImage3D(e.TEXTURE_3D,0,m,t.width,t.height,t.depth,0,r,p,t.data);else if(o.isFramebufferTexture){if(x){if(_)n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height);else{let i=t.width,a=t.height;for(let t=0;t<E;t++)n.texImage2D(e.TEXTURE_2D,t,m,i,a,0,r,p,null),i>>=1,a>>=1}}}else if(o.isHTMLTexture){if(`texElementImage2D`in e){let n=e.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),t.parentNode!==n){n.appendChild(t),d.add(o),n.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(g.length>0){if(_&&x){let t=Ce(g[0]);n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height)}for(let t=0,i=g.length;t<i;t++)h=g[t],_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,r,p,h):n.texImage2D(e.TEXTURE_2D,t,m,r,p,h);o.generateMipmaps=!1}else if(_){if(x){let r=Ce(t);n.texStorage2D(e.TEXTURE_2D,E,m,r.width,r.height)}T&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,r,p,t)}else n.texImage2D(e.TEXTURE_2D,0,m,r,p,t);y(o)&&o.mipmapsAutoUpdate===!0&&b(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function pe(t,o,s){if(o.image.length!==6)return;let c=le(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=jr.getPrimaries(jr.workingColorSpace),r=o.colorSpace===``?null:jr.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=v(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=Se(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),x=S(o.internalFormat,g,_,o.normalized,o.colorSpace),T=o.isVideoTexture!==!0,E=u.__version===void 0||c===!0,D=l.dataReady,O=w(o,h);ce(e.TEXTURE_CUBE_MAP,o);let k;if(o.isDepthTexture){if(x=C(o.format===Zt,o.type),E){if(T)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,x,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,h.width,h.height,0,g,_,null)}}else if(f){T&&E&&n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,h.width,h.height);for(let t=0;t<6;t++){k=m[t].mipmaps;for(let r=0;r<k.length;r++){let i=k[r];o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,g,_,i.data):g===null?R(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,i.data)}}}else{if(k=o.mipmaps,T&&E){k.length>0&&O++;let t=Ce(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,t.width,t.height)}for(let t=0;t<6;t++)if(p){T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<k.length;r++){let i=k[r].image[t].image;T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,i.width,i.height,0,g,_,i.data)}}else{T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,g,_,m[t]);for(let r=0;r<k.length;r++){let i=k[r];T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,g,_,i.image[t])}}}y(o)&&o.mipmapsAutoUpdate===!0&&b(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function me(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=S(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),be(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,ye(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function he(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=C(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;be(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,ye(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,ye(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=S(o.internalFormat,c,l,o.normalized,o.colorSpace);be(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,ye(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,ye(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function ge(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?ie(i.depthTexture,0):re(i.depthTexture,0);let u=c.__webglTexture,d=ye(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)be(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)be(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function _e(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)ge(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?ge(i.__webglFramebuffer[0],t,0):ge(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),he(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),he(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let ve=[];function ye(e){return Math.min(i.maxSamples,e.samples)}function be(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function xe(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}function Se(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(jr.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&R(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):z(`WebGLTextures: Unsupported texture color space:`,n)),t}function Ce(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=te;return e>=i.maxTextures&&R(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),te+=1,e},this.resetTextureUnits=function(){te=0},this.getTextureUnits=function(){return te},this.setTextureUnits=function(e){te=e},this.setTexture2D=re,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?fe(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?fe(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=ie,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&me(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&_e(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,O),T(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&be(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=S(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=ye(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),he(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),ce(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)me(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else me(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);y(i)?b(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),ce(c,a),me(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),y(a)&&b(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),ce(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)me(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else me(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);y(i)?b(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&_e(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(y(a)&&a.mipmapsAutoUpdate===!0){let t=x(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),b(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(be(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(ve.length=0,ve.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&ve.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,ve))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=_e,this.setupFrameBufferTexture=me,this.useMultisampledRTT=be,this.dispose=function(){for(let e of m){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?A(t):k(t))}m.clear(),d.clear()}}function Du(e,t){function n(n,r=``){let i,a=jr.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var Ou=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,ku=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Au=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new so(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new wo({vertexShader:Ou,fragmentShader:ku,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new qa(new fo(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},ju=class extends dr{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new Au,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new Cr,C=null,w=null,T=new cs;T.viewport=new Hr;let E=new cs;E.viewport=new Hr;let D=[T,E],O=new hs,k=null,A=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new Ci,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new Ci,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new Ci,b[e]=t),t.getHandSpace()};function j(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function ee(){r.removeEventListener(`select`,j),r.removeEventListener(`selectstart`,j),r.removeEventListener(`selectend`,j),r.removeEventListener(`squeeze`,j),r.removeEventListener(`squeezestart`,j),r.removeEventListener(`squeezeend`,j),r.removeEventListener(`end`,ee),r.removeEventListener(`inputsourceschange`,M);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}k=null,A=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,ae.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(S.width,S.height,!1),w!==null){let e=w.camera;e.fov=w.fov,e.zoom=w.zoom,e.updateProjectionMatrix(),w=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&R(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&R(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if(r=l,r!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,j),r.addEventListener(`selectstart`,j),r.addEventListener(`selectend`,j),r.addEventListener(`squeeze`,j),r.addEventListener(`squeezestart`,j),r.addEventListener(`squeezeend`,j),r.addEventListener(`end`,ee),r.addEventListener(`inputsourceschange`,M),_.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?Zt:Xt,a=_.stencil?Wt:zt);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new Wr(d.textureWidth,d.textureHeight,{format:Yt,type:Pt,depthTexture:new ao(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new Wr(f.framebufferWidth,f.framebufferHeight,{format:Yt,type:Pt,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),ae.setContext(r),ae.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()};function M(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}function te(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),O.near=E.near=T.near=t,O.far=E.far=T.far=n,(k!==O.near||A!==O.far)&&(r.updateRenderState({depthNear:O.near,depthFar:O.far}),k=O.near,A=O.far),O.layers.mask=e.layers.mask|6,T.layers.mask=O.layers.mask&-5,E.layers.mask=O.layers.mask&-3;let i=e.parent,a=O.cameras;te(O,i);for(let e=0;e<a.length;e++)te(a[e],i);O.projectionMatrix.copy(T.projectionMatrix),O.projectionMatrixInverse.copy(T.projectionMatrixInverse),w===null&&e.isPerspectiveCamera&&(w={camera:e,fov:e.fov,zoom:e.zoom}),ne(e,O,i)};function ne(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=mr*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return O},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(O)},this.getCameraTexture=function(e){return g[e]};let re=null;function ie(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==O.cameras.length&&(O.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=D[n];o===void 0&&(o=new cs,o.layers.enable(n),o.viewport=new Hr,D[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(O.matrix.copy(o.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),i===!0&&O.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new so,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}re&&re(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}let ae=new As;ae.setAnimationLoop(ie),this.setAnimationLoop=function(e){re=e},this.dispose=function(){}}},Mu=new qr,Nu=new V;Nu.set(-1,0,0,0,1,0,0,0,1);function Pu(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,bo(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(Mu.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(Nu),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function Fu(e,t,n,r){let i={},a={};function o(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])}function s(e,n){let o=i[e.id];o===void 0&&(m(e),o=c(e),i[e.id]=o,e.addEventListener(`dispose`,g));let s=n.program;r.updateUBOMapping(e,s);let u=t.render.frame;a[e.id]!==u&&(l(e),a[e.id]=u)}function c(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}function l(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)u(t[n],e,n,a);else u(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function u(t,n,r,i){if(f(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=h(i,!0);d(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else d(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function d(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function f(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)p(i[n],e,n)===!0&&(t=!0);return t}return p(i,r,a)}function p(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function m(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=h(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function h(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?R(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):R(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function g(t){let n=t.target;n.removeEventListener(`dispose`,g),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function _(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}return{bind:o,update:s,dispose:_}}var Iu=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Lu=null;function Ru(){return Lu===null&&(Lu=new Xa(Iu,16,16,en,Vt),Lu.name=`DFG_LUT`,Lu.minFilter=jt,Lu.magFilter=jt,Lu.wrapS=Et,Lu.wrapT=Et,Lu.generateMipmaps=!1,Lu.needsUpdate=!0),Lu}var zu=class{constructor(e={}){let{canvas:t=ir(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=Pt}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([nn,tn,$t]),g=new Set([Pt,zt,Lt,Wt,Ht,Ut]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[]},b=null,x=null,S=[],C=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,E=!1,D=null,O=null,k=null,A=null;this._outputColorSpace=Jn;let j=0,ee=0,M=null,te=-1,ne=null,re=new Hr,ie=new Hr,ae=null,oe=new H(0),se=0,ce=t.width,le=t.height,ue=1,de=null,fe=null,pe=new Hr(0,0,ce,le),me=new Hr(0,0,ce,le),he=!1,ge=new eo,_e=new no,ve=!1,ye=!1,be=new qr,xe=new B,Se=new Hr,Ce={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},we=!1;function Te(){return M===null?ue:1}let N=n;function Ee(e,n){return t.getContext(e,n)}let De,P,F,Oe,I,L,ke,Ae,je,Me,Ne,Pe,Fe,Ie,Le,Re,ze,Be,Ve,He,Ue,We,Ge;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r187`),t.addEventListener(`webglcontextlost`,Je,!1),t.addEventListener(`webglcontextrestored`,Ye,!1),t.addEventListener(`webglcontextcreationerror`,Xe,!1),N===null){let t=`webgl2`;if(N=Ee(t,e),N===null)throw Ee(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}Ke()}catch(e){throw t.removeEventListener(`webglcontextlost`,Je,!1),t.removeEventListener(`webglcontextrestored`,Ye,!1),t.removeEventListener(`webglcontextcreationerror`,Xe,!1),z(`WebGLRenderer: `+e.message),e}function Ke(){De=new ac(N),De.init(),Ue=new Du(N,De),P=new zs(N,De,e,Ue),F=new Tu(N,De),P.reversedDepthBuffer&&d&&F.buffers.depth.setReversed(!0),O=N.createFramebuffer(),k=N.createFramebuffer(),A=N.createFramebuffer(),Oe=new cc(N),I=new au,L=new Eu(N,De,F,I,P,Ue,Oe),ke=new ic(T),Ae=new js(N),We=new Ls(N,Ae),je=new oc(N,Ae,Oe,We),Me=new uc(N,je,Ae,We,Oe),Be=new lc(N,P,L),Le=new Bs(I),Ne=new iu(T,ke,De,P,We,Le),Pe=new Pu(T,I),Fe=new lu,Ie=new gu(De),ze=new Is(T,ke,F,Me,p,s),Re=new wu(T,Me,P),Ge=new Fu(N,Oe,P,F),Ve=new Rs(N,De,Oe),He=new sc(N,De,Oe),Oe.programs=Ne.programs,T.capabilities=P,T.extensions=De,T.properties=I,T.renderLists=Fe,T.shadowMap=Re,T.state=F,T.info=Oe}m!==1009&&(w=new fc(m,t.width,t.height,o,r,i));let qe=new ju(T,N);this.xr=qe,this.getContext=function(){return N},this.getContextAttributes=function(){return N.getContextAttributes()},this.forceContextLoss=function(){let e=De.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=De.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return ue},this.setPixelRatio=function(e){e!==void 0&&(ue=e,this.setSize(ce,le,!1))},this.getSize=function(e){return e.set(ce,le)},this.setSize=function(e,n,r=!0){qe.isPresenting?R(`WebGLRenderer: Can't change size while VR device is presenting.`):(ce=e,le=n,t.width=Math.floor(e*ue),t.height=Math.floor(n*ue),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(ce*ue,le*ue).floor()},this.setDrawingBufferSize=function(e,n,r){ce=e,le=n,ue=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)z(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){R(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}w.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(re)},this.getViewport=function(e){return e.copy(pe)},this.setViewport=function(e,t,n,r){e.isVector4?pe.set(e.x,e.y,e.z,e.w):pe.set(e,t,n,r),F.viewport(re.copy(pe).multiplyScalar(Te()).round())},this.getScissor=function(e){return e.copy(me)},this.setScissor=function(e,t,n,r){e.isVector4?me.set(e.x,e.y,e.z,e.w):me.set(e,t,n,r),F.scissor(ie.copy(me).multiplyScalar(Te()).round())},this.getScissorTest=function(){return he},this.setScissorTest=function(e){F.setScissorTest(he=e)},this.setOpaqueSort=function(e){de=e},this.setTransparentSort=function(e){fe=e},this.getClearColor=function(e){return e.copy(ze.getClearColor())},this.setClearColor=function(){ze.setClearColor(...arguments)},this.getClearAlpha=function(){return ze.getClearAlpha()},this.setClearAlpha=function(){ze.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(M!==null){let t=M.texture.format;e=h.has(t)}if(e){let e=M.texture.type,t=g.has(e),n=ze.getClearColor(),r=ze.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,N.clearBufferuiv(N.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,N.clearBufferiv(N.COLOR,0,v))}else r|=N.COLOR_BUFFER_BIT}t&&(r|=N.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=N.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&N.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),D=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,Je,!1),t.removeEventListener(`webglcontextrestored`,Ye,!1),t.removeEventListener(`webglcontextcreationerror`,Xe,!1),ze.dispose(),Fe.dispose(),Ie.dispose(),L.dispose(),I.dispose(),ke.dispose(),Me.dispose(),je.dispose(),We.dispose(),Ge.dispose(),Ne.dispose(),qe.dispose(),qe.removeEventListener(`sessionstart`,rt),qe.removeEventListener(`sessionend`,it),at.stop()};function Je(e){e.preventDefault(),or(`WebGLRenderer: Context Lost.`),E=!0}function Ye(){or(`WebGLRenderer: Context Restored.`),E=!1;let e=Oe.autoReset,t=Re.enabled,n=Re.autoUpdate,r=Re.needsUpdate,i=Re.type;Ke(),Oe.autoReset=e,Re.enabled=t,Re.autoUpdate=n,Re.needsUpdate=r,Re.type=i}function Xe(e){z(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function Ze(e){let t=e.target;t.removeEventListener(`dispose`,Ze),Qe(t)}function Qe(e){$e(e),I.remove(e)}function $e(e){let t=I.get(e).programs;t!==void 0&&(t.forEach(function(e){Ne.releaseProgram(e)}),e.isShaderMaterial&&Ne.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=Ce);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=gt(e,t,n,r,i);F.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=je.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;We.setup(i,r,s,n,c);let h,g=Ve;if(c!==null&&(h=Ae.get(c),g=He,g.setIndex(h)),i.isMesh)r.wireframe===!0?(F.setLineWidth(r.wireframeLinewidth*Te()),g.setMode(N.LINES)):g.setMode(N.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),F.setLineWidth(e*Te()),i.isLineSegments?g.setMode(N.LINES):i.isLineLoop?g.setMode(N.LINE_LOOP):g.setMode(N.LINE_STRIP)}else i.isPoints?g.setMode(N.POINTS):i.isSprite&&g.setMode(N.TRIANGLES);if(i.isBatchedMesh){if(De.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?Ae.get(c).bytesPerElement:1,o=I.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(N,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function et(e,t,n,r){D!==null&&e.isNodeMaterial&&D.setObject(r,e),ve===!0&&Le.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,ft(e,t,r),e.side=0,e.needsUpdate=!0,ft(e,t,r),e.side=2):ft(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),D!==null&&D.renderStart(e,t,n),x=Ie.get(n),x.init(t),C.push(x),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),x.setupLights(),D!==null&&D.updateLights(x.state.lightsArray),ye=this.localClippingEnabled,ve=Le.init(this.clippingPlanes,ye),ve===!0&&Le.setGlobalState(this.clippingPlanes,t),D!==null&&Re.render(x.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];et(o,n,t,e),r.add(o)}else et(i,n,t,e),r.add(i)}}),x=C.pop(),D!==null&&D.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=I.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}De.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let tt=null;function nt(e){tt&&tt(e)}function rt(){at.stop()}function it(){at.start()}let at=new As;at.setAnimationLoop(nt),typeof self<`u`&&at.setContext(self),this.setAnimationLoop=function(e){tt=e,qe.setAnimationLoop(e),e===null?at.stop():at.start()},qe.addEventListener(`sessionstart`,rt),qe.addEventListener(`sessionend`,it),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){z(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(E===!0)return;D!==null&&D.renderStart(e,t);let n=qe.enabled===!0&&qe.isPresenting===!0,r=w!==null&&(M===null||n)&&w.begin(T,M);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),qe.enabled===!0&&qe.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(qe.cameraAutoUpdate===!0&&qe.updateCamera(t),t=qe.getCamera()),e.isScene===!0&&e.onBeforeRender(T,e,t,M),x=Ie.get(e,C.length),x.init(t),x.state.textureUnits=L.getTextureUnits(),C.push(x),be.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?_e.setFromArrayCamera(t):ge.setFromProjectionMatrix(be,er,t.reversedDepth),ye=this.localClippingEnabled,ve=Le.init(this.clippingPlanes,ye),b=Fe.get(e,S.length),b.init(),S.push(b),this.info.render.frame++,qe.enabled===!0&&qe.isPresenting===!0){let e=T.xr.getDepthSensingMesh();e!==null&&ot(e,t,-1/0,T.sortObjects)}ot(e,t,0,T.sortObjects),b.finish(),D!==null&&D.updateLights(x.state.lightsArray),T.sortObjects===!0&&b.sort(de,fe),we=qe.enabled===!1||qe.isPresenting===!1||qe.hasDepthSensing()===!1,we&&ze.addToRenderList(b,e),this.info.autoReset===!0&&this.info.reset(),ve===!0&&Le.beginShadows();let i=x.state.shadowsArray;if(Re.render(i,e,t),ve===!0&&Le.endShadows(),(r&&w.hasRenderPass())===!1){let n=b.opaque,r=b.transmissive;if(x.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)ct(n,r,e,i[t]);we&&ze.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];st(b,e,n,n.viewport)}}else r.length>0&&ct(n,r,e,t),we&&ze.render(e),st(b,e,t)}M!==null&&ee===0&&(L.updateMultisampleRenderTarget(M),L.updateRenderTargetMipmap(M)),r&&w.end(T),e.isScene===!0&&e.onAfterRender(T,e,t),We.resetDefaultState(),te=-1,ne=null,C.pop(),C.length>0?(x=C[C.length-1],L.setTextureUnits(x.state.textureUnits),ve===!0&&Le.setGlobalState(T.clippingPlanes,x.state.camera)):x=null,S.pop(),b=S.length>0?S[S.length-1]:null,D!==null&&D.renderEnd()};function ot(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)x.pushLight(e),e.castShadow&&x.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?_e:ge;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&Se.setFromMatrixPosition(e.matrixWorld).applyMatrix4(be);let i=Me.update(e),a=e.material;a.visible&&b.push(e,i,a,n,Se.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?_e:ge;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=Me.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),Se.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),Se.copy(e.boundingSphere.center)),Se.applyMatrix4(e.matrixWorld).applyMatrix4(be)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&b.push(e,i,c,n,Se.z,s,t)}}else a.visible&&b.push(e,i,a,n,Se.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)ot(i[e],t,n,r)}function st(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;x.setupLightsView(n),ve===!0&&Le.setGlobalState(T.clippingPlanes,n),r&&F.viewport(re.copy(r)),i.length>0&&lt(i,t,n),a.length>0&&lt(a,t,n),o.length>0&&lt(o,t,n),F.buffers.depth.setTest(!0),F.buffers.depth.setMask(!0),F.buffers.color.setMask(!0),F.setPolygonOffset(!1)}function ct(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(x.state.transmissionRenderTarget[r.id]===void 0){let e=De.has(`EXT_color_buffer_half_float`)||De.has(`EXT_color_buffer_float`);x.state.transmissionRenderTarget[r.id]=new Wr(1,1,{generateMipmaps:!0,type:e?Vt:Pt,minFilter:Nt,samples:Math.max(4,P.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:jr.workingColorSpace})}let a=x.state.transmissionRenderTarget[r.id],o=r.viewport||re;a.setSize(o.z*T.transmissionResolutionScale,o.w*T.transmissionResolutionScale);let s=T.getRenderTarget(),c=T.getActiveCubeFace(),l=T.getActiveMipmapLevel();T.setRenderTarget(a),T.getClearColor(oe),se=T.getClearAlpha(),se<1&&T.setClearColor(0xffffff,.5),T.clear(),we&&ze.render(n);let u=T.toneMapping;T.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),x.setupLightsView(r),ve===!0&&Le.setGlobalState(T.clippingPlanes,r),lt(e,n,r),L.updateMultisampleRenderTarget(a),L.updateRenderTargetMipmap(a),De.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,ut(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(L.updateMultisampleRenderTarget(a),L.updateRenderTargetMipmap(a))}T.setRenderTarget(s,c,l),T.setClearColor(oe,se),d!==void 0&&(r.viewport=d),T.toneMapping=u}function lt(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&ut(o,t,n,s,l,c)}}function ut(e,t,n,r,i,a){D!==null&&i.isNodeMaterial&&D.setObject(e,i),e.onBeforeRender(T,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(T,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=2):T.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(T,t,n,r,i,a)}function dt(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function ft(e,t,n){t.isScene!==!0&&(t=Ce);let r=I.get(e),i=x.state.lights,a=x.state.shadowsArray,o=i.state.version,s=Ne.getParameters(e,i.state,a,t,n,x.state.lightProbeGridArray),c=Ne.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=ke.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,Ze),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return ht(e,s),d}else s.uniforms=Ne.getUniforms(e),D!==null&&e.isNodeMaterial&&D.build(e,n,s),e.onBeforeCompile(s,T),d=Ne.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=Le.uniform),ht(e,s),r.needsLights=vt(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=dt(x.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function pt(e,t,n,r,i){let a=I.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=ft(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function mt(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=xl.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function ht(e,t){let n=I.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function gt(e,t,n,r,i){t.isScene!==!0&&(t=Ce),L.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=M===null?T.outputColorSpace:M.isXRRenderTarget===!0?M.texture.colorSpace:jr.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=ke.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(M===null||M.isXRRenderTarget===!0)&&(h=T.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=I.get(r),b=x.state.lights;if(ve===!0&&(ye===!0||e!==ne)){let t=e===ne&&r.id===te;Le.setState(r,e,t)}let S=!1,C=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?S=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==Le.numPlanes||v.numIntersection!==Le.numIntersection)?S=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===dt(x.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(C=!0):S=!0:S=!0:(S=!0,v.__version=r.version);let w=v.currentProgram;(S===!0||C===!0)&&(w=C===!0?pt(r,t,i,s,h):ft(r,t,i),D&&r.isNodeMaterial&&D.onUpdateProgram(r,w,v));let E=!1,O=!1,k=!1,A=w.getUniforms(),j=v.uniforms;if(F.useProgram(w.program)&&(E=!0,O=!0,k=!0),r.id!==te&&(te=r.id,O=!0),E||ne!==e){F.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),A.setValue(N,`projectionMatrix`,e.projectionMatrix),A.setValue(N,`viewMatrix`,e.matrixWorldInverse);let t=A.map.cameraPosition;t!==void 0&&t.setValue(N,xe.setFromMatrixPosition(e.matrixWorld)),P.logarithmicDepthBuffer&&A.setValue(N,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&A.setValue(N,`isOrthographic`,e.isOrthographicCamera===!0),ne!==e&&(ne=e,O=!0,k=!0)}if(v.needsLights&&(b.state.sunShadowMap.length>0&&A.setValue(N,`sunShadowMap`,b.state.sunShadowMap,L),b.state.directionalShadowMap.length>0&&A.setValue(N,`directionalShadowMap`,b.state.directionalShadowMap,L),b.state.spotShadowMap.length>0&&A.setValue(N,`spotShadowMap`,b.state.spotShadowMap,L),b.state.pointShadowMap.length>0&&A.setValue(N,`pointShadowMap`,b.state.pointShadowMap,L)),i.isSkinnedMesh){A.setOptional(N,i,`bindMatrix`),A.setOptional(N,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),A.setValue(N,`boneTexture`,e.boneTexture,L))}i.isBatchedMesh&&(A.setOptional(N,i,`batchingTexture`),A.setValue(N,`batchingTexture`,i._matricesTexture,L),A.setOptional(N,i,`batchingIdTexture`),A.setValue(N,`batchingIdTexture`,i._indirectTexture,L),A.setOptional(N,i,`batchingColorTexture`),i._colorsTexture!==null&&A.setValue(N,`batchingColorTexture`,i._colorsTexture,L));let ee=n.morphAttributes;if((ee.position!==void 0||ee.normal!==void 0||ee.color!==void 0)&&Be.update(i,n,w),(O||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,A.setValue(N,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(j.envMapIntensity.value=t.environmentIntensity),j.dfgLUT!==void 0&&(j.dfgLUT.value=Ru()),O){if(A.setValue(N,`toneMappingExposure`,T.toneMappingExposure),v.needsLights&&_t(j,k),a&&r.fog===!0&&Pe.refreshFogUniforms(j,a),Pe.refreshMaterialUniforms(j,r,ue,le,x.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=y,t=0;for(let n of x.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,t++);for(let n in e)e[n].length=t;j.probesSH.value=e.textures,j.probesMin.value=e.min,j.probesMax.value=e.max,j.probesResolution.value=e.resolution}xl.upload(N,mt(v),j,L)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(xl.upload(N,mt(v),j,L),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&A.setValue(N,`center`,i.center),A.setValue(N,`modelViewMatrix`,i.modelViewMatrix),A.setValue(N,`normalMatrix`,i.normalMatrix),A.setValue(N,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];Ge.update(n,w),Ge.bind(n,w)}}return w}function _t(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function vt(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return j},this.getActiveMipmapLevel=function(){return ee},this.getRenderTarget=function(){return M},this.setRenderTargetTextures=function(e,t,n){let r=I.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),I.get(e.texture).__webglTexture=t,I.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=I.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){M=e,j=t,ee=n;let r=null,i=!1,a=!1;if(e){let o=I.get(e);if(o.__useDefaultFramebuffer!==void 0){F.bindFramebuffer(N.FRAMEBUFFER,o.__webglFramebuffer),re.copy(e.viewport),ie.copy(e.scissor),ae=e.scissorTest,F.viewport(re),F.scissor(ie),F.setScissorTest(ae),te=-1;return}if(o.__webglFramebuffer===void 0)L.setupRenderTarget(e);else if(o.__hasExternalTextures)L.rebindTextures(e,I.get(e.texture).__webglTexture,I.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&I.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);L.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=I.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&L.useMultisampledRTT(e)===!1?I.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,re.copy(e.viewport),ie.copy(e.scissor),ae=e.scissorTest}else re.copy(pe).multiplyScalar(ue).floor(),ie.copy(me).multiplyScalar(ue).floor(),ae=he;if(n!==0&&(r=O),F.bindFramebuffer(N.FRAMEBUFFER,r)&&F.drawBuffers(e,r),F.viewport(re),F.scissor(ie),F.setScissorTest(ae),i){let r=I.get(e.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=I.get(e.textures[t]);N.framebufferTextureLayer(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=I.get(e.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,t.__webglTexture,n)}te=-1};function yt(e){let t=I.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=P.textureFormatReadable(e.format),t.__typeReadable=P.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){z(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=I.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){F.bindFramebuffer(N.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&N.readBuffer(N.COLOR_ATTACHMENT0+s);let u=yt(o);if(u.__formatReadable===!1){z(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){z(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&N.readPixels(t,n,r,i,Ue.convert(c),Ue.convert(l),a)}finally{let e=M===null?null:I.get(M).__webglFramebuffer;F.bindFramebuffer(N.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=I.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){F.bindFramebuffer(N.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&N.readBuffer(N.COLOR_ATTACHMENT0+s);let d=yt(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=N.createBuffer();N.bindBuffer(N.PIXEL_PACK_BUFFER,f),N.bufferData(N.PIXEL_PACK_BUFFER,a.byteLength,N.STREAM_READ),N.readPixels(t,n,r,i,Ue.convert(l),Ue.convert(u),0),N.bindBuffer(N.PIXEL_PACK_BUFFER,null);let p=M===null?null:I.get(M).__webglFramebuffer;F.bindFramebuffer(N.FRAMEBUFFER,p);let m=N.fenceSync(N.SYNC_GPU_COMMANDS_COMPLETE,0);return N.flush(),await lr(N,m,4),N.bindBuffer(N.PIXEL_PACK_BUFFER,f),N.getBufferSubData(N.PIXEL_PACK_BUFFER,0,a),N.bindBuffer(N.PIXEL_PACK_BUFFER,null),N.deleteBuffer(f),N.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;L.setTexture2D(e,0),N.copyTexSubImage2D(N.TEXTURE_2D,n,0,0,o,s,i,a),F.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=Ue.convert(t.format),_=Ue.convert(t.type),v;t.isData3DTexture?(L.setTexture3D(t,0),v=N.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(L.setTexture2DArray(t,0),v=N.TEXTURE_2D_ARRAY):(L.setTexture2D(t,0),v=N.TEXTURE_2D),F.activeTexture(N.TEXTURE0),F.pixelStorei(N.UNPACK_FLIP_Y_WEBGL,t.flipY),F.pixelStorei(N.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),F.pixelStorei(N.UNPACK_ALIGNMENT,t.unpackAlignment);let y=F.getParameter(N.UNPACK_ROW_LENGTH),b=F.getParameter(N.UNPACK_IMAGE_HEIGHT),x=F.getParameter(N.UNPACK_SKIP_PIXELS),S=F.getParameter(N.UNPACK_SKIP_ROWS),C=F.getParameter(N.UNPACK_SKIP_IMAGES);F.pixelStorei(N.UNPACK_ROW_LENGTH,h.width),F.pixelStorei(N.UNPACK_IMAGE_HEIGHT,h.height),F.pixelStorei(N.UNPACK_SKIP_PIXELS,l),F.pixelStorei(N.UNPACK_SKIP_ROWS,u),F.pixelStorei(N.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=I.get(e),r=I.get(t),h=I.get(n.__renderTarget),g=I.get(r.__renderTarget);F.bindFramebuffer(N.READ_FRAMEBUFFER,h.__webglFramebuffer),F.bindFramebuffer(N.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,I.get(e).__webglTexture,i,d+n),N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,I.get(t).__webglTexture,a,m+n)),N.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,N.DEPTH_BUFFER_BIT,N.NEAREST);F.bindFramebuffer(N.READ_FRAMEBUFFER,null),F.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||I.has(e)){let n=I.get(e),r=I.get(t);F.bindFramebuffer(N.READ_FRAMEBUFFER,k),F.bindFramebuffer(N.DRAW_FRAMEBUFFER,A);for(let e=0;e<c;e++)w?N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):N.framebufferTexture2D(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,n.__webglTexture,i),T?N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):N.framebufferTexture2D(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,r.__webglTexture,a),i===0?T?N.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):N.copyTexSubImage2D(v,a,f,p,l,u,o,s):N.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,N.COLOR_BUFFER_BIT,N.NEAREST);F.bindFramebuffer(N.READ_FRAMEBUFFER,null),F.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?N.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?N.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):N.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?N.texSubImage2D(N.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?N.compressedTexSubImage2D(N.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):N.texSubImage2D(N.TEXTURE_2D,a,f,p,o,s,g,_,h);F.pixelStorei(N.UNPACK_ROW_LENGTH,y),F.pixelStorei(N.UNPACK_IMAGE_HEIGHT,b),F.pixelStorei(N.UNPACK_SKIP_PIXELS,x),F.pixelStorei(N.UNPACK_SKIP_ROWS,S),F.pixelStorei(N.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&N.generateMipmap(v),F.unbindTexture()},this.initRenderTarget=function(e){I.get(e).__webglFramebuffer===void 0&&L.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?L.setTextureCube(e,0):e.isData3DTexture?L.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?L.setTexture2DArray(e,0):L.setTexture2D(e,0),F.unbindTexture()},this.resetState=function(){j=0,ee=0,M=null,F.reset(),We.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return er}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=jr._getDrawingBufferColorSpace(e),t.unpackColorSpace=jr._getUnpackColorSpace()}},Bu=e=>({s:e>>>0});function Vu(e){e.s=e.s+0x6d2b79f5>>>0;let t=e.s;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}var Hu=(e,t,n)=>t+Vu(e)*(n-t),Uu=(e,t,n)=>t+Math.floor(Vu(e)*(n-t+1)),Wu=(e,t)=>Vu(e)<t;function Gu(e,t){return t[Math.floor(Vu(e)*t.length)]}function Ku(e,t){let n=t.slice();for(let t=n.length-1;t>0;t--){let r=Math.floor(Vu(e)*(t+1));[n[t],n[r]]=[n[r],n[t]]}return n}function qu(e,t,n){if(t<=1)return 0;if(n<0||n>=t)return Uu(e,0,t-1);let r=Uu(e,0,t-2);return r>=n?r+1:r}var Ju=[{id:`A`,x:14,bottom:2,top:5,mode:`manual`,start:5},{id:`C`,x:27,bottom:1,top:5,mode:`auto`,start:3},{id:`B`,x:40,bottom:0,top:4,mode:`manual`,start:2}],Yu=[{id:`upper`,bottom:3,top:4,xb:17.6,xt:22},{id:`lower`,bottom:1,top:2,xb:30,xt:34.4}],Xu=4.8,Zu=[{id:`forever`,name:`FOREVER 12`,floor:4,x:3.2,role:`target`},{id:`radio`,name:`RADIOSHOCK`,floor:4,x:9,role:`target`},{id:`crook`,name:`CROOKSTONE`,floor:4,x:31,role:`shop`},{id:`gamestonk`,name:`GAMESTONK`,floor:4,x:36.2,role:`shop`},{id:`kgb`,name:`KGB TOYS`,floor:3,x:3.2,role:`target`},{id:`spenders`,name:`SPENDER'S GIFTS`,floor:3,x:9,role:`shop`},{id:`blockbluster`,name:`BLOCKBLUSTER VIDEO`,floor:3,x:31,role:`closed`},{id:`sambaddy`,name:`SAM BADDY`,floor:2,x:3.2,role:`target`},{id:`sharper`,name:`SHARPER IMAGINE`,floor:2,x:9,role:`shop`},{id:`hotspy`,name:`HOT SPY ON A STICK`,floor:2,x:19,role:`target`},{id:`circuit`,name:`CIRCUIT PITY`,floor:2,x:44.5,role:`closed`},{id:`footlock`,name:`FOOT LOCKPICKER`,floor:1,x:5.5,role:`target`},{id:`borderline`,name:`BORDERLINE BOOKS`,floor:1,x:13.5,role:`closed`}],Qu=e=>{let t=Zu.find(t=>t.id===e);if(!t)throw Error(`unknown store ${e}`);return t},$u=Zu.filter(e=>e.role===`target`).map(e=>e.id);Zu.filter(e=>e.role!==`closed`).map(e=>e.id);var ed=[{floor:4,x:43.6},{floor:3,x:43.3},{floor:2,x:24},{floor:1,x:23.8}],td={floor:3,x:23.6},nd=[{floor:3,x:36},{floor:1,x:20.5}],rd={floor:0,x:8},id=[{floor:4,x:12.25,kind:`lamp`},{floor:4,x:24.2,kind:`lamp`},{floor:3,x:12.25,kind:`lamp`},{floor:3,x:41.6,kind:`lamp`},{floor:2,x:12.25,kind:`disco`},{floor:2,x:22.3,kind:`disco`},{floor:2,x:36.2,kind:`disco`},{floor:1,x:18,kind:`lamp`},{floor:1,x:44.8,kind:`lamp`}],ad=[{floor:4,x:24.2},{floor:4,x:46},{floor:3,x:45.8},{floor:2,x:37.4},{floor:1,x:44.6}],od=[{floor:4,x:.4},{floor:4,x:25.4},{floor:4,x:47.4},{floor:3,x:.4},{floor:3,x:47.4},{floor:2,x:.4},{floor:2,x:25.3},{floor:1,x:9.6},{floor:1,x:47.2},{floor:4,x:41.7}],sd=[2,14,20,26,32,46],cd={floor:1,lo:29.6,hi:37.4},ld=[{floor:2,lo:3,hi:11},{floor:2,lo:29.5,hi:37}],ud={fromX:1.4,fromY:19.8,postX:7.2,postY:17.1,releaseX:6.1},dd=.4,fd=47.6,G=(e,t)=>{e.events.push({type:`sfx`,name:t})},pd=(e,t,n,r,i=0,a=e.scene)=>{e.events.push({type:`fx`,kind:t,scene:a,x:n,y:r,z:i})},md=(e,t)=>{e.events.push({type:`shake`,amount:t})};function hd(e,t,n=`info`,r=120){let i={lines:typeof t==`string`?[t]:t,frames:r,age:0,tone:n};n===`pa`&&e.banner?e.bannerQueue.push(i):e.banner=i}function gd(e,t,n,r=100,i=0){let a=JSON.stringify(t);i===0&&(e.bubbles=e.bubbles.filter(e=>e.delay>0||JSON.stringify(e.anchor)!==a)),e.bubbles.push({scene:e.scene,anchor:t,text:n,frames:r,delay:i})}function _d(e,t,n,r,i,a=e.scene){e.popups.push({scene:a,x:t,y:n,z:r,text:i,frames:60,age:0})}function vd(e){e.banner?(e.banner.age++,e.banner.age>=e.banner.frames&&(e.banner=e.bannerQueue.shift()??null)):e.bannerQueue.length&&(e.banner=e.bannerQueue.shift()??null);for(let t of e.bubbles)t.delay>0?t.delay--:t.frames--;e.bubbles=e.bubbles.filter(e=>e.frames>0);for(let t of e.popups)t.age++;e.popups=e.popups.filter(e=>e.age<e.frames)}function yd(e){e.banner=null,e.bannerQueue=[],e.bubbles=[],e.popups=[]}var bd=e=>e.player.powers.star>0;function xd(e,t){let n=e.scene===`store`&&e.store,r=n?e.store.agent:e.mall.agent;if(r.mode===`dying`)return!1;if(!n){let t=e.mall.agent.mode;if(t===`booth`||t===`zip`||t===`drop`||t===`land`||t===`selfie`||t===`exit`)return!1}return r.invuln>0||bd(e)?!1:(t===`bullet`||t===`contact`||t===`bot`)&&e.player.powers.armor?(e.player.powers.armor=null,r.invuln=v,G(e,`hurt`),!1):(Sd(e,t),!0)}function Sd(e,t){if(e.scene===`store`&&e.store){let t=e.store.agent;if(t.mode===`dying`)return;t.mode=`dying`,t.timer=0,t.search=null,t.holding=null,pd(e,`puff`,t.x,.8,t.z)}else{let t=e.mall.agent;if(t.mode===`dying`)return;t.mode=`dying`,t.timer=0,t.vx=0,t.vy=0,t.slide=null,t.kick=!1,e.mall.kioskPanel=null,e.mall.photo=0,pd(e,`puff`,t.x,t.y+.8,0)}e.events.push({type:`death`,cause:t}),G(e,t===`crush`?`crush`:`hurt`),G(e,`death`),md(e,t===`crush`?8:4)}var Cd={rapid:{name:`RAPID FIRE`,slot:`weapon`,duration:e(20),food:!1},spread:{name:`SPREAD SHOT`,slot:`weapon`,duration:e(20),food:!1},vest:{name:`ARMOR VEST`,slot:`armor`,duration:null,food:!1},sneakers:{name:`SNEAKERS`,slot:`speed`,duration:e(20),food:!1},radar:{name:`RADAR`,slot:`radar`,duration:null,food:!1},oneup:{name:`1-UP`,slot:`instant`,duration:null,food:!1},cinnabomb:{name:`CINNABOMB`,slot:`star`,duration:e(6),food:!0},juice:{name:`ORANGE JULI-OOZE`,slot:`speed`,duration:e(12),food:!0},pretzel:{name:`SOFT PRETZEL`,slot:`armor`,duration:null,food:!0}},wd=[`cinnabomb`,`juice`,`pretzel`],Td=[[`rapid`,22],[`spread`,22],[`vest`,20],[`sneakers`,20],[`radar`,10],[`oneup`,6]];function Ed(e,t){let n=e.player;n.score=Math.max(0,Math.min(999999,n.score+t)),!n.extraLifeGiven&&n.score>=2e4&&(n.extraLifeGiven=!0,Dd(e),hd(e,tt.extraLife,`good`)),e.highScore=Math.max(e.highScore,n.score)}function Dd(e){e.player.lives=Math.min(9,e.player.lives+1),G(e,`extraLife`)}var Od=e=>Object.values(e.stores).filter(e=>e.cleared).length,kd=()=>({weapon:null,speed:null,armor:null,radar:!1,star:0});function Ad(e,t,n=!0){let r=Cd[t],i=e.player.powers;switch(t){case`rapid`:case`spread`:i.weapon={type:t,frames:r.duration};break;case`sneakers`:case`juice`:i.speed={type:t,frames:r.duration};break;case`vest`:case`pretzel`:i.armor=t;break;case`radar`:i.radar=!0;break;case`cinnabomb`:i.star=r.duration;break;case`oneup`:Dd(e)}Ed(e,N.powerup),G(e,`powerup`),n&&hd(e,r.name,`good`)}function jd(e){let t=e.player.powers;t.weapon&&--t.weapon.frames<=0&&(t.weapon=null),t.speed&&--t.speed.frames<=0&&(t.speed=null),t.star>0&&t.star--}function Md(e){return{...kd(),radar:e.radar}}var Nd=e=>r*(e.speed?.type===`juice`?a:e.speed?.type===`sneakers`?i:1),Pd=e=>e.speed?.type===`sneakers`?u:l,Fd=e=>e.speed?.type===`sneakers`?ve:_e,Id=e=>e.weapon?.type===`rapid`?6:14,Ld=e=>e.weapon?.type===`rapid`?4:e.weapon?.type===`spread`?6:2;function Rd(e){let t=Td.reduce((e,[,t])=>e+t,0),n=Vu(e)*t;for(let[e,t]of Td)if(n-=t,n<0)return e;return`vest`}var zd=e=>Gu(e,wd),Bd=e=>Wu(e,.5)?zd(e):Rd(e),Vd=e=>Ju.find(t=>t.id===e),Hd=(e,t)=>e.cars.find(e=>e.id===t),Ud=(e,t)=>t>=e.bottom&&t<=e.top,Wd=e=>n(e.top)+S+C;function Gd(e,t){for(let n of Ju)if(Ud(n,t)&&Math.abs(e-n.x)<.9)return n;return null}function Kd(e,t){let r=e.y-n(t);if(Math.abs(r)<.04)return e.moving?`blocked`:`level`;if(r>0)return`grate`;let i=r+S;return i>.35?`blocked`:i>=-.35?`roof`:`pit`}function qd(e,t,n){if(t<.4||t>fd)return!1;let r=Gd(t,n);if(!r)return!0;let i=Kd(Hd(e,r.id),n);return i===`grate`||i===`level`}var Jd=e=>Math.max(0,Math.min(5,Math.round(e/3))),Yd=e=>Math.max(0,Math.min(5,Math.floor((e+.2)/3)));function Xd(e){let t=Ju.filter(t=>Ud(t,e)).map(e=>e.x).sort((e,t)=>e-t),n=[],r=0;for(let e of t)n.push({lo:r,hi:e-x}),r=e+x;return n.push({lo:r,hi:48}),n}var Zd=(e,t)=>Xd(t).find(t=>e>=t.lo-.3&&e<=t.hi+.3)??{lo:.4,hi:fd},Qd=()=>Ju.map(e=>({id:e.id,y:n(e.start),moving:!1,dir:0,call:null,target:null,wait:w})),$d=24,ef=e=>Math.round(e.y/3);function tf(e,t){e.moving=!0,e.dir=t}function nf(e,t,r){let i=1e-6,a=r>0?Math.floor((t+i)/3):Math.ceil((t-i)/3),o=n(a);return(r>0?o>e+i:o<e-i)?a+0:null}function rf(e,t,r,i,a){let o=t.call===r;t.y=n(r),t.moving=!1,t.dir=0,o&&(t.call=null),t.target=null,a.push({car:t,floor:r,ridden:i,answered:o});let s=e.mall.agent;(i||Math.abs(s.y-t.y)<=3*1.2&&Math.abs(s.x-Vd(t.id).x)<=12)&&G(e,`ding`)}var af=(e,t)=>n(t)>e.y?1:-1;function of(e,t,r,i,a){let o=i?.dir??0;if(i?(t.call=null,t.moving?o!==0&&o!==t.dir&&(t.dir=o):o!==0&&Ud(r,ef(t)+o)&&tf(t,o)):t.call!==null&&(Math.abs(t.y-n(t.call))<1e-6?(t.moving&&rf(e,t,t.call,!1,a),t.call=null):tf(t,af(t,t.call))),!t.moving)return;let s=t.dir,c=t.y+s*b,l=nf(t.y,c,s);l!==null&&(l===(s>0?r.top:r.bottom)||(i?i.dir!==s:t.call===null||t.call===l))?rf(e,t,l,i!==null,a):t.y=c}function sf(e,t,r,i,a,o){if(i&&(t.call=null),!t.moving){if(i){t.wait>0&&t.wait--;let e=ef(t);i.dir!==0&&(i.pressed||t.wait<=0)&&Ud(r,e+i.dir)&&(t.target=e+i.dir,tf(t,i.dir))}else if(t.call!==null&&Math.abs(t.y-n(t.call))<1e-6)t.call=null,t.wait=T;else if(a)t.wait=w;else if(t.call!==null)t.target=t.call,tf(t,af(t,t.call));else if(--t.wait<=0){let n=ef(t),i=Uu(e.rng,r.bottom,r.top-1);i>=n&&i++,t.target=i,tf(t,af(t,i))}}if(!t.moving)return;!i&&t.call!==null&&t.target!==t.call&&(t.target=t.call,Math.abs(t.y-n(t.call))>1e-6&&(t.dir=af(t,t.call)));let s=t.dir,c=t.y+s*b,l=nf(t.y,c,s);if(l!==null&&(l===t.target||l===(s>0?r.top:r.bottom))){let n=t.call===l;rf(e,t,l,i!==null,o),t.wait=i?$d:n?T:w}else t.y=c}function cf(e,t){let n=e.mall,r={before:{A:0,B:0,C:0},stops:[]};for(let i of n.cars){r.before[i.id]=i.y;let a=Vd(i.id),o=t?.shaft===i.id?t:null;a.mode===`manual`?of(e,i,a,o,r.stops):sf(e,i,a,o,n.spies.some(e=>e.inCar===i.id&&e.state!==`die`),r.stops)}return r}function lf(e,t,r){let i=Hd(e.mall,t),a=Vd(t),o=e.mall.agent;return!Ud(a,r)||o.inCar===t||!i.moving&&Math.abs(i.y-n(r))<1e-6?!1:(i.call=r,!0)}var uf=29.9,df=37.1,ff=()=>({x:cd.lo+1,dir:1,state:`walk`,timer:e(5)}),pf=()=>ld.map((e,t)=>({x:t===0?e.lo:e.hi,floor:e.floor,dir:t===0?1:-1,lo:e.lo,hi:e.hi,hey:0}));function mf(e){let t=Uu(e,1,4),n=Xd(t).slice().sort((e,t)=>t.hi-t.lo-(e.hi-e.lo))[0],r=Math.max(1,n.lo+.8),i=Math.min(47,n.hi-.8);return{x:i,floor:t,dir:-1,lo:r,hi:i,chase:0,calm:0}}function hf(t){let r=t.mall,i=r.janitor;r.patch&&--r.patch.frames<=0&&(r.patch=null),i.timer--,i.state===`walk`?(i.x+=i.dir*.018,i.x>=cd.hi&&(i.dir=-1),i.x<=cd.lo&&(i.dir=1),i.timer<=0&&!r.patch&&(i.state=`mop`,i.timer=e(1.5))):i.timer<=0&&(r.patch={x:Math.max(uf,Math.min(df,i.x)),frames:se},i.state=`walk`,i.timer=Uu(t.rng,e(12),e(18)),pd(t,`splash`,r.patch.x,n(cd.floor)+.2,0,`mall`))}function gf(e){let t=e.mall,n=t.agent,r=t.patch;r!==null&&n.mode===`normal`&&n.grounded&&!n.inCar&&!n.onRoof&&Jd(n.y)===cd.floor&&Math.abs(n.x-r.x)<1.5?n.slide||(n.slide={dir:n.vx>0?1:n.vx<0?-1:n.facing,kick:n.kick},G(e,`zip`)):n.grounded&&(n.slide=null),n.grounded&&(n.kick=!1)}function _f(e){let t=e.mall,r=t.agent;t.walkers.forEach(e=>{e.hey>0&&e.hey--;let i=.032;if(e.x+=e.dir*i,e.x>=e.hi&&(e.dir=-1),e.x<=e.lo&&(e.dir=1),r.mode===`normal`&&!r.inCar&&!r.onRoof&&Jd(r.y)===e.floor&&r.y-n(e.floor)<1&&Math.abs(r.x-e.x)<.6-.05){let n=r.x+e.dir*i+(r.x>=e.x?.006:-.006);qd(t,n,e.floor)&&(r.x=n)}})}function vf(e,t,r){let i=e.mall.walkers[t];G(e,`hurt`),r===`player`&&(Ed(e,N.walker),_d(e,i.x,n(i.floor)+1.7,0,String(N.walker),`mall`),i.hey=60,gd(e,{kind:`walker`,index:t},nt.hey,70))}function yf(e,t){G(e,`ping`),pd(e,`ping`,e.mall.cop.x,t,.2,`mall`)}function bf(e){let t=e.mall,n=t.agent,r=t.cop;if(r.chase>0||r.calm>0||Jd(n.y)!==r.floor)return;let i=n.x-r.x;Math.abs(i)>8||Math.sign(i)!==r.dir||(r.chase=ce,G(e,`whistle`),gd(e,{kind:`cop`},nt.cop,120))}function xf(t){let r=t.mall,i=r.cop,a=r.agent;if(i.calm>0&&i.calm--,i.chase>0){i.chase--;let o=a.x-i.x,s=Jd(a.y)===i.floor&&Math.abs(a.y-n(i.floor))<1.4,c=a.mode===`normal`&&s;if(c&&Math.abs(o)<.65)i.chase=0,i.calm=e(10),a.mode=`frozen`,a.timer=0,a.vx=0,a.slide=null,Ed(t,N.cop),G(t,`whistle`),gd(t,{kind:`agent`},nt.detained,150);else if(c){i.dir=o>0?1:-1;let e=i.x+i.dir*.072;qd(r,e,i.floor)&&qd(r,e+i.dir*.35,i.floor)&&(i.x=e)}i.chase===0&&i.calm===0&&(i.calm=e(5));return}if(a.mode===`frozen`&&i.calm>e(10)-le)return;i.x>i.hi?i.dir=-1:i.x<i.lo&&(i.dir=1);let o=i.x+i.dir*.028;qd(r,o,i.floor)&&qd(r,o+i.dir*.35,i.floor)?i.x=o:i.dir=i.dir>0?-1:1}function Sf(e){let t=e.mall.agent;t.mode===`frozen`&&t.timer>=le&&(t.mode=`normal`,t.timer=0)}function Cf(e){let t=e.mall.agent,n=Jd(t.y),r=null,i=1/0;for(let a of Zu){if(a.role!==`target`||e.stores[a.id].cleared)continue;let o=Math.abs(a.floor-n)*14+Math.abs(a.x-t.x);o<i&&(i=o,r=a.id)}return r}function wf(t,r){let i=t.mall;i.kioskCooldown[r]>0?(gd(t,{kind:`point`,x:ed[r].x,y:n(ed[r].floor)+1.9,z:0},tt.kioskBusy,70),G(t,`buzzer`)):(i.kioskCooldown[r]=ue,i.kioskPanel={frames:e(4),store:Cf(t)},G(t,`blip`))}function Tf(t){let n=t.mall,r=n.agent;r.mode!==`booth`||r.timer<de||(r.mode=`normal`,r.timer=0,r.invuln=e(.5),G(t,`door`),t.photoDone||(t.photoDone=!0,n.photo=e(3.5),t.player.inventory.push(ut),hd(t,tt.photoSaved,`good`),pd(t,`flash`,r.x,r.y+1.2,.3,`mall`),G(t,`beep`)))}function Ef(e){let t=e.mall;hf(e),_f(e),xf(e),Sf(e),Tf(e);for(let e=0;e<t.kioskCooldown.length;e++)t.kioskCooldown[e]>0&&t.kioskCooldown[e]--;t.kioskPanel&&--t.kioskPanel.frames<=0&&(t.kioskPanel=null),t.photo>0&&t.photo--}var Df={forever:{theme:`fashion`,layout:[`FFF..........222`,`................`,`.11..11..11..D..`,`................`,`.D..g......g..D.`,`.11..11..11..11.`,`................`,`..2...CCC....2..`,`................`,`.1....D..D....1.`,`................`],bots:[]},radio:{theme:`electronics`,layout:[`1111..22..22.111`,`................`,`..111...g..111..`,`................`,`................`,`..222..##..222..`,`................`,`..111......111..`,`................`,`2...CC....CC...2`,`................`],bots:[{from:[1,4],to:[14,4]}]},kgb:{theme:`toys`,layout:[`YY..11..11..11YY`,`................`,`..YY..DD..DD..YY`,`...g........g...`,`.YY..11..11..YY.`,`................`,`..11..2222..11..`,`................`,`22....D..D....22`,`................`,`................`],bots:[]},hotspy:{theme:`food`,layout:[`2222..2222..2222`,`................`,`.CCCCCC..CCCCCC.`,`................`,`..11....g...11..`,`..11........11..`,`......DD.DD.....`,`.11..........11.`,`......11..11....`,`................`,`................`],bots:[]},footlock:{theme:`sports`,layout:[`D1111111..11111D`,`1..............1`,`...2.g....g.2...`,`1..2..DDDD..2..1`,`1..............1`,`.....11..11.....`,`1..11......11..1`,`1.....2222.....1`,`................`,`1...DD....DD...1`,`................`],bots:[]},sambaddy:{theme:`music`,layout:[`222.222.2222.#L#`,`................`,`.111..111..111..`,`................`,`..g.........g...`,`.111..111..111..`,`................`,`.111..CCCC..111.`,`................`,`2..............2`,`................`],bots:[]},crook:{theme:`gadgets`,layout:[`1.1.1.1..1.1.1.1`,`................`,`..22....g...22..`,`................`,`1...DD....DD...1`,`................`,`1.22........22.1`,`......CCCC......`,`1..............1`,`...1........1...`,`................`],bots:[{from:[2,5],to:[13,5]}]},sharper:{theme:`gadgets`,layout:[`1111...22...1111`,`................`,`.D..11....11..D.`,`....11.g..11....`,`................`,`2..#...DD...#..2`,`...#........#...`,`...#..1111..#...`,`2..............2`,`..11........11..`,`................`],bots:[{from:[5,4],to:[10,4]}]},spenders:{theme:`novelty`,layout:[`22.22.22.22.22.2`,`................`,`..11...##...11..`,`..11...##...11..`,`....g......g....`,`22....1111....22`,`................`,`..1D........D1..`,`......CCCC......`,`2..............2`,`................`],bots:[]},gamestonk:{theme:`games`,layout:[`D111..2222..111D`,`1..............1`,`1....V....V....1`,`..g.............`,`11............11`,`................`,`..222......222..`,`................`,`.11..CC..CC..11.`,`................`,`................`],bots:[{from:[2,7],to:[13,7]}],cave:{clerk:[8,2.3],pedestal:[8,4.5]}}},Of=e=>Math.max(0,e-1),kf=e=>Math.min(1.5,1+.1*Of(e)),Af=e=>Math.min(1.75,1+.15*Of(e)),jf=e=>Math.min(1.75,1+.15*Of(e)),Mf=(e,t)=>A*kf(e)*(t?1.25:1),Nf=e=>Math.max(re,Math.round(ne/jf(e))),Pf=(e,t,n)=>Math.round(ee/(Af(e)*(t?1.5:1)*(n?2:1))),Ff=e=>e?8:4,If=e=>Math.max(ge,me-he*Of(e)),Lf=new Set([`#`,`C`,`D`,`1`,`2`,`F`,`Y`,`V`]),Rf=new Set([`1`,`2`,`F`,`Y`]);function zf(e){let t=e.layout.length,n=e.layout[0].length,r=[],i=[];e.layout.forEach((e,t)=>{for(let n=0;n<e.length;n++){let a=e[n];Rf.has(a)&&r.push({cell:[n,t],kind:a}),a===`g`&&i.push([n,t])}});let a=Math.floor(n/2);return{def:e,w:n,d:t,tiles:e.layout.slice(),fixtures:r,spyStarts:i,door:[a-1,a+1]}}var Bf=(e,t,n)=>n<0||n>=e.d||t<0||t>=e.w?`#`:e.tiles[n][t],Vf=(e,t,n)=>Lf.has(Bf(e,t,n)),Hf=(e,t,n)=>n===e.d-1&&t>=e.door[0]&&t<e.door[1];function Uf(e,t,n,r=c){let i=1e-6;if(t-r<-1e-6||t+r>e.w+i||n-r<-1e-6||n+r>e.d+i&&(t-r<e.door[0]-i||t+r>e.door[1]+i||n+r>e.d+.65))return!1;for(let a=Math.floor(n-r+i);a<=Math.floor(n+r-i);a++)for(let n=Math.floor(t-r+i);n<=Math.floor(t+r-i);n++)if(!(a>=e.d)&&Vf(e,n,a))return!1;return!0}function Wf(e,t,n,r,i){let a=Math.ceil(Math.max(Math.abs(r-t),Math.abs(i-n))/.2);for(let o=1;o<a;o++){let s=o/a;if(Vf(e,Math.floor(t+(r-t)*s),Math.floor(n+(i-n)*s)))return!1}return!0}function Gf(e,t,n,r){let i=(t,n)=>n*e.w+t,a=new Map([[i(t[0],t[1]),-1]]),o=[t];for(let t=0;t<o.length;t++){let[s,c]=o[t];if(s===n[0]&&c===n[1]){let t=[],n=i(s,c);for(;a.get(n)!==-1;)t.unshift([n%e.w,Math.floor(n/e.w)]),n=a.get(n);return t}for(let[t,l]of[[1,0],[-1,0],[0,1],[0,-1]]){let u=s+t,d=c+l;a.has(i(u,d))||Vf(e,u,d)||r(u,d)&&(u!==n[0]||d!==n[1])||u<0||u>=e.w||d<0||d>=e.d||(a.set(i(u,d),i(s,c)),o.push([u,d]))}}return null}function Kf(e,t,n,r,i,a){return{id:e,type:t,x:n,z:r,dir:`down`,hp:t===`bot`?3:1,state:`idle`,timer:0,shotIn:a,next:null,stun:0,flash:0,beat:i,toTarget:!0,surprised:!1,aim:null}}var qf=(e,t)=>[Math.floor(e),Math.floor(t)];function Jf(e,t,n,r){return e.guards.some(e=>{if(e===t||e.state===`die`)return!1;let[i,a]=qf(e.x,e.z);return i===n&&a===r||e.next?.[0]===n&&e.next?.[1]===r})}var Yf=(e,t)=>Math.abs(e)>Math.abs(t)?e>0?`right`:`left`:t>0?`down`:`up`,Xf=.45;function Zf(e,t,n,r){let i=n-t.x,a=r-t.z;if(!(Math.min(Math.abs(i),Math.abs(a))<.7)||Math.hypot(i,a)>12)return null;let o=Yf(i,a),s=o===`up`||o===`down`,c=e=>Math.max(-.45,Math.min(Xf,e)),l=s?t.x+c(i):t.x,u=s?t.z:t.z+c(a);return Wf(e,l,u,s?l:n,s?r:u)?{dir:o,x:l,z:u}:null}function Qf(e,t,n){let r=Mp(t.id),i=qf(n.x,n.z),a=qf(t.agent.x,Math.min(r.d-1,t.agent.z)),o=(e,i)=>Hf(r,e,i)||Jf(t,n,e,i),s=Ku(e.rng,[[1,0],[-1,0],[0,1],[0,-1]]).map(([e,t])=>[i[0]+e,i[1]+t]).filter(([e,t])=>!Vf(r,e,t)&&!o(e,t));if(Vu(e.rng)<.72){let e=Gf(r,i,a,o);if(e&&e.length>2&&!o(e[0][0],e[0][1]))return e[0];if(e&&e.length<=2)return s.find(([e,t])=>(e===a[0]||t===a[1])&&Math.abs(e-a[0])+Math.abs(t-a[1])>=2)??null}let c=s.filter(([e,t])=>Math.abs(e-a[0])+Math.abs(t-a[1])>1);return c.length?c[0]:null}function $f(e,t,n){let r=Mp(t.id),i=t.agent,a=i.mode===`normal`;if(n.state===`aim`){if(--n.shotIn<=0){let[r,i]=op[n.dir],a=n.aim??n;t.bullets.push({id:t.nextId++,owner:`spy`,x:a.x+r*.2,z:a.z+i*.2,vx:r*g,vz:i*g,life:130}),G(e,`enemyShot`),pd(e,`muzzle`,n.x+r*.55,.85,n.z+i*.55,`store`),n.state=`recover`,n.timer=0,n.shotIn=Math.max(re,Nf(e.loop)+Math.round((Vu(e.rng)-.5)*30))}return}if(n.state===`recover`){n.shotIn--,n.timer>=16&&(n.state=`idle`);return}n.shotIn>M&&n.shotIn--;let o=a&&t.grace===0?Zf(r,n,i.x,i.z):null;if(o&&n.shotIn<=M&&!n.next){n.dir=o.dir,n.aim={x:o.x,z:o.z},n.state=`aim`,n.timer=0,n.shotIn=M;return}if(!n.next){if(n.state===`idle`&&n.timer<10)return;if(n.next=Qf(e,t,n),!n.next){n.state=`idle`,n.timer=0,n.dir=Yf(i.x-n.x,i.z-n.z);return}}let s=n.next[0]+.5,c=n.next[1]+.5,l=s-n.x,u=c-n.z,d=Se*kf(e.loop);n.dir=Yf(l,u),n.state=`move`,Math.abs(l)+Math.abs(u)<=d?(n.x=s,n.z=c,n.next=null,n.state=`idle`,n.timer=0):Math.abs(l)>.001?n.x+=Math.sign(l)*Math.min(d,Math.abs(l)):n.z+=Math.sign(u)*Math.min(d,Math.abs(u))}function ep(e,t,n){let r=Mp(t.id),[i,a]=n.beat,o=n.toTarget?a:i,s=o[0]+.5-n.x,c=o[1]+.5-n.z,l=Ce*kf(e.loop);if(Math.abs(s)+Math.abs(c)<=l){n.toTarget=!n.toTarget;return}let u=Math.abs(s)>.001?Math.sign(s)*Math.min(l,Math.abs(s)):0,d=u===0?Math.sign(c)*Math.min(l,Math.abs(c)):0;n.dir=Yf(u,d);let f=n.x+u+Math.sign(u)*.4,p=n.z+d+Math.sign(d)*.4;!Uf(r,n.x+u,n.z+d,.3)||Jf(t,n,Math.floor(f),Math.floor(p))&&qf(f,p).join()!==qf(n.x,n.z).join()?n.toTarget=!n.toTarget:(n.x+=u,n.z+=d,n.state=`move`)}function tp(e,t,n){if(n.state===`die`)return;if(n.hp--,n.flash=10,n.hp>0){G(e,`ping`),pd(e,`sparks`,n.x,.9,n.z,`store`);return}n.state=`die`,n.timer=0,n.next=null,Ed(e,N.spy),_d(e,n.x,1.7,n.z,String(N.spy),`store`),G(e,`hurt`),pd(e,`puff`,n.x,.9,n.z,`store`),e.events.push({type:`spyKilled`,cause:`shot`});let r=e.stores[t.id];r.fixtures.some(e=>e.content.kind===`package`&&!e.opened)||n.surprised||r.fallen.includes(n.id)||r.fallen.push(n.id),e.bubbles=e.bubbles.filter(e=>e.anchor.kind!==`guard`||e.anchor.id!==n.id),n.type===`spy`&&(Wu(e.rng,.35)&&gd(e,{kind:`point`,x:n.x,y:1.9,z:n.z},Gu(e.rng,at),90),Wu(e.rng,.05)&&t.items.push({id:t.nextId++,type:Bd(e.rng),x:n.x,z:n.z,life:900}))}function np(e,t){let n=t.agent,r=t.hold>0||t.cave!==null&&t.cave.phase!==`done`;for(let i of t.guards)i.timer++,i.flash>0&&i.flash--,i.state!==`die`&&(i.stun>0?(i.stun--,i.state=`idle`):r||(i.type===`spy`?$f(e,t,i):ep(e,t,i),n.mode===`normal`&&Math.abs(n.x-i.x)<.55&&Math.abs(n.z-i.z)<.55&&(bd(e)?i.type===`spy`&&tp(e,t,i):xd(e,i.type===`bot`?`bot`:`contact`))))}function rp(e,t,n){let r=Mp(e.id),i=e.agent,a=[[t,n+1],[t+1,n],[t-1,n],[t,n-1],[t+1,n+1],[t-1,n+1],[t+2,n],[t,n+2]].filter(([e,t])=>Uf(r,e+.5,t+.5,.3)&&t<r.d);return a.sort((e,t)=>Math.hypot(t[0]+.5-i.x,t[1]+.5-i.z)-Math.hypot(e[0]+.5-i.x,e[1]+.5-i.z)),a[0]??null}function ip(t,n,r){let[i,a]=t.stores[n.id].fixtures[r].cell,o=rp(n,i,a);if(!o)return!1;let s=Kf(n.nextId++,`spy`,o[0]+.5,o[1]+.5,null,e(1.8));s.surprised=!0,s.stun=e(.6),n.guards.push(s),gd(t,{kind:`guard`,id:s.id},nt.occupied,90),G(t,`shriek`),pd(t,`smoke`,s.x,.9,s.z,`store`);let c=n.agent,l=Math.hypot(c.x-s.x,c.z-s.z)||1;return n.bullets.push({id:n.nextId++,owner:`shoe`,x:s.x,z:s.z,vx:(c.x-s.x)/l*.09,vz:(c.z-s.z)/l*.09,life:90}),n.grace=Math.max(n.grace,xe/2),!0}function ap(e,t,n){let r=e.stores[t.id],i=r.fixtures[n],a=t.agent,o=i.cell[0]+.5,s=i.cell[1]+.5;if(i.kind===`F`&&!i.fittingRolled&&(i.fittingRolled=!0,Wu(e.rng,.25)&&ip(e,t,n)))return;i.opened=!0;let c=i.content,l=e=>{a.mode=`holding`,a.timer=60-e,a.holding=c,a.dir=`down`,a.invuln=Math.max(a.invuln,e+20)};if(c.kind===`package`){r.cleared=!0;let t=Od(e);Ed(e,N.package),_d(e,a.x,2,a.z,String(N.package),`store`),hd(e,t>=6?[tt.packageFound(t),tt.allPackages]:tt.packageFound(t),`good`,150),e.events.push({type:`jingle`,name:`package`}),pd(e,`confetti`,a.x,1.8,a.z,`store`),l(60)}else c.kind===`powerup`?(_d(e,a.x,2,a.z,`${Cd[c.type].name}`,`store`),Ad(e,c.type),l(40)):c.kind===`trap`?(hd(e,tt.trap,`bad`,90),G(e,`smoke`),pd(e,`smoke`,o,.8,s,`store`),t.smoke.push({x:o,z:s,frames:70}),a.stun=be):(hd(e,tt.nothing,`info`,70),pd(e,`puff`,o,1,s,`store`),G(e,`blip`))}var op={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},sp={up:[`up`,`left`,`right`],down:[`down`,`right`,`left`],left:[`left`,`down`,`up`],right:[`right`,`up`,`down`]};function cp(e,t=!1){let n=e.held.down&&!t;return e.held.up===n?e.held.left===e.held.right?null:e.held.left?`left`:`right`:e.held.up?`up`:`down`}function lp(e,t,n,r){let[i,a]=op[n],o=t.x+i*r,s=t.z+a*r;if(Uf(e,o,s))return t.x=o,t.z=s,!0;for(let n=r/2;n>.004;n/=2)if(Uf(e,t.x+i*n,t.z+a*n)){t.x+=i*n,t.z+=a*n;break}let c=i!==0,l=c?t.z:t.x;for(let n of[.12,-.12,.24,-.24,.36,-.36,.46,-.46]){let i=l+n;if(!(c?Uf(e,o,i):Uf(e,i,s)))continue;let a=Math.sign(n)*Math.min(r,Math.abs(n)),u=c?t.x:t.x+a,d=c?t.z+a:t.z;if(Uf(e,u,d))return t.x=u,t.z=d,!0}return!1}function up(e,t){let n=t.agent,r=e.stores[t.id];for(let e of sp[n.dir]){let[t,i]=op[e],a=t===0?n.x-c:t>0?n.x+c:n.x-c-ye,o=t===0?n.x+c:a+ye,s=i===0?n.z-c:i>0?n.z+c:n.z-c-ye,l=i===0?n.z+c:s+ye,u=-1,d=0;if(r.fixtures.forEach((e,n)=>{if(e.opened)return;let[r,i]=e.cell,c=Math.min(o,r+1)-Math.max(a,r),f=Math.min(l,i+1)-Math.max(s,i);if(c<=.001||f<=.001)return;let p=t===0?c:f;p>d+1e-6&&p>=.04&&(d=p,u=n)}),u>=0)return{fixture:u,dir:e}}return null}function dp(e,t){let n=t.agent,r=e.player.powers,i=r.weapon?.type===`spread`,a=t.bullets.filter(e=>e.owner===`player`).length;if(n.shootCooldown>0||a+(i?3:1)>Ld(r))return;n.shootCooldown=Math.max(Id(r),10),n.shootPose=12;let[o,s]=op[n.dir];for(let e of i?[-.26,0,.26]:[0]){let r=(o*Math.cos(e)-s*Math.sin(e))*h,i=(o*Math.sin(e)+s*Math.cos(e))*h;t.bullets.push({id:t.nextId++,owner:`player`,x:n.x+o*.2,z:n.z+s*.2,vx:r,vz:i,life:80})}G(e,`shot`),pd(e,`muzzle`,n.x+o*.55,.85,n.z+s*.55,`store`)}var fp=e=>e.cave?.phase===`talk`||e.cave?.phase===`got`;function pp(e,t){let n=e.store,r=n.agent;if(r.timer++,r.invuln>0&&r.invuln--,r.shootCooldown>0&&r.shootCooldown--,r.shootPose>0&&r.shootPose--,t.held.down||(r.latchDown=!1),r.walking=!1,r.mode===`dying`)return;if(r.mode===`holding`){r.timer>=60&&(r.mode=`normal`,r.holding=null,r.timer=0);return}if(r.stun>0){r.stun--;return}if(fp(n))return;let i=Mp(n.id);if(r.search){if([`up`,`down`,`left`,`right`].some(e=>t.pressed[e]&&e!==r.search.dir)||t.pressed.a)r.search=null;else{if(r.search.frames++,r.search.frames%10==1&&G(e,`tick`),r.search.frames>=r.search.total){let t=r.search.fixture;r.search=null,ap(e,n,t)}return}}if(t.pressed.a&&dp(e,n),t.pressed.b){let t=up(e,n);if(t){r.dir=t.dir,r.search={fixture:t.fixture,frames:0,total:Fd(e.player.powers),dir:t.dir},G(e,`tick`);return}}let a=cp(t,r.latchDown);a&&(r.dir=a,r.walking=lp(i,r,a,Nd(e.player.powers)),r.z>i.d-.04&&a===`down`&&Rp(e))}var mp=.2,hp=.045,gp=[`up`,`right`,`down`,`left`];function _p(e,t,n){let r=e.stores[t.id].fixtures[n];if(r.kind!==`Y`||r.toysReleased)return!1;let i=Mp(t.id),[a,o]=r.cell,s=[[0,1],[1,0],[-1,0],[0,-1],[1,1],[-1,1]].filter(([e,t])=>o+t<i.d&&Uf(i,a+e+.5,o+t+.5,mp));if(!s.length)return!1;r.toysReleased=!0;let c=Ku(e.rng,gp);for(let e=0;e<3;e++){let[n,r]=s[e%s.length];t.toys.push({id:t.nextId++,x:a+n+.5,z:o+r+.5,dir:c[e],life:Te-e*6})}return G(e,`blip`),pd(e,`confetti`,a+.5,1.4,o+.5,`store`),!0}function vp(e,t,n){let r=e.stores[t.id];for(let i of r.fixtures){if(i.opened||i.content.kind!==`trap`)continue;let r=i.cell[0]+.5,a=i.cell[1]+.5;if(!(Math.max(Math.abs(n.x-r),Math.abs(n.z-a))>.7+.08)&&!(Math.min(Math.abs(n.x-r),Math.abs(n.z-a))>.45)){i.opened=!0,i.content={kind:`nothing`},G(e,`smoke`),pd(e,`smoke`,r,.8,a,`store`),t.smoke.push({x:r,z:a,frames:90});for(let e of t.guards)Math.hypot(e.x-r,e.z-a)<2.8&&(e.stun=Math.max(e.stun,we))}}}function yp(e,t){let n=Mp(t.id);for(let r of t.toys){r.life--;let i=e=>{let[t,i]=op[e],a=r.z+i*hp;return a<n.d-mp&&Uf(n,r.x+t*hp,a,mp)};if(!i(r.dir)){let e=gp.indexOf(r.dir),t=[1,3,2].map(t=>gp[(e+t)%4]).find(i);t&&(r.dir=t)}if(i(r.dir)){let[e,t]=op[r.dir];r.x+=e*hp,r.z+=t*hp}for(let n of t.guards)n.state!==`die`&&n.stun===0&&Math.hypot(n.x-r.x,n.z-r.z)<.6&&(n.stun=we,n.next=null,G(e,`ping`));vp(e,t,r)}t.toys=t.toys.filter(e=>e.life>0)}function bp(e,t){let n=Bf(Mp(t.id),Math.floor(t.agent.x),Math.floor(t.agent.z))===`L`;n&&!t.booth&&(hd(e,tt.sideB,`good`,150),G(e,`blip`)),t.booth=n}function xp(e,t){let n=t.agent;t.items=t.items.filter(t=>(t.life--,n.mode===`normal`&&Math.hypot(n.x-t.x,n.z-t.z)<.55?(_d(e,t.x,1.4,t.z,String(N.powerup),`store`),Ad(e,t.type),!1):t.life>0))}function Sp(e){for(let t of e.smoke)t.frames--;e.smoke=e.smoke.filter(e=>e.frames>0)}var Cp=ct.join(``).length,wp=Cp*3+e(1.2),Tp=e(2.6);function Ep(e,t){Mp(t.id).def.cave&&!e.eggDone&&(e.eggDone=!0,t.cave={phase:`talk`,timer:0,item:Gu(e.rng,lt)})}function Dp(e,t){let n=t.cave;if(!n||n.phase===`done`)return;let r=Mp(t.id).def.cave,i=t.agent;if(n.timer++,n.phase===`talk`){let t=Math.floor(n.timer/3);n.timer%6==0&&t<Cp&&G(e,`blip`),n.timer>=wp&&(n.phase=`offer`,n.timer=0)}else if(n.phase===`offer`){let[t,a]=r.pedestal;i.mode===`normal`&&Math.abs(i.x-t)<.5&&Math.abs(i.z-a)<.5&&(n.phase=`got`,n.timer=0,i.holding={kind:`joke`,item:n.item},i.dir=`down`,i.search=null,i.invuln=Tp,Ed(e,N.joke),_d(e,i.x,2,i.z,String(N.joke),`store`),e.player.inventory.push(n.item),hd(e,tt.gotItem(n.item),`good`,Tp),e.events.push({type:`jingle`,name:`itemget`}))}else n.timer>=Tp&&(n.phase=`done`,i.holding=null,G(e,`smoke`),pd(e,`smoke`,r.clerk[0],1,r.clerk[1],`store`),t.smoke.push({x:r.clerk[0],z:r.clerk[1],frames:60}),t.grace=xe)}var Op=3;function kp(t,n,r){let i=Mp(n.id),a=n.agent;for(let o=0;o<Op;o++){if(r.x+=r.vx/Op,r.z+=r.vz/Op,r.x<0||r.x>i.w||r.z<0||r.z>i.d)return r.z>i.d&&Hf(i,Math.floor(r.x),i.d-1)||pd(t,`sparks`,Math.max(0,Math.min(i.w,r.x)),.85,Math.max(0,Math.min(i.d,r.z)),`store`),!1;if(r.owner===`player`){let e=n.guards.find(e=>e.state!==`die`&&Math.abs(e.x-r.x)<.42&&Math.abs(e.z-r.z)<.42);if(e)return tp(t,n,e),!1}else if(a.mode===`normal`&&Math.abs(a.x-r.x)<.34&&Math.abs(a.z-r.z)<.34)return r.owner===`shoe`?a.invuln===0&&(a.stun=Math.max(a.stun,e(.5)),a.search=null,G(t,`hurt`)):xd(t,`bullet`),!1;let o=Math.floor(r.x),s=Math.floor(r.z);if(r.owner!==`shoe`&&Vf(i,o,s)){let e=t.stores[n.id].fixtures.findIndex(e=>e.cell[0]===o&&e.cell[1]===s);return r.owner===`player`&&e>=0&&_p(t,n,e),pd(t,`sparks`,r.x,.85,r.z,`store`),!1}}return--r.life>0}function Ap(e,t){t.bullets=t.bullets.filter(n=>kp(e,t,n)),t.agent.mode===`dying`&&(t.bullets=[])}var jp=new Map;function Mp(e){let t=jp.get(e);if(!t){let n=Df[e];if(!n)throw Error(`store ${e} has no interior`);t=zf(n),jp.set(e,t)}return t}function Np(e){return{x:e.w/2,z:e.d-.55,dir:`up`,walking:!1,mode:`normal`,timer:0,search:null,stun:0,invuln:0,shootCooldown:0,shootPose:0,holding:null,latchDown:!0}}function Pp(e,t){let n=Mp(t),r=[],i=0;for(let[t,a]of n.spyStarts)r.push(Kf(i++,`spy`,t+.5,a+.5,null,xe+Uu(e.rng,0,45)));for(let e of n.def.bots)r.push(Kf(i++,`bot`,e.from[0]+.5,e.from[1]+.5,[e.from,e.to],0));return r}function Fp(e,t){let n=e.stores[t],r=new Set(n.fallen);return{id:t,agent:Np(Mp(t)),guards:Pp(e,t).filter(e=>!r.has(e.id)),bullets:[],toys:[],items:[],age:0,grace:xe,hold:0,cave:null,booth:!1,nextId:100,smoke:[],volleyCount:0}}function Ip(t,n){if(t.visited[n.id])return;t.visited[n.id]=!0;let r=st[n.id];if(!r)return;let i=n.guards.filter(e=>e.type===`spy`),a=12;for(let o of r){let r=o.speaker===`bot`?n.guards.find(e=>e.type===`bot`):i[o.speaker]??i[0];r&&(gd(t,{kind:`guard`,id:r.id},o.text,130,a),a+=e(1))}n.hold=e(2.6)}function Lp(e,t){e.scene=`store`,e.store=Fp(e,t),e.bubbles=[],e.popups=[],e.mall.bullets=[],e.mall.kioskPanel=null,e.fade={t:0},G(e,`door`),Ip(e,e.store),Ep(e,e.store)}function Rp(t){let r=Qu(t.store.id),i=t.mall.agent;t.scene=`mall`,t.store=null,t.bubbles=[],t.popups=[],t.fade={t:0},i.mode=`normal`,i.timer=0,i.x=r.x,i.y=n(r.floor),i.grounded=!0,i.ducking=!1,i.walking=!1,i.vx=0,i.vy=0,i.invuln=Math.max(i.invuln,e(1)),t.mall.spies=t.mall.spies.filter(e=>e.floor!==r.floor||Math.abs(e.x-r.x)>4),t.mall.bullets=[],t.mall.spawnIn=Math.max(t.mall.spawnIn,e(1.5)),t.mall.safe={x:r.x,floor:r.floor},G(t,`door`)}function zp(e){let t=e.store;t.agent=Np(Mp(t.id)),t.agent.invuln=_,t.bullets=[],t.toys=[];let n=Pp(e,t.id);t.guards=t.guards.filter(e=>e.type===`bot`&&e.state!==`die`).map(e=>({...n.find(t=>t.id===e.id),hp:e.hp})),t.grace=xe,t.hold=0,t.cave&&t.cave.phase!==`done`&&(t.cave={...t.cave,phase:`offer`,timer:0})}function Bp(e,t){let n=e.store;n.age++,n.grace>0&&n.grace--,n.hold>0&&n.hold--,Dp(e,n),pp(e,t),e.store===n&&(np(e,n),yp(e,n),Ap(e,n),bp(e,n),xp(e,n),Sp(n),n.guards=n.guards.filter(e=>!(e.state===`die`&&e.timer>=ie)))}function Vp(e,t){let r=e.mall,i=r.agent,a=Jd(i.y),o=Zu.find(e=>e.floor===a&&Math.abs(i.x-e.x)<.5);if(o)return o.role===`closed`?(hd(e,tt.closed,`bad`,80),G(e,`buzzer`),!1):e.stores[o.id].cleared?(hd(e,tt.cleared,`bad`,80),G(e,`buzzer`),!1):(Lp(e,o.id),!0);for(let e of Yu){let r=t===`up`&&a===e.bottom&&Math.abs(i.x-e.xb)<.55,o=t===`down`&&a===e.top&&Math.abs(i.x-e.xt)<.55;if(r||o)return i.mode=`escalator`,i.timer=0,i.escalator={id:e.id,t:+!r,dir:r?1:-1},i.x=r?e.xb:e.xt,i.y=n(a),i.facing=(e.xt-e.xb)*(r?1:-1)>0?1:-1,i.ducking=!1,i.vx=0,!0}let s=ed.findIndex(e=>e.floor===a&&Math.abs(i.x-e.x)<.6);if(s>=0)return wf(e,s),!0;if(a===td.floor&&Math.abs(i.x-td.x)<.6)return i.mode=`booth`,i.timer=0,i.x=td.x,i.vx=0,i.walking=!1,i.ducking=!1,G(e,`door`),!0;if(a===rd.floor&&Math.abs(i.x-rd.x)<1.8)return Xm(e),!0;let c=tm(i.x,a);return c&&r.cars.find(e=>e.id===c.id).call!==a&&lf(e,c.id,a)&&(G(e,`blip`),gd(e,{kind:`point`,x:c.x,y:n(a)+2.2,z:0},t===`up`?`↑`:`↓`,30)),!1}var Hp=e(2.4),Up=e(.5),Wp=e(2.5),Gp=e=>ud.fromY+(ud.postY-ud.fromY)*(e-ud.fromX)/(ud.postX-ud.fromX),Kp=1.78;function qp(){return{mode:`zip`,timer:0,x:ud.fromX,y:Gp(ud.fromX)-Kp,vx:0,vy:0,facing:1,grounded:!1,ducking:!1,walking:!1,kick:!1,inCar:null,carRel:0,onRoof:null,fallFrom:null,escalator:null,slide:null,invuln:0,shootCooldown:0,shootPose:0,volley:0,volleyAge:999,waitFrames:0,lift:0}}var Jp=(e,t)=>{e.mode=t,e.timer=0};function Yp(e){let t=e.mall.agent;e.selfie=null,t.x=Math.max(t.x,ud.releaseX),t.y=n(5),t.grounded=!0,t.ducking=!1,t.vx=0,t.vy=0,t.fallFrom=null,t.invuln=_/2,Jp(t,`normal`),e.mall.safe={x:t.x,floor:5},e.mall.spawnIn=j}function Xp(e,t){let r=e.mall.agent;if(r.mode===`zip`){r.timer===1&&G(e,`zip`);let t=Math.min(1,r.timer/Hp),n=t*(.55+.45*t);r.x=ud.fromX+(ud.releaseX-ud.fromX)*n,r.y=Gp(r.x)-Kp,t>=1&&(Jp(r,`drop`),r.vx=.025,r.vy=0)}else r.mode===`drop`?(r.x+=r.vx,r.y+=r.vy-d/2,r.vy-=d,r.y<=n(5)&&(r.y=n(5),r.vx=0,r.vy=0,r.grounded=!0,G(e,`thud`),pd(e,`dust`,r.x,r.y+.1,0),Jp(r,`land`))):r.mode===`land`?(r.ducking=!0,r.timer>=Up&&(r.ducking=!1,e.selfie=Gu(e.rng,pt),pd(e,`flash`,r.x,r.y+1.4,.2),G(e,`beep`),Jp(r,`selfie`))):r.mode===`selfie`&&(r.timer>=Wp||r.timer>1&&Ke(t))&&Yp(e)}var Zp=qp,Qp=e=>e.ducking?s:o;function $p(e,t){let n=e.mall.agent;if(!n.inCar||n.mode===`dying`)return null;let r=0,i=!1;return n.mode===`normal`&&n.grounded&&(t.held.up&&!t.held.down&&(r=1),t.held.down&&!t.held.up&&(r=-1),i=t.pressed.up||t.pressed.down),{shaft:n.inCar,dir:r,pressed:i}}function em(e){let t=e.mall,n=t.agent,r=e.player.powers,i=t.bullets.filter(e=>e.owner===`player`).length,a=r.weapon?.type===`spread`;if(n.shootCooldown>0||i+(a?3:1)>Ld(r))return;n.volleyAge>20&&(n.volley=++t.volleyCount),n.volleyAge=0,n.shootCooldown=Id(r),n.shootPose=12;let o=n.y+(n.ducking?m:p),s=Yd(n.y);for(let e of a?[-.022,0,.022]:[0])t.bullets.push({id:t.nextId++,owner:`player`,x:n.x+n.facing*.15,y:o,vx:n.facing*h,vy:e,floor:s,life:44,volley:n.volley});G(e,`shot`),pd(e,`muzzle`,n.x+n.facing*.55,o,.1),bf(e)}function tm(e,t){return Ju.find(n=>Ud(n,t)&&Math.abs(e-n.x)<=1.8)??null}function nm(e,t){let n=e.mall.agent,r=(n.fallFrom??t)-t;n.vy=0,n.grounded=!0,n.fallFrom=null,r>3.05&&!bd(e)?Sd(e,`fall`):((r>.3||n.timer>8)&&G(e,`land`),r>1&&pd(e,`dust`,n.x,t+.1,0))}function rm(e,t){e.vx*=.4,e.grounded=!1,e.fallFrom=t,e.vy=0,e.slide=null}var im=(e,t)=>Math.max(e.x-x+c,Math.min(e.x+x-c,t));function am(e,t){for(let r=0;r<=5;r++){let i=n(r)-e;if(i>=-.36&&i<=.7&&r<=t.top)return r}return null}function om(e,t){let r=e.mall,i=r.agent;if(t===0)return;let a=Math.max(dd,Math.min(fd,i.x+t));if(i.inCar){let e=Vd(i.inCar),t=Hd(r,i.inCar);if(t.moving){i.x=im(e,a);return}i.x=a,Math.abs(a-e.x)>=.9&&(i.y=t.y+i.carRel,i.inCar=null,i.grounded||(i.fallFrom=t.y));return}if(i.onRoof){let e=Vd(i.onRoof),t=Hd(r,i.onRoof);if(Math.abs(a-e.x)<.9){i.x=a;return}let o=t.y+S,s=am(o,e);if(s===null){i.x=im(e,a);return}i.x=a,i.onRoof=null;let c=n(s),l=o+i.carRel;l<=c+.01?(i.y=c,i.grounded=!0,i.vy=0,i.fallFrom=null):(i.y=l,i.grounded&&rm(i,l));return}let s=Yd(i.y),c=Gd(i.x,s),l=Gd(a,s);if(!i.grounded&&c&&l!==c){let e=i.y-n(s);if(e<-.15||e>1.55){i.x=im(c,a);return}e<0&&(i.y=n(s))}if(l&&l!==c){let e=Hd(r,l.id),t=Kd(e,s),c=i.x<l.x?-1:1;if(t===`blocked`){i.x=l.x+c*(x+.02);return}i.x=a,t===`level`&&i.y-e.y<2.4-.6?(i.inCar=l.id,i.carRel=Math.max(0,Math.min(S-o,i.y-e.y)),i.fallFrom=null):t===`roof`&&i.grounded?(i.onRoof=l.id,i.carRel=Math.max(0,i.y-(e.y+S)),i.y=e.y+S+i.carRel,i.carRel>.01&&(i.grounded=!1)):t===`pit`&&i.grounded&&rm(i,n(s))}else i.x=a}function sm(e,t){let r=e.mall,i=r.agent;if(i.inCar||i.onRoof){let t=Hd(r,i.inCar??i.onRoof).y+(i.onRoof?S:0);i.grounded||(i.carRel+=i.vy-d/2,i.vy=Math.max(-f,i.vy-d),i.inCar&&i.carRel>2.4-1.5&&(i.carRel=S-o,i.vy=Math.min(0,i.vy)),i.carRel<=0&&(i.carRel=0,i.kick=!1,i.fallFrom=null,nm(e,t))),i.y=t+i.carRel;return}if(i.grounded){let e=Jd(i.y);i.y=n(e);let t=Gd(i.x,e);if(t){let n=Hd(r,t.id),a=Kd(n,e);a===`pit`?rm(i,i.y):a===`level`?(i.inCar=t.id,i.carRel=0):a===`roof`&&(i.onRoof=t.id,i.carRel=0,i.y=n.y+S)}return}let a=i.y,s=i.y+i.vy-d/2;i.vy=Math.max(-f,i.vy-d);let c=Yd(a),l=n(c)+3-.05;if(!(Ju.find(e=>Math.abs(i.x-e.x)<.9&&Ud(e,c))??null)&&i.vy>0&&s+1.5>l&&(s=Math.max(n(c),l-o),i.vy=0),i.y=s,i.vy>0)return;let u=Ju.find(e=>Math.abs(i.x-e.x)<.9&&s<n(e.top)+3&&s>n(e.bottom)-.5)??null;if(u){let o=Hd(r,u.id),c=o.y+S;if(a>=t.before[u.id]+2.4-.02&&s<=c){i.onRoof=u.id,i.carRel=0,i.y=c,i.kick=!1,nm(e,c);return}let l=Math.floor((a+.001)/3),d=n(l);if(s<=d&&Ud(u,l)){let t=Kd(o,l);t===`grate`?(i.y=d,i.kick=!1,nm(e,d)):t===`level`&&(i.inCar=u.id,i.carRel=0,i.y=d,i.kick=!1,nm(e,d));return}s<=d&&!Ud(u,l)&&(i.y=d,nm(e,d));return}let p=n(Math.max(0,Math.floor((a+.001)/3)));s<=p&&(i.y=p,nm(e,p))}function cm(e,t){let r=e.mall.agent,i=r.escalator,a=Yu.find(e=>e.id===i.id);i.t=Math.max(0,Math.min(1,i.t+i.dir*D/Math.abs(a.xt-a.xb))),r.x=a.xb+(a.xt-a.xb)*i.t,r.y=n(a.bottom)+(n(a.top)-n(a.bottom))*i.t,r.walking=!1,r.ducking=!1,t.held.left!==t.held.right&&(r.facing=t.held.left?-1:1),t.pressed.a&&em(e),(i.dir>0&&i.t>=1||i.dir<0&&i.t<=0)&&(r.y=n(i.dir>0?a.top:a.bottom),r.escalator=null,r.mode=`normal`,r.timer=0,r.grounded=!0)}function lm(e,t){let n=e.mall.agent,r=Nd(e.player.powers),i=+!!t.held.right-!!t.held.left;if(n.slide)n.ducking=!1,n.facing=n.slide.dir,n.vx=n.slide.dir*Nd({...e.player.powers,speed:null}),t.pressed.a&&em(e);else{if(n.grounded){if(!n.inCar&&!n.onRoof&&(t.pressed.up||t.pressed.down)&&Vp(e,t.pressed.up?`up`:`down`))return;if(n.ducking=t.held.down&&!n.inCar,i!==0&&(n.facing=i),n.vx=n.ducking?0:i*r,t.pressed.b){let t=Pd(e.player.powers);n.grounded=!1,n.ducking=!1,n.vy=Math.sqrt(2*d*t),n.vx=i*r,n.kick=i!==0,n.inCar||n.onRoof?n.carRel=0:n.fallFrom=n.y,G(e,`jump`)}}t.pressed.a&&em(e)}}function um(e,t,n){let r=e.mall,i=r.agent;switch(i.timer++,i.invuln>0&&i.invuln--,i.shootCooldown>0&&i.shootCooldown--,i.shootPose>0&&i.shootPose--,i.volleyAge++,i.lift=Math.abs(i.lift)<.08?0:i.lift*.82,i.mode){case`zip`:case`drop`:case`land`:case`selfie`:Xp(e,t);return;case`dying`:case`exit`:i.inCar&&(i.y=Hd(r,i.inCar).y),i.onRoof&&(i.y=Hd(r,i.onRoof).y+S);return;case`escalator`:cm(e,t);return;case`booth`:i.walking=!1,i.timer>20&&(t.pressed.up||t.pressed.down||t.pressed.a||t.pressed.b)&&(i.timer=99999);return}if(i.mode===`frozen`)i.vx=0,i.walking=!1,i.ducking=!1;else if(lm(e,t),i.mode!==`normal`)return;let a=i.x;if(om(e,i.vx),i.slide&&i.grounded&&Math.abs(i.x-a)<1e-6&&(i.slide=null),i.walking=i.grounded&&Math.abs(i.x-a)>1e-6&&!i.slide,sm(e,n),i.mode===`normal`&&i.grounded&&!i.inCar&&!i.onRoof&&!dm(t)&&!Ke(t)){let t=Jd(i.y),n=tm(i.x,t);if(n){let a=Hd(r,n.id);if(Kd(a,t)!==`level`&&a.call!==t){++i.waitFrames>=E&&(lf(e,n.id,t),i.waitFrames=0);return}}}i.waitFrames=0}var dm=e=>e.held.left||e.held.right||e.held.up||e.held.down||e.held.a||e.held.b;function fm(e){let t=e.mall,n=t.agent;if(n.mode!==`normal`||!n.grounded||n.inCar||n.onRoof||n.slide)return;let r=Jd(n.y);Ju.some(e=>Ud(e,r)&&Math.abs(n.x-e.x)<1.6)||(t.safe={x:n.x,floor:r})}var pm=e=>e.state===`duck`?k:O,mm=e=>e.mall.spies.filter(e=>e.state!==`die`);function hm(e){let t=e.mall.agent.mode;return t===`normal`||t===`escalator`||t===`frozen`}function gm(e,t,r,i){let a={id:e.mall.nextId++,x:t,y:n(r),floor:r,facing:e.mall.agent.x<t?-1:1,state:`emerge`,timer:0,age:0,shotIn:te+Uu(e.rng,0,40),aimHigh:!0,volleySeen:0,goal:null,goalWait:20,waitingAt:null,inCar:null,farFrames:0,from:i,cause:null};return e.mall.spies.push(a),a}function _m(e){let t=e.mall.agent,n=Jd(t.y);return Zu.filter(r=>{if(r.role===`closed`||e.stores[r.id].cleared)return!1;let i=Math.abs(r.x-t.x);return Math.abs(r.floor-n)<=1&&i>=4&&i<=12.5})}function vm(e){let t=e.mall;if(!hm(e)&&t.agent.mode!==`booth`)return;if(t.spawnIn>0){t.spawnIn--;return}if(mm(e).length>=Ff(e.blackFriday)){t.spawnIn=30;return}let n=_m(e);if(!n.length){t.spawnIn=30;return}let r=Gu(e.rng,n);gm(e,r.x,r.floor,`door`),G(e,`door`),t.spawnIn=Pf(e.loop,e.alarm,e.blackFriday)}function ym(e,t){let n=e.mall.agent,r=Vd(t.car.id).x;if(t.ridden||e.levelFrames<j||!hm(e)||n.inCar===t.car.id||n.onRoof===t.car.id||t.floor<1||t.floor>4||t.floor!==Jd(n.y))return;let i=Math.abs(r-n.x);if(i<2.5||i>12.5||mm(e).length>=Ff(e.blackFriday)||!Wu(e.rng,.25))return;let a=gm(e,r,t.floor,`car`);a.inCar=t.car.id,gd(e,{kind:`spy`,id:a.id},Gu(e.rng,ot),90,18)}function bm(e,t,r){if(t.state===`die`)return;t.state=`die`,t.timer=0,t.cause=r;let i=r===`crush`||r===`lamp`||r===`disco`||r===`slide`?N.stylishKill:N.spy;Ed(e,i),_d(e,t.x,t.y+1.6,0,String(i),`mall`),pd(e,`puff`,t.x,t.y+.9,.1,`mall`),e.events.push({type:`spyKilled`,cause:r}),G(e,r===`crush`?`crush`:`hurt`),r===`crush`&&md(e,6),e.bubbles=e.bubbles.filter(e=>e.anchor.kind!==`spy`||e.anchor.id!==t.id),Wu(e.rng,.35)&&gd(e,{kind:`point`,x:t.x,y:t.y+1.8,z:0},Gu(e.rng,at),90),Wu(e.rng,.05)&&e.mall.items.push({id:e.mall.nextId++,type:Bd(e.rng),x:t.x,y:n(t.floor),floor:t.floor,life:600})}function xm(e,t){if(t.state===`idle`||t.state===`walk`||t.state===`aim`||t.state===`recover`)for(let n of e.mall.bullets){if(n.owner!==`player`||n.floor!==t.floor||n.volley===t.volleySeen)continue;let r=(t.x-n.x)*Math.sign(n.vx);if(!(r<.4||r>3.5)&&(t.volleySeen=n.volley,Wu(e.rng,.1)&&n.y>t.y+.85)){t.state=`duck`,t.timer=0,t.shotIn=Math.max(t.shotIn,M+12);return}}}function Sm(e,t){let n=e.mall,r=t.y+(t.aimHigh?p:m);n.bullets.push({id:n.nextId++,owner:`spy`,x:t.x+t.facing*.15,y:r,vx:t.facing*g,vy:0,floor:t.floor,life:110,volley:0}),G(e,`enemyShot`),pd(e,`muzzle`,t.x+t.facing*.6,r,.1,`mall`)}function Cm(e,t,n,r){let i=e.mall,a=t.x+n*r;if(t.inCar){let e=Hd(i,t.inCar),n=Vd(t.inCar);if(e.moving&&Math.abs(a-n.x)>.9-.3)return!1}return(!qd(i,a,t.floor)||!qd(i,a+n*.28,t.floor))&&!(Gd(t.x,t.floor)&&qd(i,a,t.floor))?!1:(t.x=a,t.facing=n,!0)}function wm(e,t){if(t.waitingAt=null,Wu(e.rng,.3)){let n=Ju.filter(n=>Ud(n,t.floor)&&Math.abs(n.x-t.x)<10&&Kd(Hd(e.mall,n.id),t.floor)===`grate`);if(n.length){let r=Gu(e.rng,n);t.goal=r.x+Hu(e.rng,-.35,.35),t.waitingAt=r.id;return}}let n=Zd(t.x,t.floor),r=Math.max(dd,n.lo+.4,t.x-6),i=Math.min(fd,n.hi-.4,t.x+6);t.goal=r<i?Hu(e.rng,r,i):t.x}function Tm(e,t,n){if(t.goal===null){t.state=`idle`,t.goalWait>0?t.goalWait--:wm(e,t);return}let r=t.goal-t.x;Math.abs(r)<=n?(t.goal=null,t.goalWait=t.waitingAt?Uu(e.rng,150,260):Uu(e.rng,40,150),t.state=`idle`):Cm(e,t,r>0?1:-1,n*.8)?t.state=`walk`:(t.goal=null,t.waitingAt=null,t.goalWait=30,t.state=`idle`)}function Em(e,t){let r=e.mall;if(t.inCar){let e=Hd(r,t.inCar),n=Vd(t.inCar);t.y=e.y,t.floor=Jd(e.y),!e.moving&&Math.abs(t.x-n.x)>=.9&&(t.inCar=null)}else{t.y=n(t.floor);let e=Gd(t.x,t.floor);e&&Kd(Hd(r,e.id),t.floor)===`level`&&(t.inCar=e.id)}}function Dm(e,t){if(t.age++,t.timer++,t.state===`die`)return;Em(e,t);let n=e.mall.agent,r=n.x-t.x,i=Mf(e.loop,e.alarm);if(t.state===`emerge`){t.shotIn=Math.max(M+12,t.shotIn-1),t.timer>=36&&(t.state=`idle`,t.timer=0,t.from===`car`&&(t.goal=t.x+(r>0?2:-2)));return}let a=e.mall.patch,o=a!==null&&t.floor===cd.floor&&!t.inCar&&Math.abs(t.x-a.x)<1.5;if(t.state===`slide`){o&&Cm(e,t,t.facing,.0625)||(t.state=`idle`,t.timer=0);return}if(o&&t.state===`walk`){t.state=`slide`,t.timer=0;return}if(t.state===`duck`){t.timer>=32&&(t.state=`idle`,t.timer=0);return}let s=n.y-t.y,c=hm(e)&&s>-.7&&s<1.7&&Math.abs(r)<=10;if(t.state===`aim`){if(!c||Math.sign(r)!==t.facing&&Math.abs(r)>.4){t.state=`idle`,t.shotIn=M+12;return}--t.shotIn<=0&&(Sm(e,t),t.state=`recover`,t.timer=0,t.shotIn=Math.max(re,Nf(e.loop)+Math.round((Vu(e.rng)-.5)*16)))}else if(t.state===`recover`)t.shotIn--,t.timer>=14&&(t.state=`idle`,t.timer=0);else if(c){if(t.goal=null,t.waitingAt=null,t.facing=r>=0?1:-1,t.shotIn>M)t.shotIn--;else if(Math.abs(r)<=7){t.state=`aim`,t.timer=0,t.shotIn=M,t.aimHigh=Wu(e.rng,.5);return}t.state=Math.abs(r)>2.5&&Cm(e,t,t.facing,i)?`walk`:`idle`}else t.shotIn=Math.max(M+12,t.shotIn-1),Tm(e,t,i)}function Om(e){let t=e.mall.agent;for(let n of e.mall.spies)xm(e,n),Dm(e,n),n.farFrames=Math.abs(n.floor-Jd(t.y))>=2||Math.abs(n.x-t.x)>18?n.farFrames+1:0;e.mall.spies=e.mall.spies.filter(e=>!(e.state===`die`&&e.timer>=ie)&&e.farFrames<180)}function km(e,t,n){t.state=`falling`,t.vy=0,t.dir=n,G(e,`lamp`)}function Am(e,t,r,i,a){for(let o of e.mall.spies)o.state===`die`||o.floor!==t.floor||Math.abs(o.x-t.x)>=i||o.y-n(t.floor)<a&&pm(o)>t.h&&bm(e,o,r);let o=e.mall.agent,s=o.y-n(t.floor);s>-.5&&s<a&&s+Qp(o)>t.h&&Math.abs(o.x-t.x)<i-.1&&xd(e,r)}function jm(e,t){t.state=`gone`;let r=n(t.floor)+.3;G(e,`glass`),G(e,`crush`),pd(e,`glass`,t.x,r,-.2,`mall`),md(e,5),e.mall.dark.push({x:t.x,floor:t.floor,frames:ae})}function Mm(e){let t=e.mall;for(let r of t.lamps)if(r.state===`falling`)r.vy-=.008,r.h+=r.vy,Am(e,r,`lamp`,.7,1.65),r.h<=0&&(r.h=0,r.kind===`disco`?(r.state=`rolling`,t.dark.push({x:r.x,floor:r.floor,frames:ae}),G(e,`crush`),md(e,4)):jm(e,r));else if(r.state===`rolling`){if(r.x+=r.dir*oe,r.x<.4||r.x>47.6||t.cop.floor===r.floor&&Math.abs(t.cop.x-r.x)<.5){jm(e,r);continue}let i=Gd(r.x,r.floor);if(i){let a=Kd(Hd(t,i.id),r.floor);if(a===`pit`){r.state=`gone`,G(e,`glass`),pd(e,`sparks`,r.x,n(r.floor),0,`mall`);continue}if(a===`blocked`){jm(e,r);continue}}Am(e,r,`disco`,.65,.65),t.walkers.forEach((t,n)=>{t.floor===r.floor&&Math.abs(t.x-r.x)<.4&&t.hey===0&&(t.hey=60,gd(e,{kind:`walker`,index:n},`HEY!`,60))})}for(let e of t.dark)e.frames--;t.dark=t.dark.filter(e=>e.frames>0)}function Nm(e,t){let r=e.mall;t.cooldown=fe,t.spray=60;let i=Uu(e.rng,3,5),a=Wu(e.rng,.05)?Uu(e.rng,0,i-1):-1;for(let o=0;o<i;o++)r.coins.push({id:r.nextId++,x:t.x+Hu(e.rng,-.2,.2),y:n(t.floor)+1.4,vx:Hu(e.rng,-.07,.07),vy:Hu(e.rng,.07,.13),floor:t.floor,gold:o===a,age:0});G(e,`splash`),G(e,`coin`),pd(e,`splash`,t.x,n(t.floor)+1.4,0,`mall`)}function Pm(e){for(let t of e.mall.fountains)t.cooldown>0&&t.cooldown--,t.spray>0&&t.spray--}function Fm(e,t,n){let r=e.mall.agent;return r.mode!==`normal`&&r.mode!==`frozen`?!1:Math.abs(r.x-t)<.5&&n>=r.y-.3&&n<=r.y+Qp(r)+.1}function Im(e){let t=e.mall;t.coins=t.coins.filter(r=>{r.age++;let i=n(r.floor);r.vy-=.006,r.x+=r.vx,r.y+=r.vy,r.y<=i&&(r.y=i,r.vy=Math.abs(r.vy)<.025?0:-r.vy*.6,r.vx*=.85);let a=t.fountains.find(e=>e.floor===r.floor),o=Zd(a?a.x:r.x,r.floor);return(r.x<o.lo+.2||r.x>o.hi-.2)&&(r.x=Math.max(o.lo+.2,Math.min(o.hi-.2,r.x)),r.vx=-r.vx),r.age>18&&Fm(e,r.x,r.y+.2)?(Ed(e,N.coin),_d(e,r.x,r.y+.8,0,String(N.coin),`mall`),G(e,`coin`),r.gold&&(Dd(e),hd(e,tt.goldCoin,`good`)),!1):r.age<480})}function Lm(e){e.mall.items=e.mall.items.filter(t=>(t.life--,Fm(e,t.x,t.y+.4)?(_d(e,t.x,t.y+1.2,0,String(N.powerup),`mall`),Ad(e,t.type),!1):t.life>0))}function Rm(e,t){let r=e.mall,i=r.agent;for(let a of Ju){let o=Hd(r,a.id),s=t.before[a.id];if(o.y<s){for(let t of r.spies){if(t.state===`die`||t.inCar===a.id||Math.abs(t.x-a.x)>=.9)continue;let r=n(t.floor);Ud(a,t.floor)&&s>r+.01&&o.y<r+pm(t)&&bm(e,t,`crush`)}if((i.mode===`normal`||i.mode===`frozen`)&&i.inCar!==a.id&&i.onRoof!==a.id&&Math.abs(i.x-a.x)<.9){let r=Jd(i.y),c=n(r),l=Qp(i);Ud(a,r)&&Math.abs(i.y-c)<1.4&&s>c+.01&&o.y<i.y+l&&(o.call!==null||t.stops.some(e=>e.car===o&&e.answered)||bd(e)?(i.lift=i.y-o.y,i.inCar=a.id,i.carRel=0,i.y=o.y,i.grounded=!0,i.vy=0,i.kick=!1,i.fallFrom=null):Sd(e,`crush`))}}else if(o.y>s&&i.onRoof===a.id&&i.mode!==`dying`){let t=n(a.top)+2.75;i.y+1.5*(i.ducking?.6:1)>t&&(bd(e)?(i.onRoof=null,i.inCar=a.id,i.carRel=0,i.y=o.y):Sd(e,`crush`))}}}function zm(e,t,n,r){return Math.max(e,t)<n||Math.min(e,t)>r?null:e>=n&&e<=r?0:t>e?n-e:e-r}function Bm(e,t,r){let i=e.mall,a=i.agent,o=null,s=(e,n,i,a,s)=>{if(t.y<i||t.y>a)return;let c=zm(r,t.x,e-n,e+n);c!==null&&(!o||c<o.at)&&(o={at:c,apply:s})};for(let n of Ju){let r=Hd(i,n.id);if(!(!r.moving||t.y<r.y-.15||t.y>r.y+2.4))for(let r of[n.x-x,n.x+x])s(r,.02,-1/0,1/0,()=>{pd(e,`sparks`,r,t.y,.2,`mall`),G(e,`ping`)})}if(t.owner===`player`){for(let t of i.spies)t.state===`die`||t.state===`emerge`&&t.timer<18||s(t.x,c,t.y,t.y+pm(t),()=>bm(e,t,`shot`));for(let r of i.lamps){if(r.state!==`hanging`||r.floor!==t.floor||Math.abs(r.x-a.x)<.5)continue;let i=n(r.floor);s(r.x,.3,i+1,i+3-.25,()=>km(e,r,t.vx>0?1:-1))}for(let r of i.fountains)r.floor!==t.floor||r.cooldown>0||s(r.x,.55,n(r.floor),n(r.floor)+1.6,()=>Nm(e,r))}else a.mode!==`dying`&&a.mode!==`booth`&&a.mode!==`exit`&&s(a.x,c*.8,a.y,a.y+Qp(a),()=>{xd(e,`bullet`)});i.walkers.forEach((r,i)=>{r.floor===t.floor&&s(r.x,c,n(r.floor),n(r.floor)+1.45,()=>vf(e,i,t.owner))});let l=i.cop;return l.floor===t.floor&&s(l.x,.35,n(l.floor),n(l.floor)+1.75,()=>yf(e,t.y)),o}function Vm(e){let t=e.mall,r=[];for(let i of t.bullets){let t=i.x;i.x+=i.vx,i.y+=i.vy,i.life--;let a=Bm(e,i,t);if(a){a.apply();continue}let o=n(i.floor);!Ju.some(e=>Ud(e,i.floor)&&Math.abs(i.x-e.x)<.9)&&(i.y<o||i.y>o+3-.2)?pd(e,`sparks`,i.x,i.y,.1,`mall`):i.life<=0||i.x<0||i.x>48||r.push(i)}t.bullets=t.agent.mode===`dying`?[]:r}function Hm(e){let t=e.mall,n=t.agent;if(n.mode===`normal`||n.mode===`frozen`||n.mode===`escalator`){for(let r of t.spies)if(r.state!==`die`&&r.state!==`emerge`&&!(Math.abs(r.x-n.x)>=.55)&&!(n.y>=r.y+pm(r)||n.y+Qp(n)<=r.y)){if(n.kick&&!n.grounded)bm(e,r,`kick`);else if(n.slide?.kick)bm(e,r,`slide`);else if(bd(e))bm(e,r,`star`);else if(xd(e,`contact`))return}}}function Um(e){return{agent:Zp(),cars:Qd(),spies:[],bullets:[],items:[],coins:[],lamps:id.map(e=>({x:e.x,floor:e.floor,kind:e.kind,state:`hanging`,h:1,vy:0,dir:1})),dark:[],fountains:nd.map(e=>({...e,cooldown:0,spray:0})),kioskCooldown:ed.map(()=>0),kioskPanel:null,janitor:ff(),patch:null,walkers:pf(),cop:mf(e),spawnIn:300,nextId:1,volleyCount:0,safe:{x:ud.releaseX,floor:5},photo:0}}function Wm(e,t){let n=cf(e,$p(e,t));for(let t of n.stops)t.ridden&&e.mall.agent.mode!==`dying`?hd(e,et[t.floor],`info`,100):ym(e,t);um(e,t,n),Rm(e,n),vm(e),Om(e),Ef(e),gf(e),Hm(e),Vm(e),Mm(e),Pm(e),Lm(e),Im(e),fm(e)}var Gm=`hotspy`;function Km(e,t){let n={};for(let r of Zu){if(r.role===`closed`)continue;let i=Mp(r.id),a=()=>({kind:`powerup`,type:r.id===Gm?zd(e):Rd(e)}),o=i.fixtures.map(()=>({kind:`nothing`})),s=Ku(e,o.map((e,t)=>t));if(r.role===`target`){o[s.shift()]={kind:`package`};let t=Uu(e,1,2);for(let e=0;e<t;e++)o[s.shift()]={kind:`trap`};let n=r.id===Gm?3:Uu(e,1,2);for(let e=0;e<n;e++)o[s.shift()]=a()}else{let t=Math.max(2,Math.round(o.length*(.25+(Wu(e,.5)?.1:0))));for(let e=0;e<t&&s.length;e++)o[s.shift()]=a()}t&&o.forEach((e,t)=>{e.kind!==`package`&&e.kind!==`powerup`&&(o[t]=a())}),n[r.id]={cleared:!1,fallen:[],fixtures:i.fixtures.map((e,t)=>({cell:e.cell,kind:e.kind,opened:!1,content:o[t],fittingRolled:!1,toysReleased:!1}))}}return n}var qm=()=>({score:0,lives:3,continues:3,extraLifeGiven:!1,powers:kd(),inventory:[]});function Jm(t){t.stores=Km(t.rng,t.blackFriday),t.mall=Um(t.rng),t.store=null,t.scene=`mall`,t.overlay=null,t.levelFrames=0,t.alarm=!1,t.paIn=e(60),t.fade={t:12},t.selfie=null,t.clear=null,t.player.powers=kd(),yd(t),t.blackFriday&&hd(t,tt.blackFriday,`alarm`,180)}var Ym=e=>Math.max(0,N.timeLimitSeconds-Math.floor(e/60))*N.timePerSecond;function Xm(e){if(e.screen!==`play`)return!1;let t=Od(e);if(t<6)return hd(e,tt.packagesLeft(6-t),`bad`,100),G(e,`buzzer`),!1;let n=Ym(e.levelFrames);return Ed(e,N.clear+n),e.clear={phase:`drive`,t:0,tally:{packages:t,timeBonus:n,clearBonus:N.clear,total:e.player.score},headline:Uu(e.rng,0,ft.length-1),post:Gu(e.rng,mt)},e.screen=`levelclear`,e.mall.agent.mode=`exit`,yd(e),e.events.push({type:`levelClear`}),e.events.push({type:`jingle`,name:`clear`}),!0}var Zm={drive:e(4.5),tally:e(5),paper:e(4.5),post:e(6)},Qm={drive:`tally`,tally:`paper`,paper:`post`,post:null};function $m(e,t){let n=e.clear;if(n.t++,n.phase===`post`&&n.t===20&&G(e,`beep`),n.t<Zm[n.phase]&&!(t.pressed.start&&n.t>20))return;let r=Qm[n.phase];r?(n.phase=r,n.t=0,G(e,`blip`)):(e.loop++,Jm(e),e.screen=`play`)}function eh(t){if(t.scene===`store`&&t.store){zp(t);return}let r=t.mall,i=r.agent;Object.assign(i,{mode:`normal`,timer:0,x:r.safe.x,y:n(r.safe.floor),vx:0,vy:0,grounded:!0,ducking:!1,walking:!1,kick:!1,inCar:null,onRoof:null,carRel:0,fallFrom:null,escalator:null,slide:null,invuln:_,shootCooldown:0,shootPose:0,waitFrames:0,lift:0}),r.spies=[],r.bullets=[],r.coins=[],r.kioskPanel=null,r.cop.chase=0,r.cop.calm=e(5),r.patch=null;for(let e of r.lamps)(e.state===`rolling`||e.state===`falling`)&&(e.state=`gone`);r.spawnIn=Math.max(r.spawnIn,e(3))}var th=e=>e.scene===`store`&&e.store?e.store.agent:e.mall.agent;function nh(e){let t=th(e);t.mode!==`dying`||t.timer<y||(e.player.lives=Math.max(0,e.player.lives-1),e.player.powers=Md(e.player.powers),yd(e),e.player.lives>0?eh(e):e.player.continues>0?(e.screen=`continue`,e.continueT=0):oh(e))}var rh=e(10),ih=e=>Math.max(0,9-Math.floor(e/60));function ah(e,t){e.continueT%60==0&&e.continueT<rh&&G(e,`beep`),e.continueT++,t.pressed.start&&e.continueT>20?(e.player.continues--,e.player.lives=3,e.player.powers=kd(),e.screen=`play`,eh(e),G(e,`powerup`)):e.continueT>=rh&&oh(e)}function oh(e){if(e.highScore=Math.max(e.highScore,e.player.score),e.scene===`store`&&e.store){let t=Qu(e.store.id);Object.assign(e.mall.agent,{x:t.x,y:n(t.floor),inCar:null,onRoof:null,escalator:null,grounded:!0}),e.scene=`mall`,e.store=null}Object.assign(e.mall.agent,{mode:`normal`,invuln:0,ducking:!1,walking:!1,shootPose:0,slide:null}),e.mall.spies=[],e.mall.bullets=[],e.screen=`gameover`,e.overT=0,e.overlay=null,yd(e),G(e,`chime`),G(e,`shutter`)}var sh=e(6),ch=e(13);function lh(e,t){return e.overT++,e.overT<sh?(e.overT>60&&e.overT%6==0&&e.overT<270&&G(e,`shutterClick`),e.overT===sh-1&&e.events.push({type:`jingle`,name:`gameover`}),t.pressed.start&&e.overT>90&&(e.overT=sh,e.events.push({type:`jingle`,name:`gameover`})),!1):e.overT>=ch||t.pressed.start&&e.overT>sh+40}function uh(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new Ca;c.morphTargetsRelative=s;let l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0,p=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let t in d.morphAttributes){if(!i.has(t))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;if(d.morphAttributes[t].length!==e[0].morphAttributes[t].length)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have the same number of morph targets for the "`+t+`" morph attribute.`),null;o[t]===void 0&&(o[t]=[]),o[t].push(d.morphAttributes[t]),p++}if(p!==i.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of morph attributes.`),null;if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=dh(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=dh(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function dh(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;if(i===-1&&(i=s.gpuType),i!==s.gpuType)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new ca(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}var fh={A:`EHHVHHH`,B:`UHHUHHU`,C:`EHGGGHE`,D:`SIHHHIS`,E:`VGGUGGV`,F:`VGGUGGG`,G:`EHGNHHF`,H:`HHHVHHH`,I:`E44444E`,J:`72222IC`,K:`HIKOKIH`,L:`GGGGGGV`,M:`HRLLHHH`,N:`HHPLJHH`,O:`EHHHHHE`,P:`UHHUGGG`,Q:`EHHHLID`,R:`UHHUKIH`,S:`FGGE11U`,T:`V444444`,U:`HHHHHHE`,V:`HHHHHA4`,W:`HHHLLLA`,X:`HHA4AHH`,Y:`HHA4444`,Z:`V1248GV`," ":`0000000`},ph=e=>Array.from(e,e=>parseInt(e,32)),mh={0:`EHJLPHE`,1:`4C4444E`,2:`EH1248V`,3:`V2421HE`,4:`26AIV22`,5:`VGU11HE`,6:`68GUHHE`,7:`V124888`,8:`EHHEHHE`,9:`EHHF12C`,".":`00000CC`,",":`0000C48`,":":`0CC0CC0`,";":`0CC0C48`,"!":`4444404`,"?":`EH12404`,"'":`C480000`,'"':`AAA0000`,"-":`000V000`,"+":`044V440`,"/":`01248G0`,"%":`OP248J3`,"#":`AAVAVAA`,"&":`CIK8LID`,"(":`2488842`,")":`8422248`,$:`4FKE5U4`,"*":`04LEL40`,"♥":`0AVVE40`,"<":`248G842`,">":`8421248`,"=":`00V0V00`,_:`000000V`,"…":`000000L`,"×":`00A4A00`,"↑":`4EL4444`,"↓":`4444LE4`,"←":`048V840`,"→":`042V240`,"|":`4444444`,"@":`EHNLNGE`},hh={};for(let[e,t]of Object.entries({...fh,...mh}))hh[e]=ph(t);var gh=6,_h=e=>hh[e.toUpperCase()]??hh[`?`],vh=(e,t=1)=>e.length?(Array.from(e).length*gh-1)*t:0;function yh(e,t){Array.from(e).forEach((e,n)=>{let r=_h(e);for(let e=0;e<7;e++)for(let i=0;i<5;i++)r[e]&1<<4-i&&t(n*gh+i,e)})}function bh(e,t){let n=[],r=``;for(let i of e.split(` `)){let e=r?`${r} ${i}`:i;e.length>t&&r?(n.push(r),r=i):r=e}return r&&n.push(r),n}jr.enabled=!1;var xh=new Map,Sh=new Map,Ch=new Map;function wh(e,t={}){let n=`${e}/${t.emissive??0}/${t.opacity??1}/${+!!t.double}`,r=xh.get(n);return r||(r=new Eo({color:e,emissive:t.emissive??0,transparent:(t.opacity??1)<1,opacity:t.opacity??1,side:t.double?2:0}),xh.set(n,r)),r}function K(e,t=1){let n=`${e}/${t}`,r=Sh.get(n);return r||(r=new Fa({color:e,transparent:t<1,opacity:t,depthWrite:t>=1}),Sh.set(n,r)),r}var Th=e=>typeof e==`number`?wh(e):e;function Eh(e,t){let n=Ch.get(e);return n||(n=t(),Ch.set(e,n)),n}function Dh(e,t,n,r,i){let a=new qa(e,Th(t));return a.position.set(n,r,i),a}var q=(e,t,n,r,i=0,a=0,o=0)=>Dh(Eh(`b${e},${t},${n}`,()=>new co(e,t,n)),r,i,a,o),J=(e,t,n,r,i=0,a=0,o=0,s=10)=>Dh(Eh(`c${e},${t},${n},${s}`,()=>new uo(e,t,n,s)),r,i,a,o),Y=(e,t,n=0,r=0,i=0,a=10)=>Dh(Eh(`s${e},${a}`,()=>new mo(e,a,Math.max(6,Math.round(a*.75)))),t,n,r,i),Oh=(e,t,n,r=0,i=0,a=0)=>Dh(Eh(`t${e},${t}`,()=>new ho(e,t,6,16)),n,r,i,a),kh=(e,t,n,r=0,i=0,a=0)=>Dh(Eh(`p${e},${t}`,()=>new fo(e,t)),n,r,i,a),Ah=(e,t,n)=>Dh(Eh(`r${e},${t}`,()=>new po(e,t,20)),n,0,0,0);function X(e,...t){let n=new xi;return n.name=e,t.length&&n.add(...t),n}function Z(e,t,n,r,...i){let a=X(e,...i);return a.position.set(t,n,r),a}var Q=(e,t=0,n=0,r=0)=>(e.rotation.set(t,n,r),e);function jh(e,t,n,r=!0){let i=new Uint8Array(e*t*4);for(let r=0;r<t;r++)for(let a=0;a<e;a++){let[o,s]=n(a,r),c=((t-1-r)*e+a)*4;i[c]=o>>16&255,i[c+1]=o>>8&255,i[c+2]=o&255,i[c+3]=s}let a=new Xa(i,e,t,Yt);return a.magFilter=r?Ot:jt,a.minFilter=Nt,a.generateMipmaps=!0,a.anisotropy=4,a.needsUpdate=!0,a}var Mh=new Map;function Nh(e,t){let n=t.pad??1,r=`${e.join(`
`)}/${t.color}/${t.background??-1}/${n}`,i=Mh.get(r);if(i)return i;let a=Math.max(1,...e.map(e=>e.length)),o=a*gh-1+n*2,s=e.length*9-2+n*2,c=new Set;e.forEach((e,t)=>{let r=n+Math.floor((a-e.length)*gh/2);yh(e,(e,i)=>c.add((n+t*9+i)*o+r+e))});let l={texture:jh(o*6,s*6,(e,n)=>c.has(Math.floor(n/6)*o+Math.floor(e/6))?[t.color,255]:t.background===void 0?[t.color,0]:[t.background,255],!1),width:o,height:s};return Mh.set(r,l),l}var Ph=new Map;function Fh(e,t,n,r){let i=Nh(typeof e==`string`?[e]:e,r),a=Math.min(t/i.width,n/i.height),o=Ph.get(i);o||(o=new Fa({map:i.texture,transparent:r.background===void 0,alphaTest:.05}),Ph.set(i,o));let s=kh(i.width*a,i.height*a,o);return s.name=`text`,s}function Ih(e){e.updateMatrixWorld(!0);let t=new Map,n=[];e.traverse(e=>{if(!(e instanceof qa)||!e.visible)return;let r=e.material;if(r.transparent||r.map){n.push(e);return}let i=e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone();i.applyMatrix4(e.matrixWorld);let a=t.get(r);a||t.set(r,a=[]),a.push(i)});let r=X(e.name);for(let[e,n]of t){let t=uh(n,!1);if(!t)continue;let i=new qa(t,e);i.userData.baked=!0,r.add(i);for(let e of n)e.dispose()}for(let e of n){let t=e.matrixWorld.clone(),n=new qa(e.geometry,e.material);n.name=e.name,t.decompose(n.position,n.quaternion,n.scale),r.add(n)}return r}function Lh(e=.42){let t=new qa(Eh(`d${e}`,()=>new lo(e,16)),K(0,.42));return t.rotation.x=-Math.PI/2,t.scale.y=.6,t.name=`shadow`,t}function Rh(e){let t=new Xo(0xfff4e8,4864632,2),n=new ds(0xffffff,1.55);return n.position.set(-.35,1,.75),e.add(t,n),{sky:t,sun:n}}var $={ink:1182756,night:1774662,dusk:3877496,plum:5386350,white:0xf6f1e4,cream:0xe9d8b4,sand:0xcdae7e,tan:0xa87c50,brown:8014379,walnut:4860957,red:0xe0243a,maroon:9376304,coral:0xff6b5e,orange:0xf0842c,yellow:0xffd23f,gold:0xe0a52a,lime:0x9be15d,green:3122027,forest:1925192,mint:0xa8dcc4,teal:1936025,cyan:5234920,sky:9423103,blue:3107839,navy:1847160,lavender:0xb4a2e6,purple:8011716,magenta:0xe23fa8,pink:0xff9ec0,skin:0xf2c39a,tanSkin:0xc98a62,hair:2758674,black:789010,suit:1775908,slate:3947082,steel:7170944,silver:0xa4a2b4,pearl:0xd2d0dc,glass:0x9fe8ff},zh={agent:[`idle`,`walk`,`aim`,`duck`,`duckAim`,`jump`,`kick`,`land`,`hang`,`selfie`,`search`,`hold`,`slide`,`stun`,`die`],spy:[`idle`,`walk`,`aim`,`aimLow`,`duck`,`slide`,`stun`,`die`],janitor:[`walk`,`mop`],walkerA:[`powerwalk`,`stun`],walkerB:[`powerwalk`,`stun`],cop:[`ride`,`whistle`],clerk:[`idle`,`hold`]},Bh=.64,Vh={agent:{skin:$.skin,top:$.red,trim:$.maroon,legs:$.navy,shoes:$.black,sleeves:$.red},spy:{skin:$.skin,top:$.suit,trim:$.black,legs:$.suit,shoes:$.black,sleeves:$.suit},janitor:{skin:$.tanSkin,top:$.teal,trim:$.forest,legs:$.teal,shoes:$.walnut,sleeves:$.teal},walkerA:{skin:$.skin,top:$.magenta,trim:$.white,legs:$.magenta,shoes:$.white,sleeves:$.magenta},walkerB:{skin:$.tanSkin,top:$.cyan,trim:$.white,legs:$.cyan,shoes:$.white,sleeves:$.cyan},cop:{skin:$.skin,top:$.blue,trim:$.navy,legs:$.navy,shoes:$.black,sleeves:$.blue},clerk:{skin:$.skin,top:$.walnut,trim:$.tan,legs:$.walnut,shoes:$.black,sleeves:$.walnut}};function Hh(e,t){let n=Z(`shin`,0,-.32,0,q(.15,.28,.16,e.legs,0,-.12,0),q(.17,.09,.27,e.shoes,0,-.275,.045));return{legG:Z(t<0?`legL`:`legR`,t*.11,0,0,q(.18,.34,.19,e.legs,0,-.16,0),n),shin:n}}function Uh(e,t){let n=Z(`fore`,0,-.23,0,q(.115,.22,.13,e.sleeves,0,-.09,0),q(.1,.1,.11,e.skin,0,-.245,0));return{armG:Z(t<0?`armL`:`armR`,t*.285,.38,0,q(.13,.27,.15,e.sleeves,0,-.11,0),n),fore:n}}function Wh(e){return X(`face`,q(.3,.28,.28,e,0,.17,0),q(.1,.07,.1,e,0,.02,0),q(.045,.045,.02,$.black,-.07,.19,.142),q(.045,.045,.02,$.black,.07,.19,.142),q(.05,.04,.04,e,0,.14,.155),q(.1,.022,.015,$.maroon,0,.085,.142))}function Gh(){return Z(`gun`,0,-.27,0,q(.075,.24,.09,$.slate,0,-.1,.015),q(.07,.08,.13,$.black,0,-.02,-.06),q(.05,.03,.06,$.silver,0,-.2,.05))}function Kh(e){let t=Vh[e],n=Hh(t,-1),r=Hh(t,1),i=Uh(t,-1),a=Uh(t,1),o=Z(`head`,0,.46,0,Wh(t.skin)),s=Z(`torso`,0,Bh,0,q(.44,.46,.27,t.top,0,.22,0),o,i.armG,a.armG),c=Z(`hips`,0,Bh,0,n.legG,r.legG,q(.4,.12,.24,t.legs,0,-.02,0)),l=X(`body`,c,s),u=X(e,l),d=[],f=null,p=null,m=null,h=(e,t,n,r,i,a)=>{let o=Z(e,t,.05,n,q(r,.4,i,a,0,-.19,0));c.add(o),d.push(o)};e===`agent`?(h(`hemBack`,0,-.155,.48,.06,$.red),h(`hemFrontL`,-.145,.15,.19,.055,$.red),h(`hemFrontR`,.145,.15,.19,.055,$.red),h(`hemSideL`,-.235,0,.055,.29,$.maroon),h(`hemSideR`,.235,0,.055,.29,$.maroon),s.add(q(.46,.07,.29,$.maroon,0,.05,0),q(.07,.07,.02,$.yellow,0,.05,.155),q(.11,.2,.02,$.cream,0,.33,.137),Q(q(.09,.24,.035,$.maroon,-.1,.33,.145),0,0,-.4),Q(q(.09,.24,.035,$.maroon,.1,.33,.145),0,0,.4),q(.3,.09,.06,$.red,0,.45,-.13)),o.add(q(.33,.1,.32,$.hair,0,.34,-.005),q(.33,.24,.09,$.hair,0,.22,-.12),q(.05,.16,.2,$.hair,-.155,.25,-.04),q(.05,.16,.2,$.hair,.155,.25,-.04),Q(q(.24,.07,.07,$.hair,.02,.325,.14),0,0,-.18)),f=Gh(),a.fore.add(f),p=Z(`phone`,0,-.3,.03,q(.13,.2,.035,$.black),q(.1,.15,.01,K($.cyan),0,0,-.022)),a.fore.add(p)):e===`spy`?(s.add(q(.13,.26,.02,$.white,0,.3,.136),q(.045,.23,.015,$.black,0,.28,.15),Q(q(.09,.28,.03,$.black,-.11,.31,.14),0,0,-.35),Q(q(.09,.28,.03,$.black,.11,.31,.14),0,0,.35),q(.52,.09,.29,$.suit,0,.42,0),q(.46,.1,.29,$.suit,0,-.01,0)),o.add(J(.29,.29,.04,$.black,0,.315,.01,14),J(.15,.18,.17,$.suit,0,.41,0,12),J(.183,.183,.04,$.slate,0,.355,0,12),q(.34,.075,.035,$.black,0,.2,.155),q(.035,.05,.16,$.black,-.162,.2,.08),q(.035,.05,.16,$.black,.162,.2,.08),q(.04,.022,.01,K($.white),-.1,.215,.175)),f=Gh(),a.fore.add(f)):e===`janitor`?(o.add(q(.32,.1,.3,$.steel,0,.34,0),q(.24,.03,.14,$.steel,0,.3,.19),q(.16,.05,.03,$.slate,0,.1,.15)),s.add(q(.1,.1,.02,$.yellow,-.1,.32,.14)),m=Z(`mop`,.12,.72,.34,Q(J(.022,.022,1.15,$.tan,0,-.14,.1),-.45),q(.36,.09,.2,$.pearl,0,-.67,.36)),l.add(m)):e===`walkerA`||e===`walkerB`?(o.add(q(.33,.07,.31,e===`walkerA`?$.cyan:$.yellow,0,.29,0),q(.3,.1,.28,$.pearl,0,.35,-.02),q(.32,.18,.08,$.pearl,0,.22,-.12)),e===`walkerA`&&o.add(Y(.1,$.pearl,0,.4,-.1)),s.add(q(.06,.44,.015,$.white,0,.22,.142),q(.455,.06,.285,$.white,0,.36,0))):e===`cop`?(o.add(Y(.2,$.white,0,.32,0,12),q(.36,.05,.34,$.white,0,.29,.01),q(.07,.07,.02,$.gold,0,.36,.19),q(.2,.06,.04,$.walnut,0,.1,.15)),s.add(q(.1,.1,.02,$.gold,-.1,.33,.14),q(.46,.07,.29,$.black,0,.03,0)),m=X(`segway`,Q(J(.24,.24,.1,$.black,-.36,.24,0,14),0,0,Math.PI/2),Q(J(.24,.24,.1,$.black,.36,.24,0,14),0,0,Math.PI/2),Q(J(.1,.1,.12,$.silver,-.36,.24,0),0,0,Math.PI/2),Q(J(.1,.1,.12,$.silver,.36,.24,0),0,0,Math.PI/2),q(.62,.08,.36,$.slate,0,.2,0),Q(J(.03,.03,.94,$.silver,0,.66,.28),.1),q(.5,.05,.05,$.black,0,1.12,.33),q(.1,.07,.05,K($.yellow),0,.96,.35)),l.position.y=.24,u.add(m)):e===`clerk`&&(s.add(J(.24,.4,.92,$.walnut,0,-.14,0,10),q(.5,.07,.3,$.tan,0,.04,.02)),o.add(q(.24,.16,.09,$.white,0,.02,.13),Q(J(.1,.01,.24,$.white,0,-.11,.14),.15),q(.09,.14,.28,$.white,-.165,.18,-.02),q(.09,.14,.28,$.white,.165,.18,-.02),q(.12,.03,.02,$.pearl,-.07,.25,.145),q(.12,.03,.02,$.pearl,.07,.25,.145)));let g={kind:e,root:u,body:l,hips:c,torso:s,head:o,armL:i.armG,armR:a.armG,foreL:i.fore,foreR:a.fore,legL:n.legG,legR:r.legG,shinL:n.shin,shinR:r.shin,hem:d,gun:f,phone:p,extra:m};return Zh(g,zh[e][0],0),g}function qh(e){for(let t of[e.torso,e.head,e.armL,e.armR,e.foreL,e.foreR,e.legL,e.legR,e.shinL,e.shinR])t.rotation.set(0,0,0);e.body.rotation.set(0,0,0),e.body.position.set(0,e.kind===`cop`?.24:0,0),e.hips.position.y=Bh,e.torso.position.y=Bh;for(let t of e.hem)t.rotation.set(0,0,0),t.scale.set(1,1,1);e.gun&&(e.gun.visible=e.kind===`spy`),e.phone&&(e.phone.visible=!1)}var Jh=(e,t)=>{e.hips.position.y=t,e.torso.position.y=t},Yh=(e,t,n,r,i)=>{e.legL.rotation.x=t,e.shinL.rotation.x=n,e.legR.rotation.x=r,e.shinR.rotation.x=i};function Xh(e,t,n,r,i=1){for(let a of e.hem)a.scale.y=i,a.name===`hemBack`?a.rotation.x=t:a.name.startsWith(`hemFront`)?a.rotation.x=n:a.rotation.z=a.name.endsWith(`L`)?-r:r}function Zh(e,t,n){switch(qh(e),t){case`idle`:{let t=Math.sin(n*.05);e.torso.position.y+=t*.008,e.armL.rotation.z=-.07-t*.015,e.armR.rotation.z=.07+t*.015,Xh(e,.03+t*.015,-.03,.04);break}case`walk`:{let t=Math.sin(n*.3),r=Math.cos(n*.3);Yh(e,-t*.7,Math.max(0,r)*.9,t*.7,Math.max(0,-r)*.9),e.armL.rotation.x=t*.6,e.armR.rotation.x=-t*.6,e.foreL.rotation.x=-.25,e.foreR.rotation.x=-.25,e.body.position.y+=Math.abs(r)*.035,e.torso.rotation.x=.07,Xh(e,.35+Math.abs(t)*.22,-Math.max(0,Math.abs(t)-.2)*.55,.12+Math.abs(r)*.08);break}case`powerwalk`:{let t=Math.sin(n*.4),r=Math.cos(n*.4);Yh(e,-t*.6,Math.max(0,r)*.8,t*.6,Math.max(0,-r)*.8),e.armL.rotation.x=t*1.1,e.armR.rotation.x=-t*1.1,e.foreL.rotation.x=-1.5,e.foreR.rotation.x=-1.5,e.torso.rotation.y=t*.2,e.body.position.y+=Math.abs(r)*.05;break}case`aim`:Yh(e,-.32,.12,.28,.1),Jh(e,.61),e.armR.rotation.set(-Math.PI/2,0,-.1),e.armL.rotation.set(-.5,0,-.35),e.foreL.rotation.x=-1.1,e.armR.position.y=.4,e.gun&&(e.gun.visible=!0),Xh(e,.18,-.12,.1);break;case`aimLow`:Jh(e,.37),Yh(e,-1.35,1.45,.15,1.55),e.torso.rotation.x=.35,e.head.rotation.x=-.25,e.armR.rotation.set(-1.12,0,-.12),e.armL.rotation.set(-.9,0,.35),e.gun&&(e.gun.visible=!0),Xh(e,.7,-1.1,.35,.7);break;case`duck`:case`duckAim`:case`land`:Jh(e,.29),Yh(e,-1.5,2.15,-1.05,2.2),e.torso.rotation.x=.7,e.head.rotation.x=-.5,e.armL.rotation.set(-.7,0,-.35),e.armR.rotation.set(-.55,0,.2),t===`duckAim`&&(e.armR.rotation.set(-Math.PI/2-.65,0,-.1),e.foreR.rotation.x=0,e.gun&&(e.gun.visible=!0)),t===`land`&&(e.armL.rotation.set(.2,0,-1.2),e.armR.rotation.set(.2,0,1.2)),Xh(e,1.15,-1.45,.65,.62);break;case`jump`:Yh(e,-.95,1.5,-.25,1.1),e.armL.rotation.set(-.4,0,-1.1),e.armR.rotation.set(-.7,0,1),Xh(e,.75,-.5,.45);break;case`kick`:Yh(e,.45,1.35,-1.55,.02),e.torso.rotation.x=-.42,e.head.rotation.x=.25,e.armL.rotation.set(.7,0,-.7),e.armR.rotation.set(.5,0,.8),Xh(e,.95,-.9,.4);break;case`hang`:{let t=Math.sin(n*.12)*.18;e.armL.rotation.set(-.08,0,-Math.PI+.28),e.armR.rotation.set(-.08,0,Math.PI-.28),Yh(e,t-.25,.5,t+.1,.35),e.body.rotation.x=t*.4,Xh(e,.35+t,-.1,.18);break}case`selfie`:e.armR.rotation.set(-1.95,0,.55),e.foreR.rotation.x=-.35,e.armL.rotation.set(-.35,0,-2.25),e.foreL.rotation.x=-.5,e.head.rotation.set(-.08,.18,.2),e.torso.rotation.z=.08,Yh(e,-.12,0,.22,.45),e.phone&&(e.phone.visible=!0);break;case`search`:{let t=Math.sin(n*.5);e.torso.rotation.x=.42,e.head.rotation.x=.15,e.armL.rotation.set(-1.25+t*.35,0,-.1),e.armR.rotation.set(-1.25-t*.35,0,.1),e.foreL.rotation.x=-.45,e.foreR.rotation.x=-.45,Jh(e,.5800000000000001),Yh(e,-.3,.5,.15,.25),Xh(e,.4,-.2,.15);break}case`hold`:e.armL.rotation.set(-.12,0,-Math.PI+.4),e.armR.rotation.set(-.12,0,Math.PI-.4),e.head.rotation.x=-.12,Yh(e,-.08,0,.08,0);break;case`slide`:{let t=Math.sin(n*.55);Yh(e,-.75,.2,.7,.3),Jh(e,.52),e.torso.rotation.x=-.22,e.armL.rotation.set(t*1.4,0,-1.4),e.armR.rotation.set(-t*1.4,0,1.4),Xh(e,.55,-.7,.35);break}case`stun`:{let t=Math.sin(n*.35);e.torso.rotation.z=t*.22,e.head.rotation.z=-t*.35,e.armL.rotation.z=-.5-t*.2,e.armR.rotation.z=.5-t*.2,Yh(e,-.1,.25,.1,.25),Jh(e,.59);break}case`die`:{let t=Math.min(1,n/20);e.body.rotation.x=-t*1.45,e.body.position.y+=Math.sin(t*Math.PI)*.35+t*.18,e.body.position.z=-t*.25,e.armL.rotation.set(-t*2.2,0,-t*1.1),e.armR.rotation.set(-t*1.6,0,t*1.3),Yh(e,-t*.7,t*.5,-t*.25,t*.9),e.head.rotation.x=-t*.35,Xh(e,.5*t,-.8*t,.5*t);break}case`mop`:{let t=Math.sin(n*.16);e.torso.rotation.set(.3,t*.35,0),e.armL.rotation.set(-.95-t*.2,0,.2),e.armR.rotation.set(-.75+t*.2,0,-.25),Yh(e,-.2,.3,.2,.15);break}case`ride`:e.armL.rotation.set(-.95,0,.12),e.armR.rotation.set(-.95,0,-.12),e.foreL.rotation.x=-.25,e.foreR.rotation.x=-.25,e.torso.rotation.x=.08+Math.sin(n*.08)*.02;break;case`whistle`:e.armL.rotation.set(-.9,0,.12),e.armR.rotation.set(-2.15,0,-.5),e.foreR.rotation.x=-1.2,e.torso.rotation.x=.22,e.head.rotation.x=-.1}e.kind===`janitor`&&e.extra&&(e.extra.rotation.y=t===`mop`?Math.sin(n*.16)*.6:0,t===`walk`&&(e.armL.rotation.x=-.75,e.armR.rotation.x=-.75)),t!==`aim`&&(e.armR.position.y=.38)}var Qh=[`idle`,`patrol`,`hit`,`die`];function $h(){let e=q(.3,.07,.03,K($.red),0,.1,.235);e.name=`eye`;let t=Z(`head`,0,.95,0,Y(.25,$.silver,0,.06,0,12),q(.38,.13,.12,$.black,0,.1,.17),e,J(.012,.012,.22,$.slate,.1,.36,0),Y(.05,K($.yellow),.1,.49,0)),n=[-1,1].map(e=>Z(`arm`,e*.36,.7,0,q(.1,.36,.12,$.steel,0,-.14,0),q(.14,.1,.16,$.yellow,0,-.37,.02))),r=X(`body`,J(.27,.34,.58,$.steel,0,.54,0,12),J(.345,.345,.07,$.yellow,0,.37,0,12),q(.26,.2,.05,$.slate,0,.62,.29),q(.05,.05,.02,K($.lime),-.07,.65,.32),q(.05,.05,.02,K($.red),.05,.65,.32),t,...n),i=X(`wheels`);for(let[e,t]of[[-.24,.18],[.24,.18],[-.24,-.18],[.24,-.18]])i.add(Q(J(.13,.13,.1,$.black,e,.13,t,10),0,0,Math.PI/2));return i.add(q(.5,.1,.5,$.slate,0,.23,0)),{root:X(`bot`,i,r),body:r,head:t,eye:e,wheels:i,arms:n}}function eg(e,t,n){e.body.rotation.set(0,0,0),e.body.position.set(0,0,0),e.head.rotation.set(0,0,0);for(let t of e.arms)t.rotation.set(0,0,0);if(e.eye.material=K($.red),e.eye.scale.x=1,t===`idle`)e.head.rotation.y=Math.sin(n*.03)*.5;else if(t===`patrol`)e.head.rotation.y=Math.sin(n*.09)*.75,e.body.position.y=Math.abs(Math.sin(n*.3))*.03,e.arms[0].rotation.x=Math.sin(n*.15)*.3,e.arms[1].rotation.x=-Math.sin(n*.15)*.3,e.eye.scale.x=.55+Math.abs(Math.sin(n*.08))*.45;else if(t===`hit`){e.body.position.x=Math.sin(n*2.2)*.06,e.head.rotation.z=.28,e.eye.material=K($.white);for(let t of e.arms)t.rotation.x=-1.2}else{let t=Math.min(1,n/20);e.body.rotation.z=t*.8,e.head.rotation.set(t*.9,t*2,t*.6),e.body.position.y=-t*.2,e.eye.material=wh($.black)}}var tg={A:{back:$.teal,roof:$.yellow},B:{back:$.orange,roof:$.cyan},C:{back:$.purple,roof:$.lime}};function ng(e){let t=tg[e],n=X(`car-${e}`),r=q(.5,.05,.3,K($.cream),0,S-.22,-.4);n.add(q(1.78,.12,1.5,$.silver,0,-.06,-.15),q(1.78,.04,.04,$.yellow,0,-.04,.62),q(1.74,S-.16,.08,t.back,0,(S-.16)/2,-.86),q(1.5,.06,.06,$.gold,0,.95,-.78),q(.04,S-.3,.02,$.white,-.4,(S-.16)/2,-.81),q(.04,S-.3,.02,$.white,.4,(S-.16)/2,-.81),q(.08,S-.16,.08,$.pearl,-.85,(S-.16)/2,.5),q(.08,S-.16,.08,$.pearl,.85,(S-.16)/2,.5),r,q(1.8,.14,1.5,$.slate,0,S-.09,-.15),q(1.8,.06,1.52,t.roof,0,S-.03,-.15));for(let e=0;e<6;e++)n.add(Q(q(.11,.14,.02,$.black,-.72+e*.29,S-.09,.612),0,0,-.5));let i=Fh(e===`C`?`C AUTO`:e,.7,.2,{color:$.white,background:$.black});i.position.set(0,S-.28,-.8),n.add(i);let a=[-1,1].map(e=>{let t=Z(`gate`,e*.82,0,.55);for(let e=0;e<5;e++){let e=q(.025,S-.34,.025,$.gold,0,(S-.3)/2,0);e.name=`bar`,t.add(e)}return n.add(t),t}),o=q(.035,1,.035,$.black,0,S,-.3);return n.add(o),{group:n,gates:a,lamp:r,cable:o}}function rg(e,t){e.gates.forEach((e,n)=>{let r=n===0?-1:1;e.children.forEach((e,n)=>{e.position.x=-r*n*(.035+t*.15)})})}function ig(){let e=X(`grate`,q(1.8,.03,.07,$.gold,0,-.015,.7),q(1.8,.03,.07,$.gold,0,-.015,-.55));for(let t=0;t<8;t++)e.add(q(.055,.05,1.3,$.silver,-.79+t*.226,-.035,.07));return e.add(q(1.8,.03,.05,$.silver,0,-.04,.07)),e}function ag(e,t,n,r){let i=X(`escalator`),a=n-e,o=r-t,s=Math.hypot(a,o),c=Math.atan2(o,a),l=-.78,u=new B((e+n)/2,(t+r)/2,l),d=(e,t,n,r,i)=>{let a=q(s,t,i,n,u.x,u.y+e,l+r);return a.rotation.z=c,a};i.add(d(-.3,.22,$.slate,0,.62),d(.62,.07,$.black,.34,.07),d(.4,.34,wh($.glass,{opacity:.24}),.34,.03)),i.add(d(.62,.07,$.black,-.34,.07),d(-.18,.05,$.yellow,.33,.04));let f=[];for(let e=0;e<13;e++){let t=q(.34,.11,.54,e%2?$.silver:$.pearl,0,0,l);f.push(t),i.add(t)}for(let[a,o]of[[e,t],[n,r]])i.add(q(.6,.04,.7,$.yellow,a,o+.012,-.64),q(.08,.7,.08,$.silver,a,o+.35,-1.12));let p=n=>{f.forEach((r,i)=>{let s=(i/13+n*.004)%1;r.position.set(e+a*s,t+o*s-.08,l)})};return p(0),{group:i,update:p}}function og(){let e=X(`shade`,J(.1,.3,.28,$.red,0,.18,0,12),J(.08,.08,.1,$.gold,0,.37,0),Y(.11,K($.yellow),0,.07,0),J(.305,.305,.04,$.gold,0,.05,0,12)),t=q(.03,1,.03,$.black,0,0,0);return{group:X(`lamp`,t,e),cord:t,shade:e}}function sg(){let e=Z(`shade`,0,.25,0,Y(.27,$.silver,0,0,0,12)),t=X(`facets`);for(let e=0;e<26;e++){let n=(e%5-2)*.5,r=e/26*Math.PI*2*3,i=q(.09,.09,.02,K([$.white,$.cyan,$.pink,$.pearl][e%4]),Math.cos(n)*Math.sin(r)*.275,Math.sin(n)*.275,Math.cos(n)*Math.cos(r)*.275);i.lookAt(i.position.clone().multiplyScalar(2)),t.add(i)}e.add(t);let n=q(.025,1,.025,$.silver,0,0,0);return{group:X(`disco`,n,e),cord:n,shade:e}}function cg(){let e=Fh(`MAP`,.7,.2,{color:$.yellow,background:$.black});e.position.set(0,1.62,.07);let t=X(`kiosk`,q(.14,.7,.14,$.silver,0,.35,0),q(.5,.08,.36,$.slate,0,.04,0),q(.86,.82,.12,$.navy,0,1.1,0),q(.74,.62,.02,K($.mint),0,1.08,.07),q(.86,.24,.12,$.black,0,1.62,0),e);for(let e=0;e<4;e++)t.add(q(.6,.025,.01,$.teal,0,.86+e*.15,.085));return t.add(q(.09,.09,.01,K($.red),.12,1.01,.09)),t}function lg(){let e=Fh(`PHOTOS`,1.2,.26,{color:$.white,background:$.magenta});e.position.set(0,2.06,.38);let t=X(`booth`,q(1.4,2.2,.1,$.navy,0,1.1,-.35),q(.1,2.2,.76,$.blue,-.65,1.1,0),q(.1,2.2,.76,$.blue,.65,1.1,0),q(1.4,.4,.76,$.blue,0,2.06,-.01),e,q(.22,.12,.02,K($.white),-.42,1.72,.39)),n=X(`curtain`);for(let e=0;e<7;e++)n.add(q(.15,1.5,.06+e%2*.05,e%2?$.red:$.maroon,-.45+e*.15,.98,.3));return t.add(n),t}function ug(){let e=[],t=X(`fountain`,J(.85,.7,.34,$.pearl,0,.17,0,16),J(.74,.74,.06,K($.cyan),0,.33,0,16),J(.14,.2,.62,$.silver,0,.6,0),J(.38,.18,.14,$.pearl,0,.96,0,14),Y(.12,$.gold,0,1.18,0));for(let n=0;n<16;n++){let r=Y(.045,K(n%2?$.glass:$.white),0,1.2,0,6);e.push(r),t.add(r)}return{group:t,update(t,n){e.forEach((e,r)=>{let i=(t*(n?2.2:1)+r*11)%44/44,a=r/16*Math.PI*2,o=(n?.85:.52)*i,s=(n?1.7:.9)*i*(1-i*1.25);e.position.set(Math.cos(a)*o,1.18+s-i*i*.55,Math.sin(a)*o*.55)})}}}var dg=()=>X(`bench`,q(1.3,.09,.4,$.tan,0,.38,0),q(1.3,.28,.07,$.tan,0,.66,-.2),q(.08,.38,.36,$.slate,-.55,.19,0),q(.08,.38,.36,$.slate,.55,.19,0),q(.06,.4,.06,$.slate,-.55,.56,-.2),q(.06,.4,.06,$.slate,.55,.56,-.2));function fg(){let e=X(`plant`,J(.24,.17,.38,$.coral,0,.19,0),J(.26,.26,.05,$.walnut,0,.39,0));for(let t=0;t<7;t++){let n=t/7*Math.PI*2;e.add(Z(`leaf`,0,.42,0,Q(q(.09,.62,.04,t%2?$.green:$.forest,0,.28,0),Math.sin(n)*.55,0,Math.cos(n)*.55)))}return e}function pg(){let e=Fh([`WET`,`FLOOR`],.4,.34,{color:$.black});return e.position.set(0,.34,.12),e.rotation.x=-.18,X(`wetsign`,Q(q(.48,.66,.04,$.yellow,0,.33,.08),-.18),Q(q(.48,.66,.04,$.gold,0,.33,-.08),.18),e)}function mg(){let e=[],t=X(`wagon`,q(3.4,.52,1.2,$.cream,0,.55,0),q(2.15,.52,1.16,$.cream,-.5,1.05,0),q(2.3,.08,1.22,$.sand,-.5,1.34,0),q(2.9,.3,.04,$.brown,-.08,.54,.615),q(2.96,.045,.05,$.tan,-.08,.71,.62),q(2.96,.045,.05,$.tan,-.08,.37,.62),q(2.7,.025,.05,$.walnut,-.08,.54,.622),q(.045,.34,.05,$.tan,-1.5,.54,.622),q(.045,.34,.05,$.tan,.2,.54,.622),q(.045,.34,.05,$.tan,1.34,.54,.622),q(.56,.32,.03,$.sky,-1.24,1.08,.59),q(.62,.32,.03,$.sky,-.55,1.08,.59),q(.48,.32,.03,$.sky,.15,1.08,.59),Q(q(.06,.6,1.04,$.sky,.64,1.03,0),0,0,.5),q(1.9,.04,.05,$.silver,-.5,1.48,.4),q(1.9,.04,.05,$.silver,-.5,1.48,-.4),q(.05,.14,.85,$.silver,-1.3,1.42,0),q(.05,.14,.85,$.silver,.3,1.42,0),q(.12,.14,1.26,$.silver,1.74,.38,0),q(.12,.14,1.26,$.silver,-1.74,.38,0),q(.04,.12,.26,$.silver,1.72,.62,.38));for(let n of[-1.12,1.12])for(let r of[-.58,.58]){let i=Z(`wheel`,n,.3,r,Q(J(.3,.3,.18,$.black,0,0,0,16),Math.PI/2),Q(J(.14,.14,.2,$.pearl,0,0,0,10),Math.PI/2),q(.22,.04,.02,$.slate,0,0,Math.sign(r)*.105));e.push(i),t.add(i)}let n=[q(.06,.13,.22,K($.yellow),1.71,.62,.42),q(.06,.13,.22,K($.red),-1.71,.62,.42)];return t.add(...n),{group:t,wheels:e,lights:n}}var hg={rapid:{colour:$.orange,mark:`>>`},spread:{colour:$.cyan,mark:`*`},vest:{colour:$.steel,mark:`V`},sneakers:{colour:$.lime,mark:`S`},radar:{colour:$.green,mark:`!`},oneup:{colour:$.magenta,mark:`1UP`},cinnabomb:{colour:$.brown,mark:``},juice:{colour:$.gold,mark:``},pretzel:{colour:$.tan,mark:``}};function gg(e){let t=hg[e],n=X(`item-${e}`);if(e===`cinnabomb`?n.add(J(.26,.24,.2,$.tan,0,0,0,14),Oh(.14,.04,$.cream,0,.11,0).rotateX(Math.PI/2),Y(.07,$.white,0,.14,0)):e===`juice`?n.add(J(.18,.14,.38,$.orange,0,0,0),J(.19,.19,.04,$.white,0,.2,0),Q(q(.03,.26,.03,$.red,.06,.3,0),0,0,-.35)):e===`pretzel`?n.add(Oh(.13,.05,$.tan,-.11,0,0),Oh(.13,.05,$.tan,.11,0,0),Oh(.15,.05,$.brown,0,.1,-.02),Y(.025,$.white,0,.2,.06)):n.add(q(.44,.44,.22,t.colour),q(.5,.06,.24,$.white,0,.23,0),q(.5,.06,.24,$.white,0,-.23,0)),t.mark){let e=Fh(t.mark,.4,.26,{color:$.white,background:$.black});e.position.set(0,0,.3),n.add(e)}else n.scale.setScalar(1.3);return n}function _g(e){let t=e?.17:.12;return X(`coin`,Q(J(t,t,.04,K(e?$.white:$.yellow),0,t,0,12),Math.PI/2),Q(J(t*.6,t*.6,.05,K(e?$.yellow:$.gold),0,t,0,12),Math.PI/2))}var vg=e=>X(`bullet`,q(.24,.09,.09,K(e?0xff4a86:0xfff27a)),q(.3,.04,.04,K(e?$.maroon:$.orange,.7),-.22,0,0),q(.1,.12,.05,K($.white),.06,0,.03));function yg(e,t,n=3.4){let r=X(`skyscraper`,q(n,e,1.2,$.ink,0,e/2,0),q(n*.7,.5,1,$.ink,0,e+.25,0),q(.06,1.3,.06,$.slate,0,e+1.1,0),Y(.08,K($.red),0,e+1.8,0)),i=Math.floor((n-.5)/.5);for(let n=0;n<Math.floor((e-.6)/.55);n++)for(let e=0;e<i;e++){let a=(t*31+n*17+e*11+n*e*7)%13;a>6||r.add(q(.24,.28,.02,K(a<4?$.yellow:a===4?$.sky:$.gold),-((i-1)*.5)/2+e*.5,.55+n*.55,.62))}return r}function bg(){return X(`cone`,q(.4,.05,.4,$.orange,0,.025,0),J(.04,.14,.5,$.orange,0,.3,0),J(.08,.1,.09,$.white,0,.3,0))}var xg={x:0,y:28,w:480,h:332},Sg={x:0,y:0,w:480,h:360};function Cg(e,t,n,r,i,a,o){e.left=-a/2,e.right=a/2,e.top=o/2,e.bottom=-o/2,e.near=.5,e.far=120,e.position.set(t,n+Math.sin(i)*40,r+Math.cos(i)*40),e.rotation.set(-i,0,0),e.updateProjectionMatrix(),e.updateMatrixWorld(!0)}var wg=new B;function Tg(e,t,n,r){return wg.set(t,n,r).project(e.camera),{x:e.rect.x+(wg.x+1)/2*e.rect.w,y:e.rect.y+(1-wg.y)/2*e.rect.h}}var Eg=class{scene=new ki;camera=new ls;wagon=mg();spy=Kh(`spy`);receipt=[];shadow=Lh(.5);puffs=[];hand=new B;constructor(){this.scene.background=new H($.ink),Rh(this.scene);let e=X(`garage`,q(60,.3,8,4999776,0,-.16,-.5),q(60,6,.3,5855084,0,3,-4),q(60,.28,.05,$.yellow,0,1.1,-3.82),q(60,.5,1.2,$.slate,0,5.4,-3.4));for(let t=-12;t<=14;t+=4.4)e.add(q(.7,5,.7,$.silver,t,2.5,-3.1),q(.72,.5,.72,$.yellow,t,.3,-3.1),q(.74,.14,.74,$.black,t,.42,-3.1),q(2.2,.09,.3,K($.cream),t+2.2,4.75,-.5),q(.09,.012,3.2,$.white,t+2.2,.006,-1.9));for(let t=-13;t<15;t+=1.8)e.add(q(.9,.012,.12,$.yellow,t,.008,1.7));let t=Fh(`EXIT →`,2.2,.6,{color:$.white,background:$.forest,pad:2});t.position.set(3.4,2.7,-3.8);let n=Fh(`LEVEL P`,2.2,.5,{color:$.yellow});n.position.set(-1,2.7,-3.8),e.add(t,n);for(let[t,n]of[[-6.2,.9],[-5.5,1.1],[6.6,-2.2]]){let r=bg();r.position.set(t,0,n),e.add(r)}this.scene.add(Ih(e));for(let e=0;e<13;e++){let e=X(`receipt`,q(.21,.3,.02,K($.white)),q(.12,.028,.03,$.slate,0,.06,0),q(.15,.028,.03,$.slate,0,-.05,0));this.receipt.push(e),this.scene.add(e)}for(let e=0;e<8;e++){let e=q(.22,.22,.22,K($.steel,.45));this.puffs.push(e),this.scene.add(e)}this.scene.add(this.wagon.group,this.spy.root,this.shadow),Cg(this.camera,0,2.05,0,.2,14,14*(Sg.h/Sg.w))}get view(){return{scene:this.scene,camera:this.camera,rect:Sg}}sync(e){let t=e.clear;if(!t)return;let n=e.frame,r=t.phase===`drive`?t.t/Zm.drive:1,i=-5.2+r**1.7*17;this.wagon.group.position.set(i,Math.abs(Math.sin(n*.5))*.02,.2);for(let e of this.wagon.wheels)e.rotation.z=-i*3.3;let a=-9.5+r*11.5,o=t.phase===`drive`&&r<.93;Zh(this.spy,o?`walk`:`idle`,n*1.5),this.spy.armL.rotation.set(-2.5+Math.sin(n*.3)*.45,0,-.5),this.spy.root.position.set(a,0,.55),this.spy.root.rotation.y=Math.PI/2-.4,this.shadow.position.set(a,.015,.55),this.spy.root.updateMatrixWorld(!0);let s=this.spy.foreL.localToWorld(this.hand.set(0,-.27,0)),c=e=>Math.sin(n*.32-e*.65)*Math.min(1,e/4)*.2-e*e*.004;this.receipt.forEach((e,t)=>{e.position.set(s.x-t*.19,s.y+c(t),.9),e.rotation.z=Math.atan2(c(t)-c(t+1),.19)}),this.puffs.forEach((e,r)=>{let a=(n+r*7)%56/56;e.visible=t.phase===`drive`&&t.t>30,e.position.set(i-2-a*2.2,.35+a*.7,.4+r%2*.2),e.scale.setScalar(.4+a*1.3*(1-a*.6)),Q(e,a*3,a*2,0)})}},Dg={muzzle:{count:5,colours:[$.yellow,$.white,$.orange],size:.12,speed:.045,life:7,gravity:0},puff:{count:10,colours:[$.pearl,$.silver,$.white],size:.2,speed:.04,life:26,gravity:-.001,grow:-.7},smoke:{count:22,colours:[$.pearl,$.silver,$.lavender],size:.3,speed:.045,life:55,gravity:-.0016,grow:.9,opacity:.75},sparks:{count:7,colours:[$.yellow,$.white],size:.07,speed:.09,life:14,gravity:.006},glass:{count:24,colours:[$.glass,$.white,$.yellow],size:.11,speed:.1,life:38,gravity:.008,lift:.06},coins:{count:8,colours:[$.yellow,$.gold],size:.1,speed:.08,life:28,gravity:.007,lift:.08},flash:{count:1,colours:[$.white],size:2.4,speed:0,life:10,gravity:0,grow:1,opacity:.55},splash:{count:16,colours:[$.glass,$.cyan,$.white],size:.09,speed:.07,life:28,gravity:.007,lift:.08},ping:{count:6,colours:[$.white,$.cyan],size:.09,speed:.07,life:12,gravity:0},dust:{count:8,colours:[$.sand,$.pearl],size:.16,speed:.045,life:22,gravity:-8e-4,grow:-.8},confetti:{count:34,colours:[$.red,$.yellow,$.cyan,$.lime,$.magenta],size:.11,speed:.08,life:55,gravity:.003,lift:.07}},Og=class{group=new xi;live=[];seed=1;rand(){return this.seed=this.seed*16807%0x7fffffff,this.seed/0x7fffffff}burst(e,t,n,r){let i=Dg[e];for(let a=0;a<i.count&&this.live.length<220;a++){let o=K(i.colours[a%i.colours.length],i.opacity??.95),s=e===`flash`?Y(i.size/2,o,0,0,0,16):q(i.size,i.size,i.size,o);s.position.set(t,n,r);let c=this.rand()*Math.PI*2,l=i.speed*(.35+this.rand()*.75);this.group.add(s),this.live.push({mesh:s,vx:Math.cos(c)*l,vy:Math.sin(c)*l+(i.lift??0)*this.rand(),vz:(this.rand()-.5)*l,life:i.life*(.7+this.rand()*.3),age:0,gravity:i.gravity,grow:i.grow??0,spin:this.rand()*.3})}}step(){this.live=this.live.filter(e=>{e.age++,e.vy-=e.gravity,e.mesh.position.x+=e.vx,e.mesh.position.y+=e.vy,e.mesh.position.z+=e.vz,e.mesh.rotation.x+=e.spin,e.mesh.rotation.y+=e.spin*.7;let t=e.age/e.life;return e.mesh.scale.setScalar(Math.max(.02,1+e.grow*t-Math.max(0,t-.65)*2.4)),e.age<e.life||(this.group.remove(e.mesh),!1)})}clear(){for(let e of this.live)this.group.remove(e.mesh);this.live=[]}},kg=class{offset=new Cr;power=0;t=0;add(e){this.power=Math.max(this.power,e)}step(){this.t++,this.power*=.86,this.power<.2&&(this.power=0),this.offset.set(Math.sin(this.t*2.3)*this.power*.022,Math.cos(this.t*3.1)*this.power*.026)}},Ag=(e,...t)=>({group:X(e,...t),update(){}}),jg=(e,t,n,r=$.pearl,i=.18)=>J(i,i+.03,n,r,e,n/2,t,12);function Mg(e,t,n,r,i){return Z(`mannequin`,e,0,t,J(.2,.22,.07,$.slate,0,.035,0),J(.025,.025,.3,$.silver,0,.2,0),i?J(.09,.24,.36,r,0,.52,0):q(.2,.46,.14,r,0,.52,0),q(.28,.33,.17,n,0,.87,0),q(.06,.34,.08,$.cream,-.2,.84,0),Q(q(.06,.34,.08,$.cream,.21,.86,0),0,0,.3),J(.045,.045,.08,$.cream,0,1.07,0),Y(.11,$.cream,0,1.2,0))}function Ng(){let e=Mg(-.32,-.35,$.magenta,$.yellow,!0),t=Mg(.32,-.5,$.cyan,$.navy,!1);return{group:X(`mannequins`,e,t,Y(.09,$.coral,-.32,1.33,-.37),q(.3,.05,.22,$.red,.32,1.32,-.5)),update(n){e.rotation.y=Math.sin(n*.018)*.55,t.rotation.y=Math.sin(n*.013+2)*.4}}}function Pg(){let e=[];return[$.red,$.yellow,$.cyan,$.magenta,$.lime,$.orange].forEach((t,n)=>{e.push(Z(`hanger`,-.52+n*.21,1.08,-.45,q(.02,.1,.02,$.silver,0,-.04,0),q(.13,.17,.4,t,0,-.18,0),q(.12,.42,.3,t,0,-.46,0)))}),{group:X(`rack`,q(1.34,.04,.04,$.silver,0,1.1,-.45),q(.04,1.1,.04,$.silver,-.66,.55,-.45),q(.04,1.1,.04,$.silver,.66,.55,-.45),...e),update(t){e.forEach((e,n)=>e.rotation.z=Math.sin(t*.04+n*.8)*.07)}}}function Fg(e,t){let n=jh(24,16,(e,t)=>[(e*13+t*29)%7*2105376+4210752,255]);n.generateMipmaps=!1,n.minFilter=Ot;let r=new qa(new fo(e,t),new Fa({map:n})),i=e*1e3|0,a=-1;return{mesh:r,update(e){let t=Math.floor(e/4);if(t===a)return;a=t;let r=n.image.data;for(let e=0;e<r.length;e+=4){i=i*0x41c64e6d+12345>>>0;let n=Math.floor(e/4/24),a=Math.min(255,(i>>>24&192)+(Math.abs(n-t%20)<2?80:20));r[e]=a,r[e+1]=a,r[e+2]=Math.min(255,a+20),r[e+3]=255}n.needsUpdate=!0}}}function Ig(){let e=[],t=[];for(let[n,r,i,a,o]of[[-.38,.27,-.45,.62,.5],[.33,.25,-.4,.58,.46],[-.1,.78,-.52,.66,.5],[.46,.67,-.55,.42,.34]]){e.push(q(a,o,.34,$.walnut,n,r,i),q(.04,.04,.02,K($.red),n+a/2-.05,r-o/2+.05,i+.18));let s=Fg(a-.14,o-.12);s.mesh.position.set(n-.02,r+.01,i+.175),e.push(s.mesh),t.push(s)}return e.push(Q(q(.015,.4,.015,$.silver,-.2,1.2,-.55),0,0,.5),Q(q(.015,.4,.015,$.silver,0,1.2,-.55),0,0,-.5)),{group:X(`tvs`,...e),update:e=>t.forEach((t,n)=>t.update(e+n*2))}}function Lg(){let e=[],t=(t,n,r,i)=>{let a=Y(.035,K($.lime),.07,.52,.09);return e.push(a),Z(`walkie`,t,r,n,q(.26,.56,.16,i,0,.3,0),q(.18,.2,.02,$.black,0,.2,.09),q(.18,.1,.02,K($.mint),0,.41,.09),J(.018,.018,.34,$.black,-.08,.74,0),a)};return{group:X(`walkies`,jg(-.35,-.4,.3),jg(.35,-.48,.45),t(-.35,-.4,.3,$.slate),t(.35,-.48,.45,$.orange),Fh(`10-4`,.5,.2,{color:$.lime}).translateY(1.35).translateZ(-.8)),update(t){e.forEach((e,n)=>e.visible=Math.floor(t/20+n)%2==0)}}}function Rg(){let e=Z(`chair`,0,0,-.45,q(.62,.22,.52,$.walnut,0,.3,0),q(.54,.12,.46,$.tan,0,.46,.02),Q(q(.58,.74,.18,$.walnut,-0,.82,-.3),-.3),Q(q(.46,.62,.08,$.tan,0,.84,-.2),-.3),q(.16,.34,.56,$.walnut,-.38,.5,0),q(.16,.34,.56,$.walnut,.38,.5,0),Q(q(.5,.12,.3,$.tan,0,.24,.34),.5),q(.1,.04,.1,K($.lime),.38,.69,.14),q(.3,.13,.1,$.sand,0,1.12,-.34));return e.rotation.y=.45,{group:X(`massage`,e),update(t){let n=t%240<150;e.position.x=n?Math.sin(t*2.1)*.012:0,e.position.y=n?Math.abs(Math.sin(t*1.7))*.008:0}}}function zg(){let e=Z(`a`,-.46,.6,-.35,q(.22,.22,.22,$.silver),Oh(.17,.016,K($.cyan))),t=Z(`b`,.02,.88,-.55,J(.001,.16,.28,$.gold,0,.1,0,6),Y(.1,$.slate,0,-.08,0)),n=Z(`c`,.46,.5,-.3,Oh(.13,.05,$.red),Y(.06,K($.yellow)));return{group:X(`pedestals`,jg(-.46,-.35,.4,$.pearl,.14),jg(.02,-.55,.62,$.pearl,.14),jg(.46,-.3,.32,$.pearl,.14),e,t,n),update(r){e.rotation.set(r*.012,r*.02,0),t.rotation.y=r*.03,n.rotation.y=r*.025,n.position.y=.52+Math.sin(r*.05)*.04}}}function Bg(){let e=[],t=[];[$.slate,$.silver,$.black].forEach((n,r)=>{let i=q(.05,.04,.02,K(r===1?$.red:$.lime),-.52,.1+r*.19,-.2);e.push(i),t.push(q(.66,.15,.4,n,-.3,.09+r*.19,-.42),q(.28,.025,.02,$.black,-.22,.12+r*.19,-.215),i)});for(let e=0;e<4;e++)t.push(Q(q(.2,.26,.07,[$.red,$.yellow,$.cyan,$.magenta][e],.22+e%2*.28,.14+Math.floor(e/2)*.3,-.32-e*.04),0,e%2*-.3,0),q(.13,.07,.02,$.white,.22+e%2*.28,.17+Math.floor(e/2)*.3,-.27-e*.04));return t.push(Z(`pad`,-.3,.68,-.38,q(.36,.07,.18,$.pearl),q(.05,.03,.05,$.red,.1,.05,0),q(.1,.03,.035,$.black,-.09,.05,0))),{group:X(`consoles`,...t),update:t=>e.forEach((e,n)=>e.visible=Math.floor(t/30+n)%3!=0)}}function Vg(){let e=Fh(wt.toTheMoon.split(` `).length>2?[`TO THE`,`MOON`]:wt.toTheMoon,.82,.34,{color:$.yellow,background:$.night});e.position.set(-.28,1.04,-.76);let t=Z(`rocket`,-.3,.48,-.7,J(.09,.09,.34,$.white,0,0,0),J(.001,.09,.16,$.red,0,.25,0),Y(.045,$.cyan,0,.04,.08),q(.3,.09,.03,$.red,0,-.16,0),J(.06,.001,.18,K($.orange),0,-.28,0));t.rotation.z=-.5;let n=q(.46,.32,.02,K($.lime),.36,.55,-.24),r=q(.09,.09,.01,K($.white),.36,.55,-.225),i=[K($.lime),K($.cyan),K($.pink),K($.yellow)];return{group:X(`rocketposter`,q(.92,1.3,.02,$.night,-.28,.76,-.8),e,t,Y(.13,$.cream,-.58,.82,-.78),q(.56,.44,.34,$.slate,.36,.55,-.42),q(.3,.32,.26,$.walnut,.36,.16,-.42),n,r),update(e){t.position.y=.45+Math.sin(e*.06)*.07,n.material=i[Math.floor(e/40)%i.length],r.position.set(.36+Math.sin(e*.07)*.15,.55+Math.cos(e*.11)*.09,-.225)}}}function Hg(e,t,n){let r=Z(`arm`,.16,.42,.04,Y(.065,$.tan,.03,-.05,.04)),i=Z(`bear`,e,0,t,Y(.2,$.tan,0,.25,0),Y(.11,$.cream,0,.23,.12),Y(.075,$.tan,-.13,.07,.12),Y(.075,$.tan,.13,.07,.12),Y(.065,$.tan,-.19,.36,.05),r,Y(.15,$.tan,0,.55,0),Y(.055,$.cream,0,.52,.13),q(.03,.025,.02,$.black,0,.545,.18),q(.025,.03,.02,$.black,-.055,.6,.14),q(.025,.03,.02,$.black,.055,.6,.14),J(.15,.14,.17,$.black,0,.73,0),q(.06,.12,.2,$.black,-.15,.63,0),q(.06,.12,.2,$.black,.15,.63,0),q(.05,.05,.02,$.red,0,.73,.15));return i.scale.setScalar(n),{g:i,arm:r}}function Ug(){let e=Hg(-.4,-.3,1),t=Hg(.08,-.55,1.25),n=Hg(.48,-.28,.8);return{group:X(`bears`,e.g,t.g,n.g),update(n){e.arm.rotation.z=Math.max(0,Math.sin(n*.08))*1.5,t.g.rotation.y=Math.sin(n*.02)*.2}}}function Wg(){let e=Z(`arm`,.22,.62,0,q(.09,.32,.09,$.silver,0,.12,0),q(.14,.1,.12,$.red,0,.32,0)),t=Z(`robot`,-.32,0,-.45,q(.14,.24,.16,$.slate,-.1,.12,0),q(.14,.24,.16,$.slate,.1,.12,0),q(.38,.44,.26,$.red,0,.48,0),q(.22,.14,.02,$.silver,0,.5,.14),q(.28,.24,.22,$.silver,0,.85,0),q(.06,.05,.02,K($.yellow),-.07,.88,.12),q(.06,.05,.02,K($.yellow),.07,.88,.12),q(.025,.14,.025,$.silver,0,1.04,0),Y(.045,K($.red),0,1.13,0),q(.09,.3,.09,$.silver,-.25,.5,0),e),n=Z(`toyrocket`,.36,.55,-.4,J(.13,.13,.44,$.white,0,0,0),J(.001,.13,.22,$.red,0,.33,0),Y(.06,$.sky,0,.06,.11),q(.46,.14,.04,$.red,0,-.2,0),q(.04,.14,.4,$.red,0,-.2,0));return{group:X(`robot-rocket`,t,jg(.36,-.4,.2,$.blue),n),update(t){e.rotation.z=-.35-Math.sin(t*.09)*.6,n.position.y=.58+Math.sin(t*.05)*.09,n.rotation.y=t*.012}}}function Gg(e,t,n=$.steel){let r=[],i=Math.ceil((e-t)/.13),a=(e-t)/i;for(let e=0;e<i;e++)r.push(q(1.52,a*.8,.05,e%2?n:$.silver,0,t+a*(e+.5),-.06),q(1.52,a*.2,.03,$.slate,0,t+a*e,-.08));return X(`shutter`,...r)}function Kg(){let e=Fh(wt.forLease.split(` `),.9,.55,{color:$.red,background:$.white,pad:2});return e.position.set(0,.8,-.02),e.rotation.z=.06,Ag(`forlease`,Gg(1.45,0,$.steel),e)}function qg(){let e=Fh(wt.vhs,.5,.18,{color:$.cream});return e.position.set(0,1.02,-.005),Ag(`vhsposter`,Gg(1.45,0,$.steel),q(.74,1.02,.02,$.slate,0,.7,-.025),q(.66,.94,.01,$.sand,0,.7,-.012),q(.46,.28,.01,$.walnut,0,.58,-.006),J(.08,.08,.005,$.tan,-.11,.58,0).rotateX(Math.PI/2),J(.08,.08,.005,$.tan,.11,.58,0).rotateX(Math.PI/2),q(.5,.05,.005,$.tan,0,.34,0),e)}function Jg(){let e=[],t=[],n=(n,r,i,a,o)=>{let s=Z(`lava`,n,0,r,J(.17,.24,.3,$.silver,0,.15,0),J(.12,.2,.76,K(a,.4),0,.68,0),J(.07,.13,.18,$.silver,0,1.15,0));for(let t=0;t<3;t++){let n=Y(.075-t*.012,K(o),0,.4+t*.2,.06);e.push(n),s.add(n)}s.scale.setScalar(i),t.push(s)};return n(-.22,-.4,1.12,$.magenta,$.yellow),n(.38,-.55,.85,$.cyan,$.lime),{group:X(`lavalamps`,...t),update(t){e.forEach((e,n)=>{let r=(Math.sin(t*.017*(1+n%3*.35)+n*1.9)+1)/2;e.position.y=.38+r*.58,e.position.x=Math.sin(t*.01+n)*.035,e.scale.set(1,1+Math.sin(t*.04+n)*.35,1)})}}}function Yg(){let e=[],t=Z(`core`,0,.78,-.4);for(let n=0;n<7;n++){let n=Z(`arc`,0,0,0,q(.018,.2,.018,K($.pink),0,.1,0),Q(q(.016,.22,.016,K($.lavender),.03,.28,0),0,0,-.28));e.push(n),t.add(n)}return t.add(Y(.06,K($.white))),{group:X(`plasma`,J(.22,.3,.34,$.black,0,.17,-.4),J(.12,.2,.1,$.slate,0,.38,-.4),t,Y(.42,wh($.lavender,{opacity:.22}),0,.78,-.4,18)),update(t){let n=Math.floor(t/5);e.forEach((e,t)=>{e.rotation.set(Math.sin(n*1.3+t*4)*1.2,t*.9,t/7*Math.PI*2+Math.sin(n*.7+t)*.5),e.visible=(n+t)%5!=0})}}}function Xg(){let e=[],t=(t,n,r,i,a)=>{let o=Z(`record`,t,n,r,Q(J(i,i,.03,$.black,0,0,0,20),Math.PI/2),Oh(i*.7,.006,$.slate,0,0,.018),Q(J(i*.36,i*.36,.035,a,0,0,.002,12),Math.PI/2),q(i*.5,.025,.01,$.white,0,i*.18,.024));return e.push(o),o},n=[];return[$.yellow,$.cyan,$.magenta,$.lime].forEach((e,t)=>{n.push(Q(Z(`tape`,.4,.09+t*.16,-.3,q(.44,.14,.26,e),q(.28,.07,.02,$.white,0,0,.135),q(.05,.04,.025,$.black,-.07,0,.14),q(.05,.04,.025,$.black,.07,0,.14)),0,(t%2?1:-1)*.18,0))}),{group:X(`vinyl`,t(-.34,.95,-.7,.34,$.red),t(.32,1.05,-.74,.28,$.cyan),t(-.42,.36,-.35,.3,$.yellow),...n),update:t=>e.forEach((e,n)=>e.rotation.z=-t*(.03+n*.006))}}function Zg(){let e=[],t=t=>{let n=Z(`cone`,t,.6,-.24,Q(J(.14,.14,.04,$.slate,0,0,0,16),Math.PI/2),Q(J(.06,.06,.06,$.silver,0,0,.01,12),Math.PI/2),Oh(.17,.022,$.black));return e.push(n),n},n=[0,1].map(e=>Z(`note`,-.5+e,1.1,-.35,Y(.055,K($.yellow)),q(.02,.2,.02,K($.yellow),.045,.1,0),q(.08,.04,.02,K($.yellow),.08,.19,0)));return{group:X(`boombox`,jg(0,-.42,.28,$.purple,.5),q(1.2,.52,.3,$.silver,0,.58,-.42),q(.4,.22,.02,$.black,0,.66,-.26),q(.3,.05,.02,K($.lime),0,.72,-.248),q(.8,.04,.05,$.black,0,.98,-.42),q(.04,.18,.05,$.black,-.4,.9,-.42),q(.04,.18,.05,$.black,.4,.9,-.42),t(-.38),t(.38),...n),update(t){let r=Math.max(0,Math.sin(t*.22));e.forEach(e=>e.scale.setScalar(1+r*.2)),n.forEach((e,n)=>{let r=(t+n*45)%90/90;e.position.y=.92+r*.42,e.position.x=-.55+n*1.1+Math.sin(r*8)*.06,e.visible=r<.9})}}}function Qg(){let e=Z(`vac`,0,.12,-.38,J(.27,.3,.13,$.slate,0,0,0,18),J(.18,.2,.04,$.silver,0,.08,0,18),q(.09,.03,.03,K($.lime),0,.11,.1),q(.22,.05,.04,$.black,0,0,.29)),t=[-.55,-.2,.15,.5].map((e,t)=>q(.07,.05,.07,$.cream,e,.09,-.32-t%2*.2));e.scale.setScalar(1.3);let n=Z(`stage`,0,.2,-.08,q(1.45,.06,.82,$.maroon,0,0,-.37),...t,e);n.rotation.x=.5;let r=Fh(`ROBO-VAC`,.9,.24,{color:$.cyan,background:$.night});return r.position.set(0,1.04,-.74),{group:X(`vacuum`,q(1.3,.2,.3,$.slate,0,.1,-.4),n,r),update(n){let r=Math.sin(n*.017);e.position.x=r*.44,e.rotation.y=Math.cos(n*.017)>0?Math.PI/2:-Math.PI/2,t.forEach(t=>t.visible=Math.abs(t.position.x-e.position.x)>.2)}}}function $g(){let e=Y(.24,K($.cyan),0,.82,-.42,18),t=Y(.34,K($.cyan,.28),0,.82,-.42,18),n=Oh(.42,.012,$.silver,0,.82,-.42);return{group:X(`orb`,jg(0,-.42,.42,$.slate,.2),J(.06,.12,.14,$.silver,0,.5,-.42),e,t,n),update(r){let i=(Math.sin(r*.045)+1)/2;t.scale.setScalar(.9+i*.42),e.scale.setScalar(.9+i*.14),n.rotation.set(r*.011,r*.017,0)}}}function e_(){let e=Z(`pump`,-.12,1,-.4,J(.025,.025,.55,$.silver,0,0,0),q(.28,.07,.1,$.red,0,.3,0),J(.14,.14,.04,$.white,0,-.28,0)),t=[[.36,-.22],[.52,-.32],[.43,-.45],[.58,-.14]].map(([e,t])=>Y(.09,$.yellow,e,.09,t)),n=[0,1,2].map(e=>Y(.03,K($.yellow),-.3+e*.16,.82,-.3));return{group:X(`lemonade`,J(.34,.28,.68,wh($.glass,{opacity:.35}),-.12,.38,-.4,14),J(.29,.26,.46,$.yellow,-.12,.29,-.4,14),Oh(.34,.025,$.red,-.12,.72,-.4).rotateX(Math.PI/2),e,...t,...n,J(.08,.06,.2,$.red,.36,.28,-.5)),update(t){let r=Math.sin(t*.11);e.position.y=.98+r*.16,n.forEach((e,n)=>{e.visible=r<-.4,e.position.y=.72+(t+n*5)%14*.012})}}}function t_(){let e=[],t=[q(1.3,.1,.5,$.silver,0,.3,-.4),q(.06,.3,.4,$.silver,-.6,.15,-.4),q(.06,.3,.4,$.silver,.6,.15,-.4),q(1.2,.1,.26,$.red,0,1.28,-.45),q(1.06,.03,.14,K($.orange),0,1.21,-.4)];for(let n=0;n<4;n++){let r=Z(`dog`,-.45+n*.3,.35,-.38,J(.016,.016,.26,$.cream,0,.13,0),J(.085,.085,.36,$.orange,0,.42,0),Y(.085,$.orange,0,.6,0),Y(.085,$.orange,0,.25,0),Q(q(.025,.24,.02,$.yellow,0,.42,.085),0,0,.35),Q(q(.025,.16,.02,$.red,.02,.38,.087),0,0,-.4));e.push(r),t.push(r)}return{group:X(`corndogs`,...t),update:t=>e.forEach((e,n)=>{e.rotation.y=t*.025+n,e.rotation.z=Math.sin(t*.03+n)*.08})}}function n_(){let e=(e,t,n,r)=>Z(`deadtv`,e,t,n,q(r,r*.75,.3,$.slate),q(r-.12,r*.75-.12,.02,$.black,0,0,.155),Q(q(r*.5,.012,.01,$.steel,0,.03,.17),0,0,.6));return Ag(`deadtvs`,e(-.38,.22,-.4,.58),e(.34,.2,-.5,.52),e(-.02,.62,-.62,.5),Gg(1.45,.72,$.steel))}function r_(e,t,n,r){return Z(`shoe`,t,n,r,q(.3,.06,.15,$.white,0,.03,0),q(.2,.12,.14,e,-.04,.115,0),q(.12,.06,.14,e,.09,.085,0),q(.1,.025,.145,$.white,-.01,.12,0))}function i_(){let e=[q(1.5,1.45,.04,$.forest,0,.725,-.82)],t=[$.red,$.cyan,$.yellow,$.magenta,$.lime,$.orange,$.white,$.blue,$.pink];for(let n=0;n<3;n++){e.push(q(1.42,.03,.26,$.pearl,0,.18+n*.42,-.66));for(let r=0;r<3;r++)e.push(r_(t[n*3+r],-.46+r*.46,.2+n*.42,-.64))}let n=q(.4,.4,.01,K($.white,.2),0,.6,-.5);return e.push(n),{group:X(`sneakerwall`,...e),update(e){let t=Math.floor(e/50)%9;n.position.set(-.46+t%3*.46,.3+Math.floor(t/3)*.42,-.5)}}}function a_(){let e=Z(`ball`,-.38,.18,-.35,Y(.18,$.orange,0,0,0,14),Oh(.18,.008,$.black),Q(Oh(.18,.008,$.black),0,Math.PI/2)),t=Fh(`99`,.3,.24,{color:$.white});return t.position.set(.34,.76,-.56),{group:X(`hoops`,q(.46,.6,.08,$.red,.34,.76,-.62),q(.13,.26,.07,$.red,.05,.94,-.62),q(.13,.26,.07,$.red,.63,.94,-.62),q(.16,.07,.09,$.white,.34,1.05,-.62),t,q(.02,.2,.02,$.silver,.34,1.18,-.62),e,Y(.15,$.orange,.2,.15,-.28,14),Y(.14,$.white,.52,.14,-.42,14)),update(t){let n=t%48/48;e.position.y=.18+4*n*(1-n)*.62;let r=n<.08||n>.92?.82:1;e.scale.set(2-r,r,1),e.rotation.z=t*.03}}}function o_(e){let t=Fh(e===`left`?[`CLOSING`]:[`SALE`],1.2,.34,{color:$.white,background:$.red,pad:2});t.position.set(0,.9,-.02),t.rotation.z=e===`left`?.05:-.05;let n=[0,1,2,3].map(t=>q(.5-t*.05,.09,.05,[$.forest,$.walnut,$.navy,$.maroon][t],e===`left`?-.25:.25,.08+t*.095,-.01));return Ag(`closingsale`,Gg(1.45,0,$.sand),t,...n)}var s_={forever:[Ng,Pg],radio:[Ig,Lg],crook:[Rg,zg],gamestonk:[Bg,Vg],kgb:[Ug,Wg],blockbluster:[Kg,qg],spenders:[Jg,Yg],sambaddy:[Xg,Zg],sharper:[Qg,$g],hotspy:[e_,t_],circuit:[n_,n_],footlock:[i_,a_],borderline:[()=>o_(`left`),()=>o_(`right`)]},c_=-1.2,l_=1.5,u_=.2,d_={forever:{frame:$.pearl,accent:$.magenta,interior:$.plum},radio:{frame:$.steel,accent:$.orange,interior:$.navy},crook:{frame:$.walnut,accent:$.gold,interior:$.sand},gamestonk:{frame:$.slate,accent:$.red,interior:$.dusk},kgb:{frame:$.maroon,accent:$.yellow,interior:$.sky},blockbluster:{frame:$.navy,accent:$.gold,interior:$.night},spenders:{frame:$.black,accent:$.lime,interior:$.night},sambaddy:{frame:$.black,accent:$.cyan,interior:$.purple},sharper:{frame:$.silver,accent:$.cyan,interior:$.navy},hotspy:{frame:$.red,accent:$.yellow,interior:$.cream},circuit:{frame:$.slate,accent:$.red,interior:$.night},footlock:{frame:$.white,accent:$.green,interior:$.forest},borderline:{frame:$.walnut,accent:$.tan,interior:$.walnut}},f_={target:0xff6478,shop:7128319,closed:$.silver},p_={targetOn:new Fa({color:0xff2e46}),targetOff:new Fa({color:0x9c0f2a}),shop:new Fa({color:3110143}),dark:new Fa({color:1906736})};function m_(e){let t=d_[e.id],n=X(`store-${e.id}`),r=X(`fixed`),i=c_;for(let e of[-1,1])r.add(q(1.62,u_,.14,t.frame,e*l_,u_/2,i),q(.15,1.75,.16,t.frame,e*2.325,.875,-1.19),q(.17,1.75,.16,t.frame,e*.665,.875,-1.19),q(1.58,1.62,.05,t.interior,e*l_,.9,-2.16),q(.05,1.5,.94,t.interior,e*.71,.92,-1.7),q(.05,1.5,.94,t.interior,e*2.29,.92,-1.7),q(1.58,.05,.94,$.slate,e*l_,.17500000000000002,-1.7),q(1.58,.04,.12,K($.cream),e*l_,1.66,-1.3199999999999998));r.add(q(4.8,.09,.18,t.accent,0,1.73,-1.18)),r.add(q(4.8,.66,.14,$.night,0,2.1,-1.22),q(4.8,.045,.2,t.accent,0,2.45,-1.18));let a=Fh(e.name,4.5,.46,{color:f_[e.role]});a.position.set(0,2.1,-1.13),r.add(a);let o=s_[e.id].map((e,t)=>{let r=e();return r.group.position.set((t===0?-1:1)*l_,u_,-1.26),n.add(r.group),r});if(e.role!==`closed`)for(let e of[-1,1])r.add(kh(1.5,1.44,wh($.glass,{opacity:.07}),e*l_,.93,-1.185),Q(kh(.07,1.2,K($.white,.14),e*l_-.4,.95,-1.18),0,0,-.55));let s=null;if(r.add(q(1.16,.1,.12,t.accent,0,1.66,-1.15),q(1.14,1.7,.04,$.black,0,.85,-1.26)),e.role===`closed`){let t=e.id===`circuit`;for(let e=0;e<13;e++){let n=.065+e*.125;t&&n<.75||r.add(q(1.08,.1,.05,e%2?$.steel:$.silver,0,n,-1.16))}}else s=q(1.02,1.6,.06,e.role===`target`?p_.targetOn:p_.shop,0,.8,-1.17),s.name=`door`,n.add(s),r.add(q(.76,.72,.02,wh($.night,{opacity:.75}),0,1.05,-1.125),q(.05,1.58,.03,$.pearl,0,.8,-1.1199999999999999),q(.05,.2,.05,$.yellow,-.1,.72,-1.0999999999999999),q(.05,.2,.05,$.yellow,.1,.72,-1.0999999999999999));n.add(Ih(r));let c=X(`dim`);for(let e of[-1,1])c.add(kh(1.58,1.5,K(328464,.72),e*l_,.92,-1.17));c.visible=!1,n.add(c);let l=Fh(wt.discount,1,.3,{color:$.black,background:$.yellow,pad:2});return l.position.set(0,1.42,-1.04),l.rotation.z=-.1,l.visible=!1,n.add(l),n.position.set(e.x,e.floor*3,0),{def:e,group:n,displays:o,door:s,dim:c,sale:l}}var h_=11*Math.PI/180,g_=.42,__=e=>e*(Math.PI/2-g_);function v_(e,t){switch(e.mode){case`zip`:return{pose:`hang`,t};case`drop`:return{pose:`jump`,t};case`land`:return{pose:`land`,t:e.timer};case`selfie`:return{pose:`selfie`,t:e.timer};case`dying`:return{pose:`die`,t:e.timer};case`frozen`:return{pose:`stun`,t:e.timer};case`escalator`:return{pose:e.shootPose>0?`aim`:`idle`,t}}return e.slide?{pose:e.slide.kick?`kick`:`slide`,t}:e.grounded?e.ducking?{pose:e.shootPose>0?`duckAim`:`duck`,t}:e.shootPose>0?{pose:`aim`,t}:e.walking?{pose:`walk`,t}:{pose:`idle`,t}:{pose:e.kick?`kick`:`jump`,t}}function y_(e){switch(e.state){case`die`:return{pose:`die`,t:e.timer*1.4};case`duck`:return{pose:`duck`,t:e.timer};case`aim`:case`recover`:return{pose:e.aimHigh?`aim`:`aimLow`,t:e.timer};case`slide`:return{pose:`slide`,t:e.age};case`walk`:case`emerge`:return{pose:`walk`,t:e.age};default:return{pose:`idle`,t:e.age+e.id*17}}}function b_(e){let t=new Map;return e.root.traverse(e=>{if(!(e instanceof qa)||!(e.material instanceof Eo))return;let n=t.get(e.material);n||(n=e.material.clone(),n.emissive.copy(n.color).multiplyScalar(n.color.r>.6&&n.color.g<.3?.28:.06),t.set(e.material,n)),e.material=n}),[...t.values()]}function x_(e,t,n){e.forEach((e,r)=>{n===null?e.emissive.copy(t[r]):e.emissive.setHex(n)})}var S_=null;function C_(e){S_??=[4,3,2,1].map((e,t)=>{let n=Zu.filter(t=>t.floor===e).map(e=>e.x),r=[];for(let e=6.75;e<=41.25;)r.push(e),e+=Math.min(...n.map(t=>Math.abs(t-e)))<4.5?.03:.16;return{floor:e,xs:t%2==0?r:r.reverse()}});let t=e%S_.reduce((e,t)=>e+t.xs.length,0);for(let e of S_){if(t<e.xs.length)return{floor:e.floor,x:e.xs[t]};t-=e.xs.length}return{floor:4,x:8}}var w_=class e{scene=new ki;camera=new ls;rect=xg;focus=new Cr(8,16.6);stores=[];cars=[];gateShut=[0,0,0];grates=[];escalators=[];fountains=[];lamps=[];darks=[];agent;agentMaterials;agentEmissive;agentYaw=__(1);spies=new Map;walkers=[];janitor;cop;patch=new xi;bullets=[];coins=new Map;items=new Map;boothCurtain=null;wagon=mg();constructor(){this.scene.background=new H($.ink),Rh(this.scene),this.buildSky(),this.buildArchitecture(),this.buildShafts(),this.buildFurniture();for(let e of Zu){let t=m_(e);this.stores.push(t),this.scene.add(t.group)}for(let e of Yu){let t=ag(e.xb,n(e.bottom),e.xt,n(e.top));this.escalators.push(t),this.scene.add(t.group)}this.agent=this.actor(`agent`),this.agentMaterials=b_(this.agent.rig),this.agentEmissive=this.agentMaterials.map(e=>e.emissive.clone()),this.walkers=[this.actor(`walkerA`),this.actor(`walkerB`)],this.janitor=this.actor(`janitor`),this.cop=this.actor(`cop`);let e=q(3,.025,1.3,K($.cyan,.8),0,.006,.02),t=pg();t.position.set(-1.45,0,.35),t.scale.setScalar(.85),this.patch.add(e,t);for(let e=0;e<6;e++)this.patch.add(q(.3,.03,.09,K($.white),-1.2+e*.48,.016,-.25+e%2*.55));this.patch.add(q(3,.07,.05,K($.white,.85),0,.02,.9)),this.scene.add(this.patch);for(let e=0;e<6;e++){let e=kh(5,2.75,new Fa({color:197130,transparent:!0,opacity:0,depthWrite:!1}));e.visible=!1,this.darks.push(e),this.scene.add(e)}this.frameCamera(8,16.6)}actor(e){let t=Kh(e),n=Lh(e===`cop`?.55:.42);return this.scene.add(t.root,n),{rig:t,shadow:n}}buildSky(){let e=new fo(90,34,1,8),t=[],r=[new H(8011663),new H(3482734),new H(1511484),new H(656928)],i=e.getAttribute(`position`);for(let e=0;e<i.count;e++){let n=Math.min(.999,Math.max(0,(i.getY(e)+17)/22))*(r.length-1),a=Math.floor(n),o=r[a].clone().lerp(r[a+1],n-a);t.push(o.r,o.g,o.b)}e.setAttribute(`color`,new da(t,3));let a=new qa(e,new Fa({vertexColors:!0}));a.position.set(24,n(5)+12,-9),this.scene.add(a);let o=X(`far`);for(let e=0;e<150;e++){let t=e*733%523/10-2,r=n(5)+2+e*397%211/18;o.add(q(e%11==0?.11:.06,e%11==0?.11:.06,.02,K(e%5?$.pearl:$.yellow),t,r,-8.6))}o.add(Y(.75,K($.cream),19,n(5)+7.6,-8.4,18),Y(.18,K($.sand),18.8,n(5)+7.85,-7.65));for(let e=0;e<12;e++){let t=.9+e*7%5*.34,r=12+e*3.4;o.add(q(1.8+e%3*.4,t,.2,2891612,r,n(5)+t/2,-7.4));for(let t=0;t<4;t++)(e+t*3)%4!=0&&o.add(q(.14,.16,.02,K(0xa8864a),r-.5+t%2*.9,n(5)+.35+(t>>1)*.45,-7.28))}this.scene.add(Ih(o));let s=yg(8.2,1,3.4);s.position.set(.7,n(5)-.5,-3.4),this.scene.add(Ih(s));let c=ud.postX-ud.fromX,l=ud.postY-ud.fromY,u=q(Math.hypot(c,l)+.5,.035,.035,K($.pearl),(ud.fromX+ud.postX)/2-.2,(ud.fromY+ud.postY)/2+.035,-.05);u.rotation.z=Math.atan2(l,c);let d=X(`post`,q(.12,ud.postY-n(5),.12,$.silver,ud.postX,(ud.postY+n(5))/2,-.4),q(.12,.1,.45,$.silver,ud.postX,ud.postY,-.22),Y(.1,K($.red),ud.postX,ud.postY+.14,-.4),q(.55,.08,.5,$.slate,ud.postX,n(5)+.04,-.4));this.scene.add(u,Ih(d))}buildArchitecture(){let e=X(`architecture`),r={4:[$.lavender,$.purple],3:[$.mint,$.teal],2:[9403088,$.dusk],1:[$.sand,$.tan]},i=[$.yellow,$.coral,$.cyan,$.lime,$.magenta,$.orange];for(let r=0;r<=5;r++){let a=n(r),o=Ju.filter(e=>Ud(e,r)&&r>e.bottom).map(e=>[e.x-x,e.x+x]),s=-.4,c=[];for(let[e,t]of o.sort((e,t)=>e[0]-t[0]))c.push([s,e]),s=t;c.push([s,48.4]);let l=Yu.find(e=>e.top===r);for(let[t,n]of c){let o=[],s=l?[Math.min(l.xt-1.9,l.xt),l.xt-.1]:null;s&&s[0]>t&&s[1]<n?o.push([t,s[0],-2.3,.9],[s[1],n,-2.3,.9],[s[0],s[1],-.42,.9],[s[0],s[1],-2.3,-1.14]):o.push([t,n,-2.3,.9]);for(let[t,n,s,c]of o){e.add(q(n-t,.23,c-s,$.slate,(t+n)/2,a-.135,(s+c)/2));for(let i=t;i<n-.001;){let t=Math.min(n,Math.floor(i+1.0001)),o=Math.floor(i+.001)%2==0,l=r===5?o?$.steel:$.slate:r===0?o?$.steel:7828874:o?$.pearl:$.silver;e.add(q(t-i,.02,c-s,l,(i+t)/2,a-.01,(s+c)/2)),i=t}c>.8&&e.add(q(n-t,.055,.04,K(i[r]),(t+n)/2,a-.05,.92))}}if(r<5)for(let n=5;n<48;n+=10.5){if(Ju.some(e=>Math.abs(e.x-n)<1.4))continue;let i=Fh(t[r],.7,.19,{color:$.white,background:$.black});i.position.set(n,a-.14,.935),e.add(i)}}for(let t=1;t<=4;t++){let a=n(t),[o,s]=r[t],c=[...Zu.filter(e=>e.floor===t).map(e=>[e.x-Xu/2,e.x+Xu/2,0]),...Ju.filter(e=>Ud(e,t)).map(e=>[e.x-.98,e.x+.98,1])].sort((e,t)=>e[0]-t[0]),l=0;for(let[n,r,u]of[...c,[48,48,1]]){if(n-l>.02){let r=n-l;e.add(q(r,2.75,.1,o,l+r/2,a+1.375,-1.3),q(r,.55,.05,s,l+r/2,a+.275,-1.23),q(r,.05,.05,K(i[t],1),l+r/2,a+2.55,-1.23));for(let t=l+.5;t<n-.3;t+=1.9)e.add(q(.12,2.75,.08,s,t,a+1.375,-1.24))}u===0&&e.add(q(r-n,.32,.1,s,(n+r)/2,a+2.61,-1.28)),l=r}e.add(q(.5,3,2.2,$.slate,-.28,a+1.5-.2,-.6),q(.5,3,2.2,$.slate,48.28,a+1.5-.2,-.6))}let a=n(5);e.add(q(43,.5,.25,$.steel,26.5,a+.25,-2.2),q(43,.07,.34,$.silver,26.5,a+.53,-2.2));for(let t of[10.5,20,22.5,33,36.5,44])e.add(q(1.1,.7,.7,$.silver,t,a+.35,-1.55),q(.9,.08,.05,$.slate,t,a+.45,-1.19),q(.9,.08,.05,$.slate,t,a+.25,-1.19),J(.16,.16,.35,$.slate,t+.2,a+.85,-1.55));e.add(q(48,2.8,.2,5855084,24,1.4,-2.05),q(48,.16,.03,$.yellow,24,.85,-1.93),q(.5,3,2.4,$.slate,-.28,1.3,-.7),q(.5,3,2.4,$.slate,48.28,1.3,-.7));for(let t of sd){e.add(q(.55,2.76,.55,$.silver,t,1.38,-1.45),q(.57,.35,.57,$.yellow,t,.18,-1.45),q(.58,.09,.58,$.black,t,.28,-1.45));let n=Fh(`B${sd.indexOf(t)+2}`,.4,.28,{color:$.white,background:$.blue});n.position.set(t,1.5,-1.16),e.add(n)}for(let t=4;t<48;t+=6)e.add(q(2.2,.06,.2,K($.cream),t,2.68,-1.2));for(let t=1;t<48;t+=3)e.add(q(.08,.012,1.5,$.white,t,.006,-1.1));this.scene.add(Ih(e))}buildShafts(){let e=X(`shafts`);Ju.forEach((r,i)=>{for(let a=r.bottom;a<=r.top;a++){let o=n(a),s=a===r.top?S+.35:3;e.add(q(1.82,s,.08,1380388,r.x,o+s/2,-1.34),q(.07,s,.07,$.steel,r.x-.55,o+s/2,-1.2),q(.07,s,.07,$.steel,r.x+.55,o+s/2,-1.2));for(let t=.25;t<s;t+=.5)e.add(q(1.1,.035,.03,$.slate,r.x,o+t,-1.25));for(let t of[-1,1])e.add(q(.1,2.75,.14,$.gold,r.x+t*.96,o+1.375,-1.08),q(.05,.5,.05,$.black,r.x+t*.96,o+.25,-.98),q(.052,.12,.052,$.yellow,r.x+t*.96,o+.25,-.98));e.add(q(2.02,.12,.14,$.gold,r.x,o+2.69,-1.06));let c=Fh(t[a],.44,.18,{color:$.yellow,background:$.black});c.position.set(r.x-.58,o+2.5,-1),e.add(c);let l=q(.32,.12,.05,K($.walnut),r.x+.55,o+2.5,-.99);this.scene.add(l);let u=ig();u.position.set(r.x,o,0),this.scene.add(u),this.grates.push({shaft:i,floor:a,mesh:u,lamp:l})}e.add(q(1.8,.04,1.4,$.black,r.x,n(r.bottom)-.03,-.3));let a=n(r.top)+S+.35;e.add(q(2.1,.16,1.1,$.slate,r.x,a+.09,-.75),q(.5,.2,.4,$.gold,r.x,a+.26,-.8)),r.top===5&&e.add(q(2.25,.18,.9,$.coral,r.x,a+.2,-1),q(.12,S+.35,.9,$.steel,r.x-1.06,n(5)+(S+.35)/2,-1.05),q(.12,S+.35,.9,$.steel,r.x+1.06,n(5)+(S+.35)/2,-1.05));let o=ng(r.id);o.group.position.x=r.x,this.cars.push(o),this.scene.add(o.group)}),this.scene.add(Ih(e))}buildFurniture(){let e=X(`furniture`),t=(t,r,i,a)=>{t.position.set(r,n(i),a),e.add(t)};for(let e of ed)t(cg(),e.x,e.floor,-.8);for(let e of ad)t(dg(),e.x,e.floor,-.86);for(let e of od)t(fg(),e.x,e.floor,-.78);for(let[e,n]of[[4.6,-.7],[12.4,-.9],[15.8,-.8],[30,-.85]])t(bg(),e,0,n);this.scene.add(Ih(e));let r=lg();r.position.set(td.x,n(td.floor),-.78),this.boothCurtain=r.getObjectByName(`curtain`)??null,this.scene.add(r);for(let e of nd){let t=ug();t.group.position.set(e.x,n(e.floor),-.62),this.fountains.push(t),this.scene.add(t.group)}this.wagon.group.position.set(rd.x,0,-.85),this.scene.add(this.wagon.group)}viewSize(){return[16,16*this.rect.h/this.rect.w]}frameCamera(e,t,n=0,r=0){this.focus.set(e,t);let[i,a]=this.viewSize();Cg(this.camera,e+n,t+r,0,h_,i,a)}static target(e){let t=e.mall.agent,r=t.mode===`zip`||t.mode===`drop`||t.mode===`land`||t.mode===`selfie`,i=r?Math.max(8,t.x):t.x+t.facing*.6;return[Math.max(8,Math.min(40,i)),Math.max(4.5,Math.min(n(5)+1.8,t.y+(r?.6:1.15)))]}follow(t,n,r){this.rect=xg;let[i,a]=e.target(t),{x:o,y:s}=this.focus;Math.abs(i-o)>7||Math.abs(a-s)>5.5?(o=i,s=a):n>0&&(o+=(i-o)*(1-.87**n),s+=(a-s)*(1-.83**n)),this.frameCamera(o,s,r.x,r.y)}titlePan(e,t){this.rect=t;let{floor:r,x:i}=C_(e);this.focus.set(i,n(r)+1.25);let a=13.5;Cg(this.camera,i,n(r)+1.22,0,h_,a,a*t.h/t.w)}get view(){return{scene:this.scene,camera:this.camera,rect:this.rect}}sync(e,t,n=!0){let r=e.frame;this.syncStores(e,r),this.syncShafts(e,t);for(let e of this.escalators)e.update(r);e.mall.fountains.forEach((e,t)=>this.fountains[t].update(r+t*9,e.spray>0)),this.syncLamps(e,r),this.syncAgent(e,t,n),this.syncSpies(e,n),this.syncPeople(e,r,n),this.syncPickups(e,r,n),this.wagon.lights[0].visible=!0}syncStores(e,t){let n=t%56<30;for(let r of this.stores){let i=!!e.stores[r.def.id]?.cleared;if(r.door&&(r.door.material=r.def.role===`target`?i?p_.dark:n?p_.targetOn:p_.targetOff:p_.shop),r.dim.visible=i,r.sale.visible=e.blackFriday&&r.def.role!==`closed`&&!i,Math.abs(r.def.x-this.focus.x)<12)for(let e of r.displays)e.update(t)}}syncShafts(e,t){Ju.forEach((n,r)=>{let i=Hd(e.mall,n.id),a=this.cars[r];a.group.position.y=i.y;let o=+!!i.moving;this.gateShut[r]+=(o-this.gateShut[r])*Math.min(1,.22*Math.max(1,t)),rg(a,this.gateShut[r]);let s=Math.max(.01,Wd(n)-i.y-S);a.cable.scale.y=s,a.cable.position.y=S+s/2});for(let t of this.grates){let n=Hd(e.mall,Ju[t.shaft].id),r=Kd(n,t.floor);t.mesh.visible=r===`grate`;let i=r===`level`,a=n.call===t.floor;t.lamp.material=K(i?$.lime:a&&e.frame%20<10?$.yellow:$.walnut)}}syncLamps(e,t){e.mall.lamps.forEach((e,r)=>{let i=this.lamps[r];if(!i){let t=e.kind===`disco`?sg():og(),n=X(`debris`,Q(q(.28,.05,.14,e.kind===`disco`?$.silver:$.red,-.2,.03,0),0,.5,0),Q(q(.18,.05,.1,$.gold,.22,.03,.1),0,-.7,0),q(.08,.04,.08,K($.white),.02,.02,-.08),q(.06,.03,.06,K($.pearl),.38,.015,-.05));i={...t,debris:n},this.lamps[r]=i,this.scene.add(i.group,n)}let a=n(e.floor),o=e.state===`rolling`;i.group.visible=e.state!==`gone`,i.debris.visible=e.state===`gone`,i.debris.position.set(e.x,a,-.35),i.group.position.set(e.x,a+e.h,o?-.05:e.state===`falling`?-.35:-.55);let s=e.state===`hanging`;i.cord.visible=s;let c=e.kind===`disco`?.52:.42,l=Math.max(.01,2.75-e.h-c);i.cord.scale.y=l,i.cord.position.y=c+l/2,e.kind===`disco`?i.shade.rotation.set(0,s?t*.03:0,o?-(e.x/.27):0):i.shade.rotation.z=s?Math.sin(t*.02+r)*.04:(e.h-1)*.5*e.dir}),this.darks.forEach((t,r)=>{let i=e.mall.dark[r];t.visible=!!i,i&&(t.position.set(i.x,n(i.floor)+1.37,-1.145),t.material.opacity=.68*Math.min(1,i.frames/(ae*.35)))})}ground(e,t,n,r,i){e.rig.root.position.set(t,n,r);let a=Math.max(0,n-i);e.shadow.position.set(t,i+.014,r);let o=Math.max(.35,1-a*.35);e.shadow.scale.set(o,.6*o,1)}syncAgent(e,t,r){let i=e.mall.agent,a=r&&i.mode!==`booth`&&i.mode!==`exit`&&!(i.invuln>0&&i.mode===`normal`&&Math.floor(e.frame/4)%2==0);this.agent.rig.root.visible=a,this.agent.shadow.visible=a,this.boothCurtain&&(this.boothCurtain.scale.x=i.mode===`booth`?1.12:1);let{pose:o,t:s}=v_(i,e.frame);Zh(this.agent.rig,o,s);let c=i.mode===`selfie`?.15:(i.mode,__(i.facing));this.agentYaw+=(c-this.agentYaw)*(1-.55**Math.max(1,t)),this.agent.rig.root.rotation.y=this.agentYaw;let l=n(Math.max(0,Math.min(5,Math.floor((i.y+.05)/3))));i.inCar&&(l=Hd(e.mall,i.inCar).y),i.onRoof&&(l=Hd(e.mall,i.onRoof).y+S),(i.mode===`escalator`||i.mode===`zip`)&&(l=i.mode===`zip`?n(5):i.y);let u=.02,d=0;if(i.mode===`escalator`&&i.escalator){let e=Math.min(1,Math.min(i.escalator.t,1-i.escalator.t)*6);u=1.25*e,d=u*Math.tan(h_)+.13*e}this.ground(this.agent,i.x,i.y+i.lift+d,u,l+d),this.agent.shadow.visible=a&&i.mode!==`escalator`;let f=e.player.powers.star>0&&Math.floor(e.frame/4)%2==0?[8947712,34952,8913032][Math.floor(e.frame/8)%3]:null;x_(this.agentMaterials,this.agentEmissive,f)}syncSpies(e,t){let r=new Set;for(let i of e.mall.spies){r.add(i.id);let a=this.spies.get(i.id);a||(a=this.actor(`spy`),this.spies.set(i.id,a));let{pose:o,t:s}=y_(i);Zh(a.rig,o,s);let c=i.state===`emerge`,l=c?Math.min(1,i.timer/36):1,u=i.id%3*.035-.02,d=(i.from===`door`?-1.05:-.5)*(1-l)+u;a.rig.root.rotation.y=c?__(i.facing)*l:__(i.facing);let f=i.inCar?Hd(e.mall,i.inCar).y:n(i.floor);this.ground(a,i.x,i.y,d,f);let p=i.state===`die`&&i.timer>14&&e.frame%4<2;a.rig.root.visible=t&&!p,a.shadow.visible=t}for(let[e,t]of this.spies)r.has(e)||(this.scene.remove(t.rig.root,t.shadow),this.spies.delete(e))}syncPeople(e,t,r){let i=e.mall;i.walkers.forEach((e,i)=>{let a=this.walkers[i];Zh(a.rig,e.hey>0?`stun`:`powerwalk`,t+i*13),a.rig.root.rotation.y=e.hey>0?0:__(e.dir),this.ground(a,e.x,n(e.floor),-.12,n(e.floor)),a.rig.root.visible=a.shadow.visible=r});let a=i.janitor;Zh(this.janitor.rig,a.state===`mop`?`mop`:`walk`,a.state===`mop`?t:t*.6),this.janitor.rig.root.rotation.y=__(a.dir),this.ground(this.janitor,a.x,n(cd.floor),-.4,n(cd.floor)),this.janitor.rig.root.visible=this.janitor.shadow.visible=r,this.syncCop(i.cop,t,r),this.patch.visible=!!i.patch,i.patch&&this.patch.position.set(i.patch.x,n(cd.floor),0)}syncCop(e,t,r){let i=r&&e.floor>=0;Zh(this.cop.rig,e.chase>ce-70?`whistle`:`ride`,t),this.cop.rig.root.rotation.y=__(e.dir),this.ground(this.cop,e.x,n(Math.max(0,e.floor)),-.15,n(Math.max(0,e.floor))),this.cop.rig.root.visible=this.cop.shadow.visible=i}syncPickups(e,t,n){let r=e.mall,i={0:0,1:0};for(let e of this.bullets)e.mesh.visible=!1;for(let e of r.bullets){let t=e.owner===`spy`,r=t?`1`:`0`,a=i[r]++,o=this.bullets.find(e=>e.enemy===t&&a--===0);o||(o={mesh:vg(t),enemy:t},this.bullets.push(o),this.scene.add(o.mesh)),o.mesh.visible=n,o.mesh.position.set(e.x,e.y,.18),o.mesh.rotation.set(0,e.vx<0?Math.PI:0,Math.atan2(e.vy,Math.abs(e.vx)))}this.syncMap(this.coins,r.coins,e=>_g(e.gold),(e,t)=>{e.position.set(t.x,t.y+.02,.1),e.rotation.y=t.age*.22,e.visible=n&&!(t.age>380&&t.age%8<4)}),this.syncMap(this.items,r.items,e=>gg(e.type),(e,r)=>{e.position.set(r.x,r.y+.5+Math.sin(t*.08)*.08,.05),e.rotation.y=Math.sin(t*.04)*.4,e.visible=n&&!(r.life<150&&r.life%10<5)})}syncMap(e,t,n,r){let i=new Set;for(let a of t){i.add(a.id);let t=e.get(a.id);t||(t=n(a),e.set(a.id,t),this.scene.add(t)),r(t,a)}for(let[t,n]of e)i.has(t)||(this.scene.remove(n),e.delete(t))}resetLevel(){for(let e of this.spies.values())this.scene.remove(e.rig.root,e.shadow);this.spies.clear();for(let e of[this.coins,this.items]){for(let t of e.values())this.scene.remove(t);e.clear()}}},T_=(e,t)=>e[(t%e.length+e.length)%e.length],E_=[$.red,$.yellow,$.cyan,$.lime,$.magenta,$.orange,$.blue,$.pink];function D_(e,t,n=.16,r=.05,i=.12){return[0,1,2].map(a=>Q(q(n,r,i,T_(t,e+a*3),-.3+a*.3,r/2+a*.004,.37-a%2*.05),0,(e+a*5)%7*.45,0))}function O_(e,t,n=.66,r=0){return Z(`garment`,t,n,r,q(.04,.05,.04,$.silver,0,.27,0),q(.1,.18,.5,e,0,.14,0),q(.09,.3,.4,e,0,-.09,0))}function k_(e,t){let n=[q(.06,1.02,.06,$.silver,-.44,.51,0),q(.06,1.02,.06,$.silver,.44,.51,0),q(.94,.05,.05,$.silver,0,1,0),q(.1,.06,.6,$.slate,-.43,.03,0),q(.1,.06,.6,$.slate,.43,.03,0)];if(t){for(let t=0;t<3;t++)n.push(Q(O_(T_(E_,e+t),-.37+t*.07),0,0,.12*t));n.push(...D_(e,E_,.3,.08,.2),Q(q(.4,.07,.32,T_(E_,e+4),.2,.05,.05),0,.7,0))}else for(let t=0;t<6;t++)n.push(O_(T_(E_,e+t),-.34+t*.136));return n}function A_(e,t){let n=[q(.92,.07,.82,$.tan,0,.55,0),q(.82,.5,.72,$.walnut,0,.27,0)];if(t){for(let t=0;t<6;t++)n.push(Q(q(.3,.05,.22,T_(E_,e+t),-.25+t%3*.25,.62+t%2*.05,-.15+t%2*.3),0,t,(t%3-1)*.2));n.push(q(.28,.4,.04,T_(E_,e+2),.12,.4,.42),...D_(e,E_))}else for(let t=0;t<4;t++){let r=t%2?.2:-.2,i=t<2?-.18:.18;for(let a=0;a<3;a++)n.push(q(.3,.055,.28,T_(E_,e+t+a),r,.62+a*.058,i))}return n}function j_(e,t){let n=[q(.07,1.55,.9,$.cream,-.455,.775,0),q(.07,1.55,.9,$.cream,.455,.775,0),q(.84,1.55,.07,$.cream,0,.775,-.42),q(.98,.08,.1,$.maroon,0,1.52,.42),q(.84,.03,.8,$.plum,0,.02,0)];if(t){for(let e=0;e<3;e++)n.push(q(.07,1.28,.08,e%2?$.magenta:$.maroon,-.38+e*.06,.84,.4));n.push(q(.5,.95,.03,K($.glass),.08,.8,-.37),q(.55,1,.02,$.gold,.08,.8,-.38),...D_(3,E_,.24,.06,.16))}else for(let e=0;e<7;e++)n.push(q(.125,1.28,.05+e%2*.035,e%2?$.magenta:$.maroon,-.36+e*.12,.84,.4));return n}function M_(e,t){let n=[q(.94,.06,.6,$.slate,0,.06,0),q(.94,.05,.6,$.slate,0,.5,0),q(.94,.05,.6,$.slate,0,.96,0),q(.05,1,.6,$.steel,-.47,.5,0),q(.05,1,.6,$.steel,.47,.5,0)];for(let r=0;r<2;r++)for(let i=0;i<3;i++){let a=.24+r*.45;if(t&&(i+r+e)%2==0)continue;let o=q(.24,.28-i%2*.06,.4,T_([$.orange,$.cyan,$.yellow,$.silver],e+i+r),-.29+i*.29,a,0);t&&Q(o,0,.5,.25),n.push(o,q(.1,.04,.02,$.black,-.29+i*.29,a,.22))}return t&&n.push(...D_(e,[$.orange,$.cyan,$.black],.18,.12,.14)),n}function N_(e,t){let n=[q(.9,.18,.7,$.walnut,0,.09,0)];return[[-.22,.41,.42,.42],[.23,.38,.42,.36],[0,.8,.54,.38]].forEach(([r,i,a,o],s)=>{n.push(q(a,o,.45,$.slate,r,i,-.02),q(a-.1,o-.1,.02,t?wh($.black):K(T_([$.cyan,$.sky,$.lime],e+s)),r,i,.215),q(.04,.04,.02,K($.red),r+a/2-.05,i-o/2+.03,.225))}),t&&n.push(Q(q(.38,.03,.28,$.steel,-.2,.22,.34),-.2,.4,0),Q(Oh(.1,.012,$.black,.25,.03,.36),Math.PI/2),...D_(e,[$.yellow,$.slate],.1,.03,.08)),n}function P_(e,t,n,r=1){let i=Z(`bear`,e,t,n,Y(.12,$.tan,0,.12,0),Y(.09,$.tan,0,.29,0),Y(.035,$.tan,-.075,.36,0),Y(.035,$.tan,.075,.36,0),Y(.035,$.cream,0,.27,.08),q(.02,.02,.02,$.black,-.035,.31,.085),q(.02,.02,.02,$.black,.035,.31,.085),J(.075,.07,.1,$.black,0,.43,0));return i.scale.setScalar(r),i}function F_(e,t){let n=T_([$.red,$.blue,$.green],e),r=[q(.86,.48,.62,n,0,.25,0),q(.9,.07,.66,$.yellow,0,.1,0),q(.12,.14,.03,$.gold,0,.36,.32)];return t?r.push(Z(`lid`,0,.5,-.31,Q(q(.9,.1,.62,n,0,.24,-.02),-1.9)),q(.78,.04,.54,$.black,0,.495,0),Y(.09,$.cyan,-.2,.55,.05),q(.16,.16,.16,$.lime,.18,.55,.1),...D_(e,E_,.12,.1,.12)):r.push(q(.9,.14,.66,n,0,.56,0),q(.92,.04,.68,$.yellow,0,.64,0)),r}function I_(e,t){let n=[q(.86,.34,.66,$.purple,0,.18,0),q(.9,.05,.7,$.yellow,0,.36,0)];return t?n.push(Q(P_(-.22,.4,-.12),0,0,1.2),q(.72,.03,.52,$.black,0,.39,0),Q(P_(.22,.04,.36,.7),-1.35,0,.5),...D_(e,E_,.1,.1,.1)):n.push(P_(-.24,.36,-.1),P_(.2,.36,-.08,1.1),P_(-.02,.34,.16,.9)),n}function L_(e,t){let n=[q(.06,1.3,.5,$.blue,-.45,.65,0),q(.06,1.3,.5,$.blue,.45,.65,0),q(.9,1.3,.05,$.sky,0,.65,-.24)];for(let e=0;e<3;e++)n.push(q(.92,.05,.52,$.yellow,0,.1+e*.42,0));n.push(q(.96,.08,.56,$.red,0,1.3,0));let r=X(`toys`);for(let t=0;t<3;t++)for(let n=0;n<3;n++){let i=-.27+n*.27,a=.13+t*.42,o=(e+t+n)%3;o===0?r.add(q(.13,.17,.12,T_(E_,e+n),i,a+.09,.08),q(.09,.08,.08,$.silver,i,a+.22,.08),q(.02,.06,.02,$.gold,i,a+.29,.08)):o===1?r.add(Y(.09,T_(E_,e+t+n),i,a+.09,.08)):r.add(q(.15,.15,.15,T_(E_,e+t*2+n),i,a+.08,.08))}return t&&(r.children.forEach((e,t)=>{t%3==0?e.visible=!1:e.rotation.z=(t%5-2)*.25}),n.push(...D_(e,E_,.13,.11,.12))),n.push(r),n}function R_(e,t){let n=[q(.9,.62,.7,$.silver,0,.31,0),q(.94,.06,.74,$.red,0,.5,0),q(.1,.06,.03,$.black,-.25,.3,.36),q(.06,.06,.03,K($.lime),.25,.3,.36),q(.7,.03,.48,$.slate,0,.63,0)];if(!t)n.push(q(.72,.16,.5,$.pearl,0,.73,0),q(.2,.05,.06,$.black,0,.84,0));else{n.push(Q(q(.72,.08,.46,$.pearl,0,.9,-.26),-1.25),q(.62,.03,.4,$.gold,0,.66,0));for(let e=0;e<9;e++)n.push(Q(q(.035,.18,.035,$.yellow,-.3+e*.075,.72+e%3*.02,e%2*.1-.05),e%4*.2,0,(e%5-2)*.25));n.push(...D_(e,[$.yellow,$.red],.18,.03,.04))}return n}function z_(e,t){let n=[q(.84,1.12,.5,$.cream,0,.56,-.1),q(.9,.12,.58,$.yellow,0,1.12,-.08)],r=[];for(let n=0;n<3;n++){r.push(q(.7,.03,.04,$.slate,0,.24+n*.3,.16));for(let i=0;i<4;i++)t&&(i+n+e)%3==0||r.push(J(.05,.05,.18,T_([$.red,$.yellow,$.lime,$.orange],e+n+i),-.24+i*.16,.34+n*.3,.17))}return t?n.push(q(.74,.92,.02,$.black,0,.54,.15),...r,Z(`door`,-.4,.54,.2,Q(q(.28,.96,.04,$.cream,.12,0,.08),0,-.75,0)),...D_(e,[$.red,$.yellow,$.lime],.08,.08,.16)):n.push(q(.76,.96,.04,wh($.glass,{opacity:.45}),0,.54,.23),q(.04,.4,.05,$.red,.3,.55,.27),...r),n}function B_(e,t,n,r){return Z(`sneaker`,t,n,r,q(.24,.05,.13,$.white,0,.025,0),q(.17,.1,.12,e,-.025,.095,0),q(.09,.055,.12,e,.075,.07,0),q(.1,.02,.125,$.white,-.02,.1,0))}function V_(e,t){let n=[q(.96,1.1,.12,$.forest,0,.55,-.4)];for(let r=0;r<3;r++){n.push(q(.92,.04,.42,$.pearl,0,.18+r*.34,-.15));for(let i=0;i<3;i++){if(t&&(i+r*2+e)%3==0)continue;let a=B_(T_(E_,e+r+i*2),-.29+i*.29,.2+r*.34,-.1);t&&(a.rotation.y=((i+r)%4-1.5)*.5),n.push(a)}}return t?n.push(Q(q(.3,.14,.2,$.orange,-.2,.08,.28),0,.5,0),Q(q(.31,.03,.21,$.walnut,.22,.02,.34),0,-.4,0),B_($.red,.2,.04,.2)):n.push(q(.28,.14,.2,$.orange,-.25,.07,.15),q(.28,.14,.2,$.orange,.1,.07,.18)),n}function H_(e,t){let n=[];for(let[e,t]of[[-.4,-.34],[.4,-.34],[-.4,.34],[.4,.34]])n.push(q(.05,.62,.05,$.silver,e,.31,t));for(let e of[.14,.58])n.push(q(.84,.04,.04,$.silver,0,e,-.34),q(.84,.04,.04,$.silver,0,e,.34),q(.04,.04,.72,$.silver,-.4,e,0),q(.04,.04,.72,$.silver,.4,e,0));return[[-.2,.3,-.14],[.18,.3,-.12],[-.12,.3,.17],[.22,.3,.18],[0,.58,0],[-.22,.6,.08]].forEach(([e,r,i],a)=>{t&&a>2||n.push(Y(.17,a%3==2?$.white:$.orange,e,r,i),Oh(.17,.007,$.walnut,e,r,i))}),t&&n.push(Y(.12,$.orange,-.3,.12,.37),Y(.11,$.white,.18,.11,.38),...D_(e,[$.white],.1,.02,.08)),n}function U_(e,t){let n=[q(.9,.5,.74,$.walnut,0,.25,0),q(.94,.05,.78,$.magenta,0,.5,0),q(.8,.02,.64,$.black,0,.53,0)];for(let r=0;r<8;r++){let i=q(.36,.3,.03,T_(E_,e+r),r%2?.2:-.2,.67,-.24+Math.floor(r/2)*.16);t?Q(i,r%3==0?-1.2:-.35,0,(r%4-1.5)*.35):i.rotation.x=-.14,n.push(i)}if(t)for(let e=0;e<3;e++)n.push(J(.12,.12,.015,$.black,-.28+e*.27,.02+e*.01,.36,14),J(.04,.04,.02,T_(E_,e),-.28+e*.27,.028+e*.01,.36));return n}function W_(e,t){let n=[q(.88,1.08,.1,$.navy,0,.54,-.3),q(.94,.1,.5,$.slate,0,.05,-.12)];for(let r=0;r<4;r++){n.push(q(.86,.03,.26,$.silver,0,.2+r*.23,-.16));for(let i=0;i<6;i++){if(t&&(i*3+r+e)%4==0)continue;let a=q(.1,.16,.12,T_(E_,e+r*2+i),-.33+i*.132,.3+r*.23,-.14);t&&(a.rotation.z=((i+r)%3-1)*.4),n.push(a)}}return t&&n.push(...D_(e,E_,.17,.05,.11),...D_(e+4,E_,.1,.04,.07)),n}function G_(e,t){let n=[J(.3,.38,.14,$.slate,0,.07,0,14),J(.16,.16,.46,$.pearl,0,.36,0,12),J(.34,.34,.08,$.silver,0,.63,0,14)],r=T_([$.cyan,$.lime,$.magenta,$.yellow],e);return t?n.push(q(.2,.03,.2,$.black,0,.69,0),Q(Y(.24,wh($.glass,{opacity:.32}),.18,.24,.22,12),.5,0,.5),Q(q(.18,.12,.16,$.black,-.24,.07,.34),0,.5,.3),Y(.05,r,-.02,.05,.42)):n.push(q(.2,.14,.2,$.black,0,.76,0),Y(.08,K(r),0,.9,0),Y(.29,wh($.glass,{opacity:.28}),0,.78,0,14),q(.06,.05,.06,$.gold,0,1.08,0)),n}function K_(e,t){let n=[q(.9,.8,.56,$.navy,0,.4,-.12),q(.94,.05,.6,$.silver,0,.82,-.12)];for(let r=0;r<3;r++){let i=.17+r*.24,a=t?.12+(r+e)%3*.1:0;n.push(q(.8,.2,.3,$.steel,0,i,.02+a),q(.2,.035,.03,$.yellow,0,i,.18+a)),t&&n.push(q(.7,.02,.2,$.black,0,i+.105,.04+a))}return t?n.push(...D_(e,[$.silver,$.cyan,$.black],.11,.07,.09)):n.push(q(.26,.1,.22,$.black,-.2,.9,-.1),Y(.1,K(T_([$.cyan,$.magenta],e)),.22,.95,-.1)),n}var q_=[$.magenta,$.lime,$.cyan,$.yellow,$.orange];function J_(e,t){let n=[q(.84,.07,.74,$.black,0,.5,0),q(.12,.48,.12,$.plum,0,.24,0),q(.92,.05,.06,K(T_(q_,e)),0,.5,.39)],r=(e,t,n)=>Z(`lamp`,e,.54,t,J(.08,.12,.1,$.silver,0,.05,0),J(.065,.1,.38,K(n,.55),0,.29,0),Y(.045,K($.yellow),.01,.2,.05),Y(.035,K($.yellow),-.01,.37,.04),J(.04,.07,.08,$.silver,0,.52,0));return t?n.push(Q(r(-.1,.06,T_(q_,e)),0,0,-1.45),q(.4,.015,.2,K(T_(q_,e),.7),.12,.545,.1),q(.34,.34,.03,$.purple,.24,.34,.39),...D_(e,q_,.12,.04,.1)):n.push(r(-.22,0,T_(q_,e)),r(.22,-.1,T_(q_,e+2))),n}function Y_(e,t){let n=[q(.84,.44,.62,$.purple,0,.22,0),q(.88,.05,.66,K(T_(q_,e+1)),0,.46,0)];if(t){for(let t=0;t<2;t++)n.push(Q(J(.065,.065,.55,K(T_(q_,e+t)),-.24+t*.5,.66,-.1),0,0,(t*2-1)*.6));n.push(q(.5,.012,.3,K(T_(q_,e+3)),-.08,.02,.33),Y(.09,$.pink,.3,.09,.38),q(.72,.03,.5,$.black,0,.485,0))}else for(let t=0;t<6;t++)n.push(Q(J(.065,.065,.55,K(T_(q_,e+t)),-.27+t%3*.27,.72,t<3?-.14:.12),0,0,(t%3-1)*.1));return n}function X_(e,t){let n=[q(.92,1.05,.14,$.black,0,.53,-.34),q(.96,.08,.5,$.red,0,.04,-.15)];for(let r=0;r<3;r++){n.push(q(.9,.03,.3,$.slate,0,.16+r*.31,-.14));for(let i=0;i<5;i++){if(t&&(i+r*3+e)%3==0)continue;let a=q(.14,.22,.06,T_(E_,e+r+i),-.32+i*.16,.29+r*.31,-.06);t&&(a.rotation.z=((i+r)%3-1)*.45),n.push(a)}}return t&&n.push(...D_(e,E_,.14,.04,.2)),n}function Z_(e,t){let n=[q(.72,.6,.6,$.red,0,.3,-.05),q(.8,.07,.68,$.black,0,.63,-.05),q(.56,.4,.14,$.slate,0,.9,-.26),q(.46,.3,.02,t?wh($.black):K(T_([$.lime,$.sky,$.pink],e)),0,.9,-.18)];return t?n.push(q(.5,.4,.02,$.black,0,.3,.26),Q(q(.5,.03,.3,$.maroon,-.1,.1,.34),-.25,.25,0),Q(q(.36,.1,.24,$.silver,.18,.72,.02),0,.6,.15),...D_(e,[$.silver,$.black],.1,.03,.1)):n.push(q(.36,.1,.24,$.silver,-.1,.72,.05),q(.14,.05,.09,$.black,.24,.69,.17)),n}var Q_={fashion:{1:k_,2:A_,F:j_},electronics:{1:M_,2:N_},toys:{1:F_,2:I_,Y:L_},food:{1:R_,2:z_},sports:{1:V_,2:H_},music:{1:U_,2:W_},gadgets:{1:G_,2:K_},novelty:{1:J_,2:Y_},games:{1:X_,2:Z_}},$_=e=>Object.keys(Q_[e]);function e1(e){let t=new Wi;for(let n of e.children)n.updateMatrixWorld(!0),t.setFromObject(n),n.position.x+=Math.max(0,-.51-t.min.x)-Math.max(0,t.max.x-.51),n.position.z+=Math.max(0,-.51-t.min.z)-Math.max(0,t.max.z-.51);return e}function t1(e,t,n,r=0){let i=Q_[e][t];if(!i)throw Error(`no ${t} fixture in theme ${e}`);return e1(X(`${e}-${t}-${n?`open`:`closed`}`,...i(r,n)))}var n1={fashion:{floor:[$.cream,$.pink],wall:$.lavender,stripe:$.magenta,counter:$.maroon,counterTop:$.purple,pattern:`diamond`},electronics:{floor:[$.silver,$.steel],wall:$.sky,stripe:$.orange,counter:$.slate,counterTop:$.orange,pattern:`grid`},toys:{floor:[$.yellow,$.sand],wall:$.mint,stripe:$.red,counter:$.blue,counterTop:$.yellow,pattern:`check`},food:{floor:[$.white,$.coral],wall:$.cream,stripe:$.yellow,counter:$.red,counterTop:$.white,pattern:`check`},sports:{floor:[$.sand,$.tan],wall:$.pearl,stripe:$.green,counter:$.forest,counterTop:$.white,pattern:`plank`},music:{floor:[8021692,9332392],wall:$.silver,stripe:$.magenta,counter:$.black,counterTop:$.cyan,pattern:`dots`,mood:.95},gadgets:{floor:[$.pearl,$.mint],wall:$.teal,stripe:$.cyan,counter:$.navy,counterTop:$.silver,pattern:`grid`},novelty:{floor:[4140926,5718684],wall:$.plum,stripe:$.lime,counter:$.black,counterTop:$.magenta,pattern:`diamond`,mood:.88},games:{floor:[3758238,5589148],wall:$.slate,stripe:$.red,counter:$.red,counterTop:$.silver,pattern:`check`,mood:.95}};function r1(e,t=0){let n=n1[e],r=[q(.98,.58,.72,n.counter,0,.29,0),q(1,.08,.82,n.counterTop,0,.62,0),q(.98,.07,.02,n.stripe,0,.36,.365)];return t%3==0&&r.push(q(.28,.16,.24,$.slate,.1,.74,-.08),q(.2,.08,.02,K($.lime),.1,.78,.05)),t%3==1&&e===`food`&&r.push(J(.1,.12,.26,$.yellow,-.2,.79,0),Y(.07,$.orange,.2,.72,.1)),X(`counter`,...r)}function i1(e,t=0){let n=[];if(e===`fashion`){let e=T_(E_,t);n.push(J(.32,.34,.1,$.slate,0,.05,0),J(.03,.03,.4,$.silver,0,.3,0),J(.1,.26,.42,e,0,.66,0),q(.28,.2,.16,e,0,.95,0),Y(.11,$.cream,0,1.18,0))}else e===`toys`?n.push(q(.6,.3,.6,$.green,0,.15,0),J(.001,.26,.45,$.white,0,.52,0),P_(.18,.3,.18,.8)):e===`sports`?n.push(q(.9,.1,.46,$.tan,0,.36,0),q(.08,.34,.4,$.slate,-.36,.17,0),q(.08,.34,.4,$.slate,.36,.17,0),B_($.red,.1,.41,0)):e===`food`?n.push(J(.06,.08,.5,$.silver,0,.25,0),J(.36,.36,.06,$.white,0,.53,0,14),J(.07,.05,.18,$.yellow,.1,.65,.05),q(.04,.12,.04,$.red,.12,.76,.05)):n.push(J(.3,.24,.34,$.coral,0,.17,0,10),Y(.27,$.forest,0,.54,0),Y(.18,$.green,.12,.68,.06));return X(`decor`,...n)}function a1(e){let t=n1[e];return X(`pillar`,q(.98,.92,.98,t.wall,0,.46,0),q(1,.1,1,t.stripe,0,.7,0),q(.9,.05,.9,t.counterTop,0,.94,0))}function o1(){let e=q(.56,.38,.02,K($.sky),0,.86,.27);return e.name=`screen`,X(`demotv`,q(.6,.4,.5,$.walnut,0,.2,0),q(.74,.56,.5,$.slate,0,.85,0),e,q(.03,.2,.03,$.silver,-.15,1.22,0),q(.03,.2,.03,$.silver,.15,1.22,0))}function s1(){let e=Fh(`SIDE B`,.8,.22,{color:$.yellow,background:$.black});return e.position.set(0,1.25,-.44),X(`booth`,q(.9,.04,.9,$.magenta,0,.02,0),J(.32,.32,.02,K($.cyan),0,.05,0,16),q(.9,1.1,.06,$.navy,0,.55,-.47),e,Oh(.17,.03,$.black,0,.82,-.4),q(.1,.14,.09,$.red,-.17,.76,-.4),q(.1,.14,.09,$.red,.17,.76,-.4))}var c1=50*Math.PI/180,l1={x:0,y:28,w:480,h:304},u1=1.9,d1=12;function f1(e,t,n,r,i){let a=Math.sin(c1),o=u1*Math.cos(c1)+.35*a,s=(t=>Math.max(Math.min(e,17)+1,(o+(t+.35)*a)*n))(Math.min(t,d1)),c=s/n,l=e+1<=s+1e-6,u=o+(t+.35)*a<=c+1e-6,d=l?e/2:Math.max(s/2-.5,Math.min(e+.5-s/2,r)),f=-(t+.35)*a+c/2,p=o-c/2;return{x:d,z:-(u?(o-(t+.35)*a)/2:Math.max(f,Math.min(p,-i*a)))/a,viewW:s,viewH:c}}var p1={down:0,up:Math.PI,right:Math.PI/2,left:-Math.PI/2};function m1(e){return e.mode===`dying`?{pose:`die`,t:e.timer}:e.holding?{pose:`hold`,t:e.timer}:e.search?{pose:`search`,t:e.search.frames}:e.stun>0?{pose:`stun`,t:e.stun}:e.shootPose>0?{pose:`aim`,t:e.timer}:e.walking?{pose:`walk`,t:e.timer}:{pose:`idle`,t:e.timer}}function h1(e){return e.state===`die`?{pose:`die`,t:e.timer*1.4}:e.stun>0?{pose:`stun`,t:e.stun}:e.state===`aim`||e.state===`recover`?{pose:`aim`,t:e.timer}:e.state===`move`?{pose:`walk`,t:e.timer+e.id*9}:{pose:`idle`,t:e.timer+e.id*31}}function g1(e){if(e.kind===`package`)return X(`package`,q(.5,.36,.4,$.tan),q(.52,.38,.09,$.red),q(.09,.38,.42,$.red),Y(.08,$.red,-.08,.23,0),Y(.08,$.red,.08,.23,0));if(e.kind===`powerup`)return gg(e.type);if(e.kind===`joke`){let t=e.item;return t.startsWith(`PET`)?X(`rock`,Y(.22,$.steel),q(.07,.07,.02,$.white,-.07,.07,.2),q(.07,.07,.02,$.white,.07,.07,.2),q(.03,.03,.02,$.black,-.07,.07,.22),q(.03,.03,.02,$.black,.07,.07,.22)):t.startsWith(`MOOD`)?X(`ring`,Q(Oh(.17,.05,$.gold),.4,.2,0),Y(.09,K($.purple),0,.2,.05)):t.startsWith(`1 SHARE`)?X(`share`,q(.5,.34,.03,$.cream),Fh([`1 SHARE`,`-99%`],.44,.28,{color:$.red}).translateZ(.03)):t.startsWith(`PRE`)?X(`guide`,q(.34,.46,.09,$.green),q(.28,.08,.01,$.white,0,.1,.055),q(.03,.46,.1,$.walnut,-.17,0,0)):X(`coupon`,q(.54,.28,.03,$.yellow),Fh(`50% OFF`,.46,.2,{color:$.maroon}).translateZ(.03))}return X(`nothing`)}function _1(){let e=Z(`key`,0,.22,-.17,q(.2,.05,.03,$.gold,0,0,-.04),q(.04,.04,.1,$.gold));return X(`toy`,q(.24,.22,.24,$.cyan,0,.22,0),q(.18,.14,.18,$.silver,0,.42,0),q(.04,.04,.02,K($.red),-.045,.43,.1),q(.04,.04,.02,K($.red),.045,.43,.1),q(.08,.12,.16,$.red,-.08,.06,0),q(.08,.12,.16,$.red,.08,.06,0),e)}var v1=()=>X(`shoe`,q(.3,.07,.16,$.white),q(.22,.13,.15,$.red,-.04,.09,0));function y1(e,t){let n=new Map;e.traverse(e=>{if(!(e instanceof qa))return;let r=e.material,i=n.get(r);i||(i=r.clone(),i.userData={opacity:r.opacity,transparent:r.transparent,depthWrite:r.depthWrite},n.set(r,i),t.push(i)),e.material=i})}var b1=class{scene=new ki;camera=new ls;rect=l1;built=null;room=null;props=new xi;fixtures=[];guards=new Map;moving=new Map;agent=Kh(`agent`);agentShadow=Lh();agentMaterials=b_(this.agent);agentEmissive=this.agentMaterials.map(e=>e.emissive.clone());lights;screens=[];clerk=Kh(`clerk`);pedestal=X(`pedestal`,q(.8,.12,.8,$.walnut,0,.06,0),q(.6,.1,.6,$.gold,0,.16,0));offered=null;held=null;radar=[];pointer;frameTop=X(`target-frame`);constructor(){this.scene.background=new H($.black),this.lights=Rh(this.scene),this.scene.add(this.props,this.agent.root,this.agentShadow,this.clerk.root,this.pedestal),this.pointer=X(`pointer`,J(.26,.001,.36,K($.yellow),0,0,0,4),J(.27,.27,.06,K($.white),0,.21,0,4),q(.14,.2,.14,K($.yellow),0,.33,0)),this.scene.add(this.pointer);for(let e of[-1,1])this.frameTop.add(q(1.02,.05,.07,K($.blue),0,0,e*.5),q(.07,.05,1.02,K($.blue),e*.5,0,0));this.scene.add(this.frameTop);for(let e=0;e<3;e++){let e=Fh(`!`,.5,.6,{color:$.yellow,background:$.maroon,pad:2});e.rotation.x=-c1,e.visible=!1,this.radar.push(e),this.scene.add(e)}}clear(){this.props.traverse(e=>{e instanceof qa&&e.userData.baked&&e.geometry.dispose()});for(let e of this.fixtures)for(let t of e.materials)t.dispose();this.scene.remove(this.props),this.props=new xi,this.scene.add(this.props),this.fixtures=[],this.screens=[];for(let e of this.guards.values())this.scene.remove(e.rig.root,e.shadow);this.guards.clear();for(let e of this.moving.values())this.scene.remove(e);this.moving.clear(),this.offered&&this.scene.remove(this.offered),this.offered=null,this.held&&this.scene.remove(this.held.model),this.held=null}buildRoomShell(e,t,n){let r=X(`shell`),{w:i,d:a}=e;r.add(q(i+8,.1,a+8,$.ink,i/2,-.12,a/2));for(let e=0;e<a;e++)for(let n=0;n<i;n++){let[i,a]=t.floor,o=n+.5,s=e+.5,c=t.pattern===`plank`?e%2==0:t.pattern!==`grid`&&(n+e)%2==0;r.add(q(1,.08,1,c?i:a,o,-.04,s)),t.pattern===`plank`&&r.add(q(.03,.005,1,t.wall,n+e%2*.5,.004,s)),t.pattern===`grid`&&r.add(q(1,.005,.03,i,o,.004,e+.02),q(.03,.005,1,i,n+.02,.004,s)),t.pattern===`dots`&&(n+e*2)%3==0&&r.add(J(.14,.14,.006,t.stripe,o,.003,s,10)),t.pattern===`diamond`&&(n+e)%4==0&&r.add(Q(q(.28,.006,.28,t.stripe,o,.003,s),0,Math.PI/4,0))}r.add(q(i+1,u1,.4,t.wall,i/2,u1/2,-.2),q(i+1,.12,.44,t.stripe,i/2,1.7999999999999998,-.2),q(i+1,.1,.44,t.counter,i/2,.3,-.2));for(let e=.5;e<i;e+=2)r.add(q(.12,1.7,.05,t.stripe,e-.5,u1/2,.02));for(let e of[-.25,i+.25])r.add(q(.5,.75,a+.4,t.wall,e,.375,a/2),q(.52,.08,a+.4,t.stripe,e,.78,a/2));let[o,s]=e.door;for(let[e,n]of[[-.5,o],[s,i+.5]])r.add(q(n-e,.24,.3,t.wall,(e+n)/2,.12,a+.15),q(n-e,.05,.32,t.stripe,(e+n)/2,.26,a+.15));r.add(q(.14,.55,.34,$.gold,o-.07,.27,a+.15),q(.14,.55,.34,$.gold,s+.07,.27,a+.15),q(s-o-.15,.02,.7,$.maroon,(o+s)/2,.012,a-.4),q(s-o-.4,.022,.5,$.red,(o+s)/2,.014,a-.4));let c=Qu(n),l=Fh(c.name,Math.min(8,i-5),.62,{color:f_[c.role],background:$.night,pad:2});l.position.set(i/2,1.32,.05),r.add(l);for(let[e,n]of[1.2,3,i-3,i-1.2].entries())r.add(q(1,.7,.04,$.night,n,1.15,.02),q(.84,.54,.02,[t.stripe,t.counterTop,t.counter][e%3],n,1.15,.05),Y(.13,[$.yellow,$.cyan,$.white,$.pink][e],n,1.15,.05));this.props.add(Ih(r))}build(e,t){this.clear(),this.built=t;let n=Mp(t.id);this.room=n;let r=n.def.theme,i=n1[r],a=i.mood??1;this.lights.sky.intensity=2*a,this.lights.sun.intensity=1.55*a,this.buildRoomShell(n,i,t.id),e.stores[t.id].fixtures.forEach((e,n)=>{let[i,a]=e.cell,o=o=>{let s=t1(r,e.kind,o,n*3+t.id.length);return s.position.set(i+.5,0,a+.5),this.props.add(s),s},s=o(!1),c=o(!0),l=[];y1(s,l),y1(c,l);let u=new Wi().setFromObject(s).max.y;this.fixtures.push({closed:s,opened:c,materials:l,x:i+.5,z:a+.5,height:u,fade:1})});let o=X(`solids`);n.tiles.forEach((e,t)=>{for(let n=0;n<e.length;n++){let i=e[n],a=null;if(i===`C`)a=r1(r,n);else if(i===`D`)a=i1(r,n+t);else if(i===`#`)a=a1(r);else if(i===`L`)a=s1();else if(i===`V`){a=o1(),this.screens.push(a.getObjectByName(`screen`)),a.position.set(n+.5,0,t+.5),this.props.add(a);continue}a&&(a.position.set(n+.5,0,t+.5),o.add(a))}}),this.props.add(Ih(o))}frame(e,t){let n=this.room,r=f1(n.w,n.d,this.rect.w/this.rect.h,e.agent.x,e.agent.z);Cg(this.camera,r.x+t.x,0,r.z-t.y,c1,r.viewW,r.viewH)}get view(){return{scene:this.scene,camera:this.camera,rect:this.rect}}mover(e,t){let n=this.moving.get(e);return n||(n=t(),this.moving.set(e,n),this.scene.add(n)),n.visible=!0,n}hides(e,t,n,r){if(n>e.z-.35||Math.abs(t-e.x)>.72)return!1;let i=Math.sin(c1),a=Math.cos(c1);return e.height*a-(e.z-.4)*i>-n*i+r*a*.25}sync(e,t,n){let r=e.store;if(!r)return;this.built!==r&&this.build(e,r),this.frame(r,n);let i=e.frame,a=r.agent,o=e.stores[r.id],{pose:s,t:c}=m1(a);Zh(this.agent,s,c),this.agent.root.position.set(a.x,0,a.z);let l=(a.holding?0:p1[a.dir])-this.agent.root.rotation.y;l=Math.atan2(Math.sin(l),Math.cos(l)),this.agent.root.rotation.y+=l*(1-.45**Math.max(1,t)),this.agent.root.visible=!(a.invuln>0&&a.mode===`normal`&&!a.holding&&Math.floor(i/4)%2==0),this.agentShadow.position.set(a.x,.015,a.z);let u=e.player.powers.star;x_(this.agentMaterials,this.agentEmissive,u>0&&Math.floor(i/4)%2==0?[8947712,34952,8913032][Math.floor(i/8)%3]:null),this.syncHeld(a,i),this.syncGuards(r,i);let d=a.search?{fixture:a.search.fixture}:a.mode===`normal`?up(e,r):null,f=0;this.fixtures.forEach((n,s)=>{let c=o.fixtures[s];n.closed.visible=!c.opened,n.opened.visible=c.opened;let l=n.closed.getObjectByName(`toys`);l&&(l.visible=!c.toysReleased);let u=this.hides(n,a.x,a.z,1.4)||r.guards.some(e=>this.hides(n,e.x,e.z,1.4));if(d&&d.fixture!==s){let e=this.fixtures[d.fixture];u||=n.height>1.2&&this.hides(n,e.x,e.z,e.height)}let p=u?d?.fixture===s?.3:.18:1;n.fade+=(p-n.fade)*Math.min(1,.25*Math.max(1,t));for(let e of n.materials){let t=e.userData,r=n.fade<.98;e.transparent=t.transparent||r,e.opacity=t.opacity*(r?n.fade:1),e.depthWrite=!r&&t.depthWrite}if(e.player.powers.radar&&!c.opened&&c.content.kind===`package`&&f<this.radar.length){let e=this.radar[f++];e.visible=i%30<22,e.position.set(n.x,n.height+.55+Math.sin(i*.1)*.06,n.z)}});for(let e=f;e<this.radar.length;e++)this.radar[e].visible=!1;if(this.frameTop.visible=!!d,d){let e=this.fixtures[d.fixture];this.frameTop.position.set(e.x,e.z>a.z+.5?.05:e.height+.05,e.z)}if(this.pointer.visible=!!d&&!a.search&&!(e.player.powers.radar&&o.fixtures[d.fixture].content.kind===`package`),d){let e=this.fixtures[d.fixture],t=e.z>a.z+.5,n=Math.abs(Math.sin(i*.12))*.14;this.pointer.position.set(e.x,(t?e.height-.05:e.height+.42)+n,t?e.z+.6:e.z),this.pointer.rotation.y=i*.06}if(this.syncMovers(r,i),this.syncCave(e,r,i),r.cave&&r.cave.phase!==`done`)this.lights.sky.intensity=1.35,this.lights.sun.intensity=1;else{let e=n1[this.room.def.theme].mood??1;this.lights.sky.intensity=2*e,this.lights.sun.intensity=1.55*e}}syncHeld(e,t){let n=e.holding?JSON.stringify(e.holding):``;this.held&&this.held.key!==n&&(this.scene.remove(this.held.model),this.held=null),e.holding&&!this.held&&e.holding.kind!==`nothing`&&e.holding.kind!==`trap`&&(this.held={key:n,model:g1(e.holding)},this.scene.add(this.held.model)),this.held&&this.held.model.position.set(e.x,2.05+Math.sin(t*.08)*.04,e.z)}syncGuards(e,t){let n=new Set;for(let r of e.guards){n.add(r.id);let e=this.guards.get(r.id);if(!e){let t=Lh();if(e=r.type===`spy`?{kind:`spy`,rig:Kh(`spy`),shadow:t}:{kind:`bot`,rig:$h(),shadow:t},this.guards.set(r.id,e),(n1[this.room.def.theme].mood??1)<1){let e=Ah(.42,.56,K($.coral,.85));e.name=`ring`,t.add(e)}this.scene.add(e.rig.root,t)}if(e.kind===`spy`){let{pose:t,t:n}=h1(r);Zh(e.rig,t,n)}else eg(e.rig,r.state===`die`?`die`:r.flash>0?`hit`:r.stun>0?`idle`:`patrol`,r.state===`die`?r.timer:t);if(e.rig.root.position.set(r.x,0,r.z),e.rig.root.rotation.y=p1[r.dir],e.rig.root.visible=!(r.state===`die`&&r.timer>14&&t%4<2),e.shadow.position.set(r.x,.015,r.z),r.stun>0)for(let e=0;e<3;e++){let n=this.mover(`star-${r.id}-${e}`,()=>X(`star`,q(.11,.11,.11,K($.yellow)))),i=t*.12+e*Math.PI*2/3;n.position.set(r.x+Math.cos(i)*.34,1.8,r.z+Math.sin(i)*.34),n.rotation.set(i,i,0)}}for(let[e,t]of this.guards)n.has(e)||(this.scene.remove(t.rig.root,t.shadow),this.guards.delete(e))}syncMovers(e,t){let n=new Set,r=(e,t)=>(n.add(e),this.mover(e,t));for(let t of e.guards)if(t.stun>0)for(let e=0;e<3;e++)n.add(`star-${t.id}-${e}`);for(let n of e.bullets){let e=r(`b${n.id}`,()=>n.owner===`shoe`?v1():vg(n.owner===`spy`));e.position.set(n.x,n.owner===`shoe`?1.1+Math.sin(n.life/90*Math.PI)*.7:.88,n.z),e.rotation.y=Math.atan2(-n.vz,n.vx),n.owner===`shoe`&&(e.rotation.z=t*.3)}for(let n of e.toys){let e=r(`t${n.id}`,_1);e.scale.setScalar(1.35),e.position.set(n.x,Math.abs(Math.sin(t*.35+n.id))*.07,n.z),e.rotation.set(0,p1[n.dir],Math.sin(t*.35+n.id)*.12);let i=e.getObjectByName(`key`);i&&(i.rotation.z=t*.2),e.visible=n.life>100||t%10<6}for(let n of e.items){let e=r(`i${n.id}`,()=>gg(n.type));e.position.set(n.x,.45+Math.sin(t*.08)*.08,n.z),e.rotation.y=Math.sin(t*.04)*.5}e.smoke.forEach((e,t)=>{for(let n=0;n<6;n++){let i=r(`s${t}-${n}-${e.x}`,()=>X(`smoke`,Y(.34,wh($.pearl,{opacity:.6})))),a=1-e.frames/90,o=n/6*Math.PI*2+a;i.position.set(e.x+Math.cos(o)*(.2+a*.9),.5+a*.9+n%2*.25,e.z+Math.sin(o)*(.2+a*.7)),i.scale.setScalar(Math.max(.05,e.frames/90*(.7+a)))}});for(let[e,t]of this.moving)n.has(e)||(this.scene.remove(t),this.moving.delete(e))}syncCave(e,t,n){let r=t.cave,i=this.room.def.cave,a=!!r&&!!i&&r.phase!==`done`;this.clerk.root.visible=a,this.pedestal.visible=a,this.screens.forEach((e,t)=>{e.material=K(a?Math.floor(n/5+t*3)%3==0?$.white:Math.floor(n/11+t)%2?$.orange:$.coral:Math.floor(n/50+t)%2?$.sky:$.lime)}),this.offered&&(this.offered.visible=!1),a&&(Zh(this.clerk,`idle`,n),this.clerk.root.position.set(i.clerk[0],0,i.clerk[1]),this.pedestal.position.set(i.pedestal[0],0,i.pedestal[1]),r.phase===`offer`&&(this.offered||(this.offered=g1({kind:`joke`,item:r.item}),this.scene.add(this.offered)),this.offered.visible=!0,this.offered.position.set(i.pedestal[0],.7+Math.sin(e.frame*.08)*.1,i.pedestal[1]),this.offered.rotation.y=Math.sin(e.frame*.03)*.6))}},x1=[`up`,`up`,`down`,`down`,`left`,`right`,`left`,`right`,`b`,`a`];function S1(e,t){for(e.push(t);e.length>x1.length;)e.shift();return e.length===x1.length&&x1.every((t,n)=>e[n]===t)}function C1(e){return{seed:e,rng:Bu(e),frame:0,screen:`title`,overlay:null,scene:`mall`,title:{t:0,history:[],blackFriday:!1},player:qm(),loop:1,blackFriday:!1,mall:Um(Bu(e^24301)),store:null,stores:Km(Bu(e^24301),!1),levelFrames:0,alarm:!1,paIn:pe,lastPa:-1,fade:null,banner:null,bannerQueue:[],bubbles:[],popups:[],selfie:null,visited:{},eggDone:!1,photoDone:!1,continueT:0,overT:0,clear:null,highScore:0,events:[]}}function w1(e,t=!1){e.player=qm(),e.loop=1,e.blackFriday=t,e.visited={},e.eggDone=!1,e.photoDone=!1,e.lastPa=-1,e.screen=`play`,Jm(e)}function T1(e){e.stores=Km(e.rng,!1),e.mall=Um(e.rng),e.alarm=!1,yd(e),e.selfie=null,e.clear=null,e.screen=`title`,e.title={t:0,history:[],blackFriday:!1},e.blackFriday=!1,e.overlay=null,e.store=null,e.scene=`mall`,e.fade=null}function E1(e,t){e.title.t++;for(let n of He)n!==`start`&&t.pressed[n]&&S1(e.title.history,n)&&!e.title.blackFriday&&(e.title.blackFriday=!0,G(e,`konami`));t.pressed.start&&(G(e,`powerup`),w1(e,e.title.blackFriday))}var D1=e=>{let t=e.mall.agent.mode;return e.scene===`mall`&&(t===`zip`||t===`drop`||t===`land`||t===`selfie`)},O1=e=>e.scene===`store`&&e.store?e.store.agent.mode===`dying`:e.mall.agent.mode===`dying`;function k1(e){e.levelFrames++,!e.alarm&&e.levelFrames>=If(e.loop)&&(e.alarm=!0,hd(e,tt.alarm,`alarm`,200),G(e,`buzzer`)),--e.paIn<=0&&(e.lastPa=qu(e.rng,dt.length,e.lastPa),hd(e,dt[e.lastPa],`pa`,260),G(e,`chime`),e.paIn=pe)}function A1(e,t){if(e.overlay)(t.pressed.start||e.overlay===`map`&&t.pressed.select)&&(e.overlay=null,G(e,`pause`));else{if(e.fade){if(e.fade.t++,e.fade.t>=22)e.fade=null;else if(e.fade.t<10)return}t.pressed.start&&!(D1(e)&&e.mall.agent.mode===`selfie`)?(e.overlay=`pause`,G(e,`pause`)):t.pressed.select&&!D1(e)&&!O1(e)?(e.overlay=`map`,G(e,`pause`)):(vd(e),e.scene===`store`&&e.store?Bp(e,t):Wm(e,t),e.screen===`play`&&(D1(e)||(O1(e)||k1(e),jd(e)),nh(e)))}}function j1(e,t){switch(e.frame++,e.screen){case`title`:E1(e,t);break;case`play`:A1(e,t);break;case`levelclear`:$m(e,t);break;case`continue`:ah(e,t);break;case`gameover`:lh(e,t)&&T1(e)}}var M1={flickerFrames:60,presentsAt:108,endAt:186},N1=[`#ff4d5e`,`#ff9a3c`,`#ffe14d`,`#7ee05a`,`#43d6e8`,`#4d7dff`,`#a461ff`,`#ff62c0`];function P1(e,t){return e>=M1.flickerFrames||(e+t)%2==0}function F1(e,t,n,r,i,a){let o=6*i,s=Math.round(n-(t.length*o-i)/2);Array.from(t).forEach((t,n)=>{let c=a(n);c&&ph(fh[t]??fh[` `]).forEach((t,n)=>{for(let a=0;a<5;a++)t&1<<4-a&&(e.fillStyle=`#2a1650`,e.fillRect(s+a*i+Math.ceil(i/3),r+n*i+Math.ceil(i/3),i,i),e.fillStyle=c,e.fillRect(s+a*i,r+n*i,i,i))}),s+=o})}function I1(e={}){let t=(e.name??`FLICKERSOFT`).toUpperCase(),n=(e.presents??`PRESENTS`).toUpperCase(),r=0,i=!1;return{get frame(){return r},get done(){return i},update(e){return i?[]:e?(i=!0,[]):(r++,r>=M1.endAt&&(i=!0),r===M1.flickerFrames?[`jingle`]:[])},draw(e,i,a){e.fillStyle=`#000`,e.fillRect(0,0,i,a);let o=Math.max(1,Math.floor(i*.86/(t.length*6))),s=Math.round(a/2-7*o/2-o*3);if(F1(e,t,i/2,s,o,e=>P1(r,e)?N1[e%N1.length]:null),r>=M1.flickerFrames){let n=Math.min(1,(r-M1.flickerFrames)/14),a=(t.length*6-1)*o*n,c=s+9*o;e.fillStyle=`#fff`,e.fillRect(Math.round(i/2-a/2),c,Math.round(a),Math.max(1,Math.round(o/1.5)))}if(r>=M1.presentsAt){let t=Math.max(1,Math.round(o/2));F1(e,n,i/2,s+13*o,t,()=>`#d8d6e8`)}}}}var L1=[{freq:523.25,at:0,length:.09},{freq:659.25,at:.09,length:.09},{freq:783.99,at:.18,length:.09},{freq:698.46,at:.27,length:.09},{freq:880,at:.36,length:.09},{freq:1046.5,at:.48,length:.45}];function R1(e,t){let n=e.currentTime+.01;for(let r of[{mul:1,type:`square`,vol:.12},{mul:.5,type:`triangle`,vol:.2}])for(let i of L1){let a=e.createOscillator(),o=e.createGain();a.type=r.type,a.frequency.value=i.freq*r.mul,o.gain.setValueAtTime(r.vol,n+i.at),o.gain.exponentialRampToValueAtTime(.001,n+i.at+i.length),a.connect(o).connect(t),a.start(n+i.at),a.stop(n+i.at+i.length+.02)}}var z1=[`..HHHH..`,`.HHHHHH.`,`HHHSSSHH`,`HHSESEH.`,`.HSSSSS.`,`..SSMS..`,`.RRCCRR.`,`RRRCCRRR`],B1={H:`#3a2018`,S:`#f2c39a`,E:`#120c24`,M:`#8f1230`,R:`#e0243a`,C:`#e9d8b4`},V1=[`VV....VV`,`VVV..VVV`,`VVVVVVVV`,`.VVYYVV.`,`.VVVVVV.`,`.VVYYVV.`,`.VVVVVV.`],H1=[`..GGGG..`,`.G....G.`,`G..GG..G`,`G.G.WG.G`,`G.G..G.G`,`G..GG..G`,`.G....G.`,`..GGGG..`];function U1(e,t,n,r,i,a,o=0){let s=[[[0,`#3b2a78`],[1,`#ff8f6b`]],[[0,`#1c2f78`],[1,`#4fe0e8`]],[[0,`#52306e`],[1,`#ff62c0`]],[[0,`#1d6048`],[1,`#ffd23f`]]];e.gradient(t,n,r,i,s[o%s.length]),e.clip(t,n,r,i,()=>{let o=Math.max(1,Math.floor(Math.min(r/40,i/34))),s=Math.round(t+r/2),c=n+i,l=(t,n,r,i,a)=>e.rect(s+t*o,c-n*o,r*o,i*o,a);for(let e=0;e<9;e++)l(-26+e*6,12+e*7%5*2,5,14+e*7%5*2,`rgba(18,12,36,0.45)`);l(-13,12,26,12,`#e0243a`),l(-15,8,30,8,`#e0243a`),l(-4,12,8,12,`#e9d8b4`),l(-8,13,4,7,`#8f1230`),l(4,13,4,7,`#8f1230`),l(-3,15,6,4,`#c98a62`),l(-8,28,16,14,`#f2c39a`),l(-9,31,18,5,`#2a1812`),l(-10,29,4,11,`#2a1812`),l(6,29,4,8,`#2a1812`),l(-6,27,9,2,`#2a1812`),a===`cool`?(l(-7,23,14,3,`#120c24`),l(-5,22,3,1,`#4fe0e8`)):(l(-5,23,2,2,`#120c24`),a===`wink`?l(2,22,4,1,`#120c24`):l(3,23,2,2,`#120c24`)),l(-3,18,6,1,`#8f1230`),a!==`cool`&&(l(-4,19,1,1,`#8f1230`),l(3,19,1,1,`#8f1230`)),a===`peace`&&(l(11,17,2,8,`#f2c39a`),l(15,17,2,8,`#f2c39a`),l(11,11,6,5,`#f2c39a`),l(11,7,6,7,`#e0243a`))})}var W1={package:`#e0243a`,cleared:`#6d6b80`,shop:`#2f6bff`,closed:`#120c24`};function G1(e,t){let n=Zu.find(e=>e.id===t);return n.role===`closed`?`closed`:n.role===`shop`?`shop`:e.stores[t].cleared?`cleared`:`package`}function K1(e,n,r,i){let a=e=>Math.round(r.x+e/48*r.w),o=r.h/6,s=e=>Math.round(r.y+r.h-e/3*o-2),c=Math.max(5,Math.floor(o*.62));for(let n=0;n<=5;n++)e.rect(r.x,s(n*3),r.w,2,`#a4a2b4`),e.text(t[n],r.x-4,s(n*3)-9,{align:`right`,color:`#ffd23f`});for(let t of Yu)for(let n=0;n<=14;n++){let r=n/14;e.rect(a(t.xb+(t.xt-t.xb)*r)-1,s((t.bottom+(t.top-t.bottom)*r)*3)-1,3,2,`#9be15d`)}let l=n.player.powers.radar;for(let t of Zu){let o=G1(n,t.id),u=Math.round(Xu/48*r.w)-2,d=a(t.x)-Math.floor(u/2),f=s(t.floor*3)-c,p=n.scene===`store`&&n.store?.id===t.id,m=i.highlight===t.id&&n.frame%30<18;e.panel(d,f,u,c,m?`#ffd23f`:W1[o],o===`closed`?`#6d6b80`:`#f6f1e4`,1),i.names&&e.text(_t[t.id],d+Math.ceil(u/2),f+Math.floor((c-7)/2),{align:`center`,color:o===`closed`?`#6d6b80`:`#fff`}),l&&o===`package`&&n.frame%30<20&&e.text(`!`,d+u-3,f-(i.names?9:6),{size:i.names?2:1,color:`#ffd23f`}),p&&n.frame%30<18&&e.panel(d-2,f-2,u+4,c+4,`#fff`,`#ffd23f`,2)}for(let t of Ju){let r=a(t.x),c=s(t.top*3)-o+2;e.rect(r-5,c,1,s(t.bottom*3)-c,`#4fe0e8`),e.rect(r+5,c,1,s(t.bottom*3)-c,`#4fe0e8`);let l=Hd(n.mall,t.id),u=Math.max(5,Math.floor(o*.7));e.panel(r-5,s(l.y)-u,11,u,`#ffd23f`,`#120c24`,1),i.names&&e.text(t.id,r,c-9,{align:`center`,color:`#4fe0e8`})}let u=a(rd.x),d=s(0);if(e.rect(u-8,d-8,16,5,`#e9d8b4`),e.rect(u-5,d-11,9,3,`#e9d8b4`),e.rect(u-7,d-6,13,1,`#7a4a2b`),e.rect(u-6,d-3,3,3,`#fff`),e.rect(u+3,d-3,3,3,`#fff`),n.scene===`mall`&&n.frame%24<15){let t=n.mall.agent,r=a(t.x),i=s(Math.max(0,t.y));e.panel(r-4,i-10,8,10,`#ff4d6d`,`#fff`,2)}}function q1(e,t,n,r,i=357){return{x:Math.round(Math.max(4,Math.min(476-n,e))),y:Math.round(Math.max(31,Math.min(i-r,t))),w:n,h:r}}function J1(e,t,n,r){let i=vh(n)+12;return q1(e-i/2,t-23,i,17,r)}function Y1(e,t){let n=t.anchor,r=e.mall;switch(n.kind){case`point`:return n;case`agent`:return e.scene===`store`&&e.store?{x:e.store.agent.x,y:1.75,z:e.store.agent.z}:{x:r.agent.x,y:r.agent.y+1.75,z:0};case`spy`:{let e=r.spies.find(e=>e.id===n.id);return e?{x:e.x,y:e.y+1.8,z:0}:null}case`walker`:{let e=r.walkers[n.index];return{x:e.x,y:e.floor*3+1.75,z:-.12}}case`cop`:return{x:r.cop.x,y:r.cop.floor*3+2,z:-.15};case`guard`:{let t=e.store?.guards.find(e=>e.id===n.id);return t?{x:t.x,y:t.type===`bot`?1.55:1.75,z:t.z}:null}}}function X1(e,t,n,r){e.panel(t.x,t.y,t.w,t.h,`#fffdf4`,`#120c24`,2);let i=Math.round(Math.max(t.x+6,Math.min(t.x+t.w-8,n)));e.rect(i-3,t.y+t.h,7,2,`#120c24`),e.rect(i-1,t.y+t.h-2,3,4,`#fffdf4`),e.rect(i-1,t.y+t.h+2,3,2,`#120c24`),e.text(r,t.x+6,t.y+5,{color:`#120c24`,shadow:!1})}function Z1(e,t,n){let r=t.scene===`store`?330:357,i=[];for(let a of t.bubbles){if(a.delay>0||a.scene!==t.scene)continue;let o=Y1(t,a);if(!o)continue;let s=Tg(n,o.x,o.y,o.z);if(s.x<-30||s.x>510||s.y<-12||s.y>400)continue;let c=J1(s.x,s.y,a.text,r);for(let e of i)c.x<e.x+e.w&&c.x+c.w>e.x&&c.y<e.y+e.h+3&&c.y+c.h+3>e.y&&(c.y=e.y-c.h-4>=31?e.y-c.h-4:e.y+e.h+4);i.push(c),X1(e,c,s.x,a.text)}}function Q1(e,t,n){for(let r of t.popups){if(r.scene!==t.scene)continue;let i=Tg(n,r.x,r.y,r.z),a=vh(r.text),o=q1(i.x-a/2,i.y-r.age*.45,a,9);r.age>45&&r.age%6<3||e.text(r.text,o.x,o.y,{color:r.text.startsWith(`-`)?`#ff4d6d`:`#ffd23f`})}}var $1={info:{fill:`#1b1446`,border:`#4fe0e8`,text:`#f6f1e4`},good:{fill:`#14432f`,border:`#9be15d`,text:`#ffd23f`},bad:{fill:`#4a0f24`,border:`#ff4d6d`,text:`#f6f1e4`},alarm:{fill:`#8f1230`,border:`#ffd23f`,text:`#ffffff`},pa:{fill:`#120c24`,border:`#e23fa8`,text:`#ffd9f0`}};function e0(e,t=!1){let n=Math.max(...e.lines.map(e=>vh(e,2)))+24,r=e.lines.length*18+8,i=t?332-r-4:36;return{x:Math.round((480-n)/2),y:i,w:n,h:r}}function t0(e,t){let n=t.banner;if(!n)return;let r=$1[n.tone],i=e0(n,t.scene===`store`&&t.store!==null&&t.store.agent.z<5),a=Math.max(0,6-n.age)*4;if(n.frames-n.age<12&&n.age%4<2)return;let o=n.tone===`alarm`&&n.age%24<12;e.panel(i.x,i.y-a,i.w,i.h,o?`#e0243a`:r.fill,r.border,2,.94),n.lines.forEach((t,n)=>e.text(t,240,i.y-a+6+n*18,{size:2,color:r.text,align:`center`}))}function n0(t,n,r){let i=n.store,a=i.agent;t.rect(0,332,480,28,`#0d0820`),t.rect(0,332,480,1,`#4fe0e8`);let o=Qu(i.id).name;t.text(o,8,343,{color:`#ffd23f`});let s=a.mode===`normal`&&!a.search?up(n,i):null;if(a.search){let e=a.search.frames/a.search.total;t.text(rt.searching,190,339,{size:2,color:`#f6f1e4`}),t.panel(330,339,140,14,`#3c3a4a`,`#f6f1e4`,2),t.rect(332,341,Math.round(136*e),10,`#9be15d`);let n=Tg(r,a.x,2.05,a.z),i=q1(n.x-25,n.y-8,50,9,330);t.panel(i.x,i.y,i.w,i.h,`#120c24`,`#fff`,2),t.rect(i.x+2,i.y+2,Math.round((i.w-4)*e),i.h-4,`#9be15d`)}else s?n.frame%50<38&&t.text(rt.search,300,339,{size:2,color:`#9be15d`,align:`center`}):i.age<e(6)&&t.text(rt.exit,300,343,{color:`#a4a2b4`,align:`center`});let c=i.cave;if(c&&c.phase===`talk`){let e=Math.floor(c.timer/3);t.panel(70,268,340,56,`#000`,`#f6f1e4`,3);let n=e;ct.forEach((e,r)=>{t.text(e.slice(0,Math.max(0,n)),240-vh(e,2)/2,280+r*20,{size:2}),n-=e.length})}}function r0(e,t,n,r,i=!0){let{x:a,y:o,w:s,h:c}=r;e.panel(a-2,o-2,s+4,c+4,`#f6f1e4`,`#120c24`,2),e.rect(a,o,s,24,`#e23fa8`),e.text(ht.app,a+10,o+5,{size:2,color:`#fff`}),e.text(ht.handle,a+s-8,o+9,{align:`right`,color:`#ffe0f2`});let l=c-104;U1(e,a+8,o+30,s-16,l,`peace`,t.comment.length);let u=o+36+l;t.caption.forEach((t,n)=>e.text(t,a+s/2,u+n*17,{size:2,color:`#120c24`,align:`center`,shadow:!1}));let d=Math.floor(n**1.75*1.9);e.text(`♥ ${d.toLocaleString(`en-US`)} ${ht.likes}`,a+10,u+38,{color:`#e0243a`,shadow:!1}),e.rect(a+8,u+49,s-16,1,`#cdae7e`),n>30&&e.text(t.comment,a+10,u+54,{color:`#3b2a78`,shadow:!1}),i&&n>40&&n%40<28&&e.text(ht.skip,a+s-10,u+38,{align:`right`,color:`#6d6b80`,shadow:!1})}function i0(e,t){if(!t.selfie)return;let n=Math.min(t.mall.agent.timer,Wp),r=Math.max(0,10-n)*22;r0(e,t.selfie,n,{x:218+r,y:44,w:256,h:268})}var a0=(e,t)=>Tg(t,e.mall.agent.x,e.mall.agent.y+1,0).x>240;function o0(e,n,r){let i=n.mall.kioskPanel;if(!i||n.scene!==`mall`)return;let a={x:a0(n,r)?8:246,y:33,w:226,h:138};if(e.panel(a.x,a.y,a.w,a.h,`#10303a`,`#a8dcc4`,3,.95),e.text(gt.kioskTitle,a.x+a.w/2,a.y+8,{align:`center`,color:`#a8dcc4`}),K1(e,n,{x:a.x+18,y:a.y+20,w:a.w-28,h:82},{names:!1,highlight:i.store}),i.store){let n=Qu(i.store);e.text(gt.kioskNext,a.x+a.w/2,a.y+109,{align:`center`,color:`#f6f1e4`}),e.text(`${n.name} ${t[n.floor]}`,a.x+a.w/2,a.y+122,{align:`center`,color:`#ffd23f`})}else e.text(gt.kioskDone,a.x+a.w/2,a.y+115,{align:`center`,color:`#ffd23f`})}function s0(t,n,r){let i=n.mall.photo;if(i<=0)return;let a=e(3.5)-i,o=Math.max(0,14-a)*12+Math.max(0,14-i)*12,s=a0(n,r)?10-o:414+o;t.panel(s,36,56,192,`#f6f1e4`,`#120c24`,2),[`smile`,`wink`,`cool`,`peace`].forEach((e,n)=>{a>8+n*12?U1(t,s+5,41+n*46,46,43,e,n):t.rect(s+5,41+n*46,46,43,`#3c3a4a`)})}function c0(e,t){if(!t.fade)return;let n=Math.max(0,1-t.fade.t/22);e.rect(0,28,480,332,`#000`,n)}function l0(e,t,n){if(n<=0)return;let r=vh(t,2)+20;e.panel(480-r-10,84,r,24,`#000`,`#9be15d`,2,.92),e.text(t,480-r,89,{size:2,color:`#9be15d`})}var u0=class{ctx;constructor(e){this.ctx=e}clear(){this.ctx.clearRect(0,0,480,360)}rect(e,t,n,r,i,a=1){let o=this.ctx;a!==1&&(o.globalAlpha=a),o.fillStyle=i,o.fillRect(e,t,n,r),a!==1&&(o.globalAlpha=1)}panel(e,t,n,r,i,a,o=2,s=1){this.rect(e,t,n,r,a,s),this.rect(e+o,t+o,n-o*2,r-o*2,i,s)}gradient(e,t,n,r,i){let a=this.ctx.createLinearGradient(0,t,0,t+r);for(let[e,t]of i)a.addColorStop(e,t);this.ctx.fillStyle=a,this.ctx.fillRect(e,t,n,r)}glyphs(e,t,n,r,i,a){let o=this.ctx;o.fillStyle=i;let s=i,c=t;for(let t of e){let e=_h(t);for(let t=0;t<7;t++){let l=e[t];if(!l)continue;let u=a&&t>=4?a:i;u!==s&&(o.fillStyle=u,s=u);let d=-1;for(let e=0;e<=5;e++){let i=e<5&&!!(l&16>>e);i&&d<0&&(d=e),!i&&d>=0&&(o.fillRect(c+d*r,n+t*r,(e-d)*r,r),d=-1)}}c+=gh*r}}text(e,t,n,r={}){let i=r.size??1,a=vh(e,i),o=r.align===`center`?Math.round(t-a/2):r.align===`right`?t-a:t;if(r.shadow!==!1){let t=Math.max(1,Math.round(i/2));this.glyphs(e,o+t,n+t,i,r.shadow??`rgba(8,4,20,0.9)`)}return this.glyphs(e,o,n,i,r.color??`#fff`,r.lower),a}sprite(e,t,n,r,i){e.forEach((e,a)=>{for(let o=0;o<e.length;o++){let s=i[e[o]];s&&this.rect(t+o*r,n+a*r,r,r,s)}})}clip(e,t,n,r,i){let a=this.ctx;a.save(),a.beginPath(),a.rect(e,t,n,r),a.clip(),i(),a.restore()}},d0={x:0,y:188,w:480,h:114},f0=[[0,`#07041a`],[.55,`#241657`],[1,`#7a3f8f`]];function p0(e,t){let n=t.title.t;e.gradient(0,0,480,d0.y,f0);let r=d0.y+d0.h;e.gradient(0,r,480,360-r,[[0,`#241657`],[1,`#07041a`]]);for(let t=0;t<70;t++){let r=(t*137+23)%480,i=(t*89+7)%170;(n+t*23)%120>12&&e.rect(r,i,t%9==0?2:1,t%9==0?2:1,t%5?`#d2d0dc`:`#ffd23f`)}for(let t=-14;t<=14;t+=2){let n=Math.floor(Math.sqrt(196-t*t)/2)*2;e.rect(420-n,40+t,n*2,2,`#f6f1e4`)}e.rect(424,32,6,4,`#e9d8b4`),e.rect(411,43,4,4,`#e9d8b4`);let i=(t,n,r,i)=>{e.text(t,245,n+5,{size:8,align:`center`,color:`#e23fa8`,shadow:!1}),e.text(t,242,n+2,{size:8,align:`center`,color:`#120c24`,shadow:!1}),e.text(t,240,n,{size:8,align:`center`,color:r,lower:i,shadow:!1})};if(i(Qe.logoTop,14,`#ffe46b`,`#ff7a2c`),i(Qe.logoBottom,76,`#8ff6ff`,`#2f6bff`),e.text(Qe.subtitle,240,142,{size:2,align:`center`,color:`#f6f1e4`}),e.text(Qe.credit,240,162,{align:`center`,color:`#b4a2e6`}),e.text(`${Qe.highScore} ${String(t.highScore).padStart(6,`0`)}`,240,174,{align:`center`,color:`#ffd23f`}),e.rect(0,d0.y-2,480,2,`#4fe0e8`),e.rect(0,r,480,2,`#e23fa8`),n%60<40&&e.text(Qe.pressStart,240,314,{size:2,align:`center`}),e.text(Qe.hint,240,342,{align:`center`,color:`#a4a2b4`}),t.title.blackFriday){let t=n%20<10;e.panel(70,205,340,78,t?`#e0243a`:`#120c24`,`#ffd23f`,3,.96),e.text(Qe.blackFriday,240,219,{size:4,align:`center`,color:t?`#fff`:`#ffd23f`}),e.text(Qe.discount,240,258,{size:2,align:`center`,color:t?`#ffd23f`:`#fff`})}}function m0(e,t){e.rect(0,0,480,360,`#0d0820`);for(let t=0;t<480;t+=24)e.rect(t,38,1,240,`#1b1446`);for(let t=38;t<280;t+=24)e.rect(0,t,480,1,`#1b1446`);e.panel(4,4,472,352,`rgba(0,0,0,0)`,`rgba(0,0,0,0)`,0),e.text(gt.title,240,11,{size:3,align:`center`,color:`#ffd23f`,lower:`#ff7a2c`}),K1(e,t,{x:34,y:50,w:434,h:222},{names:!0});let n=(t,n,r,i,a)=>{e.panel(t,n,14,9,r,i,1),e.text(a,t+20,n+1)};n(34,282,W1.package,`#f6f1e4`,gt.package),n(142,282,W1.cleared,`#f6f1e4`,gt.cleared),n(250,282,W1.shop,`#f6f1e4`,gt.shop),n(364,282,W1.closed,`#6d6b80`,gt.closed),n(34,296,`#ff4d6d`,`#fff`,gt.you),n(142,296,`#e9d8b4`,`#7a4a2b`,gt.car),t.player.powers.radar&&e.text(`! RADAR`,270,297,{color:`#ffd23f`});let r=t.player.inventory.length?t.player.inventory.join(`, `):gt.noItems;bh(`${gt.items} ${r}`,70).slice(0,3).forEach((t,n)=>e.text(t,34,313+n*11,{color:`#a8dcc4`})),e.text(gt.close,466,348,{align:`right`,color:`#a4a2b4`})}function h0(e,t){e.rect(0,28,480,332,`#05030f`,.66),t.frame%50<34&&e.text(vt.pause,240,150,{size:6,align:`center`,color:`#ffe46b`,lower:`#ff7a2c`}),e.text(vt.resume,240,214,{align:`center`,color:`#d2d0dc`})}function g0(e,t){e.rect(0,28,480,332,`#05030f`,.9);let n=ih(t.continueT);e.text(bt.title,240,62,{size:5,align:`center`,color:`#ffd23f`});let r=t.continueT%60<8?14:13;e.text(String(t.continueT>=rh?0:n),241,130,{size:r,align:`center`,color:n<=3?`#ff2e46`:`#f6f1e4`}),e.text(bt.left(t.player.continues),240,260,{size:2,align:`center`,color:`#8fc8ff`}),t.frame%40<28&&e.text(bt.press,240,300,{size:2,align:`center`})}function _0(e,t){let n=t.overT;if(n<sh){let t=Math.max(0,Math.min(1,(n-70)/230)),r=Math.round(332*t);for(let t=r;t>-14;t-=14){let n=28+Math.max(0,t-14),r=28+t-n;r<=0||(e.rect(0,n,480,r,`#7d7b92`),e.rect(0,n,480,Math.min(3,r),`#b8b6c8`),e.rect(0,n+r-2,480,2,`#3c3a4a`))}r>6&&e.rect(0,28+r-6,480,6,`#2a2836`);let i=Math.floor((n-20)/4);i>0&&(e.panel(50,144,380,66,`#120c24`,`#ffd23f`,3),xt.typewriter.forEach((t,n)=>{let r=t.slice(0,Math.max(0,i));e.text(r,240-(t.length*12-2)/2,156+n*26,{size:2}),i-=t.length}))}else e.rect(0,28,480,332,`#05030f`),e.text(xt.title,240,110,{size:6,align:`center`,color:`#ff4d6d`,lower:`#8f1230`}),e.text(`${xt.score} ${String(t.player.score).padStart(6,`0`)}`,240,190,{size:2,align:`center`}),e.text(`${xt.highScore} ${String(t.highScore).padStart(6,`0`)}`,240,220,{size:2,align:`center`,color:`#ffd23f`})}function v0(e,t){let n=t.clear,r=22-Math.max(0,18-n.t)*20;e.panel(44,r,392,312,`#efe6cf`,`#4a2c1d`,2),e.text(Ct.masthead,240,r+12,{size:4,align:`center`,color:`#120c24`,shadow:!1}),e.rect(56,r+46,368,2,`#120c24`),e.text(Ct.dateline,240,r+52,{align:`center`,color:`#4a2c1d`,shadow:!1}),e.rect(56,r+63,368,1,`#120c24`);let i=ft[n.headline];i.forEach((t,n)=>e.text(t,240,r+74+n*20,{size:2,align:`center`,color:`#120c24`,shadow:!1}));let a=r+80+i.length*20,o=r+296-a-14;U1(e,58,a,170,o,`cool`,1),e.text(Ct.photo,143,a+o+5,{align:`center`,color:`#4a2c1d`,shadow:!1});for(let t=0;t<2;t++)for(let n=0;n<Math.floor((o+12)/8);n++)e.rect(240+t*94,a+n*8,84-(n*7+t*13)%4*(n%5==4?14:2),3,`#8a8070`)}function y0(t,n){let r=n.clear,i=()=>{n.frame%50<34&&t.text(St.skip,470,346,{align:`right`,color:`#d2d0dc`})};if(r.phase===`drive`)t.text(St.title,240,24,{size:3,align:`center`,color:`#ffe46b`,lower:`#ff7a2c`}),i();else{if(t.rect(0,0,480,360,`#05030f`,.72),r.phase===`tally`)t.panel(52,36,376,288,`#1b1446`,`#4fe0e8`,3),t.text(St.title,240,52,{size:3,align:`center`,color:`#ffd23f`}),[[St.packages,`${r.tally.packages}/6`],[St.timeBonus,String(r.tally.timeBonus)],[St.clearBonus,String(r.tally.clearBonus)],[St.total,String(r.tally.total).padStart(6,`0`)]].forEach(([e,n],i)=>{if(r.t<25+i*35)return;let a=104+i*36+(i===3?8:0);i===3&&t.rect(76,a-12,328,2,`#4fe0e8`),t.text(e,80,a,{size:2,color:i===3?`#9be15d`:`#f6f1e4`}),t.text(n,400,a,{size:2,align:`right`,color:i===3?`#9be15d`:`#ffd23f`})}),r.t>e(2.8)&&t.text(St.loop(n.loop),240,274,{size:3,align:`center`,color:`#ff62c0`});else if(r.phase===`paper`)v0(t,n);else{let e=Math.max(0,12-r.t)*28;r0(t,r.post,r.t,{x:108,y:30+e,w:264,h:296},!1)}i()}}function b0(e){let t=e.player.powers,n=[];return t.star>0&&n.push({type:`cinnabomb`,left:t.star/Cd.cinnabomb.duration}),t.weapon&&n.push({type:t.weapon.type,left:t.weapon.frames/Cd[t.weapon.type].duration}),t.speed&&n.push({type:t.speed.type,left:t.speed.frames/Cd[t.speed.type].duration}),n}var x0={x:402,y:3,w:74,h:22};function S0(e,n){e.panel(x0.x,x0.y,x0.w,x0.h,`#160a04`,`#8d8aa0`,1);for(let t=x0.x+3;t<x0.x+x0.w-2;t+=4)for(let n=x0.y+3;n<x0.y+x0.h-2;n+=4)e.rect(t,n,1,1,`#3a1c08`);e.clip(x0.x+2,x0.y+2,x0.w-4,x0.h-4,()=>{let r=`#ffa62b`;if(n.scene===`store`&&n.store){let t=Qu(n.store.id).name,i=vh(t,2)+x0.w,a=x0.x+x0.w-n.frame*.9%i;e.text(t,Math.round(a),x0.y+4,{size:2,color:r,shadow:!1});return}let i=n.mall.agent,a=i.inCar??i.onRoof,o=a?Hd(n.mall,a).y:i.y,s=Math.max(0,Math.min(5,Math.round(o/3)));if(e.text(t[s],x0.x+x0.w/2,x0.y+4,{size:2,color:r,align:`center`,shadow:!1}),a){let t=Hd(n.mall,a);if(t.moving&&n.frame%20<14){let n=t.dir>0?`↑`:`↓`;e.text(n,x0.x+8,x0.y+4,{size:2,color:r,shadow:!1}),e.text(n,x0.x+x0.w-18,x0.y+4,{size:2,color:r,shadow:!1})}}})}function C0(e,t){e.rect(0,0,480,28,`#0d0820`),e.rect(0,26,480,1,`#e23fa8`),e.rect(0,27,480,1,`#4fe0e8`),e.text($e.score,6,3,{color:`#8fc8ff`}),e.text(String(t.player.score).padStart(6,`0`),6,12,{size:2});let n=Od(t);e.text($e.packages,94,3,{color:`#8fc8ff`}),e.text(`${n}/6`,94,12,{size:2,color:n>=6?`#9be15d`:`#ff4d6d`}),e.sprite(z1,142,7,2,B1),e.text(`×${t.player.lives}`,161,12,{size:2});let r=b0(t);r.slice(0,3).forEach((n,i)=>{let a=r.length===1?8:2+i*8,o=Cd[n.type];e.text(o.name,196,a,{color:`#ffd23f`});let s=r.length===1?a+10:a+1,c=r.length===1?196:296,l=r.length===1?96:34,u=n.left<.2&&t.frame%16<8;e.rect(c,s,l,5,`#3c3a4a`),e.rect(c,s,Math.ceil(l*n.left),5,u?`#ff4d6d`:`#4fe0e8`)});let i=t.player.powers;i.armor&&e.sprite(V1,336,7,2,{V:i.armor===`pretzel`?`#cdae7e`:`#a4a2b4`,Y:`#ffd23f`}),i.radar&&e.sprite(H1,354,6,2,{G:`#9be15d`,W:t.frame%40<20?`#fff`:`#2fa36b`}),t.alarm&&t.frame%40<26&&(e.rect(372,8,27,12,`#e0243a`),e.text($e.alarm,374,11,{shadow:!1})),S0(e,t)}function w0(e,t,n){switch(e.clear(),t.screen){case`title`:p0(e,t);return;case`levelclear`:y0(e,t);return;case`gameover`:_0(e,t),C0(e,t);return}t.overlay===`map`?m0(e,t):(Q1(e,t,n),t.scene===`store`&&t.store&&n0(e,t,n),Z1(e,t,n),o0(e,t,n),t.scene===`mall`&&s0(e,t,n),c0(e,t),C0(e,t),i0(e,t),t0(e,t),t.alarm&&t.scene===`mall`&&t.frame%60<8&&e.rect(0,28,480,3,`#ff2e46`),t.screen===`continue`?g0(e,t):t.overlay===`pause`&&h0(e,t))}function T0(e,t,n,r,i,a){e.clear(),e.rect(0,0,480,24,`#0d0820`,.92),e.text(`${yt.title}: ${t}`,8,9,{color:`#ffd23f`}),e.text(`${n+1}/${r}`,472,9,{align:`right`});for(let t of i){let n=Tg(a,t.x,t.y,t.z);e.text(t.text,Math.round(n.x),Math.round(n.y)+2,{align:`center`,color:`#a8dcc4`})}e.rect(0,344,480,16,`#0d0820`,.92),e.text(yt.hint,240,349,{align:`center`,color:`#d2d0dc`})}var E0={w:`up`,a:`left`,s:`down`,d:`right`,z:`a`,j:`a`,x:`b`,k:`b`,c:`crt`,m:`mute`},D0={ArrowUp:`up`,ArrowDown:`down`,ArrowLeft:`left`,ArrowRight:`right`,KeyW:`up`,KeyA:`left`,KeyS:`down`,KeyD:`right`,KeyZ:`a`,KeyJ:`a`,KeyX:`b`,KeyK:`b`,Space:`b`,ShiftLeft:`select`,ShiftRight:`select`,Tab:`select`,Enter:`start`,NumpadEnter:`start`,KeyC:`crt`,KeyM:`mute`};function O0(e,t){if(/^[a-z]$/i.test(e)){let t=E0[e.toLowerCase()];if(t)return t}return D0[t]??null}var k0=[[0,`a`],[1,`b`],[8,`select`],[9,`start`],[12,`up`],[13,`down`],[14,`left`],[15,`right`]];function A0(e){let t=new Set;for(let[n,r]of k0)e.buttons[n]?.pressed&&t.add(r);let n=e.axes[0]??0,r=e.axes[1]??0;return n<=-.5&&t.add(`left`),n>=.5&&t.add(`right`),r<=-.5&&t.add(`up`),r>=.5&&t.add(`down`),t}function j0(e,t,n){e.addEventListener(`keydown`,e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;n.activity();let r=O0(e.key,e.code);if(!r||(e.preventDefault(),e.repeat))return;let i=`key:${e.code||e.key}`;r===`crt`||r===`mute`?n.toggle(r):t.press(i,r)}),e.addEventListener(`keyup`,e=>{t.release(`key:${e.code||e.key}`),e.key===`Meta`&&t.releaseAll(),O0(e.key,e.code)&&e.preventDefault()});let r=()=>t.releaseAll();e.addEventListener(`blur`,r),e.document.addEventListener(`visibilitychange`,()=>{e.document.hidden&&r()}),e.addEventListener(`contextmenu`,r),e.addEventListener(`pointerdown`,()=>n.activity())}function M0(e,t,n){let r=new Set;for(let e of n)if(e&&e.connected)for(let t of A0(e))r.add(t);for(let n of He){let i=`pad:${n}`;r.has(n)&&!e.has(i)?(t.activity(),e.press(i,n)):!r.has(n)&&e.has(i)&&e.release(i)}}function N0(){try{return navigator.getGamepads?Array.from(navigator.getGamepads()):[]}catch{return[]}}var P0=`mallaction.crt`;function F0(e=()=>window.localStorage){try{return e().getItem(P0)!==`0`}catch{return!0}}function I0(e,t=()=>window.localStorage){try{t().setItem(P0,e?`1`:`0`)}catch{}}function L0(e,t){let n=new URLSearchParams(e),r=n.get(`seed`);return{seed:r!==null&&/^\d+$/.test(r)?Number(r)>>>0:t>>>0,debug:n.get(`debug`)===`1`,gallery:n.get(`gallery`)===`1`}}var R0=class{game;audio=new Ve;crt=F0();realtime=!0;splash;screen;queue=new Je;stepper=Xe();director=new Be(this.audio);painter;mall=new w_;store=new b1;clear=new Eg;mallFx=new Og;storeFx=new Og;shake=new kg;toast={text:``,frames:0};touched=!1;last=0;ticks=0;level=null;debugPad;hooks;constructor(e,t){this.screen=e,this.game=C1(t.seed),this.painter=new u0(e.uiContext),this.splash=t.debug?null:I1(Ze),this.mall.scene.add(this.mallFx.group),this.store.scene.add(this.storeFx.group),this.hooks={activity:()=>{this.touched=!0,this.audio.unlock()},toggle:e=>this.toggle(e)},j0(window,this.queue,this.hooks)}toggle(e){e===`crt`?(this.crt=!this.crt,I0(this.crt),this.toast={text:this.crt?it.crtOn:it.crtOff,frames:100}):(this.audio.setMuted(!this.audio.muted),this.toast={text:this.audio.muted?it.soundOff:it.soundOn,frames:100})}start(){let e=t=>{let n=this.last?t-this.last:0;this.last=t,M0(this.queue,this.hooks,N0());let r=this.realtime?this.stepper.advance(n):0;for(let e=0;e<r;e++)this.step(this.queue.step());this.render(r),requestAnimationFrame(e)};requestAnimationFrame(e)}step(e){if(this.ticks++,this.toast.frames>0&&this.toast.frames--,this.splash){let t=Ke(e)||this.touched;this.touched=!1;for(let e of this.splash.update(t))e===`jingle`&&this.audio.ready&&R1(this.audio.context,this.audio.effects);this.splash.done&&(this.splash=null);return}let t=this.game.overlay!==null;j1(this.game,e),this.drain(),t||(this.mallFx.step(),this.storeFx.step(),this.shake.step())}drain(){let e=this.game;e.stores!==this.level&&(this.level=e.stores,this.mall.resetLevel(),this.mallFx.clear(),this.storeFx.clear());for(let t of e.events)this.director.handle(t),t.type===`fx`?(t.scene===`store`?this.storeFx:this.mallFx).burst(t.kind,t.x,t.y,t.z):t.type===`shake`&&this.shake.add(t.amount);e.events.length=0}stepManual(e,t=[]){for(let n=0;n<e;n++)this.debugPad=Ge(t,this.debugPad),this.step(this.debugPad);this.render(e)}render(e){let t=this.game,n=[];if(this.splash)this.painter.clear(),this.splash.draw(this.screen.uiContext,480,360);else if(t.screen===`title`)this.mall.titlePan(t.title.t,d0),this.mall.sync(t,e,!1),n.push(this.mall.view),w0(this.painter,t,this.mall.view);else if(t.screen===`levelclear`)this.clear.sync(t),n.push(this.clear.view),w0(this.painter,t,this.clear.view);else{let r;t.scene===`store`&&t.store?(this.store.sync(t,e,this.shake.offset),r=this.store.view):(this.mall.follow(t,e,this.shake.offset),this.mall.sync(t,e),r=this.mall.view),n.push(r),w0(this.painter,t,r)}l0(this.painter,this.toast.text,this.toast.frames),this.director.update(this.splash?null:t),this.screen.render(n,this.crt,this.ticks)}};function z0(e){let t=e.game;window.__mall={game:t,app:e,step:(t=1,n=[])=>e.stepManual(t,n),realtime:t=>{e.realtime=t},start:(e=!1)=>w1(t,e),skipArrival:()=>Yp(t),teleport(e,r){Object.assign(t.mall.agent,{mode:`normal`,timer:0,x:r,y:n(e),vx:0,vy:0,grounded:!0,ducking:!1,inCar:null,onRoof:null,carRel:0,fallFrom:null,escalator:null,slide:null,invuln:0}),t.mall.safe={floor:e,x:r}},car(e,r){let i=t.mall.cars.find(t=>t.id===e);Object.assign(i,{y:n(r),moving:!1,dir:0,call:null,target:null,wait:600})},spawnSpy:(e,n)=>gm(t,e,n,`door`).id,enterStore:e=>Lp(t,e),leaveStore:()=>Rp(t),give:e=>Ad(t,e),collectPackages(e=6){for(let n of $u.slice(0,e)){t.stores[n].cleared=!0;for(let e of t.stores[n].fixtures)e.content.kind===`package`&&(e.opened=!0)}},kill:()=>Sd(t,`bullet`),room:()=>t.store?Mp(t.store.id).tiles:null}}function B0(e,t,n,r){let i=Math.ceil(e.length/t);return e.map((a,o)=>{let s=Math.floor(o/t),c=Math.min(t,e.length-s*t);return{...a,x:(o%t-(c-1)/2)*n,y:((i-1)/2-s)*r-r*.3}})}var V0=e=>e.flatMap(e=>zh[e].map(t=>{let n=Kh(e);return{object:n.root,label:`${e} ${t}`.toUpperCase(),animate:e=>Zh(n,t,t===`die`?e%70:e)}})),H0=e=>({title:`FIXTURES: ${e.toUpperCase()}`,build(){let t=[];for(let n of $_(e))for(let r of[!1,!0])t.push({object:t1(e,n,r,1),label:`${n} ${r?`RUMMAGED`:`CLOSED`}`});t.push({object:r1(e),label:`COUNTER`},{object:i1(e,1),label:`DECOR`},{object:a1(e),label:`WALL`}),e===`games`&&t.push({object:o1(),label:`DEMO TV`}),e===`music`&&t.push({object:s1(),label:`BOOTH`});let n=n1[e],r=B0(t,4,2.1,2.5);for(let e of r){let t=q(1.15,.08,1.15,n.floor[0],0,-.05,0);e.object=X(`on-floor`,e.object,t)}return r}}),U0=e=>({title:`STOREFRONTS ${e+1}`,build(){return Zu.slice(e*4,e*4+4).map((e,t)=>{let n=m_(e);return n.group.position.set(0,0,1.4),{object:X(`holder`,n.group),label:e.name,x:(t%2==0?-1:1)*2.75,y:t<2?.5:-2.9,swing:.65,animate:e=>n.displays.forEach(t=>t.update(e))}})}});function W0(){let e=ng(`A`),t=ug(),n=og(),r=sg();for(let e of[n,r])e.cord.scale.y=.6,e.cord.position.y=.72;let i=mg(),a=yg(3,1,1.8);return a.scale.setScalar(.5),B0([{object:e.group,label:`ELEVATOR CAR`,animate:t=>rg(e,Math.floor(t/90)%2)},{object:ig(),label:`GRATE`},{object:i.group,label:`GETAWAY WAGON`},{object:a,label:`TOWER`},{object:cg(),label:`KIOSK`},{object:lg(),label:`PHOTO BOOTH`},{object:t.group,label:`FOUNTAIN`,animate:e=>t.update(e,e%240<60)},{object:n.group,label:`LAMP`},{object:r.group,label:`DISCO BALL`},{object:dg(),label:`BENCH`},{object:fg(),label:`PLANT`},{object:pg(),label:`WET FLOOR`}],4,4,3)}function G0(){let e=Object.keys(Cd).map(e=>({object:gg(e),label:Cd[e].name}));return e.push({object:_g(!1),label:`COIN`},{object:_g(!0),label:`GOLD COIN`},{object:vg(!1),label:`SHOT`},{object:vg(!0),label:`SPY SHOT`}),B0(e,5,2.5,1.7)}var K0=[{title:`AGENT`,build:()=>B0(V0([`agent`]),5,2.15,2.4)},{title:`SPIES AND BOTS`,build(){let e=Qh.map(e=>{let t=$h();return{object:t.root,label:`BOT ${e}`.toUpperCase(),animate:n=>eg(t,e,e===`die`?n%70:n)}});return B0([...V0([`spy`]),...e],4,2.4,2.4)}},{title:`MALL PEOPLE`,build:()=>B0(V0([`janitor`,`walkerA`,`walkerB`,`cop`,`clerk`]),4,3.1,2.4)},...[...new Set(Object.values(Df).map(e=>e.theme))].map(H0),...[0,1,2,3].map(U0),{title:`MALL PROPS`,build:W0},{title:`PICKUPS`,build:G0}],q0=class{scene=new ki;camera=new ls;page=0;yaw=.35;tilt=.22;zoom=1;spinning=!0;exhibits=[];root=new xi;t=0;bounds=new Wi;constructor(){this.scene.background=new H($.night),Rh(this.scene),this.show(0)}show(e){this.page=(e%K0.length+K0.length)%K0.length,this.scene.remove(this.root),this.root=new xi,this.exhibits=K0[this.page].build();for(let e of this.exhibits){let t=X(`exhibit`,e.object);t.position.set(e.x,e.y,0),t.add(q(Math.min(1.7,e.swing?5:1.3),.015,.02,K($.dusk),0,-.1,.8)),this.root.add(t)}this.scene.add(this.root),this.bounds.setFromObject(this.root)}step(e){this.t++,e.pressed.a&&this.show(this.page+1),e.pressed.b&&this.show(this.page-1),(e.pressed.select||e.pressed.start)&&(this.spinning=!this.spinning),(e.held.left||e.held.right)&&(this.spinning=!1,this.yaw+=(e.held.right?.035:0)-(e.held.left?.035:0)),e.held.up&&(this.tilt=Math.min(1.45,this.tilt+.02)),e.held.down&&(this.tilt=Math.max(-.1,this.tilt-.02)),this.spinning&&(this.yaw+=.008)}sync(){for(let e of this.exhibits)e.animate?.(this.t),e.object.rotation.y=e.swing?Math.sin(this.yaw)*e.swing:this.yaw;let e=Sg.w/Sg.h,t=this.bounds.getSize(new B),n=this.bounds.getCenter(new B),r=Math.max(t.x*1.14,(t.y*1.3+.8)*e)/this.zoom,i=r/e;this.camera.left=-r/2,this.camera.right=r/2,this.camera.top=i/2,this.camera.bottom=-i/2,this.camera.near=.1,this.camera.far=100,this.camera.position.set(n.x,n.y-.15+Math.sin(this.tilt)*30,Math.cos(this.tilt)*30),this.camera.rotation.set(-this.tilt,0,0),this.camera.updateProjectionMatrix(),this.camera.updateMatrixWorld(!0)}get view(){return{scene:this.scene,camera:this.camera,rect:Sg}}labels(){return this.exhibits.map(e=>({x:e.x,y:e.y-.18,z:.8,text:e.label}))}};function J0(e){let t=new q0,n=new Je,r=Xe(),i=new u0(e.uiContext),a=!1,o={activity(){},toggle(e){e===`crt`&&(a=!F0(),I0(a))}};j0(window,n,o);let s=e.renderer.domElement,c=null;s.addEventListener(`pointerdown`,e=>c={x:e.clientX,y:e.clientY}),window.addEventListener(`pointerup`,()=>c=null),window.addEventListener(`pointermove`,e=>{c&&=(t.spinning=!1,t.yaw+=(e.clientX-c.x)*.012,t.tilt=Math.max(-.1,Math.min(1.45,t.tilt+(e.clientY-c.y)*.008)),{x:e.clientX,y:e.clientY})}),window.addEventListener(`wheel`,e=>{t.zoom=Math.max(.6,Math.min(3,t.zoom*(e.deltaY>0?.92:1.08)))},{passive:!0});let l=0,u=s=>{M0(n,o,N0());let c=r.advance(l?s-l:0);l=s;for(let e=0;e<c;e++)t.step(n.step());t.sync(),T0(i,K0[t.page].title,t.page,K0.length,t.labels(),t.view),e.render([t.view],a,t.page),requestAnimationFrame(u)};window.__gallery=t,requestAnimationFrame(u)}var Y0=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`,X0=`
precision highp float;
uniform sampler2D tScene;
uniform sampler2D tUi;
uniform float crt;
uniform float time;
uniform float lines;
uniform vec2 resolution;
varying vec2 vUv;

vec3 picture(vec2 uv) {
  uv = clamp(uv, vec2(0.0), vec2(1.0));
  vec3 scene = texture2D(tScene, uv).rgb;
  vec4 ui = texture2D(tUi, uv);
  return mix(scene, ui.rgb, ui.a);
}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  if (crt < 0.5) {
    gl_FragColor = vec4(picture(vUv), 1.0);
    return;
  }
  vec2 c = vUv * 2.0 - 1.0;
  // Barrel curvature: edge midpoints stay put, corners pull in.
  vec2 bent = c * (1.0 + vec2(0.022, 0.034) * (c.yx * c.yx));
  vec2 uv = bent * 0.5 + 0.5;
  float split = 0.55 / resolution.x + 0.00025 * abs(c.x);
  vec3 col;
  col.r = picture(uv + vec2(split, 0.0)).r;
  col.g = picture(uv).g;
  col.b = picture(uv - vec2(split, 0.0)).b;
  // A little bloom from neighbouring pixels.
  vec3 near = picture(uv + vec2(2.0 / resolution.x, 0.0)) + picture(uv - vec2(2.0 / resolution.x, 0.0));
  col += max(near * 0.5 - 0.55, 0.0) * 0.18;
  // Scanlines and a faint aperture mask.
  float beam = 0.5 + 0.5 * cos(uv.y * lines * 6.2831853);
  col *= 0.76 + 0.34 * beam;
  float mask = mod(floor(gl_FragCoord.x), 3.0);
  col *= mix(vec3(1.0), mask < 1.0 ? vec3(1.07, 0.96, 0.96) : mask < 2.0 ? vec3(0.96, 1.07, 0.96) : vec3(0.96, 0.96, 1.07), 0.7);
  // Vignette, with a soft shadow where the tube curves away.
  float vignette = 1.0 - 0.2 * pow(dot(c * vec2(0.74, 0.82), c * vec2(0.74, 0.82)), 1.6);
  vec2 over = max(abs(bent) - 1.0, 0.0);
  vignette *= 1.0 - clamp((over.x + over.y) * 7.0, 0.0, 0.55);
  col *= clamp(vignette, 0.35, 1.0);
  // Noise and a slow rolling bar.
  col += (hash(floor(uv * vec2(lines * 1.333, lines)) + fract(time * 0.137) * 91.7) - 0.5) * 0.045;
  col *= 1.0 + 0.014 * sin(uv.y * 9.0 - time * 0.045);
  gl_FragColor = vec4(col * 1.07, 1.0);
}
`,Z0=class{renderer;ui;uiContext;target;uiTexture;quad=new ki;quadCamera=new ls(-1,1,1,-1,0,1);material;width=480;height=360;scale=0;constructor(e){this.renderer=new zu({canvas:e,antialias:!1,powerPreference:`high-performance`}),this.renderer.outputColorSpace=Yn,this.renderer.setPixelRatio(1),this.ui=document.createElement(`canvas`);let t=this.ui.getContext(`2d`);if(!t)throw Error(`2D canvas unavailable`);this.uiContext=t,this.target=new Wr(480,360,{samples:4}),this.uiTexture=this.makeUiTexture(),this.material=new wo({vertexShader:Y0,fragmentShader:X0,uniforms:{tScene:{value:this.target.texture},tUi:{value:this.uiTexture},crt:{value:1},time:{value:0},lines:{value:240},resolution:{value:new Cr(480,360)}},depthTest:!1,depthWrite:!1}),this.quad.add(new qa(new fo(2,2),this.material)),this.resize(window.innerWidth,window.innerHeight,window.devicePixelRatio||1)}makeUiTexture(){let e=new io(this.ui);return e.minFilter=jt,e.magFilter=jt,e.generateMipmaps=!1,e.colorSpace=``,e}resize(e,t,n){let r=Math.max(160,Math.floor(Math.min(e,t*4/3))),i=Math.floor(r*3/4),a=Math.min(n,1440/i);this.width=Math.max(1,Math.round(r*a)),this.height=Math.max(1,Math.round(i*a)),this.renderer.setSize(this.width,this.height,!1);let o=this.renderer.domElement;o.style.width=`${r}px`,o.style.height=`${i}px`,this.target.setSize(this.width,this.height);let s=Math.max(1,Math.min(3,Math.round(this.height/360)));s!==this.scale&&(this.scale=s,this.ui.width=480*s,this.ui.height=360*s,this.uiTexture.dispose(),this.uiTexture=this.makeUiTexture(),this.material.uniforms.tUi.value=this.uiTexture),this.uiContext.setTransform(s,0,0,s,0,0),this.uiContext.imageSmoothingEnabled=!1,this.material.uniforms.resolution.value.set(this.width,this.height),this.material.uniforms.lines.value=Math.max(90,Math.min(240,Math.floor(this.height/3)))}render(e,t,n){let r=this.renderer,i=this.width/480,a=this.height/360;this.target.viewport.set(0,0,this.width,this.height),this.target.scissorTest=!1,r.setRenderTarget(this.target),r.setClearColor(0,1),r.clear();for(let t of e){let{x:e,y:n,w:o,h:s}=t.rect,c=Math.round(e*i),l=Math.round(this.height-(n+s)*a);this.target.viewport.set(c,l,Math.round(o*i),Math.round(s*a)),this.target.scissor.copy(this.target.viewport),this.target.scissorTest=!0,r.setRenderTarget(this.target),r.render(t.scene,t.camera)}this.uiTexture.needsUpdate=!0,this.material.uniforms.crt.value=+!!t,this.material.uniforms.time.value=n,r.setRenderTarget(null),r.render(this.quad,this.quadCamera)}};function Q0(){let e=document.getElementById(`game`),t;try{t=new Z0(e)}catch(t){console.warn(`Mall Action could not start WebGL:`,t),e.style.display=`none`,document.getElementById(`fail`).style.display=`block`;return}let n=()=>t.resize(window.innerWidth,window.innerHeight,window.devicePixelRatio||1);window.addEventListener(`resize`,n);let r=()=>{matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`).addEventListener(`change`,()=>{n(),r()},{once:!0})};r();let i=L0(window.location.search,Date.now());if(e.focus(),i.gallery){J0(t);return}let a=new R0(t,i);i.debug&&z0(a),a.start()}Q0();