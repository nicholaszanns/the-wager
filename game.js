'use strict';
const LADDERS={42:[80,3],15:[45,3],3:[44,3],24:[64,3],65:[84,1],25:[36,1],12:[29,1],6:[16,1]};
const SNAKES={93:[67,3],46:[7,3],81:[41,3],53:[11,3],56:[27,3],89:[73,1],48:[28,1],70:[50,1],74:[55,1],47:[34,1]};
const COLORS=['#1d4ed8','#be185d','#15803d','#7c3aed','#b45309','#0f172a'];
// Task types: E Estimate, R Rapid list, N Never say it, M Mind meld, L Tongue twister, D Category duel, F Spot the fake
const TASKS='EMLNRDF';
const VERSUS='MD'; // played against the next player, who therefore can't bet on these
const ANSWERED='EF'; // prompts that have an answer to reveal
const KIND={}; // square number -> type
(()=>{
  const ends=Object.values(LADDERS).concat(Object.values(SNAKES)).map(v=>v[0]);
  const free=[];for(let n=2;n<100;n++) if(!LADDERS[n]&&!SNAKES[n]&&!ends.includes(n)) free.push(n);
  const spread=(p,k)=>Array.from({length:k},(_,i)=>p[Math.floor((i+.5)*p.length/k)]);
  const bonus=spread(free,8),acts=spread(free.filter(n=>!bonus.includes(n)),18);
  bonus.forEach(n=>KIND[n]='B');
  acts.forEach((n,i)=>KIND[n]=['W','G','T'][i%3]);
  free.filter(n=>!KIND[n]).forEach((n,i)=>KIND[n]=TASKS[i%TASKS.length]);
})();
// {n} = the player whose turn it is, {x} = the next player. Last number is the timer in seconds (0 = none).
const TASK={E:["Estimate","{n} guesses a figure. Agree how close counts before checking.",0],
  R:["Rapid list","{n} names five in 20 seconds.",20],
  N:["Never say it","{x} asks {n} questions for 30 seconds. {n} must not say any word on the card. Anyone who hears one calls it. Surviving is a success.",30],
  M:["Mind meld","{n} and {x} say a word from the category at the same time (3, 2, 1, go). If the words differ, both say a word that links the two. Matching within three tries is a success.",0],
  L:["Tongue twister","{n} says the twister three times in a row. Anyone can call a slip. A clean run is a success.",20],
  D:["Category duel","{n} and {x} take turns naming items in the category, {n} first. The first to repeat, freeze for 3 seconds or go off-category loses. Outlasting {x} is a success.",0],
  F:["Spot the fake","{n} names the invented item out of four. Then tap Reveal answer.",15]};
const ICON={E:'M3 18a9 9 0 0 1 18 0M12 18l4-6M3 18h18',R:'M13 2L5 14h6l-1 8 9-13h-6z',
  N:'M4 4h16v12H10l-5 4v-4H4zM3 3l18 18',M:'M3 12a6 6 0 1 0 12 0a6 6 0 1 0-12 0M9 12a6 6 0 1 0 12 0a6 6 0 1 0-12 0',
  L:'M12 12c-2-3-4-4-6-4a4 4 0 0 0 0 8c2 0 4-1 6-4s4-4 6-4a4 4 0 0 1 0 8c-2 0-4-1-6-4',
  D:'M4 4l14 14M20 4L6 18M13 19l6-6M5 13l6 6',F:'M4 11a7 7 0 1 0 14 0a7 7 0 1 0-14 0M16 16l5 5',
  W:'M4 8h15l-4-4M20 16H5l4 4',G:'M5 21V4h12l-3 4 3 4H5',T:'M12 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0M3 15h5l4 3h7M3 20h5',B:'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 7v10M7 12h10'};
const LABEL={E:'ESTIMATE',R:'LIST',N:'NEVER SAY',M:'MIND MELD',L:'TWISTER',D:'DUEL',F:'SPOT FAKE',W:'SWAP',G:'FREE GATE',T:'STEAL'};

// Each player has a colour AND a shape
const SHAPES=['M-20 0a20 20 0 1 0 40 0a20 20 0 1 0-40 0','M-18-18H18V18H-18Z','M0-23L23 18H-23Z','M0-23L23 0L0 23L-23 0Z',
  'M0-25L7-9L24-8L11 4L15 21L0 12L-15 21L-11 4L-24-8L-7-9Z','M-12-20H12L23 0L12 20H-12L-23 0Z'];
// shape centred on (x,y); triangle and star sit their number a little lower
function piece(i,x,y,k,on){const dy=i===2?13:i===4?8:7;
  return `<g transform="translate(${x} ${y}) scale(${k})">${on?`<path class="pulse" d="${SHAPES[i]}" fill="none" stroke="#fbbf24" stroke-width="17" stroke-linejoin="round"/>`:''}<path d="${SHAPES[i]}" fill="${COLORS[i]}" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><text y="${dy}" font-size="20" font-weight="800" fill="#fff" text-anchor="middle">${i+1}</text></g>`}
const badge=i=>`<svg class="ic" width="30" height="30" viewBox="-27 -27 54 54" aria-hidden="true">${piece(i,0,0,1)}</svg>`;
const coin=()=>`<svg class="ic" width="22" height="22" viewBox="0 0 22 22" role="img" aria-label="tokens"><circle cx="11" cy="11" r="10" fill="#f6b81a" stroke="#8a5a00" stroke-width="1.5"/><circle cx="11" cy="11" r="6" fill="#ffd95a" stroke="#8a5a00" stroke-width="1.2"/><path d="M11 7.5v7" stroke="#8a5a00" stroke-width="1.8" stroke-linecap="round"/></svg>`;
const PIPS={1:[4],2:[2,6],3:[2,4,6],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
const face=(v,px)=>`<svg class="ic" width="${px}" height="${px}" viewBox="0 0 30 30" aria-hidden="true"><rect x="1" y="1" width="28" height="28" rx="6" fill="#fff" stroke="#17212b" stroke-width="2"/>${PIPS[v].map(n=>`<circle cx="${8+(n%3)*7}" cy="${8+Math.floor(n/3)*7}" r="2.8" fill="#17212b"/>`).join('')}</svg>`;

const KEY='wager-v2'; // new key: games saved with the old task types are left behind
let kbSq=null,S=null,history=[],tick=null,timeLeft=null,setupCount=4;
const $=id=>document.getElementById(id);
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({S,history}))}catch(e){}};
const load=()=>{try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&d.S){S=d.S;history=d.history||[]}}catch(e){}};
// Seeded dice: undoing and rolling again gives the same number
function d6(){S.seed=(S.seed+0x6D2B79F5)|0;let t=Math.imul(S.seed^S.seed>>>15,1|S.seed);t^=t+Math.imul(t^t>>>7,61|t);return 1+(((t^t>>>14)>>>0)%6)}
function rnd(n){S.seed=(S.seed+0x6D2B79F5)|0;let t=Math.imul(S.seed^S.seed>>>15,1|S.seed);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)%n}
// Draw prompts without repeats, also across games, until a type runs out
function draw(type,skip=[]){
  S.used=S.used||{};let used=S.used[type]||[];
  const all=PROMPTS[type].map((_,i)=>i);
  let left=all.filter(i=>!used.includes(i)&&!skip.includes(i));
  if(!left.length){used=[];left=all.filter(i=>!skip.includes(i))}
  const i=left[rnd(left.length)];S.used[type]=[...used,i];return i;
}
const newPrompt=type=>{S.prompt={type,i:draw(type),answer:false}};
const threeTopics=()=>{const t=[];while(t.length<3)t.push(draw('R',t));S.topics=t};
const cur=()=>S.players[S.turn];
const nextP=()=>S.players[(S.turn+1)%S.players.length];

