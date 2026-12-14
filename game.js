'use strict';
const LADDERS={42:[80,3],15:[45,3],3:[44,3],24:[64,3],65:[84,1],25:[36,1],12:[29,1],6:[16,1]};
const SNAKES={93:[67,3],46:[7,3],81:[41,3],53:[11,3],56:[27,3],89:[73,1],48:[28,1],70:[50,1],74:[55,1],47:[34,1]};
const COLORS=['#1d4ed8','#be185d','#15803d','#7c3aed','#b45309','#0f172a'];
const KIND={}; // square number -> type, built exactly as on the printed board
(()=>{
  const ends=Object.values(LADDERS).concat(Object.values(SNAKES)).map(v=>v[0]);
  const free=[];for(let n=2;n<100;n++) if(!LADDERS[n]&&!SNAKES[n]&&!ends.includes(n)) free.push(n);
  const spread=(p,k)=>Array.from({length:k},(_,i)=>p[Math.floor((i+.5)*p.length/k)]);
  const bonus=spread(free,8),acts=spread(free.filter(n=>!bonus.includes(n)),18);
  bonus.forEach(n=>KIND[n]='B');
  acts.forEach((n,i)=>KIND[n]=['W','G','T'][i%3]);
  free.filter(n=>!KIND[n]).forEach((n,i)=>KIND[n]=['E','R','P','S'][i%4]);
})();
const TASK={E:['Estimate','guesses a figure. Agree how close counts before checking.',0],
  R:['Rapid list','names five in 20 seconds.',20],
  P:['Persuade','gives a 45-second sales pitch.',45],
  S:['Story','tells a true story, then answers a follow-up question.',60]};
const ICON={E:'M3 18a9 9 0 0 1 18 0M12 18l4-6M3 18h18',R:'M13 2L5 14h6l-1 8 9-13h-6z',P:'M3 10v4h4l9 5V5l-9 5zM19 9a4 4 0 0 1 0 6',
  S:'M4 4h16v12H10l-5 4v-4H4z',W:'M4 8h15l-4-4M20 16H5l4 4',G:'M5 21V4h12l-3 4 3 4H5',T:'M12 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0M3 15h5l4 3h7M3 20h5',B:'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 7v10M7 12h10'};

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

const KEY='wager-v1';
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
function begin(){S.prompt=null;S.topics=null;S.phase=cur().tok<=0?'free':'begin';if(S.phase==='free')newPrompt(['R','P','S'][rnd(3)]);S.roll=null;S.die=null;S.adj=0;S.gateMode=null;S.bets={};S.stake=1;}
function endTurn(msg){S.prompt=null;S.msg=msg;S.phase='end';}
const gateAt=n=>S.players.find(p=>p.gate===n);
const gateOK=n=>KIND[n]&&'ERPS'.includes(KIND[n])&&n<=93&&!gateAt(n)&&!S.players.some(p=>p.pos===n);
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
  else if(KIND[n]==='T') S.phase=S.players.some(q=>q!==p&&q.tok>0)?'steal':(endTurn('Nobody has a token to steal.'),'end');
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
  steal(i){const p=cur(),q=S.players[i];q.tok--;p.tok++;endTurn(p.name+' took a token from '+q.name+'.')},
  pass(){endTurn('Skipped.')},
  stake(v){S.stake=+v},
  bet(v){const[i,side]=v.split(':');if(S.bets[i]===side)delete S.bets[i];else S.bets[i]=side},
  reveal(){S.phase='task';newPrompt(KIND[cur().pos])},
  result(v){const p=cur(),ok=v==='win';p.tok=Math.max(0,p.tok+(ok?S.stake:-S.stake));
    for(const[i,side]of Object.entries(S.bets)){const q=S.players[i];q.tok=Math.max(0,q.tok+((side==='yes')===ok?1:-1))}
    endTurn(p.name+(ok?' succeeded.':' did not make it.')+(Object.keys(S.bets).length?' Side bets are settled.':''))},
  next(){S.turn=(S.turn+1)%S.players.length;begin()}
};

