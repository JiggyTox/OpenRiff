{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],root=document.documentElement;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const RELEASES='https://api.github.com/repos/JiggyTox/OpenRiff/releases/tags/v0.3.2';
// Colours come from the game's own themes. fs evens out the lettering, r is the corner size, mark is the logo's shadow.
// video: name of a clip in video/, shown over the still once it plays.
const T=[
 {id:'metal',en:'Metal',he:'מטאל',bg:'#08080A',ink:'#EFEAE0',dim:'#ADA8A2',accent:'#E4572E',fill:'#A81F1A',on:'#FFF6E8',fs:1.06,r:4,mark:'0 .035em 0 #8E1220',video:'play-metal'},
 {id:'y2k',en:'Y2K chrome',he:'Y2K כרום',bg:'#030A1C',ink:'#D8F2FF',dim:'#A9C1DC',accent:'#A8FF00',fill:'#58BDF2',on:'#041A33',fs:1.14,r:12,mark:'.025em .03em 0 #FF66C4',video:'play-y2k'},
 {id:'punk',en:'Punk',he:'פאנק',bg:'#F4E400',ink:'#0D0D0D',dim:'#3A3708',accent:'#B80052',fill:'#0D0D0D',on:'#F4E400',fs:.88,r:0,mark:'none',video:'play-punk'},
 {id:'synthwave',en:'Synthwave',he:"סינת'ווייב",bg:'#0D0524',ink:'#F6EEFF',dim:'#B9A6E0',accent:'#27E9F5',fill:'#FF7FE2',on:'#1D0433',fs:.8,r:4,mark:'-.018em 0 0 #27E9F5,.018em 0 0 #FF4FD8',video:'play-synthwave'},
 {id:'jazz',en:'Jazz',he:"ג'אז",bg:'#0E2A3A',ink:'#F6ECD9',dim:'#A9BDC0',accent:'#E9A23B',fill:'#E9A23B',on:'#0C2230',fs:.92,r:2,mark:'none',video:'play-jazz'},
 {id:'pop',en:'Pop',he:'פופ',bg:'#FFD3EA',ink:'#43105A',dim:'#6B3F80',accent:'#B8126A',fill:'#D8237F',on:'#FFFFFF',fs:1,r:22,mark:'0 .04em 0 #FFFFFF',video:'play-pop'},
 {id:'country',en:'Country',he:'קאנטרי',bg:'#2B1A10',ink:'#FBEFD5',dim:'#D6BE98',accent:'#E8B04A',fill:'#F3D9A2',on:'#34190B',fs:.8,r:4,mark:'none',video:'play-country'},
 {id:'rap',en:'Rap',he:'ראפ',bg:'#100D0C',ink:'#FFE07A',dim:'#BFB39B',accent:'#F1C232',fill:'#FFE07A',on:'#1E1503',fs:1.02,r:3,mark:'.03em .03em 0 #8B3FE0',video:'play-rap'},
 {id:'rock',en:'Rock',he:'רוק',bg:'#1B0C09',ink:'#FBEBCB',dim:'#D3B795',accent:'#F5A623',fill:'#F7B53A',on:'#2A0F08',fs:.84,r:8,mark:'.03em .035em 0 #E2391F',video:'play-rock'},
 {id:'disco',en:'Disco',he:'דיסקו',bg:'#1C0730',ink:'#FFF1D6',dim:'#D5B6DE',accent:'#FFC857',fill:'#FFE39A',on:'#34104A',fs:.96,r:26,mark:'0 .035em 0 #FF4FA3',video:'play-disco'},
 {id:'lofi',en:'Lo-fi',he:'לו-פיי',bg:'#2A2745',ink:'#FFF3E6',dim:'#C9BEDA',accent:'#FFB991',fill:'#FFD0AE',on:'#3A2340',fs:.96,r:18,mark:'none',video:'play-lofi'},
 {id:'classical',en:'Classical',he:'קלאסי',bg:'#F3ECDD',ink:'#231B16',dim:'#66584B',accent:'#8C2332',fill:'#8C2332',on:'#FFF8EA',fs:.9,r:2,mark:'none',video:'play-classical'},
 {id:'raycast',en:'Raycast',he:'Raycast',bg:'#0A0709',ink:'#FFFFFF',dim:'#B9BBC2',accent:'#FF6363',fill:'#FFFFFF',on:'#17131A',fs:.94,r:10,mark:'none',video:'play-raycast'},
 {id:'headliner',en:'Headliner',he:'Headliner',bg:'#090B12',ink:'#F6F8FF',dim:'#A9B4C8',accent:'#35C8FF',fill:'#FFC24A',on:'#1B1003',fs:1.1,r:8,mark:'.03em .04em 0 #35C8FF',video:'play-headliner'},
 {id:'arcade',en:'Arcade',he:'Arcade',bg:'#07030F',ink:'#FFFFFF',dim:'#B7A6E0',accent:'#22E6FF',fill:'#FF4DAA',on:'#14020B',fs:.6,r:2,mark:'.05em .05em 0 #FF2E9A',video:'play-arcade'},
 {id:'handheld',en:'Handheld',he:'Handheld',bg:'#AFC27C',ink:'#18240F',dim:'#2F3D20',accent:'#2F4A1E',fill:'#33461F',on:'#DDEBAF',fs:1.12,r:3,mark:'none',video:'play-handheld'},
 {id:'blueprint',en:'Blueprint',he:'Blueprint',bg:'#0B3A6B',ink:'#F2F8FF',dim:'#A8C8EA',accent:'#8FE3FF',fill:'#F2F8FF',on:'#08305A',fs:.86,r:0,mark:'none',video:'play-blueprint'},
 {id:'hero',en:'Hero',he:'Hero',bg:'#120B07',ink:'#FFF6E6',dim:'#CBB597',accent:'#FFA22E',fill:'#FFC24A',on:'#1D1002',fs:.82,r:6,mark:'.03em .035em 0 #E8412C',video:'play-hero'}
];
// In-song pictures that exist so far, by language.
const PLAY={en:T.map(t=>t.id),he:T.map(t=>t.id)};
// One authored gameplay clip per theme.
const CAPTURES=T.map(t=>'play-'+t.id);
const store={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
let lang='en',cur=0,view='menu',auto=false;

// ---- language ----
const english={};$$('[data-t]').forEach(e=>english[e.dataset.t]=e.textContent);$$('[data-t-label]').forEach(e=>english[e.dataset.tLabel]??=e.getAttribute('aria-label'));english.title=document.title;
let ver='0.3.2',mb=0;
function setLang(l,keep){
 lang=l;const d=l=='he'?HE:english;root.lang=l;root.dir=l=='he'?'rtl':'ltr';document.title=d.title;
 $$('[data-t]').forEach(e=>e.textContent=d[e.dataset.t].replace(/-(?=[A-Z])/g,'-\u2060'));$$('[data-t-label]').forEach(e=>e.setAttribute('aria-label',d[e.dataset.tLabel]));
 $$('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang==l));
 $$('[data-shot]').forEach(i=>i.src=`img/${i.dataset.shot}-${l}.webp`);
 $('#result').textContent='';facts();
 if(keep){store.set('lang',l);$('#suggest').hidden=true;try{history.replaceState(null,'',(l=='he'?'?lang=he':location.pathname)+location.hash)}catch{}}
 names();apply(cur,true,false);reel();
}
const facts=()=>$('#version').textContent=SAY[lang].version(ver)+(mb?', '+SAY[lang].mb(mb):'');
$$('[data-lang]').forEach(b=>b.onclick=()=>setLang(b.dataset.lang,true));
// Suggest Hebrew when the computer's clock is set to Israel or the browser asks for Hebrew. Nothing is sent anywhere.
const zone=Intl.DateTimeFormat().resolvedOptions().timeZone,israel=['Asia/Jerusalem','Asia/Tel_Aviv','Israel'].includes(zone)||(navigator.languages||[]).some(l=>/^(he|iw)\b/i.test(l));
$('#suggest-yes').onclick=()=>setLang('he',true);
$('#suggest-no').onclick=()=>{store.set('lang','en');$('#suggest').hidden=true};

// ---- themes ----
// The new picture comes in as five slanted lanes, one after another.
function lanes(el,ms=900){
 if(calm||!el.isConnected)return;const t0=performance.now(),rtl=lang=='he',S=18;
 const step=now=>{const p=(now-t0)/ms;if(p>=1){el.style.clipPath='';done(el);return}
  let a=[],W=(100+S)/5;for(let i=0;i<5;i++){const q=Math.min(1,Math.max(0,p*1.9-i*.2)),e=1-(1-q)**4,k=rtl?4-i:i,x=k*W-S,h=i%2?100-e*100:0,h2=i%2?100:e*100,X=(x,y)=>x+S*(1-y/100);
   a.push(`M${X(x,h)} ${h}L${X(x+W+.2,h)} ${h}L${X(x+W+.2,h2)} ${h2}L${X(x,h2)} ${h2}Z`)}
  const w=el.clientWidth/100,H=el.clientHeight/100;el.style.clipPath=`path("${a.join('').replace(/([ML])(\S+) (\S+?)(?=[LZ])/g,(m,c,x,y)=>c+(x*w).toFixed(1)+' '+(y*H).toFixed(1))}")`;requestAnimationFrame(step)};
 el.style.clipPath='path("M0 0Z")';requestAnimationFrame(step);
}
const done=el=>{while(el.previousElementSibling)el.previousElementSibling.remove()};
async function put(box,src,clip,now){
 if(box.dataset.src==src)return;box.dataset.src=src;
 const im=new Image();im.className='layer';im.alt='';im.src=src;try{await im.decode()}catch{return}
 if(box.dataset.src!=src)return;box.append(im);now||calm?done(im):lanes(im);
 if(clip&&!calm){const v=document.createElement('video');v.className='layer';v.muted=v.loop=v.playsInline=true;v.src=clip;v.addEventListener('playing',()=>{if(box.dataset.src==src&&!v.isConnected){box.append(v)}},{once:true});v.play().catch(()=>{})}
}
const heroPic=t=>PLAY[lang].includes(t.id)?`img/play-${t.id}-${lang}.webp?v=4`:`img/menu-${t.id}-${lang}.webp?v=4`;
const heroVideo = $('#hero-trailer');
let captureIndex = 0;
function playCapture(index) {
 captureIndex = index % CAPTURES.length;
 const name = CAPTURES[captureIndex];
 heroVideo.poster = `img/${name}-${lang}.webp?v=4`;
 heroVideo.src = `video/${name}.mp4?v=4`;
 heroVideo.play().catch(() => {});
}
heroVideo.addEventListener('ended', () => playCapture(captureIndex + 1));
function apply(i,now,selectCapture=true){
 cur=(i+T.length)%T.length;const t=T[cur],s=root.style;root.dataset.themeId=t.id;
 for(const k of['bg','ink','dim','accent','fill','on'])s.setProperty('--'+k,t[k]);
 s.setProperty('--face',`"t-${t.id}"`);s.setProperty('--fs',lang=='he'?Math.min(1,t.fs+.06):t.fs);s.setProperty('--mark',t.mark);s.setProperty('--r',Math.min(14,t.r)+'px');s.setProperty('--rr',t.r+'px');
 $$('.wordmark').forEach(w=>w.style.setProperty('--fs',t.fs));
 $('meta[name=theme-color]').content=t.bg;$('#deck-name').textContent=t[lang];Riff.tint(t.accent);
 const clip=t.video && `video/${t.video}.mp4?v=4`;
 if(selectCapture) playCapture(t.video ? CAPTURES.indexOf(t.video) : captureIndex + 1);
 const has=PLAY[lang].includes(t.id);$('[data-view=play]').hidden=!has;const v=has?view:'menu';
 $$('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view==v));
 put($('#screen'),`img/${v}-${t.id}-${lang}.webp?v=4`,v=='play'&&clip,now);
 $$('#names button').forEach((b,j)=>{b.setAttribute('aria-checked',j==cur);b.tabIndex=j==cur?0:-1});
}
function names(){$('#names').replaceChildren(...T.map((t,i)=>{const b=document.createElement('button');b.type='button';b.role='radio';b.setAttribute('role','radio');b.textContent=t[lang];if(t.soon)b.dataset.soon=lang=='he'?'בקרוב':'Soon';b.style.fontFamily=`"t-${t.id}",ui`;b.style.setProperty('--s',t.fs);for(const[k,v]of[['tb',t.bg],['ti',t.ink],['ta',t.accent],['tr',Math.min(18,t.r)+'px']])b.style.setProperty('--'+k,v);b.onclick=()=>{hold();apply(i)};return b}))}
$('#names').onkeydown=e=>{const d={ArrowDown:1,ArrowUp:-1,ArrowRight:lang=='he'?-1:1,ArrowLeft:lang=='he'?1:-1}[e.key];if(!d)return;e.preventDefault();hold();apply(cur+d);$$('#names button')[cur].focus()};
$$('[data-view]').forEach(b=>b.onclick=()=>{view=b.dataset.view;hold();apply(cur,false,false)});
function hold(v=false){auto=v;$('#pause').classList.toggle('off',!v)}
const step=d=>{let i=cur;do i=(i+d+T.length)%T.length;while(!PLAY[lang].includes(T[i].id));apply(i)};
$('#prev').onclick=()=>{hold();step(-1)};$('#next').onclick=()=>{hold();step(1)};$('#pause').onclick=()=>{hold(!auto);if(auto)step(1)};
let hero=true;new IntersectionObserver(([e])=>hero=e.intersectionRatio>.55,{threshold:[0,.55,1]}).observe($('#hero'));

// ---- playable riff ----
const say=(id,v)=>{const e=$(id);if(e.textContent!=v){e.textContent=v;if(id!='#s-score'&&!calm){e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')}}};
Object.assign(Riff.ui,{
 start(){$('#start').hidden=true;$('#stop').hidden=false;$('#result').textContent=''},
 stop(r){$('#start').hidden=false;$('#stop').hidden=true;if(r){$('#start').textContent=SAY[lang].again;$('#result').textContent=r.hits==r.total?SAY[lang].full(r.total):SAY[lang].done(r.hits,r.total)}},
 score(s,k,m){say('#s-score',s.toLocaleString('en'));say('#s-streak',k);say('#s-mult','\u200e'+m+'×\u200e')}
});
$('#start').onclick=()=>{hold();Riff.begin();const c=$('#fret');if(innerWidth<=860)c.scrollIntoView({block:'end',behavior:calm?'auto':'smooth'})};$('#stop').onclick=()=>Riff.halt();

// ---- small things ----
$$('.btn.big').forEach(b=>b.addEventListener('pointerenter',()=>{if(calm)return;const C=['--g','--rd','--y','--b','--o'];for(let i=0;i<15;i++){const s=document.createElement('i');s.className='spark';s.style.setProperty('--c',`var(${C[i/3|0]})`);s.style.left=6+i*6.2+'%';const h=18+Math.random()*44;s.style.height=h+'px';b.append(s);s.animate([{transform:'scaleY(0)',opacity:1},{transform:`scaleY(1) rotate(${(i-7)*2}deg)`,opacity:1,offset:.3},{transform:`translateY(-26px) scaleY(.2) rotate(${(i-7)*3}deg)`,opacity:0}],{duration:420+Math.random()*260,delay:Math.abs(i-7)*16,easing:'ease-out',fill:'both'}).onfinish=()=>s.remove()}}));
const strip=$('#reel');
function reel(){if(calm)return;const r=strip.getBoundingClientRect(),p=Math.min(1,Math.max(0,1-(r.top+r.height)/(innerHeight+r.height))),x=Math.max(0,strip.scrollWidth-innerWidth);strip.style.transform=`translateX(${lang=='he'?p*x:-p*x}px)`}
addEventListener('scroll',()=>{$('#top').classList.toggle('solid',scrollY>innerHeight*.7);reel()},{passive:true});addEventListener('resize',reel);
if(!calm){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);lanes2(e.target)}}),{threshold:.25});$$('.shot,.viewer .screen').forEach(e=>io.observe(e))}
function lanes2(el){el.animate([{clipPath:'polygon(0 0,0 0,-18% 100%,-18% 100%)'},{clipPath:'polygon(0 0,118% 0,100% 100%,-18% 100%)'}],{duration:900,easing:'cubic-bezier(.2,.8,.2,1)'})}
if(!calm){const ro=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){ro.unobserve(e.target);e.target.classList.add('in')}}),{threshold:.12});$$('.head,.ways article,.cta,.faq').forEach(e=>{e.classList.add('reveal');ro.observe(e)})}
// The installer stays at this version (later versions arrive inside the game). Its size comes from GitHub.
fetch(RELEASES).then(r=>r.ok?r.json():null).then(j=>{const a=j?.assets?.find(a=>a.name=='OpenRiff-Setup.exe');if(!a)return;mb=Math.round(a.size/1048576);facts()}).catch(()=>{});

const asked=new URLSearchParams(location.search).get('lang'),saved=store.get('lang');
setLang(asked=='he'||(!asked&&saved=='he')?'he':'en');hold(auto);
if(israel&&!saved&&lang=='en')$('#suggest').hidden=false;

// Mark the header link of the section being read.
{const links=$$('.top nav a'),seen=new IntersectionObserver(es=>es.forEach(e=>{const a=links.find(a=>a.hash=='#'+e.target.id);if(a)a.setAttribute('aria-current',e.isIntersecting)}),{rootMargin:'-45% 0px -54% 0px'});links.forEach(a=>{const s=$(a.hash);if(s)seen.observe(s)})}
}