function start(names){
  const used=(S&&S.used)||{};
  S={used,seed:(Math.random()*2**31)|0,turn:0,phase:'begin',msg:'',players:[]};
  S.players=names.map((n,i)=>({name:n,i,pos:1,tok:5,pocket:d6(),gate:null}));
  history=[];begin();
}
function begin(){S.prompt=null;S.topics=null;S.phase=cur().tok<=0?'free':'begin';if(S.phase==='free')newPrompt(['R','L','F'][rnd(3)]);S.roll=null;S.die=null;S.adj=0;S.gateMode=null;S.bets={};S.stake=1;}
function endTurn(msg){S.prompt=null;S.msg=msg;S.phase='end';}
const gateAt=n=>S.players.find(p=>p.gate===n);
const gateOK=n=>KIND[n]&&TASKS.includes(KIND[n])&&n<=93&&!gateAt(n)&&!S.players.some(p=>p.pos===n);
const moveValue=()=>S.die===null?null:(S.die==='new'?S.roll:cur().pocket)+S.adj;
const target=()=>moveValue()===null?null:Math.min(100,cur().pos+moveValue());

// Landing after a normal move
function land(){
  const p=cur(),g=gateAt(p.pos);
  if(p.pos>=100){S.phase='win';return}
  if(g&&g!==p){S.phase='gatehit';return}
  square();
}
function square(){
  const p=cur(),n=p.pos;
  if(LADDERS[n]) S.phase='ladder';
  else if(SNAKES[n]) S.phase='snake';
  else if(!KIND[n]) endTurn(p.name+' is on a blank square.');
  else if(KIND[n]==='B'){p.tok+=2;endTurn('Bank bonus: '+p.name+' collects 2 tokens.')}
  else if(KIND[n]==='W') S.phase='swap';
  else if(KIND[n]==='T') S.phase=S.players.some(q=>q!==p&&q.tok>=2)?'steal':(endTurn('Nobody has 2 or more tokens to steal from.'),'end');
  else if(KIND[n]==='G'){S.phase='freegate';S.gateMode='free'}
  else {S.phase='stake';S.stake=p.tok>0?1:0;S.bets={}}
}
function climb(){const p=cur();p.pos=LADDERS[p.pos][0];endTurn(p.name+' climbs to '+p.pos+'.')}

const ACT={
  freeDone(){cur().tok+=2;S.prompt=null;S.phase='begin'},
  freeSkip(){S.prompt=null;S.phase='begin'},
  gate(){S.gateMode=S.gateMode?null:'buy'},
  place(n){const p=cur();if(!S.gateMode||!gateOK(n))return false;
    if(S.gateMode==='buy'){p.tok-=2;p.gate=n;S.gateMode=null}
    else{p.gate=n;S.gateMode=null;endTurn(p.name+' placed a gate on '+n+'.')}},
  skipGate(){S.gateMode=null;endTurn('No gate placed.')},
  roll(){S.gateMode=null;S.roll=d6();S.die='new';S.adj=0;S.phase='choose'},
  die(v){S.die=v;if(moveValue()<1)S.adj=0},
  adj(v){S.adj=+v},
  move(){const p=cur(),to=target();
    if(S.adj!==0)p.tok-=1;
    if(S.die==='pocket')p.pocket=S.roll;
    p.pos=to;land()},
  gatePay(){const p=cur(),g=gateAt(p.pos);p.tok-=3;g.tok+=3;g.gate=null;square()},
  gateBack(){const p=cur(),g=gateAt(p.pos);g.gate=null;p.pos=Math.max(1,p.pos-6);endTurn(p.name+' goes back to '+p.pos+'.')},
  ladderPay(){const p=cur(),[to,c]=LADDERS[p.pos];p.tok-=c;if(to-p.pos>15){S.phase='challenge';S.prompt=null;threeTopics()}else climb()},
  topic(i){S.prompt={type:'R',i:+i};S.topics=null},
  ownTopic(){S.prompt={type:'R',own:true};S.topics=null},
  moreTopics(){threeTopics()},
  skip(){newPrompt(S.prompt.type)},
  answer(){S.prompt.answer=true},
  ladderStay(){endTurn(cur().name+' stays.')},
  chalPass(){climb()},
  chalFail(){S.phase='chooser'},
  chooserPass(){endTurn(cur().name+' stays and loses the toll.')},
  chooserFail(){climb()},
  snakePay(){const p=cur();p.tok-=SNAKES[p.pos][1];endTurn(p.name+' pays and stays.')},
  snakeSlide(){const p=cur();p.pos=SNAKES[p.pos][0];endTurn(p.name+' slides to '+p.pos+'.')},
  swap(i){const p=cur(),q=S.players[i];[p.pocket,q.pocket]=[q.pocket,p.pocket];endTurn(p.name+' swapped pocket dice with '+q.name+'.')},
  steal(i){const p=cur(),q=S.players[i],n=Math.floor(q.tok/2); // half, rounded down
    if(n<1)return false;q.tok-=n;p.tok+=n;endTurn(p.name+' took '+n+' token'+(n>1?'s':'')+' from '+q.name+'.')},
  pass(){endTurn('Skipped.')},
  stake(v){S.stake=+v},
  bet(v){const[i,side]=v.split(':');if(VERSUS.includes(KIND[cur().pos])&&+i===nextP().i)return;if(S.bets[i]===side)delete S.bets[i];else S.bets[i]=side},
  reveal(){S.phase='task';newPrompt(KIND[cur().pos])},
  result(v){const p=cur(),ok=v==='win';p.tok=Math.max(0,p.tok+(ok?S.stake:-S.stake));
    for(const[i,side]of Object.entries(S.bets)){const q=S.players[i];q.tok=Math.max(0,q.tok+((side==='yes')===ok?1:-1))}
    endTurn(p.name+(ok?' succeeded.':' did not make it.')+(Object.keys(S.bets).length?' Side bets are settled.':''))},
  next(){S.turn=(S.turn+1)%S.players.length;begin()}
};