// def marks the one button Enter presses; real choices never get it
function btn(label,a,v,cls,off,def){return `<button data-a="${a}"${v!==undefined?` data-v="${v}"`:''} class="${cls||''}"${off?' disabled':''}${def?' data-default':''}>${label}</button>`}
function panel(){
  const p=cur(),name=esc(p.name),nx=esc(nextP().name);
  const rivals=S.players.filter(q=>q!==p);
  let h='';
  switch(S.phase){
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
  case 'steal':h=`<h2>Steal a token</h2>${rivals.map(q=>btn(`${esc(q.name)} (${q.tok})`,'steal',q.i,'',q.tok<1)).join('')}${btn('No thanks','pass')}`;break;
  case 'freegate':h=`<h2>Free gate</h2><p>Tap a highlighted task square to ${p.gate?'move':'place'} your gate.</p>${btn('Skip','skipGate')}`;break;
  case 'stake':{const t=TASK[KIND[p.pos]],max=Math.min(3,p.tok);h=`<h2>${t[0]}</h2>
    <p>${max?name+', how much do you stake?':name+' has no tokens, so plays for pride.'}</p>${max?`<div class="row">${[1,2,3].map(v=>btn(v,'stake',v,S.stake===v?'sel':'',v>max)).join('')}</div>`:''}
    <p>Side bets (1 token): will ${name} succeed?</p>${rivals.map(q=>`<div class="row" style="align-items:center"><span style="flex:1.3">${esc(q.name)}</span>${btn('Yes','bet',q.i+':yes',S.bets[q.i]==='yes'?'sel':'',q.tok<1)}${btn('No','bet',q.i+':no',S.bets[q.i]==='no'?'sel':'',q.tok<1)}</div>`).join('')}
    ${btn('Start the task','reveal',undefined,'main',false,true)}`;break}
  case 'task':{const t=TASK[KIND[p.pos]];h=`<h2>${t[0]}</h2><p>${name} ${t[1]}${KIND[p.pos]==='S'?' '+nx+' asks it.':''}</p>${t[2]?timer(t[2]):''}<div class="row">${btn('Success','result','win','main')}${btn('Fail','result','fail')}</div>`;break}
  case 'end':h=`<h2>${esc(S.msg)}</h2>${btn('Next: '+nx,'next',undefined,'main',false,true)}`;break;
  case 'win':h=`<h2>${name} wins! 🎉</h2>${btn('New game','newgame',undefined,'main',false,true)}`;break;
  }
  $('action').innerHTML=h;
  $('players').innerHTML=S.players.map(q=>`<div class="pl ${q===p?'on':''}">${badge(q.i)}<b>${esc(q.name)}</b><span>sq ${q.pos}</span><span class="stat">${coin()}${q.tok}</span><span class="stat">${face(q.pocket,22)}${q.pocket}</span></div>`).join('');
}
// The prompt card covers the board; shown twice so both sides of the table can read it
const HEAD={E:'Estimate',R:'Name five',P:'Persuade us (45 seconds)',S:'Tell a true story about'};
function stage(){
  const q=S&&S.prompt;
  if(!q||!['task','challenge','chooser','free'].includes(S.phase)){$('stage').innerHTML='';return}
  const item=q.own?'':PROMPTS[q.type][q.i];
  const text=q.own?esc(nextP().name)+' names the topic':esc(q.type==='E'?item[0]:item);
  const side=c=>`<div class="side ${c}"><small>${HEAD[q.type]}</small><div>${text}</div>${q.answer?`<strong>${esc(item[1])}</strong>`:''}</div>`;
  const tools=(S.phase==='task'||S.phase==='free'?btn('Skip this prompt','skip'):'')+(q.type==='E'&&!q.answer?btn('Reveal answer','answer'):'');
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
    if(k) bg='ERPS'.includes(k)?'#fdf0c8':k==='B'?'#dcecff':'#eadcf8';
    if(n===1||n===100) bg='#d9dee4';
    if(LADDERS[n]){bg=LADDERS[n][0]-n>15?'#ffbf80':'#cdeae5';label='▲'+LADDERS[n][0]+' · '+LADDERS[n][1]}
    if(SNAKES[n]){bg='#f8d7d7';label='▼'+SNAKES[n][0]+' · '+SNAKES[n][1]}
    if(k==='W')label='SWAP';if(k==='G')label='FREE GATE';if(k==='T')label='STEAL';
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
      h+=`<g pointer-events="none">${piece(q.i,x+dx,y+dy+3,k,q===cur())}</g>`}
    if(S.gateMode&&kbSq&&gateOK(kbSq)){const[x,y]=center(kbSq);h+=`<rect pointer-events="none" x="${x-46}" y="${y-41}" width="92" height="82" fill="none" stroke="#f59e0b" stroke-width="8"/>`}
  }
  $('board').innerHTML=h;
}
function render(keep){if(!S||!S.gateMode)kbSq=null;board();stage();if(S){panel()}else{$('players').innerHTML='';$('action').innerHTML=''}focusNext(keep)}
// Keep the highlight where it was (keep), otherwise move it to the default button
function focusNext(keep){if($('overlay').innerHTML)return;
  const el=(keep&&document.querySelector(keep))||document.querySelector('#action [data-default]');
  if(el)el.focus({preventScroll:true});else if(document.activeElement)document.activeElement.blur()}
const openOverlay=(html,sel)=>{$('overlay').innerHTML=html;$('app').inert=true;const el=document.querySelector(sel);if(el)el.focus()};
const closeOverlay=()=>{$('overlay').innerHTML='';$('app').inert=false};

