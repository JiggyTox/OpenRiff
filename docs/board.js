// The public leaderboard: players of the game who have not switched it off. Read again every 30 seconds
// while the page is in view. The whole part stays hidden if the service does not answer.
{const API='https://openriff-stats.openriff.workers.dev/board';
const local=location.hostname==='localhost'&&new URLSearchParams(location.search).get('board');
const get=id=>document.getElementById(id),num=n=>Number(n).toLocaleString('en');
// a <bdi> keeps a Hebrew name in order without moving it to the other side of its column
const isolate=text=>{const b=document.createElement('bdi');b.textContent=text;return b};
const cell=content=>{const td=document.createElement('td');td.append(content);return td};
let shown='';
async function read(){
  if(document.hidden)return;
  let data;
  try{const r=await fetch(local||API,{credentials:'omit'});if(!r.ok)return;data=await r.json()}catch{return}
  if(!Array.isArray(data.top))return;
  const text=JSON.stringify(data.top);
  const first=get('leaderboard').hidden;
  get('leaderboard').hidden=false;get('board-link').hidden=false;
  // someone who followed a link straight here: the part was not on the page yet
  if(first&&location.hash==='#leaderboard')dispatchEvent(new PopStateEvent('popstate'));
  if(text===shown)return;
  shown=text;
  const [leader]=data.top;
  // names come from players: always set as text, never as HTML
  get('leader-name').replaceChildren(...leader?[isolate(leader.name)]:[]);
  get('leader-stats').hidden=!leader;
  if(leader){get('leader-level').textContent=leader.level;get('leader-xp').textContent=num(leader.xp);get('leader-trophies').textContent=leader.trophies}
  get('board-empty').hidden=!!leader;get('board-table').hidden=!leader;
  get('board-rows').replaceChildren(...data.top.map((p,i)=>{const tr=document.createElement('tr');tr.append(cell(i+1),cell(isolate(p.name)),cell(p.level),cell(num(p.xp)),cell(p.trophies));return tr}));
}
// The most played songs: only there once the service has some to show.
async function songs(){
  if(document.hidden)return;
  let list;
  try{const r=await fetch((local||API).replace(/board$/,'songs'),{credentials:'omit'});if(!r.ok)return;list=(await r.json()).songs}catch{return}
  if(!Array.isArray(list))return;
  get('most').hidden=!list.length;
  get('most-rows').replaceChildren(...list.map((s,i)=>{const tr=document.createElement('tr');tr.append(cell(i+1),cell(isolate(s.title)),cell(num(s.plays)),cell(num(s.players)));return tr}));
}
read();setInterval(read,30000);songs();setInterval(songs,120000);
document.addEventListener('visibilitychange',read);}