// The die cast on the board. The roll itself is already decided (seeded) by ACT.roll();
// this only shows it: a cube tumbles in and lands on the rolled face.
let rolling=false,rollTimer=null,hideTimer=null;
const FACE_ROT={1:[0,0],2:[-90,0],3:[0,-90],4:[0,90],5:[90,0],6:[0,180]};
const CUBE_FACES=[[1,'rotateY(0deg)'],[6,'rotateY(180deg)'],[2,'rotateX(90deg)'],[5,'rotateX(-90deg)'],[3,'rotateY(90deg)'],[4,'rotateY(-90deg)']];
function clearDice(){clearTimeout(rollTimer);clearTimeout(hideTimer);rollTimer=hideTimer=null;rolling=false;const d=$('dice');d.className='';d.innerHTML=''}
function hideDice(){const d=$('dice');d.classList.add('out');hideTimer=setTimeout(()=>{d.className='';d.innerHTML=''},400)}
function showDice(v,name,animate){
  const d=$('dice');
  d.className='on';
  d.innerHTML=`<div class="pad"><div class="throw${animate?' toss':''}"><div class="cube">${CUBE_FACES.map(([n,t])=>`<div class="f" style="transform:${t} translateZ(calc(var(--s) / 2))">${face(n,'100%')}</div>`).join('')}</div></div><div class="cap" id="dcap">${animate?'Rolling…':esc(name)+' rolled '+v}</div></div>`;
  const[rx,ry]=FACE_ROT[v],c=d.querySelector('.cube');
  if(!animate){c.style.transform=`rotateX(${rx}deg) rotateY(${ry}deg)`;return}
  c.style.transform='rotateX(-40deg) rotateY(-50deg)';
  c.getBoundingClientRect();
  requestAnimationFrame(()=>{c.style.transition='transform 1.15s cubic-bezier(.2,.7,.2,1)';c.style.transform=`rotateX(${rx+720}deg) rotateY(${ry+1080}deg)`});
}
function castDie(){
  clearDice();
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,v=S.roll,name=cur().name;
  if(calm){showDice(v,name,false);render();hideTimer=setTimeout(hideDice,1600);return}
  rolling=true;render();showDice(v,name,true);
  rollTimer=setTimeout(()=>{rolling=false;rollTimer=null;const c=$('dcap');if(c)c.textContent=name+' rolled '+v;render();hideTimer=setTimeout(hideDice,1200)},1300);
}

// Pieces slide to their new square. Dice moves step along the path; ladders, snakes and other jumps glide in a line.
function slide(before,a){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  S.players.forEach((p,i)=>{
    const from=before[i];if(from===p.pos)return;
    const g=document.querySelector(`#board [data-p="${i}"]`);if(!g||!g.animate)return;
    const[fx,fy]=center(p.pos),steps=Math.abs(p.pos-from),walk=steps<=12&&(a==='move'||a==='gateBack'),path=[];
    if(walk){const d=p.pos>from?1:-1;for(let n=from;n!==p.pos+d;n+=d)path.push(n)}else path.push(from,p.pos);
    g.animate(path.map(n=>{const[x,y]=center(n);return{transform:`translate(${x-fx}px,${y-fy}px)`}}),
      {duration:walk?Math.min(1000,160*steps+80):800,easing:walk?'linear':'ease-in-out',fill:'backwards'});
  });
}