function setup(){
  const old=[...document.querySelectorAll('#overlay input')].map(i=>i.value);
  openOverlay(`<div class="over"><div><h2>The Wager: new game</h2><p>How many players?</p><div class="row">${[2,3,4,5,6].map(n=>btn(n,'count',n,n===setupCount?'sel':'')).join('')}</div>
  <p>Names, in turn order:</p>${Array.from({length:setupCount},(_,i)=>`<div class="row"><span style="align-self:center">${badge(i)}</span><input maxlength="14" placeholder="Player ${i+1}" value="${esc(old[i]||'')}"></div>`).join('')}
  ${btn('Start game','startgame',undefined,'main')}${S?btn('Back to current game','close'):''}</div></div>`,'#overlay input');
}
function rules(){
  openOverlay(`<div class="over"><div><h2>Rules</h2><ul>
  <li><b>Goal:</b> be first to reach 100 or beyond. Tokens don't score.</li>
  <li>Everyone starts with 5 tokens and a pocket die.</li>
  <li><b>Gate:</b> before rolling, pay 2 tokens to place one on an unoccupied task square (2–93).</li>
  <li><b>Move</b> by the new roll or your pocket die. The unused one becomes your pocket die. Pay 1 token to move one more or less.</li>
  <li><b>Ladder:</b> pay the toll or stay. <b>Snake:</b> pay the bribe or slide.</li>
  <li><b>Orange ladder:</b> pay, then name five in 20 seconds on the next player's topic. If you fail and they can name five, you stay; if they can't, you climb.</li>
  <li><b>Task:</b> stake 1–3 tokens and win or lose them. Others may bet 1 token. Then the prompt appears.</li>
  <li><b>Rival's gate:</b> pay the owner 3 tokens or go back 6.</li>
  <li><b>Purple squares:</b> swap pocket dice, place a free gate, or steal a token.</li>
  <li><b>Blue:</b> collect 2 tokens. <b>Blank:</b> nothing.</li></ul>${btn('Close','close',undefined,'main')}</div></div>`,'#overlay [data-a=close]');
}

document.addEventListener('click',e=>{
  const sq=e.target.closest('#board [data-n]');
  if(sq){if(S&&S.gateMode){const snap=JSON.stringify(S);if(ACT.place(+sq.dataset.n)!==false){history.push(snap);save();render()}}return}
  const b=e.target.closest('button');if(!b||b.disabled)return;
  const a=b.dataset.a,v=b.dataset.v;
  if(navigator.wakeLock) navigator.wakeLock.request('screen').catch(()=>{});
  if(a==='newgame') return setup();
  if(a==='rules') return rules();
  if(a==='close'){closeOverlay();return focusNext()}
  if(a==='count'){setupCount=+v;setup();return document.querySelector(`#overlay [data-a=count][data-v="${v}"]`).focus()}
  if(a==='startgame'){const names=[...document.querySelectorAll('#overlay input')].map((i,k)=>i.value.trim()||'Player '+(k+1));stopTimer();start(names);closeOverlay();save();return render()}
  if(a==='timer'){
    if(tick){stopTimer();return render('#action [data-a=timer]')}
    timeLeft=+v;tick=setInterval(()=>{timeLeft--;const c=$('clock');if(c)c.textContent=timeLeft>0?timeLeft:'Time!';if(timeLeft<=0){clearInterval(tick);tick=null;timeLeft=null}},1000);
    return render('#action [data-a=timer]')}
  if(a==='undo'){if(history.length){stopTimer();S=JSON.parse(history.pop());save();render()}return}
  const snap=JSON.stringify(S);
  if(!['die','adj','stake','bet','gate','skip','answer','topic','ownTopic','moreTopics'].includes(a)){history.push(snap);if(history.length>60)history.shift();stopTimer()}
  ACT[a](v);save();render(a==='bet'?`#action [data-a=bet][data-v="${v}"]`:null);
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
      if(nxt)nxt.focus();else document.querySelector('[data-a=startgame]').click()}
    return}
  const gate=!open&&S&&S.gateMode;
  if(k.startsWith('Arrow')){e.preventDefault();
    if(gate){if(el)el.blur();moveSquare(k);board();return}
    const list=[...document.querySelectorAll(open?'#overlay button:not([disabled]),#overlay input':'#action button:not([disabled]),#stage button')];
    if(!list.length)return;
    const i=list.indexOf(el),d=(k==='ArrowLeft'||k==='ArrowUp')?-1:1;
    list[i<0?(d>0?0:list.length-1):(i+d+list.length)%list.length].focus();return}
  if(k==='Enter'&&(!el||el===document.body)){e.preventDefault();
    if(gate){if(kbSq){const snap=JSON.stringify(S);if(ACT.place(kbSq)!==false){history.push(snap);save();render()}}return}
    const def=document.querySelector((open?'#overlay':'#action')+' [data-default]');if(def)def.click()}
});
load();render();if(!S)setup();
