{
const $=i=>document.getElementById(i),all=q=>[...document.querySelectorAll(q)],root=document.documentElement;
let paused=matchMedia('(prefers-reduced-motion:reduce)').matches,clock=0,last=0,dirty=true;
const START=6; // a clock value at which every scene has something to show

/* ---------- wafer ---------- */
const gl=Wafer.init($('wafer')),mouse={x:0,y:0,tx:0,ty:0};
if(!gl)root.classList.add('nogl');
const count=()=>{const n=Wafer.alive();$('alive').textContent=`${n} of ${Wafer.total} chips on this wafer work.`;$('clean').hidden=n===Wafer.total;$('dusthint').hidden=n<Wafer.total;dirty=true};
count();if(!gl)document.querySelector('.yield').hidden=true;
$('clean').onclick=()=>{Wafer.clean();count()};
$('wafer').onclick=e=>{const b=$('wafer').getBoundingClientRect(),q=Wafer.hit(e.clientX-b.left,e.clientY-b.top);if(q&&Wafer.drop(q))count()};
addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;mouse.tx=e.clientX/innerWidth*2-1;mouse.ty=e.clientY/innerHeight*2-1},{passive:true});

/* ---------- lettering that shares out its width ---------- */
const lines=all('.stretch').map((el,n)=>({el,n,s:[...el.children].map(e=>({e,w:100}))}));
function stretch(l,t,jump){
  const b=l.el.getBoundingClientRect();if(b.bottom<0||b.top>innerHeight)return;
  const N=l.s.length,over=mouse.tx*.5+.5,near=clamp(1-Math.abs((mouse.ty*.5+.5)*innerHeight-(b.top+b.height/2))/(innerHeight*.45));
  const want=l.s.map((_,i)=>{const c=(i+.5)/N,wave=Math.cos((c-(t*.11%1))*TAU),m=1-Math.min(1,Math.abs(over-c)*2.2);return .5+lerp(wave*.42,m*1.5-.5,near)});
  const mean=want.reduce((a,b)=>a+b)/N;
  l.s.forEach((o,i)=>{const w=clamp(100+(want[i]-mean)*88,50,150);o.w=jump?w:lerp(o.w,w,.09);o.e.style.fontVariationSettings=`"wdth" ${o.w.toFixed(1)}`});
}
/* size each line so that it spans the page */
function fit(){lines.forEach(l=>{l.el.style.fontSize='';stretch(l,2,true);const box=l.el.clientWidth,r=l.s[l.s.length-1].e.getBoundingClientRect().right-l.el.getBoundingClientRect().left,f=parseFloat(getComputedStyle(l.el).fontSize);l.k=Math.min(1.5,box*.985/r);l.el.style.fontSize=Math.min(f*l.k,innerHeight*(l.n?.6:.5))+'px'});dirty=true}

/* ---------- project panels ---------- */
const panels=all('.panel'),pics=panels.map(p=>p.querySelector('canvas'));
const seen=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('in',e.isIntersecting)),{threshold:.35});panels.forEach(p=>seen.observe(p));

