// The playable riff: a small note highway on a canvas, with a plucked-string sound made in the browser.
const Riff=(()=>{
 const cv=document.getElementById('fret'),g=cv.getContext('2d');
 const C=['#35d957','#ff4545','#ffd22e','#3d86ff','#ff942b'],K=['A','S','D','F','G'];
 const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 // Beat, lane(s). Written for this page, E minor pentatonic, 116 bpm.
 const bpm=116,B=60/bpm,LEAD=2.4,SEE=1.7;
 const src=[[0,0],[.75,0],[1.5,2],[2,3],[2.5,2],[3,1],[3.5,0],[4,0],[4.75,0],[5.5,2],[6,3],[6.5,4],[7,3],[7.5,2],
 [8,1],[8.75,1],[9.5,3],[10,4],[10.5,3],[11,2],[11.5,1],[12,0,2],[13,1,3],[14,2,4],[15,1,3],
 [16,0],[16.5,2],[16.75,3],[17.5,2],[18,4],[18.5,3],[19,2],[19.5,0],[20,1],[20.5,3],[20.75,4],[21.5,3],[22,2],[22.5,1],[23,0],
 [24,0,2],[24.75,0,2],[25.5,1,3],[26.5,2,4],[27.25,2,4],[28,4],[28.25,3],[28.5,2],[28.75,1],[29,0],[30,0,4]];
 const notes=src.flatMap(([b,...l])=>l.map(k=>({t:b*B,k,b})));
 const END=32.5*B,root=[40,43,45,47,50];
 let W=0,H=0,dpr=1,on=false,vis=false,raf=0,t0=0,ac=null,out,bufs={},idle0=performance.now(),flash=[0,0,0,0,0],down=[0,0,0,0,0],score=0,streak=0,hits=0,shake=0,last=0,sparks=[];
 const ui={};
 const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
 let accent='#e4572e';
 function size(){dpr=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;draw()}
 // depth 0 is the ring line, 1 is the far end
 function P(x,z){const s=1/(1+z*3.4),y0=H*.86,yh=H*.02,half=Math.min(W*.46,H*.52,440);return[W/2+x*half*s,yh+(y0-yh)*s,s*half/440]}
 function quad(x1,x2,z1,z2,fill){const a=P(x1,z1),b=P(x2,z1),c=P(x2,z2),d=P(x1,z2);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c[0],c[1]);g.lineTo(d[0],d[1]);g.closePath();g.fillStyle=fill;g.fill()}
 const lane=k=>(k-2)*.4;
 function disc(x,y,rx,ry,f){g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fillStyle=f;g.fill()}
 function gem(k,z,a){const[x,y,s]=P(lane(k),z),r=74*s;g.globalAlpha=a*.55;g.globalCompositeOperation='lighter';const h=g.createRadialGradient(x,y,0,x,y,r*1.7);h.addColorStop(0,C[k]);h.addColorStop(1,C[k]+'00');g.fillStyle=h;g.fillRect(x-r*1.7,y-r*1.7,r*3.4,r*3.4);g.globalCompositeOperation='source-over';g.globalAlpha=a;
  disc(x,y+r*.16,r,r*.44,'#1a1d26');disc(x,y+r*.05,r,r*.43,'#c9d0de');disc(x,y-r*.03,r*.93,r*.39,C[k]);
  g.globalAlpha=a*.35;disc(x,y+r*.08,r*.86,r*.26,'#000');g.globalAlpha=a;disc(x,y-r*.1,r*.78,r*.29,C[k]);
  disc(x,y-r*.2,r*.44,r*.17,'#20232c');disc(x,y-r*.24,r*.39,r*.15,'#fff');g.globalAlpha=1}
 function draw(){
  const now=performance.now(),t=on?ac.currentTime-t0:calm?1.2:((now-idle0)/1000)%(END+1);
  g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
  const small=W<700,by=small?H*.45:H*.05,back=g.createRadialGradient(W/2,by,0,W/2,by,small?H*.45:Math.max(W,H)*.75);back.addColorStop(0,accent+'66');back.addColorStop(1,accent+'00');g.fillStyle=back;g.fillRect(0,0,W,H);
  if(W>700){const half=Math.min(W*.46,H*.52,440),beat=1-((t/B%1)+1)%1,n=Math.max(0,Math.floor((W/2-half-30)/22));for(const d of[-1,1])for(let i=0;i<n;i++){const hh=H*(.05+.2*Math.abs(Math.sin(i*1.7+Math.floor(t/B)*.9))*(calm?.6:.35+.65*beat*beat)),x=W/2+d*(half+34+i*22);g.globalAlpha=.34*(1-i/n);g.fillStyle=C[i%5];g.fillRect(x-6,H-hh,12,hh)}g.globalAlpha=1}
  if(shake>0){g.translate(Math.sin(now/14)*shake*5,0);shake=Math.max(0,shake-.06)}
  const fl=g.createLinearGradient(0,0,0,H);fl.addColorStop(0,'#0a0c12');fl.addColorStop(1,'#1a1e29');quad(-1.02,1.02,-.09,1.25,fl);
  for(let k=0;k<5;k++){const v=Math.max(flash[k],down[k]*.55);if(v>0){g.globalAlpha=v*.4;quad(lane(k)-.2,lane(k)+.2,0,.8,C[k]);g.globalAlpha=1}}
  for(let i=0;i<=5;i++)quad(-1+i*.4-.004,-1+i*.4+.004,-.09,1.25,'#ffffff2e');
  for(let b=Math.floor((t-LEAD)/B)-1;b<t/B+6;b++){const z=(b*B-t)/SEE;if(z>-.08&&z<1.25)quad(-1,1,z,z+(b%4?.004:.008),b%4?'#ffffff24':accent)}
  for(const d of[-1,1]){quad(d,d*1.09,-.09,1.25,'#4b5160');quad(d*1.02,d*1.05,-.09,1.25,'#aab2c2');quad(d,d*1.012,-.09,1.25,accent)}
  for(let k=0;k<5;k++){const[x,y,s]=P(lane(k),0),r=80*s,d=down[k]?.9:1;disc(x,y+r*.1,r,r*.45,'#0b0d13');disc(x,y,r*d,r*.44*d,'#cfd6e4');disc(x,y,r*.9*d,r*.39*d,C[k]);disc(x,y,r*.66*d,r*.28*d,'#12151d');disc(x,y-r*.03,r*.4*d,r*.17*d,flash[k]>.1||down[k]?'#fff':C[k]);disc(x,y-r*.03,r*.31*d,r*.13*d,'#12151d');
   if(innerWidth>860){g.fillStyle='#ffffffb0';g.font='600 16px ui,sans-serif';g.textAlign='center';g.fillText(K[k],x,y+r*.86)}
   flash[k]=Math.max(0,flash[k]-.055)}
  for(let i=notes.length-1;i>=0;i--){const n=notes[i],z=(n.t-t)/SEE;if(z>1.2||z<-.12)continue;
   if(on?n.hit:t>=n.t){if(!on&&!n.demo&&t-n.t<.1){n.demo=1;burst(n.k)}continue}n.demo=0;gem(n.k,z,Math.min(1,(1.2-z)*4)*(n.miss?.3:1))}
  sparks=sparks.filter(s=>(s.a-=.045)>0);for(const s of sparks){g.globalAlpha=s.a;g.strokeStyle=s.c;g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(s.x,s.y);g.lineTo(s.x+s.dx*(1.2-s.a)*60,s.y-s.dy*(1.2-s.a)*90);g.stroke();s.y-=s.dy*3;s.x+=s.dx*2}g.globalAlpha=1;
  if(on){for(const n of notes)if(!n.hit&&!n.miss&&t-n.t>.14){n.miss=1;bad()}if(t>END)finish()}
 }
 function burst(k){flash[k]=1;if(calm)return;const[x,y]=P(lane(k),0);for(let i=0;i<9;i++)sparks.push({x:x+(i-4)*7,y:y-6,dx:(i-4)*.16,dy:.7+Math.random()*.8,a:1,c:i%2?'#fff':C[k]})}
 function loop(){raf=0;draw();if(vis&&(!calm||on))raf=requestAnimationFrame(loop)}
 const wake=()=>{if(!raf)raf=requestAnimationFrame(loop)};
 // Karplus-Strong string, two octaves of root and fifth for weight
 function pluck(m){if(bufs[m])return bufs[m];const sr=ac.sampleRate,n=sr*1.3|0,b=ac.createBuffer(1,n,sr),o=b.getChannelData(0);
  for(const[semi,vol]of[[0,.6],[7,.35],[12,.3]]){const p=Math.round(sr/(440*2**((m+semi-69)/12))),r=new Float32Array(p);let lp=0;for(let i=0;i<p;i++)r[i]=lp=lp*.35+(Math.random()*2-1)*.65;for(let i=0;i<n;i++){const j=i%p;o[i]+=r[j]*vol;r[j]=(r[j]+r[(j+1)%p])*.4975}}return bufs[m]=b}
 function ring(m,at,vol=1){const s=ac.createBufferSource();s.buffer=pluck(m);const v=ac.createGain();v.gain.setValueAtTime(vol,at);v.gain.setTargetAtTime(0,at+.32,.12);s.connect(v).connect(out.drive);s.start(at);s.stop(at+1)}
 function drum(at,kind){const v=ac.createGain();v.connect(out.dry);if(kind=='k'){const o=ac.createOscillator();o.frequency.setValueAtTime(150,at);o.frequency.exponentialRampToValueAtTime(42,at+.13);v.gain.setValueAtTime(.75,at);v.gain.exponentialRampToValueAtTime(.001,at+.26);o.connect(v);o.start(at);o.stop(at+.3)}
  else{const s=ac.createBufferSource();s.buffer=out.noise;const f=ac.createBiquadFilter();f.type='highpass';f.frequency.value=kind=='s'?1300:7000;v.gain.setValueAtTime(kind=='s'?.34:.09,at);v.gain.exponentialRampToValueAtTime(.001,at+(kind=='s'?.17:.045));s.connect(f).connect(v);s.start(at);s.stop(at+.2)}}
 function sound(){if(!ac)ac=new(window.AudioContext||webkitAudioContext)();ac.resume();
  if(out)out.master.disconnect();out={master:ac.createGain(),dry:ac.createGain(),drive:ac.createGain()};out.master.gain.value=.55;
  const sh=ac.createWaveShaper(),cur=new Float32Array(1025);for(let i=0;i<1025;i++)cur[i]=Math.tanh((i/512-1)*5)*.5;sh.curve=cur;sh.oversample='2x';const lp=ac.createBiquadFilter();lp.frequency.value=3400;
  out.drive.connect(sh).connect(lp).connect(out.master);out.dry.connect(out.master);out.master.connect(ac.destination);
  out.noise=ac.createBuffer(1,ac.sampleRate*.25,ac.sampleRate);const d=out.noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 function begin(){sound();root.forEach(pluck);t0=ac.currentTime+LEAD;for(const n of notes)n.hit=n.miss=n.demo=0;score=streak=hits=0;on=true;sparks=[];
  for(let b=-4;b<32;b++){const at=t0+b*B;if(b<0){drum(at,'h');continue}drum(at,'h');drum(at+B/2,'h');if(b%4==0||b%4==2)drum(at,'k');if(b%4==2&&b%8==6)drum(at+B/2,'k');if(b%2==1)drum(at,'s')}
  show();ui.start?.();wake()}
 function halt(done){on=false;idle0=performance.now();if(out)out.master.gain.setTargetAtTime(0,ac.currentTime,done?.5:.03);for(const n of notes)n.miss=0;ui.stop?.(done?{hits,total:notes.length}:null)}
 const finish=()=>halt(true),mult=()=>Math.min(4,1+(streak/10|0));
 function bad(){if(streak>4)shake=1;streak=0;show()}
 function show(){ui.score?.(score,streak,mult())}
 function hit(k){if(!on)return;down[k]=1;const t=ac.currentTime-t0;let best=null;for(const n of notes)if(n.k==k&&!n.hit&&!n.miss&&Math.abs(n.t-t)<.14&&(!best||Math.abs(n.t-t)<Math.abs(best.t-t)))best=n;
  if(best){best.hit=1;hits++;streak++;score+=50*mult();burst(k);ring(root[k]+(best.b>=16&&best.b<24?12:0),ac.currentTime);show()}else bad()}
 const code=e=>['KeyA','KeyS','KeyD','KeyF','KeyG'].indexOf(e.code);
 addEventListener('keydown',e=>{if(!on||e.ctrlKey||e.metaKey||e.altKey)return;if(e.code=='Escape')return halt();const k=code(e);if(k>=0){e.preventDefault();if(!e.repeat)hit(k)}});
 addEventListener('keyup',e=>{const k=code(e);if(k>=0)down[k]=0});
 cv.addEventListener('pointerdown',e=>{if(!on)return;const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;if(y<H*.45)return;const half=P(1,0)[0]-W/2,k=Math.floor(((x-W/2)/half+1)/.4);if(k>=0&&k<5){hit(k);setTimeout(()=>down[k]=0,120)}});
 new ResizeObserver(size).observe(cv);
 new IntersectionObserver(([e])=>{vis=e.isIntersecting;if(vis)wake();else if(on)halt()}).observe(cv);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&on)halt()});
 return{begin,halt,ui,tint(c){accent=c;draw()},get on(){return on},notes,get clock(){return on?ac.currentTime-t0:null}}
})();
