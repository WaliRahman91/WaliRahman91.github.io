/* One moving picture per project. Each is a function of time, drawn in a 1000 by 800 box centred in its canvas.
   v holds the visible edges in the same units, so a picture can run off the side of the screen. */
const INK='#14110f',WHT='#ffffff',YEL='#ffc800',RED='#e3063f',TEAL='#00545f',MINT='#8ff0d0',PINK='#ff9fb8';
const TAU=Math.PI*2,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t;
const io=t=>(t=clamp(t),t<.5?4*t*t*t:1-(-2*t+2)**3/2),back=t=>(t=clamp(t),1+2.4*(t-1)**3+1.4*(t-1)**2),out=t=>1-(1-clamp(t))**3;
const rnd=n=>{const s=Math.sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s)},mod=(a,n)=>((a%n)+n)%n;
const rect=(g,x,y,w,h,f,r=0)=>{g.fillStyle=f;g.beginPath();r?g.roundRect(x,y,w,h,Math.min(r,Math.abs(w)/2,Math.abs(h)/2)):g.rect(x,y,w,h);g.fill()};
const disc=(g,x,y,r,f)=>{g.fillStyle=f;g.beginPath();g.arc(x,y,Math.max(0,r),0,TAU);g.fill()};
const path=(g,pts,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.lineJoin=g.lineCap='round';g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()};
const word=(g,s,x,y,size,f,al='left',wt=600,fam='"Instrument Sans",Verdana,sans-serif')=>{g.font=`${wt} ${size}px ${fam}`;g.textAlign=al;g.textBaseline='middle';g.fillStyle=f;g.fillText(s,x,y)};

/* a little landscape for a film frame; k picks it */
function still(g,x,y,w,h,k,t){
  const set=[['#ffc800','#e3063f','#14110f'],['#8ff0d0','#fff','#00545f'],['#ff9fb8','#ffc800','#00545f'],['#fff','#e3063f','#14110f'],['#00545f','#ffc800','#8ff0d0']][mod(k,5)];
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();rect(g,x,y,w,h,set[0]);
  const m=x+w/2,b=y+h;
  if(k%3===1){ // someone talking
    disc(g,m,b-h*.02,h*.34,set[2]);disc(g,m,y+h*.42,h*.19,set[2]);rect(g,m-h*.06,y+h*.48,h*.12,h*(.02+.05*Math.abs(Math.sin(t*9+k))),set[0]);
  }else if(k%3===2){disc(g,m+w*.12,y+h*.4,h*.24,set[1]);g.fillStyle=set[2];g.beginPath();g.moveTo(x-9,b);g.lineTo(m-w*.16,y+h*.42);g.lineTo(m+w*.1,b);g.fill();g.beginPath();g.moveTo(m-w*.12,b);g.lineTo(m+w*.26,y+h*.58);g.lineTo(x+w+20,b);g.fill()}
  else{ // skyline
    disc(g,m-w*.14,y+h*.34,h*.17,set[1]);for(let i=0;i<6;i++){const hh=h*(.2+.42*rnd(k*7+i));rect(g,x+w*i/6,b-hh,w/6+1,hh,set[2])}}
  g.restore();
}

const DISK={start:53,queue:[98,183,37,122,14,124,65,67],alg:'FCFS',
  order(a){const q=[...this.queue];let at=this.start,o=[];
    if(a==='FCFS')return q;
    if(a==='SSTF'){while(q.length){q.sort((x,y)=>Math.abs(x-at)-Math.abs(y-at));at=q.shift();o.push(at)}return o}
    return[...q.filter(x=>x<=at).sort((x,y)=>y-x),...q.filter(x=>x>at).sort((x,y)=>x-y)]}, // LOOK, heading down first
  travel(a){let at=this.start;return this.order(a).reduce((s,x)=>{s+=Math.abs(x-at);at=x;return s},0)},since:0};