const algs=['FCFS','SSTF','LOOK'],full={FCFS:'First come, first served',SSTF:'Nearest request first',LOOK:'Sweep one way, then the other'};
function alg(a){DISK.alg=a;DISK.since=paused?clock+START-3:clock+START;all('#algs button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===a));$('travel').textContent=`${full[a]}: the head travels ${DISK.travel(a)} tracks.`;dirty=true}
algs.forEach(a=>{const b=document.createElement('button');b.textContent=a;b.onclick=()=>alg(a);$('algs').append(b)});alg('FCFS');

/* ---------- the RISC-V machine ---------- */
const PROGS={
'Weave':`  li   s0, 0x400     # the screen starts here
frame:
  addi s1, s1, 1     # shift the colours
  li   t0, 0
pixel:
  andi t1, t0, 15    # x
  srli t2, t0, 4     # y
  xor  t3, t1, t2
  add  t3, t3, s1
  slli t4, t0, 2     # 4 bytes per pixel
  add  t4, t4, s0
  sw   t3, 0(t4)
  addi t0, t0, 1
  slti t5, t0, 256
  bnez t5, pixel
  j    frame`,
'Ripple':`  li   s0, 0x400
frame:
  addi s1, s1, -1
  li   t0, 0
pixel:
  andi t1, t0, 15
  addi t1, t1, -8    # distance from the middle
  srai t2, t1, 31
  xor  t1, t1, t2
  srli t3, t0, 4
  addi t3, t3, -8
  srai t2, t3, 31
  xor  t3, t3, t2
  add  t1, t1, t3
  add  t1, t1, s1
  slli t4, t0, 2
  add  t4, t4, s0
  sw   t1, 0(t4)
  addi t0, t0, 1
  slti t5, t0, 256
  bnez t5, pixel
  j    frame`,
'Snake':`  li   s0, 0x400
step:
  addi s1, s1, 1     # colour
  addi t0, t0, 7     # jump seven pixels
  andi t0, t0, 255   # stay on the screen
  slli t4, t0, 2
  add  t4, t4, s0
  sw   s1, 0(t4)
  j    step`};
const LUT=['#14110f','#3a0a1a','#7a0a2c','#e3063f','#ff5a5f','#ff9fb8','#ffd9c2','#ffffff','#fff0a8','#ffc800','#d9a000','#8ff0d0','#35b8a6','#00808a','#00545f','#06262c'];
const px=new Int32Array(256),lcd=$('lcd').getContext('2d');let core=null,prog=null,acc=0,redraw=true,lastW=0,lastAt=0;
const hz=()=>Math.round(4*Math.pow(15000,$('hz').value/100)); // 4 Hz to 60 kHz
const showHz=()=>{const h=hz();$('hzv').textContent=h<1000?h+' Hz':(h/1000).toFixed(h<1e4?1:0)+' kHz'};
function screen(){redraw=false;lcd.fillStyle='#000';lcd.fillRect(0,0,640,640);for(let i=0;i<256;i++){lcd.fillStyle=LUT[px[i]&15];lcd.fillRect((i&15)*40+1,(i>>4)*40+1,38,38)}}
const FMT={R:[[7,'funct7',RED],[5,'rs2',MINT],[5,'rs1',YEL],[3,'funct3',PINK],[5,'rd',WHT],[7,'opcode','#9aa3a8']],I:[[12,'immediate',RED],[5,'rs1',YEL],[3,'funct3',PINK],[5,'rd',WHT],[7,'opcode','#9aa3a8']],
 S:[[7,'offset',RED],[5,'rs2',MINT],[5,'rs1',YEL],[3,'funct3',PINK],[5,'offset',RED],[7,'opcode','#9aa3a8']],J:[[20,'offset',RED],[5,'rd',WHT],[7,'opcode','#9aa3a8']]};
const kind=o=>({0x33:'R',0x23:'S',0x63:'S',0x6f:'J',0x37:'J'})[o]||'I';
$('bits').innerHTML='<b>0</b>'.repeat(32);const cells=[...$('bits').children];
const mark=n=>{const c=$('cur');c.style.display='block';c.dataset.n=n;c.style.transform=`translateY(${n*26-$('src').scrollTop}px)`};
function decode(w,at){const s=w.toString(2).padStart(32,'0'),f=FMT[kind(w&127)];let i=0;for(const[n,,c]of f)for(let k=0;k<n;k++,i++){cells[i].textContent=s[i];cells[i].style.background=c}
  mark(prog.lines[at]);const line=$('src').value.split('\n')[prog.lines[at]].replace(/#.*/,'').trim().replace(/\s+/g,' ');
  $('out').textContent='';const c=document.createElement('code');c.textContent=line;$('out').append(c,` is 0x${w.toString(16).padStart(8,'0')} at address ${at*4}. Left to right: ${f.map(q=>q[1]).join(', ')}.`)}
const halt=m=>{core=null;$('cur').style.display='none';if(m)$('out').textContent=m};
function load(){$('cur').style.display='none';px.fill(0);redraw=true;dirty=true;
  try{prog=RV.assemble($('src').value);core=RV.cpu(prog,(ad,v)=>{if(ad>=0x400){px[(ad-0x400)>>2]=v;redraw=true}});decode(prog.words[0],0)}
  catch(e){core=null;$('out').textContent=e.message;if(e.line!==undefined)mark(e.line)}}
function steps(n){let w,at;while(core&&n-->0){at=core.pc>>2;try{w=core.step()}catch(e){return halt(e.message)}if(w===false)return halt('The program reached its last line and stopped.');lastW=w;lastAt=at}if(w)decode(lastW,lastAt)}
function pick(n){$('src').value=PROGS[n];$('src').scrollTop=0;all('#presets button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===n));$('hz').value=n==='Snake'?28:80;showHz();load();if(paused)steps(3000)}
Object.keys(PROGS).forEach(n=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>pick(n);$('presets').append(b)});
$('run').onclick=()=>{load();if(paused)setPause(false)};$('stop').onclick=()=>halt('Stopped.');$('hz').oninput=showHz;
$('src').onscroll=()=>{if($('cur').style.display==='block')mark(+$('cur').dataset.n)};
$('src').oninput=()=>{if(core)halt('Edited. Run the program to try it.');all('#presets button').forEach(b=>b.setAttribute('aria-pressed',false))};

/* ---------- Amdahl's race ---------- */
const CORES=[1,2,4,8,16,64,1024];
$('race').innerHTML=CORES.map(n=>`<div class="row"><span>${n} <em>core${n>1?'s':''}</em></span><span class="lane"><div><i></i><u></u></div><s></s></span><span></span></div>`).join('');
const rows=all('.row').map((r,i)=>({n:CORES[i],bar:r.querySelector('.lane div'),ser:r.querySelector('i'),veil:r.querySelector('s'),out:r.lastElementChild,t:1}));
function amdahl(){const p=$('par').value/100;$('parv').textContent=$('par').value+'%';rows.forEach(r=>{r.t=1-p+p/r.n;r.bar.style.width=r.t*100+'%';r.ser.style.width=(1-p)/r.t*100+'%';r.out.innerHTML=(1/r.t).toFixed(1)+'× <em>as fast</em>'});
  $('ceiling').textContent=`Black runs in order, red is shared out. With ${$('par').value}% split up, no number of cores gets past ${+(1/(1-p)).toFixed(1)} times as fast.`}
$('par').oninput=amdahl;amdahl();
function race(t){const c=(t%5.2)/4;rows.forEach(r=>{r.veil.style.transform=`scaleX(${1-clamp(c)})`})}

/* ---------- one loop for everything ---------- */
const on=el=>{const b=el.getBoundingClientRect();return b.bottom>0&&b.top<innerHeight};
function frame(now){
  requestAnimationFrame(frame);
  const dt=Math.min(.05,(now-last)/1000);last=now;if(document.hidden||(paused&&!dirty))return;
  dirty=false;if(!paused)clock+=dt;
  const d=$('dive').getBoundingClientRect(),vh=innerHeight;
  if(gl&&d.bottom>0){mouse.x+=(mouse.tx-mouse.x)*.06;mouse.y+=(mouse.ty-mouse.y)*.06;
    Wafer.draw({time:clock,dive:clamp(-d.top/(vh*.92)),mx:paused?0:mouse.x,my:paused?0:mouse.y,expo:paused?999:40+clock*115})}
  if(!paused)lines.forEach(l=>stretch(l,clock+2));
  panels.forEach((p,i)=>{const b=p.getBoundingClientRect(),nx=panels[i+1]||$('machine');if(b.bottom>0&&b.top<vh&&nx.getBoundingClientRect().top>0)drawScene(pics[i],clock+START)});
  if(on($('machine'))){if(core&&!paused){acc=Math.min(acc+dt*hz(),4000);const n=Math.floor(acc);acc-=n;steps(n)}if(redraw)screen()}
  if(on($('amdahl')))race(paused?4.5:clock);
}
function setPause(p){paused=p;$('pause').textContent=p?'Play motion':'Pause motion';$('pause').setAttribute('aria-pressed',p);if(p&&core&&!px.some(Boolean))steps(3000);dirty=true}
$('pause').onclick=()=>setPause(!paused);setPause(paused);pick('Weave');
for(const e of['scroll','resize'])addEventListener(e,()=>{dirty=true},{passive:true});
let wide=innerWidth;addEventListener('resize',()=>{if(innerWidth!==wide){wide=innerWidth;fit()}});
fit();document.fonts.ready.then(fit);document.fonts.load('900 100px Anybody').then(fit,()=>{});
requestAnimationFrame(t=>{last=t;frame(t)});
}
