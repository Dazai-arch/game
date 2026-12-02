const $=s=>document.querySelector(s), cfg=window.APP_CONFIG||{};
$('#msg').textContent=cfg.message; $('#env').textContent='env: '+cfg.env; $('#host').textContent='host: '+location.host;
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('on',x===b));
  ['ttt','mem','snake'].forEach(g=>$('#'+g).hidden=g!==b.dataset.g);
  if(b.dataset.g!=='snake')clearInterval(sn.t);
});

/* ---- Tic-Tac-Toe (you = X, computer = O) ---- */
let tb,turn,over;
const L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const win=p=>L.some(l=>l.every(i=>tb[i]===p));
function tttDraw(){const el=$('#tttBoard');el.innerHTML='';
  tb.forEach((v,i)=>{const d=document.createElement('div');d.className='cell';d.textContent=v;d.onclick=()=>tttMove(i);el.append(d)});}
function tttMove(i){
  if(over||tb[i])return; tb[i]='X';
  if(win('X')){over=1;$('#tttInfo').textContent='You win! 🎉'}
  else if(tb.every(Boolean)){over=1;$('#tttInfo').textContent='Draw'}
  else{const free=tb.map((v,k)=>v?null:k).filter(k=>k!==null);
    const pick=p=>free.find(k=>{tb[k]=p;const w=win(p);tb[k]='';return w});
    const m=pick('O')??pick('X')??(tb[4]?free[Math.random()*free.length|0]:4);
    tb[m]='O';
    if(win('O')){over=1;$('#tttInfo').textContent='Computer wins 🤖'}
    else if(tb.every(Boolean)){over=1;$('#tttInfo').textContent='Draw'}}
  tttDraw();
}
function tttInit(){tb=Array(9).fill('');over=0;$('#tttInfo').textContent='You are X';tttDraw()}
$('#tttReset').onclick=tttInit; tttInit();

/* ---- Memory Match ---- */
let first,lock,moves,pairs;
function memInit(){
  const e=['🐶','🐱','🚀','🍕','⚽','🎸','🌵','🐳'];
  const deck=[...e,...e].sort(()=>Math.random()-.5);
  first=null;lock=false;moves=0;pairs=0;$('#memInfo').textContent='Moves: 0';
  const el=$('#memBoard');el.innerHTML='';
  deck.forEach(v=>{const c=document.createElement('div');c.className='card';c.dataset.v=v;
    c.onclick=()=>flip(c);el.append(c)});
}
function flip(c){
  if(lock||c.classList.contains('up')||c.classList.contains('done'))return;
  c.classList.add('up');c.textContent=c.dataset.v;
  if(!first){first=c;return}
  moves++;$('#memInfo').textContent='Moves: '+moves;
  if(first.dataset.v===c.dataset.v){
    first.classList.add('done');c.classList.add('done');first=null;
    if(++pairs===8)$('#memInfo').textContent='Solved in '+moves+' moves! 🎉';
  }else{lock=true;const a=first;first=null;
    setTimeout(()=>{[a,c].forEach(x=>{x.classList.remove('up');x.textContent=''});lock=false},700)}
}
$('#memReset').onclick=memInit;memInit();

/* ---- Snake ---- */
const sn={t:null},cx=$('#cv').getContext('2d'),G=15,N=20;
const dirs={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]};
function snInit(){clearInterval(sn.t);
  Object.assign(sn,{body:[[10,10],[9,10],[8,10]],d:'R',nd:'R',food:[5,5],score:0});
  sn.t=setInterval(snTick,120);}
function snTick(){
  const [dx,dy]=dirs[sn.nd];sn.d=sn.nd;
  const h=[sn.body[0][0]+dx,sn.body[0][1]+dy];
  if(h[0]<0||h[1]<0||h[0]>=N||h[1]>=N||sn.body.some(s=>s[0]===h[0]&&s[1]===h[1])){
    clearInterval(sn.t);$('#snInfo').textContent='Game over! Score: '+sn.score;return}
  sn.body.unshift(h);
  if(h[0]===sn.food[0]&&h[1]===sn.food[1]){sn.score++;sn.food=[Math.random()*N|0,Math.random()*N|0]}
  else sn.body.pop();
  $('#snInfo').textContent='Score: '+sn.score;
  cx.fillStyle='#1e293b';cx.fillRect(0,0,300,300);
  cx.fillStyle='#ef4444';cx.fillRect(sn.food[0]*G,sn.food[1]*G,G-1,G-1);
  cx.fillStyle='#22c55e';sn.body.forEach(s=>cx.fillRect(s[0]*G,s[1]*G,G-1,G-1));
}
function turnTo(k){const o={U:'D',D:'U',L:'R',R:'L'};if(o[k]!==sn.d)sn.nd=k}
document.addEventListener('keydown',e=>{
  const m={ArrowUp:'U',ArrowDown:'D',ArrowLeft:'L',ArrowRight:'R'}[e.key];
  if(m&&sn.body){e.preventDefault();turnTo(m)}});
document.querySelectorAll('.pad button').forEach(b=>b.onclick=()=>sn.body&&turnTo(b.dataset.d));
$('#snReset').onclick=snInit;