const SCENES={
film(g,t,v){
  const v0=210,S=236,cx=430,y0=150,H=190,o=t*v0;
  // sound wave
  for(let x=252;x<v.r;x+=14){const u=(x+o-mod(o,14))/14|0,xx=x-mod(o,14),pick=mod(Math.floor((u*14)/S),4)===1,a=18+58*Math.abs(Math.sin(u*.31)*Math.sin(u*.083+1))*(pick?1.25:.7);rect(g,xx,72-a/2,7,a,pick?YEL:'#ffffff')}
  // strip
  rect(g,150,y0-34,v.r-150,H+68,INK);g.save();g.beginPath();g.rect(150,v.t,v.r,v.b-v.t);g.clip();
  const i0=Math.floor((v.l+o)/S)-1,i1=Math.ceil((v.r+o)/S);
  for(let x=v.l-mod(o+v.l,39);x<v.r;x+=39)for(const y of[y0-25,y0+H+11])rect(g,x,y,22,14,RED,3);
  for(let i=i0;i<=i1;i++){const x=i*S-o,pick=mod(i,4)===1,past=x+S/2<cx;if(!(pick&&past))still(g,x+7,y0,S-14,H,mod(i,60),t);else rect(g,x+7,y0,S-14,H,'#2b2522');if(pick&&!past){g.strokeStyle=YEL;g.lineWidth=10;g.strokeRect(x+10,y0+3,S-20,H-6)}}
 g.restore();
  // the reel that takes up what is left
  g.save();g.translate(150,y0+H/2);disc(g,10,12,186,'#9c0029');disc(g,0,0,184,INK);g.rotate(-t*1.1);disc(g,0,0,150,'#2b2522');for(let k=0;k<5;k++)disc(g,Math.cos(k*TAU/5)*88,Math.sin(k*TAU/5)*88,41,RED);disc(g,0,0,30,YEL);disc(g,0,0,11,INK);g.restore();
  // clips drop out and turn vertical
  for(let i=i0-1;i<=i1;i++)if(mod(i,4)===1){const x=i*S-o+S/2,age=(cx-x)/v0;if(age<0)continue;const e=back(age/.75),w=lerp(S-14,212,e),h=lerp(H,366,e),y=lerp(y0+H/2,596,e);
    const X=x+age*46,sc=clamp((X-10)/150);if(sc<=0)continue;g.save();g.translate(Math.max(X,130),y);g.scale(sc,sc);g.rotate(Math.sin(clamp(age/.75)*Math.PI)*-.16);rect(g,-w/2+12,-h/2+12,w,h,'#9c0029',16);g.beginPath();g.roundRect(-w/2,-h/2,w,h,16);g.save();g.clip();still(g,-w/2,-h/2,w,h,mod(i,60),t);
    if(age>.6){const n=2+mod(i,3);rect(g,-78,h/2-86,156*clamp((age-.6)*2),20,WHT,6);rect(g,-56,h/2-56,112*clamp((age-.9)*2),20,WHT,6);rect(g,-w/2,h/2-10,w*mod(age*.22,1),10,YEL)}g.restore();g.beginPath();g.roundRect(-w/2,-h/2,w,h,16);g.strokeStyle=INK;g.lineWidth=8;g.stroke();g.restore()}
  // blade
  const near=Math.min(...[...Array(i1-i0+1)].map((_,j)=>i0+j).filter(i=>mod(i,4)===1).map(i=>Math.abs(i*S-o+S/2-cx))),chop=out(1-near/60);
  rect(g,cx-4,y0-60+chop*16,8,H+110,WHT);g.fillStyle=WHT;g.beginPath();g.moveTo(cx-34,y0-92+chop*22);g.lineTo(cx+34,y0-92+chop*22);g.lineTo(cx+34,y0-60+chop*22);g.lineTo(cx,y0-32+chop*22);g.lineTo(cx-34,y0-60+chop*22);g.fill();
},
gate(g,t,v){
  const cmds=[['open the browser',1],['delete system files',0],['play some music',1],['take a screenshot',1],['email my passwords',0],['turn the volume down',1]];
  const gx=540,P=1.7,ys=400;
  // the PC
  rect(g,v.l,ys+70,985-v.l,12,INK);
  rect(g,690,150,300,320,INK,18);const done=Math.floor((t-1.75)/P);
  for(let i=0;i<12;i++){const c=i%4,r=i/4|0,n=done-i,ok=mod(n,12);const born=clamp(1-(t-1.75-done*P)*1.4),hot=mod(done,12)===i&&cmds[mod(done,6)][1];rect(g,716+c*66,178+r*88,54,70,hot?`rgb(255,${200+55*born|0},${255*born|0})`:cmds[mod(i,6)][1]?'#4a4239':'#2b2522',8)}
  rect(g,800,470,110,60,INK);rect(g,740,524,230,20,INK,10);
  // gate
  const k=Math.floor(t/P),ph=t-k*P,cur=cmds[mod(k,6)],open=cur[1]?io((ph-1.05)/.22)*(1-io((ph-1.62)/.08)):0,hitR=!cur[1]&&ph>1.1?Math.exp(-(ph-1.1)*5):0;
  rect(g,gx-32+hitR*14,96,64,92,INK);rect(g,gx-32+hitR*14,640,64,70,INK);
  rect(g,gx-20+hitR*14,186,40,lerp(228,66,open),cur[1]&&ph>.9?TEAL:RED);rect(g,gx-20+hitR*14,lerp(414,576,open),40,lerp(228,66,open),cur[1]&&ph>.9?TEAL:RED);
  word(g,'whitelist',gx,62,40,INK,'center',700);
  // commands
  for(let j=k-1;j<=k+1;j++){const c=cmds[mod(j,6)],a=t-j*P+.2;if(a<0)continue;g.font='600 34px "Instrument Sans",Verdana,sans-serif';const w=g.measureText(c[0]).width+56;
    let x,y=ys,rot=0,sc=1;const stop=gx-34-w/2;
    if(a<1.2)x=lerp(v.l-w,stop,io(a/1.05));
    else if(c[1]){x=lerp(stop,830,io((a-1.2)/.5));sc=1-io((a-1.45)/.3)}
    else{const b=a-1.2;x=stop-b*360;y=ys-Math.sin(Math.min(b*4,Math.PI))*70+Math.max(0,b-.4)**2*1500;rot=-b*1.3}
    if(sc<=.01||y>v.b+100)continue;g.save();g.translate(x,y);g.rotate(rot);g.scale(sc,sc);rect(g,-w/2,-38,w,76,c[1]||a<1.2?WHT:RED,38);word(g,c[0],0,2,34,c[1]||a<1.2?INK:WHT,'center');g.restore()}
},
care(g,t,v){
  const kinds=[['Patient',0],['Prescription',1],['Invoice',0],['Lab report',1],['Appointment',0],['Record',1]],P=.8,fall=1.5,n=Math.floor((t-fall)/P);
  // PostgreSQL: strict rows
  word(g,'PostgreSQL',60,372,42,WHT,'left',700);rect(g,60,404,400,346,WHT);rect(g,60,404,400,44,MINT);
  const sql=Math.floor(n/2)+1,frac=clamp((t-fall-n*P)/.3);
  for(let r=0;r<6;r++){const y=450+r*50;rect(g,60,y,400,4,TEAL);const fresh=mod(n,2)===0&&mod(Math.floor(n/2),6)===r,have=1;for(let c=0;c<4;c++)if(have)rect(g,76+c*98,y+17,(48+26*rnd(r*4+c+Math.floor((sql-1-r)/6)*9))*(fresh?out(frac*1.4-c*.1):1),16,fresh?RED:TEAL,4)}
  for(let c=1;c<4;c++)rect(g,60+c*98,404,4,346,TEAL);
  // MongoDB: a loose pile of documents
  word(g,'MongoDB',560,372,42,WHT,'left',700);
  const m=Math.floor((n-1)/2);for(let i=6;i>=0;i--){const id=m-i,fr=i===0&&mod(n,2)===1?frac:1,x=735+(rnd(id)-.5)*120,y=618-(6-i)*13+(1-back(fr))*-60,w=250+rnd(id+3)*70,h=190+rnd(id+5)*50;g.save();g.translate(x,y);g.rotate((rnd(id+9)-.5)*.42);rect(g,-w/2+7,-h/2+9,w,h,'#003940',12);rect(g,-w/2,-h/2,w,h,[YEL,WHT,PINK,MINT][mod(id,4)],12);word(g,'{',-w/2+18,-h/2+34,44,INK,'left',600,'"JetBrains Mono",monospace');for(let l=0;l<3;l++)rect(g,-w/2+48,-h/2+62+l*32,(w-90)*(.4+.6*rnd(id*3+l)),14,INK,4);g.restore()}
  // falling cards
  for(let i=Math.floor(t/P);i>=0&&t-i*P<fall;i--){const a=(t-i*P)/fall,[s,to]=kinds[mod(i,6)],e=io(clamp((a-.3)/.7)),x=lerp(500,to?735:260,e),y=lerp(v.t-60,to?500:470,a<.3?out(a/.3)*.36:.36+.64*e*e);
    g.save();g.translate(x,y);g.rotate(Math.sin(e*Math.PI)*(to?.22:-.22));g.globalAlpha=1-clamp((a-.93)/.07);rect(g,-140,-42,280,84,to?YEL:WHT,to?26:0);word(g,s,0,2,38,INK,'center',700);g.restore()}
},
wiki(g,t,v){
  const cut=v.l+(v.r-v.l)*.68,cols=[RED,TEAL,INK,'#d98f00','#0b6b3c'];
  const f=(i,x)=>{const u=x*.011+t*.55,s=i*3.7;let y=26+16*Math.sin(u*2.2+s)+9*Math.sin(u*5.1+s*2);const c=mod(u*.55+rnd(i)*7,3.1)-1.5;return y+150*(.35+.65*rnd(i+4))*Math.exp(-c*c*42)+34*rnd(i+8)*Math.exp(-((mod(u*.9+i*.6,2.4)-1.2)**2)*18)};
  const gap=(v.b-v.t-190)/8.4;
  for(let i=0;i<9;i++){const y=v.t+170+i*gap,c=cols[i%5],P=[];for(let x=v.l-10;x<=cut;x+=6)P.push([x,y-f(i,x)]);
    g.fillStyle=WHT;g.beginPath();g.moveTo(v.l-10,y+30);P.forEach(p=>g.lineTo(...p));g.lineTo(cut,y+30);g.fill();
    const q=[];for(let x=cut;x<=v.r+10;x+=8)q.push(x);const amp=x=>8+(x-cut)*.13,mid=x=>lerp(f(i,cut),30+14*Math.sin(x*.024+t*1.2+i),clamp((x-cut)/90));
    g.globalAlpha=.2;g.fillStyle=c;g.beginPath();q.forEach(x=>g.lineTo(x,y-mid(x)-amp(x)));q.reverse().forEach(x=>g.lineTo(x,y-mid(x)+amp(x)));g.fill();g.globalAlpha=1;
    path(g,P,c,7);g.setLineDash([3,17]);path(g,q.reverse().map(x=>[x,y-mid(x)]),c,7);g.setLineDash([]);disc(g,cut,y-f(i,cut),13,c);disc(g,cut,y-f(i,cut),5,WHT)}
},
psl(g,t,v){
  const cx=500,cy=350,rx=460,ry=330;
  for(let i=0;i<7;i++){g.fillStyle=i%2?'#0f7a46':'#128a50';g.beginPath();g.ellipse(cx,cy,rx*(1-i*.13),ry*(1-i*.13),0,0,TAU);g.fill()}
  g.strokeStyle=WHT;g.lineWidth=8;g.beginPath();g.ellipse(cx,cy,rx,ry,0,0,TAU);g.stroke();
  g.setLineDash([16,14]);g.lineWidth=4;g.beginPath();g.ellipse(cx,cy,rx*.52,ry*.52,0,0,TAU);g.stroke();g.setLineDash([]);
  for(let i=0;i<9;i++){const a=i*.698+.3+Math.sin(t*.4+i)*.08,k=i%2?.44:.82;disc(g,cx+Math.cos(a)*rx*k+3,cy+Math.sin(a)*ry*k+5,13,'#0a5530');disc(g,cx+Math.cos(a)*rx*k,cy+Math.sin(a)*ry*k,12,PINK)}
  rect(g,cx-24,cy-88,48,176,'#e9cf9a');for(const y of[cy-68,cy+66]){rect(g,cx-24,y,48,4,WHT);for(let i=-1;i<2;i++)rect(g,cx-2+i*10,y-(y<cy?12:-6),5,12,INK)}
  const P=1.25,n=Math.floor(t/P),runs=[4,1,6,2,4,1,6,4,0,2,4,6],by=cy+52;
  for(let j=Math.max(0,n-13);j<=n;j++){const a=t-j*P,r=runs[j%12],e=out((a-.3)/.75);if(e<=0)continue;const an=j*2.399+.6,L=r===6?1.12:r===4?1:.3+.16*r,ex=cx+Math.cos(an)*rx*L,ey=cy+Math.sin(an)*ry*L,mx=(cx+ex)/2,my=(by+ey)/2-(r===6?150:20),c=r===6?YEL:r===4?WHT:MINT,pts=[];for(let s=0;s<=e+.001;s+=.04)pts.push([(1-s)**2*cx+2*s*(1-s)*mx+s*s*ex,(1-s)**2*by+2*s*(1-s)*my+s*s*ey]);
    g.globalAlpha=j===n?1:clamp(1-(n-j)/14,.12,.85);path(g,pts,c,j===n?9:6);g.globalAlpha=1;
    if(j===n){const p=pts[pts.length-1];disc(g,p[0],p[1],14,RED);if(r>3&&a>.7){const b=back((a-.7)/.25);disc(g,p[0],p[1],46*b,r===6?YEL:WHT);word(g,String(r),p[0],p[1]+4,54*b,INK,'center',900,'Anybody,Impact,sans-serif')}}}
  const a=t-n*P;if(a<.3)disc(g,cx+lerp(8,0,a/.3),lerp(cy-70,by,a/.3),10,RED);
  g.save();g.translate(cx+16,by);g.rotate(lerp(-.9,1.5,io((a-.2)/.2))*(a<.9?1:1-io((a-.9)/.3)));rect(g,-4,-6,46,13,YEL,3);g.restore();
  // win estimate
  const est=i=>50+30*Math.sin(i*1.31)*Math.cos(i*.47),pc=lerp(est(n-1),est(n),io((a-.6)/.6)),x0=60,w=880,y=716;
  rect(g,x0,y,w,60,WHT);rect(g,x0,y,w*pc/100,60,YEL);word(g,`Team A ${Math.round(pc)}%`,x0+18,y+32,34,INK,'left',700);word(g,`${100-Math.round(pc)}% Team B`,x0+w-18,y+32,34,INK,'right',700);
},
disk(g,t,v){
  const cx=430,cy=360,R=330,r0=92,o=[DISK.start,...DISK.order(DISK.alg)],step=.62,T=o.length*step+1.4,a=mod(t-DISK.since,T);
  const i=Math.min(o.length-2,Math.floor(a/step)),f=a>=(o.length-1)*step?1:io((a-i*step)/(step*.72)),at=lerp(o[i],o[i+1],f),rad=x=>lerp(R-14,r0+16,x/199);
  disc(g,cx+10,cy+16,R+10,'#aab1b7');disc(g,cx,cy,R+8,INK);disc(g,cx,cy,R,'#f4f6f7');
  g.save();g.translate(cx,cy);g.rotate(t*2.4);
  for(const[a0,c]of[[0,'#ffffff'],[Math.PI,'#ffffff'],[1.4,'#dfe4e8'],[4.5,'#dfe4e8']]){g.fillStyle=c;g.beginPath();g.moveTo(0,0);g.arc(0,0,R,a0,a0+.6);g.fill()}
  DISK.queue.forEach((q,k)=>{const n=o.indexOf(q),hit=n<=i||(n===i+1&&f===1),r=rad(q);g.strokeStyle='#b9c0c6';g.lineWidth=2;g.beginPath();g.arc(0,0,r,0,TAU);g.stroke();g.strokeStyle=hit?RED:INK;g.lineWidth=15;g.lineCap='butt';g.beginPath();g.arc(0,0,r,k*.8,k*.8+.55);g.stroke()});g.restore();
  disc(g,cx,cy,r0,INK);disc(g,cx,cy,58,'#cfd4d8');for(let k=0;k<6;k++){const z=k*TAU/6+t*2.4;disc(g,cx+Math.cos(z)*74,cy+Math.sin(z)*74,7,'#cfd4d8')}
  // arm: rotates so that its tip sits on the right track
  const px=870,py=600,D=Math.hypot(px-cx,py-cy),L=470,rr=rad(at),b=Math.atan2(cy-py,cx-px),th=b+Math.acos(clamp((D*D+L*L-rr*rr)/(2*D*L),-1,1)),hx=px+Math.cos(th)*L,hy=py+Math.sin(th)*L;
  g.save();g.translate(px,py);g.rotate(th);g.fillStyle='#7d858c';g.beginPath();g.moveTo(-60,-54);g.lineTo(60,-40);g.lineTo(L-30,-10);g.lineTo(L+12,-15);g.lineTo(L+12,15);g.lineTo(L-30,10);g.lineTo(60,40);g.lineTo(-60,54);g.fill();rect(g,L-20,-17,34,34,RED,4);g.restore();disc(g,px,py,62,INK);disc(g,px,py,26,'#cfd4d8');
  // the path of the head, drawn along the foot
  const x0=60,w=880,Y=728,X=x=>x0+w*x/199;rect(g,x0,Y,w,5,INK);DISK.queue.forEach(q=>rect(g,X(q)-2,Y-14,5,28,INK));
  for(let k=0;k<=i;k++){const A=X(o[k]),B=k===i?X(at):X(o[k+1]);g.strokeStyle=RED;g.globalAlpha=.25+.75*(k+1)/(i+1);g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(A,Y);g.quadraticCurveTo((A+B)/2,Y-Math.abs(B-A)*.16-10,B,Y);g.stroke();g.globalAlpha=1}
  disc(g,X(at),Y,15,RED);word(g,String(Math.round(at)),clamp(X(at),x0+30,x0+w-30),Y+42,34,INK,'center',700);
},
chat(g,t,v){
  const m=[[0,'Salam, I need to file my tax return',1],[1.3,'Walaikum salam! Salary or business?',0],[2.9,'Business',1],[4,'Got it. Here is what to bring',0],[5.4,'I also got a notice',1],[6.8,'That one needs a person',0],[9,'Hi, send me the notice and I will read it',2]],a=mod(t,13),X=170,W=660;
  const T=Math.min(v.t,0)-20;
  rect(g,X-34+16,T,W+68,v.b-T-20,'#d9738f',0);rect(g,X-34,T-40,W+68,v.b-T,INK,54);rect(g,X-8,T,W+16,v.b-T-72,'#fff4ea',34);
  const human=io((a-7.9)/.6),fade=1-clamp((a-12.4)/.5);
  g.save();g.beginPath();g.rect(X-8,T,W+16,v.b-T-72);g.clip();
  // conversation rises as it grows
  const H=104,grow=m.reduce((s,q)=>s+io((a-q[0])/.4)*H,0),foot=v.b-150;
  g.globalAlpha=fade;let y=foot-grow;
  m.forEach(q=>{const e=clamp((a-q[0])/.4);if(!e){return}const s=back(e),mine=q[2]===1;g.font='600 32px "Instrument Sans",Verdana,sans-serif';const tw=g.measureText(q[1]).width,w=Math.min(W-24,tw+52),x=mine?X+W-8:X+8;
    const typing=!mine&&a-q[0]<.7;g.save();g.translate(x,y+H/2);g.scale(s,s);rect(g,mine?-w:0,-41,typing?120:w,82,mine?'#bdf5d6':q[2]?YEL:WHT,26);g.beginPath();
    if(typing)for(let k=0;k<3;k++)disc(g,32+k*28,Math.sin(a*12-k)*7,8,INK);else word(g,q[1],mine?-w+26:26,2,32,INK);g.restore();y+=H*io(e)});
  g.globalAlpha=1;
  // header swaps from bot to person
  const hy=Math.max(v.t,-60)+(v.small?66:72);rect(g,X-8,T,W+16,hy+62-T,TEAL);
  const flip=Math.abs(Math.cos(human*Math.PI));g.save();g.translate(X+62,hy);g.scale(flip,1);
  if(human<.5){rect(g,-38,-30,76,60,WHT,14);disc(g,-16,-2,8,INK);disc(g,16,-2,8,INK);rect(g,-3,-48,6,20,WHT);disc(g,0,-50,8,YEL)}else{disc(g,0,0,42,YEL);disc(g,0,-9,15,INK);g.fillStyle=INK;g.beginPath();g.arc(0,34,26,Math.PI,TAU);g.fill()}
  g.restore();word(g,human<.5?'Bot':'A person',X+124,hy+2,42,WHT,'left',700);g.restore();
}};

/* fit a scene into its canvas; box is the part of the panel it may fill */
function drawScene(cv,t){
  const p=cv.parentElement,w=p.clientWidth,h=p.clientHeight,small=innerWidth<=820,dpr=Math.min(devicePixelRatio||1,2),W=cv.clientWidth,H=cv.clientHeight;
  if(!W||!H)return;
  if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
  const g=cv.getContext('2d'),top=small?64:0,pad=small?8:28,s=Math.min((W-2*pad)/1000,(H-top-2*pad)/800);
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);
  const ox=(W-1000*s)/2,oy=top+(H-top-800*s)/2;g.setTransform(dpr*s,0,0,dpr*s,dpr*ox,dpr*oy);
  SCENES[cv.dataset.scene](g,t,{l:-ox/s,r:(W-ox)/s,t:-oy/s,b:(H-oy)/s,small});
}