// def marks the one button Enter presses; real choices never get it
function btn(label,a,v,cls,off,def){return `<button data-a="${a}"${v!==undefined?` data-v="${v}"`:''} class="${cls||''}"${off?' disabled':''}${def?' data-default':''}>${label}</button>`}
function panel(){
  const p=cur(),name=esc(p.name),nx=esc(nextP().name);
  const rivals=S.players.filter(q=>q!==p);
  let h='';
  if(rolling) h=`<h2>${name} is rolling…</h2><p>Watch the die on the board.</p>`;
  else switch(S.phase){
  case 'free':h=`<h2>${name} has no tokens</h2><p>Do the task on the card to earn 2 tokens.</p>${btn('Done: +2 tokens','freeDone',undefined,'main')}${btn('Failed or skip','freeSkip')}`;break;
  case 'begin':h=`<h2>${name}'s turn</h2><p>On square ${p.pos}. Pocket die: <b>${p.pocket}</b></p>${btn('Roll the die','roll',undefined,'main die',false,!S.gateMode)}`+
    btn(S.gateMode?'Cancel gate':(p.gate?'Your gate is on '+p.gate:'Place a gate (2 tokens)'),'gate',undefined,S.gateMode?'sel':'',!!p.gate||p.tok<2)+
    (S.gateMode?'<p>Tap a highlighted task square on the board.</p>':'');break;
  case 'choose':{const val=S.die==='new'?S.roll:p.pocket;
    h=`<h2>${name}: choose a move</h2><div class="row">${btn(`<span>${face(S.roll,38)}${S.roll}</span><small>new roll</small>`,'die','new','die '+(S.die==='new'?'sel':''))}${btn(`<span>${face(p.pocket,38)}${p.pocket}</span><small>pocket die</small>`,'die','pocket','die '+(S.die==='pocket'?'sel':''))}</div>
    <div class="row">${[-1,0,1].map(a=>btn(a?(a>0?'+1':'−1')+' (1 token)':'No change','adj',a,S.adj===a?'sel':'',a!==0&&(p.tok<1||val+a<1))).join('')}</div>
    <p>Move ${moveValue()} to square <b>${target()}</b>. Pocket die afterwards: ${S.die==='new'?p.pocket:S.roll}.</p>${btn('Move','move',undefined,'main',false,true)}`;break}
  case 'gatehit':{const g=gateAt(p.pos);h=`<h2>${esc(g.name)}'s gate!</h2>${btn('Pay 3 tokens','gatePay',undefined,'main',p.tok<3)}${btn('Go back 6','gateBack')}`;break}
  case 'ladder':{const[to,c]=LADDERS[p.pos],big=to-p.pos>15;h=`<h2>${big?'Big ladder':'Ladder'} to ${to}</h2><p>Toll: ${c} token${c>1?'s':''}.${big?' Then you must pass the challenge.':''}</p>${btn('Pay the toll','ladderPay',undefined,'main',p.tok<c)}${btn('Stay here','ladderStay')}`;break}
  case 'challenge':h=S.topics?`<h2>Ladder challenge</h2><p>${nx}, pick a topic for ${name}.</p>${S.topics.map(i=>btn(esc(PROMPTS.R[i]),'topic',i)).join('')}${btn('Three others','moreTopics')}${btn('Our own topic','ownTopic')}`:`<h2>Ladder challenge</h2><p>${name} names five in 20 seconds.</p>${timer(20)}<div class="row">${btn('Named five','chalPass',undefined,'main')}${btn('Failed','chalFail')}</div>`;break;
  case 'chooser':h=`<h2>${nx}, your turn</h2><p>Name five on the same topic in 20 seconds. If you can't, ${name} climbs.</p>${timer(20)}<div class="row">${btn(nx+' did it','chooserPass')}${btn(nx+' failed','chooserFail')}</div>`;break;
  case 'snake':{const[to,c]=SNAKES[p.pos];h=`<h2>Snake to ${to}</h2><p>Bribe: ${c} token${c>1?'s':''}.</p>${btn('Pay the bribe','snakePay',undefined,'main',p.tok<c)}${btn('Slide down','snakeSlide')}`;break}
  case 'swap':h=`<h2>Swap pocket dice</h2><p>Yours is ${p.pocket}.</p>${rivals.map(q=>btn(`${esc(q.name)} (has ${q.pocket})`,'swap',q.i)).join('')}${btn('Keep mine','pass')}`;break;
  case 'steal':h=`<h2>Steal tokens</h2><p>Take half of one rival's tokens, rounded down. A rival needs at least 2.</p>${rivals.map(q=>btn(`${esc(q.name)}: has ${q.tok}, take ${Math.floor(q.tok/2)}`,'steal',q.i,'',q.tok<2)).join('')}${btn('No thanks','pass')}`;break;
  case 'freegate':h=`<h2>Free gate</h2><p>Tap a highlighted task square to ${p.gate?'move':'place'} your gate.</p>${btn('Skip','skipGate')}`;break;
  case 'stake':{const t=TASK[KIND[p.pos]],max=Math.min(3,p.tok),vs=VERSUS.includes(KIND[p.pos]);h=`<h2>${t[0]}</h2>
    <p>${max?name+', how much do you stake?':name+' has no tokens, so plays for pride.'}</p>${max?`<div class="row">${[1,2,3].map(v=>btn(v,'stake',v,S.stake===v?'sel':'',v>max)).join('')}</div>`:''}
    <p>Side bets (1 token): will ${name} succeed?${vs?` ${nx} plays against ${name}, so ${nx} can't bet.`:''}</p>${rivals.map(q=>`<div class="row" style="align-items:center"><span style="flex:1.3">${esc(q.name)}</span>${btn('Yes','bet',q.i+':yes',S.bets[q.i]==='yes'?'sel':'',q.tok<1||(vs&&q===nextP()))}${btn('No','bet',q.i+':no',S.bets[q.i]==='no'?'sel':'',q.tok<1||(vs&&q===nextP()))}</div>`).join('')}
    ${btn('Start the task','reveal',undefined,'main',false,true)}`;break}
  case 'task':{const t=TASK[KIND[p.pos]];h=`<h2>${t[0]}</h2><p>${t[1].replace(/\{n\}/g,()=>name).replace(/\{x\}/g,()=>nx)}</p>${t[2]?timer(t[2]):''}<div class="row">${btn('Success','result','win','main')}${btn('Fail','result','fail')}</div>`;break}
  case 'end':h=`<h2>${esc(S.msg)}</h2>${btn('Next: '+nx,'next',undefined,'main',false,true)}`;break;
  case 'win':h=`<h2>${name} wins! 🎉</h2>${btn('New game','newgame',undefined,'main',false,true)}`;break;
  }
  $('action').innerHTML=h;
  $('players').innerHTML=S.players.map(q=>`<div class="pl ${q===p?'on':''}">${badge(q.i)}<b>${esc(q.name)}</b><span>sq ${q.pos}</span><span class="stat">${coin()}${q.tok}</span><span class="stat">${face(q.pocket,22)}${q.pocket}</span></div>`).join('');
}
// The prompt card covers the board; shown twice so both sides of the table can read it
const HEAD={E:'Estimate',R:'Name five',N:'Never say…',M:'Mind meld with {x}: say it together',L:'Tongue twister: three times, no slips',D:'Category duel: {n} vs {x}',F:'Spot the fake: which one is invented?'};
function stage(){
  const q=S&&S.prompt;
  if(!q||!['task','challenge','chooser','free'].includes(S.phase)){$('stage').innerHTML='';return}
  const item=q.own?'':PROMPTS[q.type][q.i];
  const head=HEAD[q.type].replace(/\{n\}/g,()=>esc(cur().name)).replace(/\{x\}/g,()=>esc(nextP().name));
  let body,ans='';
  if(q.type==='F'){ // four numbered items, one is invented
    body=`<div class="cat">${esc(item[2])}</div><ol class="opts">${item[0].map((t,k)=>`<li><b>${k+1}</b>${esc(t)}</li>`).join('')}</ol>`;
    if(q.answer)ans=item[1]+' · '+esc(item[0][item[1]-1]);
  }else{
    body=`<div>${q.own?esc(nextP().name)+' names the topic':esc(q.type==='E'?item[0]:item)}</div>`;
    if(q.answer&&q.type==='E')ans=esc(item[1]);
  }
  const side=c=>`<div class="side ${c}"><small>${head}</small>${body}${ans?`<strong>${ans}</strong>`:''}</div>`;
  const tools=(S.phase==='task'||S.phase==='free'?btn('Skip this prompt','skip'):'')+(ANSWERED.includes(q.type)&&!q.answer?btn('Reveal answer','answer'):'');
  $('stage').innerHTML=side('far')+(tools?`<div class="mid">${tools}</div>`:'<div class="mid"></div>')+side('');
}
function timer(s){return `<div class="timer" id="clock">${timeLeft===null?s:timeLeft}</div>${btn(tick?'Stop timer':'Start timer','timer',s)}`}
function stopTimer(){clearInterval(tick);tick=null;timeLeft=null}

const center=n=>{const r=Math.floor((n-1)/10),i=(n-1)%10,c=r%2?9-i:i;return[c*100+50,(9-r)*90+45]};
function board(){
  let h='';
  const hi=S&&S.phase==='choose'?target():null;
  for(let n=1;n<=100;n++){
    const[x,y]=center(n),k=KIND[n];let bg='#fff',label='';
    if(k) bg=TASKS.includes(k)?'#fdf0c8':k==='B'?'#dcecff':'#eadcf8';
    if(n===1||n===100) bg='#d9dee4';
    if(LADDERS[n]){bg=LADDERS[n][0]-n>15?'#ffbf80':'#cdeae5';label='▲'+LADDERS[n][0]+' · '+LADDERS[n][1]}
    if(SNAKES[n]){bg='#f8d7d7';label='▼'+SNAKES[n][0]+' · '+SNAKES[n][1]}
    if(k)label=LABEL[k]||'';
    if(n===1)label='START';if(n===100)label='FINISH';
    h+=`<g data-n="${n}"><rect x="${x-50}" y="${y-45}" width="100" height="90" fill="${bg}" stroke="#7b8794"/><text x="${x-44}" y="${y-24}" font-size="20" font-weight="700">${n}</text>`+
      (k?`<path transform="translate(${x-19} ${y-22}) scale(1.6)" d="${ICON[k]}" fill="none" stroke="#17212b" stroke-width="1.8"/>`:'')+
      `<text x="${x}" y="${y+37}" font-size="15" font-weight="700" text-anchor="middle">${label}</text></g>`;
  }
  h+='<g pointer-events="none" opacity=".45" fill="none">';
  for(const[a,[b]]of Object.entries(LADDERS)){const[x,y]=center(+a),[u,v]=center(b),c=b-a>15?'#c2410c':'#0f766e';
    for(const[w,col,d]of[[20,c,''],[13,'#fff',''],[13,c,'5 12']]) h+=`<path d="M${x} ${y}L${u} ${v}" stroke="${col}" stroke-width="${w}" stroke-dasharray="${d}"/>`}
  for(const[a,[b]]of Object.entries(SNAKES)){const[x,y]=center(+a),[u,v]=center(b),dx=u-x,dy=v-y,d=Math.hypot(dx,dy),o=Math.min(40,d*.2);
    h+=`<path d="M${x} ${y}Q${(x+u)/2-dy/d*o} ${(y+v)/2+dx/d*o} ${u} ${v}" stroke="#b91c1c" stroke-width="10" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="12" fill="#b91c1c"/>`}
  h+='</g>';
  if(S){
    if(S.gateMode) for(let n=2;n<=93;n++) if(gateOK(n)){const[x,y]=center(n);h+=`<rect data-n="${n}" x="${x-46}" y="${y-41}" width="92" height="82" fill="transparent" stroke="#17212b" stroke-width="4" stroke-dasharray="8 5"/>`}
    for(const q of S.players) if(q.gate){const[x,y]=center(q.gate);h+=`<g pointer-events="none" transform="translate(${x+14} ${y-42})"><path d="M2 32V2h28l-7 8 7 8H2" fill="${COLORS[q.i]}" stroke="#fff" stroke-width="3"/></g>`}
    if(hi){const[x,y]=center(hi);h+=`<rect pointer-events="none" x="${x-47}" y="${y-42}" width="94" height="84" rx="8" fill="none" stroke="${COLORS[S.turn]}" stroke-width="7"/>`}
    const spots={1:[1.35,[[0,0]]],2:[1.05,[[-24,0],[24,0]]],3:[.8,[[-31,0],[0,0],[31,0]]],
      4:[.78,[[-21,-18],[21,-18],[-21,20],[21,20]]],5:[.7,[[-31,-17],[0,-17],[31,-17],[-17,20],[17,20]]],6:[.7,[[-31,-17],[0,-17],[31,-17],[-31,20],[0,20],[31,20]]]};
    const drawn=[...S.players].sort((a,b)=>(a===cur())-(b===cur())); // current player on top
    for(const q of drawn){const here=S.players.filter(o=>o.pos===q.pos),[k,at]=spots[here.length],[dx,dy]=at[here.indexOf(q)],[x,y]=center(q.pos);
      h+=`<g pointer-events="none" data-p="${q.i}">${piece(q.i,x+dx,y+dy+3,k,q===cur())}</g>`}
    if(S.gateMode&&kbSq&&gateOK(kbSq)){const[x,y]=center(kbSq);h+=`<rect pointer-events="none" x="${x-46}" y="${y-41}" width="92" height="82" fill="none" stroke="#f59e0b" stroke-width="8"/>`}
  }
  $('board').innerHTML=h;
}
function render(keep){repair();if(!S||!S.gateMode)kbSq=null;board();stage();if(S){panel()}else{$('players').innerHTML='';$('action').innerHTML=''}focusNext(keep)}
// Keep the highlight where it was (keep), otherwise move it to the default button
function focusNext(keep){if($('overlay').innerHTML)return;
  const el=(keep&&document.querySelector(keep))||document.querySelector('#action [data-default]');
  if(el)el.focus({preventScroll:true});else if(document.activeElement)document.activeElement.blur()}
const openOverlay=(html,sel)=>{$('overlay').innerHTML=html;$('app').inert=true;const el=document.querySelector(sel);if(el)el.focus()};
const closeOverlay=()=>{$('overlay').innerHTML='';$('app').inert=false;editing=null;if(deckDirty){deckDirty=false;refreshGame()}};

// ---------- Prompt decks: edit and switch the prompts, saved on this device ----------
const DKEY='wager-decks-v1',TYPES=['E','R','N','M','L','D','F'],STD=JSON.parse(JSON.stringify(PROMPTS));
const HINT={E:'A question, then its answer.',R:'A topic for "Name five".',N:'The words the player must not say, e.g. yes · no.',M:'A category both players say a word from.',L:'A tongue twister.',D:'A category the two players take turns naming.',F:'A category, four items, and which one is invented.'};
let decks={active:'std',list:[]},editing=null,editTab='E',deckDirty=false;
const newId=()=>'d'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const deckById=id=>decks.list.find(d=>d.id===id);
const saveDecks=()=>{try{localStorage.setItem(DKEY,JSON.stringify(decks))}catch(e){}};
// Keep only complete prompts of the right shape
function clean(t,list){const s=x=>String(x==null?'':x).trim();
  return (Array.isArray(list)?list:[]).map(r=>{
    if(t==='E'){const q=s(r&&r[0]),a=s(r&&r[1]);return q&&a?[q,a]:null}
    if(t==='F'){const it=Array.isArray(r&&r[0])?r[0].map(s):[],k=+(r&&r[1]);return it.length===4&&it.every(Boolean)&&k>=1&&k<=4?[it,k,s(r[2])]:null}
    return s(r)||null}).filter(Boolean)}
const shortTypes=src=>TYPES.filter(t=>clean(t,src[t]).length<5);
function applyActive(){const d=decks.active==='std'?{prompts:STD}:(deckById(decks.active)||{prompts:STD});
  for(const t of TYPES){const ok=clean(t,d.prompts[t]);PROMPTS[t]=ok.length>=5?ok:clean(t,STD[t])}}
function loadDecks(){try{const d=JSON.parse(localStorage.getItem(DKEY));
    if(d&&Array.isArray(d.list)){decks.list=d.list.filter(x=>x&&x.id&&x.prompts&&typeof x.name==='string');decks.active=d.active}}catch(e){}
  if(decks.active!=='std'&&!deckById(decks.active))decks.active='std';applyActive()}
// After the prompts change, make sure the prompt on screen still exists
function repair(){if(!S)return;const q=S.prompt;
  if(q&&!q.own&&!(PROMPTS[q.type]&&PROMPTS[q.type][q.i]))newPrompt(PROMPTS[q.type]?q.type:'R');
  if(S.topics&&S.topics.some(i=>!PROMPTS.R[i]))threeTopics()}
function refreshGame(){applyActive();if(S){S.used={};repair();render()}}

function deckList(msg){editing=null;
  const act=decks.active==='std'?STD:(deckById(decks.active)||{prompts:STD}).prompts,short=shortTypes(act);
  const rows=[{id:'std',name:'Standard (built in)'},...decks.list].map(d=>{const on=decks.active===d.id,std=d.id==='std';
    return `<div class="deck${on?' on':''}"><b>${esc(d.name)}</b>${btn(on?'In use':'Use','deckuse',d.id,on?'sel':'',on)}${std?'':btn('Edit','deckedit',d.id)}${btn('Copy','deckcopy',d.id)}${std?'':btn('Share','deckexport',d.id)}${std?'':btn('Delete','deckdel',d.id)}</div>`}).join('');
  openOverlay(`<div class="over"><div class="dk"><div class="sticky"><h2>Prompt decks</h2>${btn('Close','close',undefined,'main')}</div>
    <p>The deck in use supplies every prompt in the game. To make your own, copy a deck and edit the copy. Decks are saved on this device.</p>
    ${msg?`<p class="note">${esc(msg)}</p>`:''}${short.length?`<p class="note">The deck in use has fewer than 5 complete prompts for ${short.map(t=>TASK[t][0]).join(', ')}, so the Standard prompts are used for those.</p>`:''}
    ${rows}${btn('Import a deck','deckimport')}</div></div>`,'#overlay [data-a=close]')}
function promptRow(t,r,i,n){
  const del=btn('×','pdel',t+':'+i,'x',n<=5); // a deck keeps at least five of each
  const inp=(k,val,ph,cls)=>`<input data-t="${t}" data-i="${i}" data-k="${k}" placeholder="${ph}" value="${esc(val)}"${cls?` class="${cls}"`:''}>`;
  if(t==='E')return `<div class="prow">${inp(0,r[0],'Question')}${inp(1,r[1],'Answer','ans')}${del}</div>`;
  if(t==='F'){const it=r[0]||['','','',''];
    return `<div class="fcard"><div class="prow">${inp('c',r[2]||'','Category, e.g. Rivers')}${del}</div><div class="four">${[0,1,2,3].map(k=>inp('i'+k,it[k]||'','Item '+(k+1))).join('')}</div><div class="prow"><span>Invented item:</span>${[1,2,3,4].map(k=>btn(k,'pfake',t+':'+i+':'+k,(+r[1]===k?'sel ':'')+'x')).join('')}</div></div>`}
  return `<div class="prow">${inp(0,r,'Prompt')}${del}</div>`}
function deckEdit(focusSel,scroll){
  const d=deckById(editing);if(!d)return deckList();
  const old=document.querySelector('#overlay .over>div'),top=scroll===true&&old?old.scrollTop:0,t=editTab,list=d.prompts[t]||(d.prompts[t]=[]);
  openOverlay(`<div class="over"><div class="dk"><div class="sticky"><h2>Edit deck</h2>${btn('Done','deckdone',undefined,'main')}</div>
    <input class="dname" data-f="name" maxlength="30" value="${esc(d.name)}" aria-label="Deck name">
    <div class="tabs">${TYPES.map(k=>btn(TASK[k][0]+' ('+clean(k,d.prompts[k]).length+')','ptab',k,k===t?'sel':'')).join('')}</div>
    <p>${HINT[t]} Empty or incomplete rows are ignored.</p>${list.map((r,i)=>promptRow(t,r,i,list.length)).join('')}${btn('Add a prompt','padd',t)}</div></div>`,focusSel||'#overlay [data-a=deckdone]');
  const box=document.querySelector('#overlay .over>div');if(box&&scroll)box.scrollTop=scroll==='bottom'?box.scrollHeight:top}
function exportDeck(id){const d=deckById(id);if(!d)return;const text=JSON.stringify({wagerDeck:1,name:d.name,prompts:d.prompts});
  const done=()=>deckList('Deck copied. Paste it into a note or message to keep it or to move it to another device.');
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(done,()=>{prompt('Copy this deck:',text)});else prompt('Copy this deck:',text)}
function importDeck(){const t=prompt('Paste a deck copied from The Wager:');if(!t)return;
  try{const o=JSON.parse(t);if(!o||o.wagerDeck!==1||!o.prompts)throw 0;
    const p={},bad=[];for(const k of TYPES){p[k]=clean(k,o.prompts[k]);if(p[k].length<5)bad.push(TASK[k][0])}
    if(bad.length)return deckList('Not imported: fewer than 5 complete prompts for '+bad.join(', ')+'.');
    decks.list.push({id:newId(),name:String(o.name||'Imported deck').slice(0,30),prompts:p});saveDecks();deckList('Deck imported.')}
  catch(e){deckList('That text is not a Wager deck.')}}
function deckClick(a,v){
  switch(a){
  case 'decks':deckList();return true;
  case 'deckuse':decks.active=v;saveDecks();refreshGame();deckList();return true;
  case 'deckedit':editing=v;editTab='E';deckEdit();return true;
  case 'deckcopy':{const src=v==='std'?{name:'My deck',prompts:STD}:deckById(v);if(!src)return true;
    const d={id:newId(),name:(v==='std'?'My deck':src.name+' copy').slice(0,30),prompts:JSON.parse(JSON.stringify(src.prompts))};
    decks.list.push(d);saveDecks();editing=d.id;editTab='E';deckEdit();return true}
  case 'deckdel':{const d=deckById(v);
    if(d&&confirm('Delete the deck "'+d.name+'"?')){decks.list=decks.list.filter(x=>x!==d);if(decks.active===v)decks.active='std';saveDecks();refreshGame()}
    deckList();return true}
  case 'deckdone':deckDirty=false;refreshGame();deckList();return true;
  case 'deckexport':exportDeck(v);return true;
  case 'deckimport':importDeck();return true;
  case 'ptab':editTab=v;deckEdit();return true;
  case 'padd':{const d=deckById(editing),l=d.prompts[v]||(d.prompts[v]=[]);l.push(v==='E'?['','']:v==='F'?[['','','',''],1,'']:'');
    saveDecks();deckDirty=true;deckEdit('#overlay [data-t="'+v+'"][data-i="'+(l.length-1)+'"]','bottom');return true}
  case 'pdel':{const[t,i]=v.split(':'),d=deckById(editing);d.prompts[t].splice(+i,1);saveDecks();deckDirty=true;deckEdit(null,true);return true}
  case 'pfake':{const[t,i,k]=v.split(':'),d=deckById(editing);d.prompts[t][+i][1]=+k;saveDecks();deckDirty=true;deckEdit(null,true);return true}
  }
  return false}
// Typing in the editor is saved straight away
document.addEventListener('input',e=>{const el=e.target;if(!editing||!el.closest||!el.closest('#overlay'))return;
  const d=deckById(editing);if(!d)return;
  if(el.dataset.f==='name'){d.name=el.value;saveDecks();return}
  if(el.dataset.t===undefined)return;
  const t=el.dataset.t,i=+el.dataset.i,k=el.dataset.k,row=d.prompts[t]&&d.prompts[t][i];if(row===undefined)return;
  if(t==='E')row[+k]=el.value;
  else if(t==='F'){if(k==='c')row[2]=el.value;else row[0][+k.slice(1)]=el.value}
  else d.prompts[t][i]=el.value;
  deckDirty=true;saveDecks()});

// ---------- Quick tour: shown once at the first new game, replayable from Rules ----------
const TKEY='wager-tour-v1';
const tourSeen=()=>{try{return !!localStorage.getItem(TKEY)}catch(e){return true}};
const tourMark=()=>{try{localStorage.setItem(TKEY,'1')}catch(e){}};
const ico=k=>`<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#17212b" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
const TOUR=[
  {art:()=>[0,1,2,3].map(badge).join(''),h:'Race to square 100',p:["Be the first to reach square 100. Tokens don't score: they pay for moves, bets and traps.","Everyone plays on this one shared screen."]},
  {art:()=>face(5,56)+face(2,56),h:'Your turn: roll, then choose',p:["Tap Roll the die, then move by the new roll or by your pocket die. The one you don't use becomes your next pocket die.","Pay 1 token to move one more or one less."]},
  {art:()=>['E','N','M','F'].map(ico).join(''),h:'Yellow squares are tasks',p:["Stake 1 to 3 tokens, then take on the task. Succeed to win your stake, fail to lose it.","Everyone else can bet 1 token on how it goes."]},
  {art:()=>['W','G','T'].map(ico).join('')+coin(),h:'Purple and blue squares',p:["Swap pocket dice, place a free gate, steal half of a rival's tokens, or collect 2 tokens from the bank."]},
  {art:()=>'<span style="font-size:44px">▲ ▼</span>',h:'Ladders, snakes and gates',p:["Pay the toll to climb a ladder, or the bribe to stay above a snake. Can't pay? You stay or slide.","Spend 2 tokens to set a gate on a task square. A rival who lands on it pays you 3 tokens or goes back 6."]},
  {art:()=>'',h:'Handy buttons',p:["Undo takes back a step. Rules is the full rulebook. Prompts lets you edit the question decks. New game starts over.","Have fun, and bet wisely."]}
];
let tourStep=0;
function tour(i){tourStep=i;const c=TOUR[i],last=i===TOUR.length-1;
  openOverlay(`<div class="over"><div class="tourcard"><div class="ico">${c.art()}</div><h2>${c.h}</h2>${c.p.map(x=>`<p>${esc(x)}</p>`).join('')}
    <div class="dots">${TOUR.map((_,k)=>`<i class="${k===i?'on':''}"></i>`).join('')}</div>
    <div class="row" style="width:100%">${i?btn('Back','tourback'):''}${btn(last?'Start playing':'Next','tournext',undefined,'main',false,true)}</div>${last?'':btn('Skip the tour','tourskip')}</div></div>`,'#overlay [data-a=tournext]')}

function setup(){
  const old=[...document.querySelectorAll('#overlay input')].map(i=>i.value);
  openOverlay(`<div class="over"><div><h2>The Wager: new game</h2><p>How many players?</p><div class="row">${[2,3,4,5,6].map(n=>btn(n,'count',n,n===setupCount?'sel':'')).join('')}</div>
  <p>Names, in turn order:</p>${Array.from({length:setupCount},(_,i)=>`<div class="row"><span style="align-self:center">${badge(i)}</span><input maxlength="14" placeholder="Player ${i+1}" value="${esc(old[i]||'')}"></div>`).join('')}
  ${btn('Start game','startgame',undefined,'main')}${S?btn('Back to current game','close'):''}</div></div>`,'#overlay input');
}
function rules(){
  openOverlay(`<div class="over"><div class="rules" style="padding-top:0">
<style>.rules h3{margin:10px 0 0;font-size:19px}.rules p,.rules td,.rules th{font-size:16px;line-height:1.4}.rules ul,.rules ol{margin:0;padding-left:22px}.rules table{border-collapse:collapse;width:100%}.rules td,.rules th{border:1px solid #c5ccd3;padding:6px 8px;text-align:left;vertical-align:top}.rules>*{flex:none}</style>
<div style="position:sticky;top:0;background:#fff;display:flex;align-items:center;justify-content:space-between;padding:16px 0 10px;border-bottom:2px solid #17212b"><h2>Rules</h2><span style="display:flex;gap:8px">${btn('Quick tour','tour')}${btn('Close','close',undefined,'main')}</span></div>

<h3>Goal</h3>
<p>Be the first to reach square 100 or beyond. You don't need an exact number. Tokens don't count towards winning, and there is no time limit.</p>

<h3>Setup</h3>
<ul><li>2–6 players (the game is designed for 4–6). Turns follow the order of the names.</li>
<li>Everyone starts on square 1 with <b>5 tokens</b> and a <b>pocket die</b>: a random number from 1 to 6 that everyone can see.</li></ul>

<h3>Your turn, step by step</h3>
<ol><li><b>No tokens?</b> First do the free task shown. Succeed to get 2 tokens; if you fail or skip, you get none. Then carry on with your turn.</li>
<li><b>Gate (optional):</b> pay 2 tokens to place one (see Gates).</li>
<li><b>Roll</b> the die.</li>
<li><b>Choose your number:</b> the new roll or your pocket die. If you use the pocket die, the new roll is saved as your pocket die. If you use the new roll, your pocket die stays the same.</li>
<li><b>Adjust (optional):</b> pay 1 token to move one more or one less, once per turn. You must move at least 1.</li>
<li><b>Move</b>, then do what the square says.</li></ol>

<h3>Squares</h3>
<table><tr><th>Square</th><th>What happens</th></tr>
<tr><td>Task (yellow)</td><td>One of seven tasks, named on the square (see Tasks).</td></tr>
<tr><td>Swap (purple)</td><td>Exchange pocket dice with a rival, or keep yours.</td></tr>
<tr><td>Free gate (purple)</td><td>Place your gate for free, or move the one you already have. You may skip.</td></tr>
<tr><td>Steal (purple)</td><td>Take half of one rival's tokens, rounded down: from 7 you take 3. A rival needs at least 2 tokens. Or decline.</td></tr>
<tr><td>Bank bonus (blue)</td><td>Collect 2 tokens.</td></tr>
<tr><td>Ladder (green)</td><td>Pay the toll to climb, or stay.</td></tr>
<tr><td>Big ladder (orange)</td><td>Climbs more than 15. Pay the toll, then take the challenge.</td></tr>
<tr><td>Snake (red)</td><td>Pay the bribe to stay, or slide down.</td></tr>
<tr><td>Blank (white)</td><td>Nothing happens. Ladders and snakes all end on blank squares.</td></tr></table>

<h3>Ladders and snakes</h3>
<ul><li>The label shows where it leads and the price: <b>▲44 · 3</b> means up to 44 for 3 tokens.</li>
<li>The price is 1 or 3 tokens. It goes to the bank.</li>
<li>If you can't afford a toll, you stay. If you can't afford a bribe, you slide.</li></ul>

<h3>Big ladder challenge</h3>
<ol><li>Pay the toll.</li>
<li>The next player picks one of three topics, asks for three others, or sets their own.</li>
<li>Name five in 20 seconds. Succeed and you climb.</li>
<li>If you fail, the player who chose must name five on the same topic. If they can, you stay and lose the toll. If they can't, you climb anyway.</li></ol>

<h3>Tasks</h3>
<ol><li><b>Stake</b> 1–3 tokens (no more than you have). With none, you play without a stake.</li>
<li><b>Side bets:</b> each rival with a token may bet 1 on "Yes" (you succeed) or "No" (you fail). Betting is optional. In Mind meld and Category duel the next player takes part, so they can't bet on that task.</li>
<li><b>Start the task</b> to see the prompt. Anyone can tap "Skip this prompt" for a new one, so agree when that's fair.</li>
<li><b>Result:</b> success wins you your stake from the bank; failure loses it. Correct bets win 1 token; wrong bets lose 1.</li></ol>
<table><tr><th>Task</th><th>What to do</th><th>Time</th></tr>
<tr><td>Estimate</td><td>Guess a figure. Agree how close counts before tapping "Reveal answer".</td><td>No limit</td></tr>
<tr><td>Rapid list</td><td>Name five things on the topic.</td><td>20 s</td></tr>
<tr><td>Never say it</td><td>The next player asks you questions. Answer without saying any word on the card. Anyone who hears one calls it. Surviving is a success.</td><td>30 s</td></tr>
<tr><td>Mind meld</td><td>You and the next player say a word from the category at the same time (3, 2, 1, go). If the words differ, both say a word that links the two. Matching within three tries is a success.</td><td>No limit</td></tr>
<tr><td>Tongue twister</td><td>Say the twister three times in a row. Anyone can call a slip. A clean run is a success.</td><td>20 s</td></tr>
<tr><td>Category duel</td><td>You and the next player take turns naming items in the category, you first. The first to repeat, freeze for 3 seconds or go off-category loses. Outlasting them is a success.</td><td>No limit</td></tr>
<tr><td>Spot the fake</td><td>Four items, one invented. Name the fake, then tap "Reveal answer".</td><td>15 s</td></tr></table>
<p>The timer doesn't start by itself and doesn't decide the result: tap Success or Fail. ◆ marks a more serious prompt.</p>

<h3>Gates (your traps)</h3>
<ul><li>Place it before rolling, on a task square from 2 to 93 with no player or gate on it.</li>
<li>Each player can have only one gate on the board. It stays until a rival lands on it.</li>
<li>Passing over a gate, or landing on your own, does nothing.</li>
<li>Landing on a rival's gate: <b>pay the owner 3 tokens</b> and then play the square as usual, or <b>go back 6</b> and end your turn (that square does nothing). With fewer than 3 tokens you must go back. The gate is then removed.</li></ul>

<h3>Good to know</h3>
<ul><li>Only your die move triggers a square. Arriving by ladder, snake or going back does not.</li>
<li>The group settles any argument about a task. A majority vote works well.</li></ul>

<h3>Controls</h3>
<ul><li><b>Undo</b> takes back a step. Rolling again after Undo gives the same number.</li>
<li><b>New game</b> starts over. The current game is otherwise saved on this device.</li>
<li><b>Prompts</b> opens your question decks: switch deck, copy a deck and edit the copy, or share and import decks. Decks are saved on this device.</li>
<li><b>Quick tour</b> (top of this window) replays the short introduction.</li>
<li>Keyboard: <b>Enter</b> presses the highlighted button, <b>arrows</b> move the highlight (or scroll these rules), <b>Esc</b> closes a window or cancels a gate purchase.</li></ul>
</div></div>`,'#overlay [data-a=close]');
}
document.addEventListener('click',e=>{
  const sq=e.target.closest('#board [data-n]');
  if(sq){if(S&&S.gateMode){const snap=JSON.stringify(S);if(ACT.place(+sq.dataset.n)!==false){history.push(snap);save();render()}}return}
  const b=e.target.closest('button');if(!b||b.disabled)return;
  const a=b.dataset.a,v=b.dataset.v;
  if(navigator.wakeLock) navigator.wakeLock.request('screen').catch(()=>{});
  if(a==='newgame') return setup();
  if(a==='rules') return rules();
  if(deckClick(a,v)) return;
  if(a==='tour') return tour(0);
  if(a==='tourback') return tour(tourStep-1);
  if(a==='tournext') return tourStep>=TOUR.length-1?(closeOverlay(),focusNext()):tour(tourStep+1);
  if(a==='tourskip'){closeOverlay();return focusNext()}
  if(a==='close'){closeOverlay();return focusNext()}
  if(a==='count'){setupCount=+v;setup();return document.querySelector(`#overlay [data-a=count][data-v="${v}"]`).focus()}
  if(a==='startgame'){const names=[...document.querySelectorAll('#overlay input')].map((i,k)=>i.value.trim()||'Player '+(k+1));stopTimer();clearDice();start(names);closeOverlay();save();render();if(!tourSeen()){tourMark();tour(0)}return}
  if(a==='timer'){
    if(tick){stopTimer();return render('#action [data-a=timer]')}
    timeLeft=+v;tick=setInterval(()=>{timeLeft--;const c=$('clock');if(c)c.textContent=timeLeft>0?timeLeft:'Time!';if(timeLeft<=0){clearInterval(tick);tick=null;timeLeft=null}},1000);
    return render('#action [data-a=timer]')}
  if(a==='undo'){if(history.length){stopTimer();clearDice();S=JSON.parse(history.pop());save();render()}return}
  const snap=JSON.stringify(S);
  if(!['die','adj','stake','bet','gate','skip','answer','topic','ownTopic','moreTopics'].includes(a)){history.push(snap);if(history.length>60)history.shift();stopTimer()}
  if(a==='roll'){ACT.roll();save();return castDie()}
  if(!rolling)clearDice(); // any other action clears the die from the board
  const before=S.players.map(p=>p.pos);
  ACT[a](v);save();render(a==='bet'?`#action [data-a=bet][data-v="${v}"]`:null);slide(before,a);
});
// Keyboard: Enter presses the highlighted button, arrows move the highlight
if(matchMedia('(pointer:fine)').matches) document.body.classList.add('kb');
document.addEventListener('pointerdown',()=>{if(!matchMedia('(pointer:fine)').matches)document.body.classList.remove('kb')});
function moveSquare(key){
  const ok=[];for(let n=2;n<=93;n++)if(gateOK(n))ok.push(n);
  if(!ok.length)return;
  if(!kbSq||!ok.includes(kbSq)){kbSq=ok.find(n=>n>cur().pos)||ok[0];return}
  const[x,y]=center(kbSq),[ax,ay]={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[key];
  let best=null,score=1e9; // nearest legal square in that direction on screen
  for(const n of ok){const[u,v]=center(n),along=(u-x)*ax+(v-y)*ay,off=Math.abs((u-x)*ay)+Math.abs((v-y)*ax);
    if(along>0&&along+off*2<score){score=along+off*2;best=n}}
  if(best)kbSq=best;
}
document.addEventListener('keydown',e=>{
  const k=e.key,open=!!$('overlay').innerHTML,el=document.activeElement;
  document.body.classList.add('kb');
  if(k==='Enter'&&e.repeat){e.preventDefault();return} // holding Enter must not skip turns
  if(k==='Escape'){if(open&&S){closeOverlay();focusNext()}else if(S&&S.gateMode==='buy'){S.gateMode=null;save();render()}return}
  if(el&&el.tagName==='INPUT'){
    if(k==='Enter'){e.preventDefault();const all=[...document.querySelectorAll('#overlay input')],nxt=all[all.indexOf(el)+1];
      if(nxt)nxt.focus();else{const sg=document.querySelector('[data-a=startgame]');if(sg)sg.click()}}
    return}
  const gate=!open&&S&&S.gateMode;
  if(k.startsWith('Arrow')){e.preventDefault();
    const book=document.querySelector('#overlay .rules');
    if(book){book.scrollBy(0,k==='ArrowDown'?120:k==='ArrowUp'?-120:0);return}
    if(gate){if(el)el.blur();moveSquare(k);board();return}
    const list=[...document.querySelectorAll(open?'#overlay button:not([disabled]),#overlay input':'#action button:not([disabled]),#stage button')];
    if(!list.length)return;
    const i=list.indexOf(el),d=(k==='ArrowLeft'||k==='ArrowUp')?-1:1;
    list[i<0?(d>0?0:list.length-1):(i+d+list.length)%list.length].focus();return}
  if(k==='Enter'&&(!el||el===document.body)){e.preventDefault();
    if(gate){if(kbSq){const snap=JSON.stringify(S);if(ACT.place(kbSq)!==false){history.push(snap);save();render()}}return}
    const def=document.querySelector((open?'#overlay':'#action')+' [data-default]');if(def)def.click()}
});
loadDecks();load();render();if(!S)setup();
