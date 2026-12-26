// The page's sections slide up over one another: each one holds still once its end is on screen, and the next
// one rises across it. Left off for people who ask their system for less motion.
{const calm=matchMedia('(prefers-reduced-motion:reduce)'),root=document.documentElement,main=document.getElementById('main');
const all=[...main.querySelectorAll(':scope>section')],px=v=>parseFloat(v)||0;
const shown=()=>all.filter(s=>!s.hidden);
// Where a section lies in the page when nothing is held: a held section's own position cannot be asked.
function start(s){let y=main.getBoundingClientRect().top+scrollY;for(const o of shown()){const c=getComputedStyle(o);y+=px(c.marginTop);if(o==s)break;y+=o.offsetHeight+px(c.marginBottom)}return y}
const goal=s=>Math.max(0,start(s)-Math.max(0,64-px(getComputedStyle(s).paddingTop)));
function go(s,smooth){const to=()=>s==all[0]?0:goal(s),glide=smooth&&!calm.matches;scrollTo({top:to(),behavior:glide?'smooth':'instant'});
 // Pictures and clips that load on the way can move the goal; settle on it once the glide is over.
 if(glide)addEventListener('scrollend',()=>{const y=to();if(Math.abs(scrollY-y)>2&&Math.abs(scrollY-y)<400)scrollTo({top:y,behavior:'instant'})},{once:true})}
let queued=false;
function mark(){queued=false;const list=shown(),on=root.classList.contains('stacked');
 list.forEach((s,i)=>{const next=list[i+1];let covered=false,dim=0;
  if(on&&next){const r=s.getBoundingClientRect(),n=next.getBoundingClientRect().top;
   covered=n<=Math.max(0,r.top)+1;
   if(r.top<=px(s.style.top)+1)dim=Math.min(1,Math.max(0,(innerHeight-n)/innerHeight))}
  s.style.filter=dim>.01&&!covered?`brightness(${(1-.55*dim).toFixed(3)})`:'';
  if(covered!=s.classList.contains('covered')){s.classList.toggle('covered',covered);
   // Nothing under another section keeps playing.
   if(covered){s.querySelectorAll('video').forEach(v=>{if(!v.paused){v.pause();v.dataset.resume='1'}});s.querySelector('#stop:not([hidden])')?.click()}
   else s.querySelectorAll('video[data-resume]').forEach(v=>{delete v.dataset.resume;v.play().catch(()=>{})})}
 });
 // The header link of the section being read.
 let now;for(const s of list)if(s.getBoundingClientRect().top<=innerHeight*.45)now=s;
 document.querySelectorAll('.top nav a').forEach(a=>a.setAttribute('aria-current',!!now&&a.hash=='#'+now.id));}
const later=()=>{if(!queued){queued=true;requestAnimationFrame(mark)}};
function fit(){root.classList.toggle('stacked',!calm.matches);
 all.forEach((s,i)=>{s.style.zIndex=calm.matches?'':i+1;s.style.top=calm.matches?'':Math.min(0,innerHeight-s.offsetHeight)+'px'});later()}
const watch=new ResizeObserver(fit);all.forEach(s=>watch.observe(s));
addEventListener('resize',fit);addEventListener('scroll',later,{passive:true});calm.addEventListener('change',fit);
// A held section cannot be scrolled to by the browser itself, so links within the page are taken over.
const target=hash=>all.find(s=>'#'+s.id==hash&&!s.hidden);
addEventListener('click',e=>{const a=e.target.closest?.('a[href^="#"]');if(!a||e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey)return;
 const s=a.hash=='#top'?all[0]:target(a.hash);if(!s)return;e.preventDefault();history.pushState(null,'',a.hash);go(s,true);s.tabIndex=-1;s.focus({preventScroll:true})});
// Tabbing back into a covered section brings it out.
addEventListener('focusin',e=>{const s=e.target.closest?.('main>section.covered');if(s&&e.target!=s){go(s);requestAnimationFrame(()=>e.target.scrollIntoView({block:'nearest'}))}});
fit();
const arrive=()=>{const s=target(location.hash);if(s)go(s)};
// (after the browser's own try at the link, which lands wrong on a held section)
const soon=()=>{setTimeout(arrive);setTimeout(arrive,400)};
addEventListener('load',soon);addEventListener('popstate',soon);addEventListener('hashchange',soon);}
