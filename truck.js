/* The truck. Every surface is painted on a 2D canvas and wrapped onto simple solids. */
// without 3D support, show a picture of the truck instead
function still(){const i=new Image();i.id='stage';i.alt='A brightly painted Pakistani truck on a street in Karachi';i.src='truck-still.webp';document.getElementById('stage').replaceWith(i);document.documentElement.classList.add('no3d')}
if(!window.THREE)still();
else (async()=>{
const P={red:'#d6202b',deep:'#8c0f25',yel:'#ffc21a',grn:'#0a8f52',blu:'#1c3fb0',pnk:'#ff5fa2',wht:'#fffaf0',ink:'#1b1140',sky:'#2ec4c4',org:'#ff7a1a'};
const VIEWS={ // a: angle round the truck in degrees (0 = front, 90 = side, 180 = back), r: distance, y: camera height, t: look-at x,y, s: shift to the right
 hero:{sky:['#38a9d6','#d9f0ee'],sun:['#fff4dc',2.4],amb:.95,bg:'#2ec4c4',ink:P.ink,a:52,r:17.5,y:2.8,t:[.6,2.75],s:.165},
 about:{sky:['#e77fae','#ffe0c8'],sun:['#ffd2b8',2.2],amb:.9,bg:'#ff8fbd',ink:P.ink,a:26,r:14.5,y:2.4,t:[2.2,2.95],s:.24},
 projects:{sky:['#f0a93a','#fff0c4'],sun:['#ffdf9e',2.6],amb:.9,bg:'#ffc21a',ink:P.ink,a:84,r:13.6,y:2.7,t:[-.1,2.35],s:.235},
 lab:{sky:['#0b1450','#4358c4'],sun:['#8fa4ff',.7],amb:.3,bg:'#2338b8',ink:P.wht,a:55,r:22,y:4.8,t:[.6,2.4],s:.25},
 back:{sky:['#d9532f','#ffcf94'],sun:['#ffc08a',2.4],amb:.85,bg:'#ff7a3d',ink:P.ink,a:155,r:12,y:2.4,t:[-1.8,2.5],s:.22}};
await Promise.race([Promise.all(['100px Shrikhand','700 60px "Anek Latin"'].map(f=>document.fonts.load(f)).concat(document.fonts.load('100px Gulzar','ہارن'))).catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);

/* ---------- brushes ---------- */
const TAU=Math.PI*2;
const leaf=(g,x,y,len,wid,ang,fill,line)=>{g.save();g.translate(x,y);g.rotate(ang);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(len*.25,-wid,len*.8,-wid*.8,len,0);g.bezierCurveTo(len*.8,wid*.8,len*.25,wid,0,0);g.fillStyle=fill;g.fill();if(line){g.strokeStyle=line;g.lineWidth=Math.max(2,wid*.12);g.stroke()}g.restore()};
const dot=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
const rose=(g,x,y,r,cols,n=12)=>{cols.forEach((c,i)=>{const k=r*(1-i*.24);for(let j=0;j<n;j++){const a=(j+i*.5)/n*TAU;leaf(g,x,y,k,k*2.3/n,a,c,P.ink);if(!i)dot(g,x+Math.cos(a)*k*.86,y+Math.sin(a)*k*.86,r*.035,P.wht)}});dot(g,x,y,r*.2,P.yel);dot(g,x,y,r*.1,P.red)};
const tris=(g,x,y,w,h,n,a,b)=>{const s=w/n;g.fillStyle=b;g.fillRect(x,y,w,h);g.fillStyle=a;for(let i=0;i<n;i++){g.beginPath();g.moveTo(x+i*s,y+h);g.lineTo(x+(i+.5)*s,y);g.lineTo(x+(i+1)*s,y+h);g.fill()}for(let i=0;i<n;i++)dot(g,x+(i+.5)*s,y+h*.72,h*.1,P.wht)};
const arches=(g,x,y,w,h,n,cols)=>{const s=w/n;for(let i=0;i<n;i++)[1,.72,.42].forEach((k,j)=>{g.fillStyle=cols[(i+j)%cols.length];g.beginPath();g.ellipse(x+(i+.5)*s,y,s*.5*k,h*k,0,0,Math.PI);g.fill()})};
const beads=(g,x,y,w,n,r,c)=>{for(let i=0;i<n;i++)dot(g,x+(i+.5)*w/n,y,r,c)};
const vbeads=(g,x,y,h,n,r,c)=>{for(let i=0;i<n;i++)dot(g,x,y+(i+.5)*h/n,r,c)};
const frame=(g,x,y,w,h,fill)=>{[[0,P.ink],[6,P.yel],[22,P.ink],[27,P.wht],[33,fill]].forEach(([d,c])=>{g.fillStyle=c;g.fillRect(x+d,y+d,w-2*d,h-2*d)});const n=Math.round(w/26),m=Math.round(h/26);for(const Y of[y+14,y+h-14])beads(g,x,Y,w,n,4.5,P.red);for(const X of[x+14,x+w-14])vbeads(g,X,y,h,m,4.5,P.red)};
const spray=(g,x,y,h,cols)=>{ // a vase of flowers, symmetrical
 for(const s of[-1,1])for(let i=0;i<4;i++){const yy=y-h*(.3+i*.16),xx=x+s*h*(.25-i*.045);g.strokeStyle=P.grn;g.lineWidth=h*.018;g.beginPath();g.moveTo(x,y-h*.12);g.quadraticCurveTo(x+s*h*.03,yy,xx,yy);g.stroke();leaf(g,x+s*h*.05,yy+h*.09,h*.15,h*.035,s>0?.25:Math.PI-.25,P.grn,P.ink);rose(g,xx,yy,h*(.095-i*.008),[cols[i%cols.length],P.wht],8)}
 g.strokeStyle=P.grn;g.lineWidth=h*.022;g.beginPath();g.moveTo(x,y-h*.1);g.lineTo(x,y-h*.88);g.stroke();rose(g,x,y-h*.88,h*.12,[cols[0],P.yel,P.wht],10);rose(g,x,y-h*.52,h*.1,[cols[1],P.wht],9);
 g.fillStyle=P.blu;g.strokeStyle=P.ink;g.lineWidth=4;g.beginPath();g.moveTo(x-h*.07,y-h*.16);g.quadraticCurveTo(x-h*.17,y-h*.03,x-h*.06,y);g.lineTo(x+h*.06,y);g.quadraticCurveTo(x+h*.17,y-h*.03,x+h*.07,y-h*.16);g.closePath();g.fill();g.stroke();beads(g,x-h*.08,y-h*.06,h*.16,5,h*.011,P.yel)};
const peacock=(g,x,y,s,f)=>{g.save();g.translate(x,y);g.scale(f*s/100,s/100);
 for(let r=0;r<2;r++)for(let i=0;i<9-r;i++){const a=-Math.PI*.52-(i+r*.5)*.17,l=118-r*36;leaf(g,-8,-18,l,13,a-.35,r?P.sky:P.grn,P.ink);const ex=-8+Math.cos(a-.35)*l*.82,ey=-18+Math.sin(a-.35)*l*.82;dot(g,ex,ey,9,P.yel);dot(g,ex,ey,6,P.blu);dot(g,ex,ey,2.5,P.wht)}
 g.fillStyle=P.blu;g.strokeStyle=P.ink;g.lineWidth=3;g.beginPath();g.moveTo(-34,-8);g.bezierCurveTo(-20,22,34,20,34,-16);g.bezierCurveTo(33,-44,20,-52,28,-78);g.bezierCurveTo(30,-94,54,-94,54,-78);g.bezierCurveTo(52,-60,58,-46,52,-20);g.bezierCurveTo(44,34,-20,40,-34,-8);g.fill();g.stroke();
 leaf(g,20,-6,50,14,Math.PI-.1,P.org,P.ink);leaf(g,14,2,38,9,Math.PI-.1,P.yel,P.ink);leaf(g,52,-80,18,5,.15,P.org,P.ink);dot(g,42,-82,4.5,P.wht);dot(g,43,-82,2.2,P.ink);for(let i=-1;i<2;i++){g.beginPath();g.moveTo(40,-92);g.lineTo(38+i*9,-110);g.stroke();dot(g,38+i*9,-111,4,P.pnk)}
 g.beginPath();g.moveTo(2,24);g.lineTo(2,46);g.moveTo(16,24);g.lineTo(18,46);g.stroke();g.restore()};
/* one painted emblem per project, drawn in a 200-unit box round 0,0 */
const line=(g,c,w,...p)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke()};
const box=(g,x,y,w,h,r,f)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=f;g.fill();g.strokeStyle=P.ink;g.lineWidth=5;g.stroke()};
const MOTIF={ // p is time in seconds
 film(g,p){const o=(p*26)%44,cut=.16+.34*Math.abs(Math.sin(p*4));g.save();g.rotate(-.12);box(g,-92,18,184,56,4,P.ink);g.beginPath();g.rect(-89,20,178,52);g.clip();for(let i=0;i<13;i++){g.fillStyle=P.wht;g.fillRect(-106+i*22-o%22+10,23,11,7);g.fillRect(-106+i*22-o%22+10,62,11,7)}const k=Math.floor(p*26/44);for(let i=0;i<6;i++){g.fillStyle=[P.sky,P.yel,P.pnk,P.grn][(i+k)%4];g.fillRect(-86+i*44-o,34,38,24)}g.restore();
  for(const s of[-1,1]){g.save();g.translate(0,-14);g.rotate(s*cut);leaf(g,0,8,88,11,-Math.PI/2,P.wht,P.ink);line(g,P.ink,20,[0,4],[0,28]);line(g,P.red,12,[0,4],[0,28]);g.strokeStyle=P.ink;g.lineWidth=19;g.beginPath();g.ellipse(-s*2,46,14,18,0,0,TAU);g.stroke();g.strokeStyle=P.red;g.lineWidth=11;g.stroke();g.restore()}dot(g,0,-10,6,P.yel)},
 eye(g,p){const c=p%3.2,bl=c<.22?Math.abs(c-.11)/.11:1,lx=Math.sin(p*1.1)*16,ly=Math.cos(p*.7)*5;box(g,-84,-66,168,112,10,P.ink);g.fillStyle=P.sky;g.fillRect(-74,-56,148,92);box(g,-20,46,40,20,2,P.org);box(g,-48,64,96,14,6,P.org);g.save();g.translate(0,-12);g.scale(1,Math.max(.06,bl));g.beginPath();g.moveTo(-62,2);g.quadraticCurveTo(0,-54,62,2);g.quadraticCurveTo(0,52,-62,2);g.fillStyle=P.wht;g.fill();g.save();g.clip();dot(g,lx,ly,23,P.grn);dot(g,lx,ly,12,P.ink);dot(g,lx+6,ly-6,5,P.wht);g.restore();g.strokeStyle=P.ink;g.lineWidth=7;g.stroke();g.restore();for(let i=-3;i<4;i++)line(g,P.ink,5,[i*14,-36+Math.abs(i)*4],[i*19,-50+Math.abs(i)*4])},
 heart(g,p){const b=p%1,k=1+.13*Math.exp(-((b-.12)**2)/.004)+.08*Math.exp(-((b-.34)**2)/.004);g.save();g.scale(k,k);g.beginPath();g.moveTo(0,78);g.bezierCurveTo(-120,0,-84,-86,-36,-74);g.bezierCurveTo(-14,-70,0,-52,0,-40);g.bezierCurveTo(0,-52,14,-70,36,-74);g.bezierCurveTo(84,-86,120,0,0,78);g.fillStyle=P.red;g.fill();g.strokeStyle=P.ink;g.lineWidth=6;g.stroke();leaf(g,-58,-36,30,9,-.9,P.pnk);g.restore();
  const L=[[-92,4],[-40,4],[-24,-30],[-2,42],[18,-12],[30,4],[92,4]];g.save();g.beginPath();g.rect(-96,-60,b*196,130);g.clip();line(g,P.ink,15,...L);line(g,P.wht,8,...L);g.restore()},
 chart(g,p){box(g,-86,-70,172,140,4,P.wht);const y=Array.from({length:10},(_,i)=>{const q=i+p*1.4;return 58-(26+16*Math.sin(q*.9)+10*Math.sin(q*2.1)+(Math.floor(q)%9===0?52*Math.sin((q%1)*Math.PI):0))});y.forEach((v,i)=>{g.fillStyle=[P.grn,P.blu,P.pnk][i%3];g.fillRect(-76+i*15.5,v,11,58-v)});line(g,P.ink,5,...y.map((v,i)=>[-70+i*15.5,v-8]));let m=0;y.forEach((v,i)=>{if(v<y[m])m=i});dot(g,-70+m*15.5,y[m]-8,8,P.red);line(g,P.ink,5,[-78,59],[78,59])},
 bat(g,p){const c=p%1.8,hit=.55,w=c<hit?-.5*Math.sin(c/hit*Math.PI/2):c<hit+.2?-.5+(c-hit)/.2*1.7:1.2-Math.min(1,(c-hit-.2)/.7)*1.2,f=c-hit-.1;g.save();g.translate(-14,-46);g.rotate(.6-w);g.translate(0,60);box(g,-17,-34,34,112,9,P.yel);line(g,P.org,4,[0,-26],[0,68]);box(g,-7,-92,14,60,5,P.red);for(let i=0;i<4;i++)line(g,P.wht,3,[-6,-82+i*12],[6,-76+i*12]);g.restore();
  const bx=f<0?110+f*90:52+f*190,by=f<0?40+Math.abs(f)*-20:36-f*230;g.save();g.translate(bx,by);g.rotate(p*9);dot(g,0,0,25,P.ink);dot(g,0,0,20,P.red);g.strokeStyle=P.wht;g.lineWidth=4;g.setLineDash([6,4]);g.beginPath();g.arc(-26,0,30,-.55,.55);g.stroke();g.setLineDash([]);g.restore();if(f>0&&f<.25)for(let i=0;i<8;i++){const a=i/8*TAU;line(g,P.org,6,[46+Math.cos(a)*26,36+Math.sin(a)*26],[46+Math.cos(a)*44,36+Math.sin(a)*44])}},
 disk(g,p){const seek=.42*Math.sin(Math.floor(p*2.2)*2.4+Math.min(1,(p*2.2%1)*4));box(g,-84,-84,168,168,14,P.blu);dot(g,-8,-4,70,P.ink);dot(g,-8,-4,65,'#dfe6ef');g.fillStyle=P.pnk;for(const[o,rr]of[[0,54],[2.2,44],[4,58]]){g.beginPath();g.moveTo(-8,-4);g.arc(-8,-4,rr,p*7+o,p*7+o+.55);g.fill()}for(const r of[54,42,30]){g.strokeStyle='#9aa8bd';g.lineWidth=3;g.beginPath();g.arc(-8,-4,r,0,TAU);g.stroke()}dot(g,-8,-4,16,P.yel);dot(g,-8,-4,6,P.ink);g.save();g.translate(62,62);g.rotate(seek);line(g,P.ink,20,[0,0],[-52,-50]);line(g,P.org,12,[0,0],[-52,-50]);g.restore();dot(g,62,62,15,P.ink);dot(g,62,62,9,P.yel)},
 chat(g,p){g.save();g.beginPath();g.ellipse(-16,-20,74,56,0,0,TAU);g.fillStyle=P.grn;g.fill();g.strokeStyle=P.ink;g.lineWidth=6;g.stroke();g.beginPath();g.moveTo(-58,20);g.lineTo(-76,62);g.lineTo(-26,32);g.fill();g.stroke();for(let i=0;i<3;i++)dot(g,-46+i*30,-20-14*Math.max(0,Math.sin(p*6-i*.8)),9,P.wht);const c=p%2.6,k=Math.min(1,c*4)*(c>2.35?(2.6-c)*4:1);g.translate(50,52);g.scale(k||.01,k||.01);box(g,-36,-32,72,58,8,P.wht);line(g,P.ink,5,[-24,-14],[24,-14]);line(g,P.ink,5,[-24,-2],[14,-2]);line(g,P.red,5,[-24,10],[2,10]);g.restore()}};

/* ---------- textures ---------- */
let R;const tex=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');fn(g,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=R.capabilities.getMaxAnisotropy();t.redraw=f=>{(f||fn)(g,w,h);t.needsUpdate=true};return t};
function centre(g){const x=684,y=128,w=680,h=690;frame(g,x,y,w,h,P.blu);const cx=x+w/2,cy=y+h/2;g.save();g.beginPath();g.rect(x+33,y+33,w-66,h-66);g.clip();
 for(let i=0;i<32;i++){g.fillStyle=i%2?'#2a52cf':P.blu;g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,560,i/32*TAU,(i+1)/32*TAU);g.fill()}
 for(const[sx,sy]of[[-1,-1],[1,-1],[-1,1],[1,1]])rose(g,cx+sx*250,cy+sy*256,86,[P.pnk,P.wht,P.org],10);dot(g,cx,cy,250,P.deep);g.restore()}
const sunburst=(g)=>{for(let i=0;i<24;i++)leaf(g,512,512,500,56,i/24*TAU,i%2?P.yel:P.red,P.ink)};
const emblem=(g,p)=>{dot(g,256,256,256,P.ink);dot(g,256,256,248,P.yel);for(let i=0;i<48;i++)dot(g,256+Math.cos(i/48*TAU+p*.3)*234,256+Math.sin(i/48*TAU+p*.3)*234,6,P.red);dot(g,256,256,221,P.ink);dot(g,256,256,213,P.wht);g.save();g.beginPath();g.arc(256,256,213,0,TAU);g.clip();g.translate(256,256);g.scale(1.86,1.86);MOTIF[T.motif](g,p);g.restore()};
const W=innerWidth;
const canvas=document.getElementById('stage');
try{R=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true})}catch(e){still();return}
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const side=tex(2048,946,(g,w,h)=>{g.fillStyle=P.red;g.fillRect(0,0,w,h);
 g.fillStyle=P.grn;g.fillRect(0,0,w,104);arches(g,0,8,w,84,26,[P.yel,P.red,P.wht,P.pnk]);g.fillStyle=P.ink;g.fillRect(0,0,w,10);g.fillRect(0,100,w,8);g.fillStyle=P.yel;g.fillRect(0,108,w,8);
 g.fillStyle=P.yel;g.fillRect(0,832,w,8);tris(g,0,844,w,72,36,P.blu,P.org);g.fillStyle=P.ink;g.fillRect(0,840,w,6);g.fillRect(0,914,w,6);g.fillStyle=P.yel;g.fillRect(0,920,w,26);beads(g,0,933,w,72,7,P.red);
 for(const[x,f]of[[20,1],[1732,-1]]){frame(g,x,128,296,690,P.sky);spray(g,x+148,530,360,[P.red,P.pnk,P.org]);g.fillStyle=P.grn;g.fillRect(x+33,742,230,43);peacock(g,x+(f>0?166:130),700,112,f)}
 for(const[x,c]of[[340,P.grn],[1388,P.grn]]){frame(g,x,128,320,690,c);for(let i=0;i<3;i++)rose(g,x+160,254+i*220,104,i%2?[P.yel,P.red,P.wht]:[P.pnk,P.wht,P.red],14);for(let i=0;i<2;i++)for(const s of[-1,1]){leaf(g,x+160,364+i*220,104,17,s>0?-.35:Math.PI+.35,P.yel,P.ink);leaf(g,x+160,364+i*220,104,17,s>0?.35:Math.PI-.35,P.wht,P.ink)}}
 centre(g)});
const back=tex(1024,1109,(g,w,h)=>{g.fillStyle=P.red;g.fillRect(0,0,w,h);g.fillStyle=P.blu;g.fillRect(0,0,w,110);arches(g,0,8,w,88,13,[P.yel,P.pnk,P.wht,P.grn]);tris(g,0,h-80,w,80,18,P.grn,P.yel);
 frame(g,28,128,w-56,560,P.sky);g.save();g.beginPath();g.rect(61,161,w-122,494);g.clip();for(let i=0;i<30;i++){g.fillStyle=i%2?'#ffd95e':'#ff9d3d';g.beginPath();g.moveTo(w/2,520);g.arc(w/2,520,700,Math.PI+i/30*Math.PI,Math.PI+(i+1)/30*Math.PI);g.fill()}dot(g,w/2,520,130,P.red);
 for(const[c,y,a]of[[P.blu,470,90],[P.sky,540,54]]){g.fillStyle=c;g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=8)g.lineTo(x,y-Math.abs(Math.sin(x*.0092+a))*a);g.lineTo(w,h);g.fill()}g.fillStyle=P.grn;g.fillRect(0,590,w,90);g.restore();peacock(g,260,574,150,1);peacock(g,w-260,574,150,-1);
 frame(g,28,706,w-56,304,P.grn);g.textAlign='center';g.textBaseline='middle';g.font='112px Gulzar, "Noto Nastaliq Urdu", serif';g.direction='rtl';g.fillStyle=P.ink;g.fillText('ہارن دو، راستہ لو',w/2+5,858);g.fillStyle=P.wht;g.fillText('ہارن دو، راستہ لو',w/2,853)});
const crown=tex(1024,640,(g,w,h)=>{for(let i=0;i<40;i++){g.fillStyle=i%2?P.red:'#e8383f';g.beginPath();g.moveTo(w/2,h);g.arc(w/2,h,1100,Math.PI+i/40*Math.PI,Math.PI+(i+1)/40*Math.PI);g.fill()}for(let i=0;i<13;i++)leaf(g,w/2,h-120,430,40,Math.PI+(i+.5)/13*Math.PI,[P.yel,P.pnk,P.wht][i%3],P.ink);rose(g,w/2,h-150,150,[P.grn,P.yel,P.pnk,P.wht],16);peacock(g,205,h-110,125,1);peacock(g,w-205,h-110,125,-1);g.fillStyle=P.ink;g.fillRect(0,h-64,w,64);beads(g,0,h-32,w,26,12,P.yel)});
const shelf=tex(1024,256,(g,w,h)=>{g.fillStyle=P.blu;g.fillRect(0,0,w,h);tris(g,0,0,w,44,22,P.red,P.yel);tris(g,0,h-44,w,44,22,P.grn,P.yel);g.textAlign='center';g.textBaseline='middle';g.font='132px Shrikhand, serif';g.fillStyle=P.ink;g.fillText('Wali',w/2+6,h/2+10);g.fillStyle=P.yel;g.fillText('Wali',w/2,h/2+4);for(const x of[120,280,w-280,w-120])rose(g,x,h/2,74,[P.pnk,P.wht,P.red],10)});
const door=tex(1024,900,(g,w,h)=>{g.fillStyle=P.grn;g.fillRect(0,0,w,h);tris(g,0,h-90,w,60,16,P.red,P.yel);box(g,150,70,500,300,30,P.ink);g.fillStyle='#3b5c8f';g.fillRect(172,92,456,256);g.fillStyle='#6f96c4';g.beginPath();g.moveTo(250,92);g.lineTo(390,92);g.lineTo(270,348);g.lineTo(172,348);g.lineTo(172,260);g.fill();for(let i=0;i<9;i++)dot(g,195+i*51,108,15,[P.red,P.yel,P.pnk][i%3]);g.strokeStyle=P.yel;g.lineWidth=9;g.strokeRect(118,40,564,720);rose(g,400,570,140,[P.yel,P.red,P.wht],14);for(const s of[-1,1])leaf(g,400+s*150,570,100,26,s>0?0:Math.PI,P.pnk,P.ink);box(g,590,420,70,18,8,P.wht);rose(g,860,480,90,[P.pnk,P.wht,P.org],10)});
const grille=tex(1024,460,(g,w,h)=>{g.fillStyle=P.yel;g.fillRect(0,0,w,h);tris(g,0,0,w,46,20,P.red,P.wht);box(g,270,80,484,300,24,P.ink);for(let i=0;i<9;i++){g.fillStyle=i%2?P.wht:'#c9d3df';g.fillRect(292,102+i*29,440,14)}g.save();g.translate(w/2,230);dot(g,0,0,82,P.ink);dot(g,0,0,75,P.red);g.fillStyle=P.wht;g.textAlign='center';g.textBaseline='middle';g.font='700 40px "Anek Latin",sans-serif';g.fillText('RISC-V',0,5);g.restore();rose(g,135,372,60,[P.pnk,P.wht],10);rose(g,w-135,372,60,[P.pnk,P.wht],10);tris(g,0,h-40,w,40,24,P.blu,P.org)});
const hub=tex(256,256,(g)=>{dot(g,128,128,128,P.red);rose(g,128,128,120,[P.yel,P.wht,P.grn],10);dot(g,128,128,24,'#dfe6ef')});
const plank=tex(2048,128,(g,w,h)=>{tris(g,0,0,w,64,48,P.pnk,P.ink);tris(g,0,64,w,64,48,P.yel,P.grn)});

/* ---------- scene ---------- */
const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,1,.1,200);
{const e=new THREE.Scene();e.background=new THREE.Color('#aebccf');const add=(c,x,y,z,s)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(...s),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(3)}));m.position.set(x,y,z);e.add(m)};add('#fff',0,9,0,[12,.2,12]);add('#fff1cf',8,3,8,[.5,6,6]);add('#cfe4ff',-8,3,6,[.5,5,4]);const pm=new THREE.PMREMGenerator(R);S.environment=pm.fromScene(e,.04).texture}
const hemi=new THREE.HemisphereLight('#fff','#e8c9a0',.9);S.add(hemi);const sun=new THREE.DirectionalLight('#fff6e2',2.1);sun.position.set(7,12,9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-6,far:40});sun.shadow.normalBias=.03;S.add(sun);{const f=new THREE.DirectionalLight('#dfeaff',1.1);f.position.set(-9,5,5);S.add(f)}
const paint=(m,o={})=>new THREE.MeshStandardMaterial({map:m,roughness:.5,envMapIntensity:.55,...o}),flat=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.5,envMapIntensity:.6,...o}),chrome=flat('#e8edf3',{metalness:1,roughness:.18,envMapIntensity:1.2});
const truck=new THREE.Group(),body=new THREE.Group();truck.add(body);S.add(truck);
const put=(geo,mat,x,y,z,to=body)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;to.add(m);return m},B=(a,b,c)=>new THREE.BoxGeometry(a,b,c);
const planar=(geo,x0,x1,y0,y1)=>{const p=geo.attributes.position,u=geo.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)-x0)/(x1-x0),(p.getY(i)-y0)/(y1-y0))};
const red=flat(P.red),yel=flat(P.yel),ink=flat(P.ink,{roughness:.7}),grn=flat(P.grn);
// cargo body
const sideM=paint(side);put(B(5.6,2.6,2.4),[red,paint(back),yel,red,sideM,sideM],-.25,2.35,0);
for(const x of[-3.05,2.55])for(const z of[-1.2,1.2])put(new THREE.CylinderGeometry(.06,.06,2.7,10),chrome,x,2.35,z);
for(const y of[1.05,3.65])for(const z of[-1.21,1.21])put(B(5.66,.07,.05),chrome,-.25,y,z);
// turning medallions: a sunburst that spins and a coin that flips to the next project
const sunM=paint(tex(1024,1024,sunburst),{transparent:true}),embT=tex(512,512,g=>emblem(g,0)),embM=paint(embT,{roughness:.4});const suns=[],coins=[];
for(const s of[1,-1]){const G=new THREE.Group();G.position.set(-.25,2.35,s*1.212);if(s<0)G.rotation.y=Math.PI;body.add(G);const a=put(new THREE.PlaneGeometry(1.7,1.7),sunM,0,0,0,G);a.castShadow=false;suns.push(a);const c=new THREE.Group();G.add(c);put(new THREE.CircleGeometry(.68,48),embM,0,0,.02,c);put(new THREE.CircleGeometry(.68,48),red,0,0,-.02,c).rotation.y=Math.PI;put(new THREE.TorusGeometry(.68,.028,10,60),yel,0,0,0,c);coins.push(c)}
// scalloped boards along the top
const scallop=(n,w,h)=>{const s=new THREE.Shape(),d=w/n;s.moveTo(-w/2,0);for(let i=0;i<n;i++){const x=-w/2+i*d;s.bezierCurveTo(x,h*.8,x+d*.32,h*.75,x+d*.5,h);s.bezierCurveTo(x+d*.68,h*.75,x+d,h*.8,x+d,0)}return new THREE.ExtrudeGeometry(s,{depth:.05,bevelEnabled:false,curveSegments:8})};
const cols=[P.yel,P.pnk,P.grn,P.wht];const petalT=tex(1024,96,(g,w,h)=>{for(let i=0;i<14;i++){const x=(i+.5)*w/14;g.fillStyle=cols[i%4];g.fillRect(i*w/14,0,w/14+1,h);dot(g,x,h*.62,17,P.red);dot(g,x,h*.62,9,P.wht);dot(g,x,h*.25,7,P.ink)}g.fillStyle=P.ink;g.fillRect(0,h-8,w,8)});
for(const z of[-1.2,1.15]){const q=scallop(14,5.6,.42);planar(q,-2.8,2.8,0,.42);put(q,paint(petalT),-.25,3.66,z)}
{const q=scallop(6,2.4,.42);planar(q,-1.2,1.2,0,.42);put(q,paint(petalT),-3.02,3.66,0).rotation.y=-Math.PI/2}
// cab
const pr=new THREE.Shape();pr.moveTo(2.62,.78);pr.lineTo(4.95,.78);pr.lineTo(4.98,1.55);pr.quadraticCurveTo(4.98,1.92,4.62,1.95);pr.lineTo(4.4,3.02);pr.lineTo(2.62,3.02);const cabG=new THREE.ExtrudeGeometry(pr,{depth:2.06,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:4,curveSegments:14});planar(cabG,2.56,5.04,.72,3.08);put(cabG,[paint(door),grn],0,0,-1.03);
const gr=put(new THREE.PlaneGeometry(2.0,.78),paint(grille),5.05,1.17,0);gr.rotation.y=Math.PI/2;
const bay=put(new THREE.PlaneGeometry(.98,.66),new THREE.MeshBasicMaterial({color:P.ink}),5.056,1.17,0);bay.rotation.y=Math.PI/2;
const hatch=new THREE.Group();hatch.position.set(5.07,1.5,0);body.add(hatch);{const m=put(new THREE.PlaneGeometry(1,.68),paint(grille.clone(),{side:THREE.DoubleSide}),0,-.33,0,hatch);m.material.map.repeat.set(.5,.87);m.material.map.offset.set(.25,.065);m.material.map.needsUpdate=true;m.rotation.y=Math.PI/2}
const chip=new THREE.Group();body.add(chip);const dieT=tex(512,512,(g)=>{g.fillStyle=P.ink;g.fillRect(0,0,512,512);let q=5;const n=()=>(q=q*48271%2147483647)/2147483647;g.fillStyle=P.yel;g.fillRect(60,60,392,392);g.fillStyle='#123a7a';g.fillRect(74,74,364,364);[[84,84,160,110,P.sky],[254,84,174,110,P.pnk],[84,204,110,224,P.grn],[204,204,224,130,P.blu],[204,344,100,84,P.org],[314,344,114,84,P.red]].forEach(([x,y,w,h,c])=>{g.fillStyle=c;g.fillRect(x,y,w,h);g.fillStyle='rgba(255,250,240,.35)';for(let i=0;i<60;i++)g.fillRect(x+n()*(w-16),y+n()*(h-5),4+n()*12,3)});g.fillStyle=P.wht;g.font='700 50px "Anek Latin",sans-serif';g.textAlign='center';g.fillText('RV32I',316,286);dot(g,34,34,10,P.wht)});
{const c=put(B(.09,.78,.78),[paint(dieT,{roughness:.3,emissiveMap:dieT,emissive:'#fff',emissiveIntensity:.25}),ink,ink,ink,ink,ink],0,0,0,chip);const gold=flat('#ffce5c',{metalness:1,roughness:.25,envMapIntensity:1.4}),pn=new THREE.InstancedMesh(B(.03,.13,.035),gold,48),m=new THREE.Matrix4(),qz=new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI/2,0,0));for(let i=0;i<48;i++){const e=i%4,u=(Math.floor(i/4)-5.5)*.06,s=e%2?1:-1;m.compose(new THREE.Vector3(-.02,e<2?s*.44:u,e<2?u:s*.44),e<2?new THREE.Quaternion():qz,new THREE.Vector3(1,1,1));pn.setMatrixAt(i,m)}pn.castShadow=true;chip.add(pn)}
const glass=put(new THREE.PlaneGeometry(1.86,.94),flat('#2c4a78',{roughness:.08,metalness:.3,envMapIntensity:1.6}),4.585,2.47,0);glass.rotation.order='YXZ';glass.rotation.y=Math.PI/2;glass.rotation.x=-.2;
{const v=tex(512,96,(g,w,h)=>{g.clearRect(0,0,w,h);arches(g,0,0,w,88,9,[P.red,P.yel,P.pnk])});const q=put(new THREE.PlaneGeometry(1.86,.28),paint(v,{transparent:true}),4.535,2.83,0);q.rotation.order='YXZ';q.rotation.y=Math.PI/2;q.rotation.x=-.2;q.castShadow=false}
for(const z of[0,-.93,.93]){const q=put(B(.05,1.02,.05),yel,4.575,2.47,z);q.rotation.z=.2}
// shelf over the cab and the crown (taj)
put(B(2.3,.56,2.5),[paint(shelf),red,yel,red,paint(shelf),paint(shelf)],3.7,3.34,0);for(const y of[3.06,3.62])put(B(2.36,.06,2.56),chrome,3.7,y,0);
const cr=new THREE.Shape();cr.moveTo(-1.3,0);cr.bezierCurveTo(-1.62,.3,-1.62,.7,-1.4,.95);cr.bezierCurveTo(-1.2,.8,-1.0,.95,-.95,1.25);cr.bezierCurveTo(-.7,1.1,-.45,1.3,-.38,1.55);cr.bezierCurveTo(-.2,1.45,-.1,1.7,0,1.95);cr.bezierCurveTo(.1,1.7,.2,1.45,.38,1.55);cr.bezierCurveTo(.45,1.3,.7,1.1,.95,1.25);cr.bezierCurveTo(1.0,.95,1.2,.8,1.4,.95);cr.bezierCurveTo(1.62,.7,1.62,.3,1.3,0);
const crG=new THREE.ExtrudeGeometry(cr,{depth:.1,bevelEnabled:true,bevelSize:.035,bevelThickness:.03,bevelSegments:2,curveSegments:14});planar(crG,-1.6,1.6,0,1.95);const crM=put(crG,[paint(crown),yel],4.72,3.64,0);crM.rotation.y=Math.PI/2;crM.rotation.order='YXZ';crM.rotation.x=.1;
const bulbM=new THREE.MeshStandardMaterial({color:'#fff3c4',emissive:'#ffcf4a',emissiveIntensity:.2,roughness:.3});{const pts=cr.getSpacedPoints(27);const im=new THREE.InstancedMesh(new THREE.SphereGeometry(.055,10,8),bulbM,pts.length),m=new THREE.Matrix4();pts.forEach((p,i)=>im.setMatrixAt(i,m.makeTranslation(p.x,p.y,.14)));crM.add(im)}
// lamps, bumper, mirrors, chassis
const lampM=new THREE.MeshStandardMaterial({color:'#fffbe8',emissive:'#ffe9a0',emissiveIntensity:.15,roughness:.15}),beamM=new THREE.MeshBasicMaterial({color:'#fff2b0',transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide});
for(const z of[-.74,.74]){const c=put(new THREE.CylinderGeometry(.2,.2,.1,24),chrome,5.08,1.2,z);c.rotation.z=Math.PI/2;put(new THREE.SphereGeometry(.165,18,12),lampM,5.1,1.2,z).scale.x=.5;const q=put(new THREE.ConeGeometry(.95,4.4,28,1,true),beamM,7.25,.95,z);q.rotation.z=Math.PI/2+.1;q.castShadow=q.receiveShadow=false}
put(B(.16,.24,2.5),chrome,5.2,.72,0);put(B(.1,.1,2.3),red,5.3,.72,0);put(B(8,.16,1.1),ink,.9,.92,0);put(B(.12,.2,2.4),chrome,-3.12,.84,0);
for(const z of[-1.02,1.02]){const q=put(new THREE.PlaneGeometry(.62,.62),paint(tex(256,256,(g)=>{g.fillStyle=P.ink;g.fillRect(0,0,256,256);rose(g,128,128,112,[P.yel,P.red,P.wht],12)}),{side:THREE.DoubleSide}),-3.08,.48,z*.82);q.rotation.y=-Math.PI/2}
const tailM=new THREE.MeshStandardMaterial({color:'#e01f2a',emissive:'#ff2030',emissiveIntensity:.2});for(const z of[-.95,.95])put(B(.06,.16,.3),tailM,-3.2,.86,z);
for(const z of[-1.35,1.35]){put(B(.05,.05,.5),chrome,4.5,2.6,z*.9);put(B(.07,.46,.26),chrome,4.5,2.45,z*1.03)}
for(const z of[-1.16,1.16])put(B(1.9,.24,.06),paint(plank),1.45,.88,z);
// wheels
const wheels=[];const tyre=flat('#23202b',{roughness:.95,envMapIntensity:.2}),hubM=paint(hub);const wg=new THREE.CylinderGeometry(.52,.52,.36,36);wg.rotateX(Math.PI/2);
for(const[x,z]of[[3.75,.98],[3.75,-.98],[-.75,.98],[-.75,-.98],[-1.95,.98],[-1.95,-.98]]){const w=new THREE.Group();w.position.set(x,.52,z);truck.add(w);put(wg,tyre,0,0,0,w);for(const s of[-1,1]){const h=put(new THREE.CircleGeometry(.33,30),hubM,0,0,s*.185,w);if(s<0)h.rotation.y=Math.PI;const r=put(new THREE.TorusGeometry(.34,.028,8,30),chrome,0,0,s*.185,w)}wheels.push(w)}
for(const z of[-1.0,1.0]){const f=put(new THREE.CylinderGeometry(.66,.66,.34,26,1,true,-Math.PI/2,Math.PI),flat(P.pnk,{side:THREE.DoubleSide}),3.75,.56,z);f.rotation.x=Math.PI/2;f.rotation.order='XYZ';f.rotation.set(Math.PI/2,Math.PI,0)}
// hanging chains: each strand is a damped pendulum driven by the truck's acceleration
const strands=[];for(const z of[-1.23,1.23]){for(let x=.6;x<2.45;x+=.155)strands.push({x,y:.78,z,n:5});}for(let z=-1.15;z<1.2;z+=.135){strands.push({x:5.24,y:.6,z,n:3});strands.push({x:-3.16,y:.74,z,n:4})}
strands.forEach((s,i)=>Object.assign(s,{a:0,v:0,k:46+(i*7%9)*2.4,c:1.5+(i%3)*.25}));
const links=strands.reduce((n,s)=>n+s.n,0),chainI=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.034),chrome,links),pend=new THREE.InstancedMesh(new THREE.ConeGeometry(.05,.1,8),flat('#fff',{roughness:.35}),strands.length);strands.forEach((s,i)=>pend.setColorAt(i,new THREE.Color([P.red,P.yel,P.pnk,P.grn][i%4])));for(const m of[chainI,pend]){m.castShadow=true;m.frustumCulled=false;body.add(m)}

/* ---------- Karachi going past: a real street, lit by the hour ---------- */
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,pickOf=a=>a[Math.floor(rnd()*a.length)],L=72;const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),V=(x,y,z)=>new THREE.Vector3(x,y,z);
const inkC=new THREE.Color(P.ink),tmp=new THREE.Color(),col=new THREE.Color('#2ec4c4');
S.fog=new THREE.Fog('#cfe9ea',30,110);
const lam=(o)=>new THREE.MeshLambertMaterial(o);
const strip=(geo,mat,list,speed,shadow)=>{const m=new THREE.InstancedMesh(geo,mat,list.length*3);m.frustumCulled=false;m.receiveShadow=!!shadow;let i=0;for(const k of[-1,0,1])for(const[x,y,z,a,b,c,ry=0,q]of list){m.setMatrixAt(i,M4.compose(V(x+k*L,y,z),Q.setFromEuler(new THREE.Euler(0,ry,0)),V(a,b,c)));if(q)m.setColorAt(i,new THREE.Color(q));i++}m.userData.s=speed;S.add(m);return m};
const merge=(parts)=>{const o=new THREE.BufferGeometry(),A={position:[],normal:[],uv:[]};for(let g of parts){if(g.index)g=g.toNonIndexed();for(const k in A)A[k].push(...g.attributes[k].array)}for(const k in A)o.setAttribute(k,new THREE.Float32BufferAttribute(A[k],k==='uv'?2:3));return o};
const speck=(g,w,h,n,cols,s)=>{for(let i=0;i<n;i++){g.fillStyle=pickOf(cols);const r=s*(.4+rnd());g.fillRect(rnd()*w,rnd()*h,r,r)}};
const wrap=(g,w,f)=>{for(const d of[-w,0,w]){g.save();g.translate(d,0);f();g.restore()}};
// asphalt: one 12 m tile, 8 m wide, that joins to itself
const roadT=tex(1536,1024,(g,w,h)=>{g.fillStyle='#5d5c60';g.fillRect(0,0,w,h);speck(g,w,h,26000,['#6d6c70','#4d4c51','#7a787a','#56555a','#646267'],3.4);speck(g,w,h,1500,['#8d8a88','#3f3e44'],4);
 for(const y of[150,330,690,870]){const q=g.createLinearGradient(0,y-62,0,y+62);q.addColorStop(0,'rgba(38,36,42,0)');q.addColorStop(.5,'rgba(38,36,42,.3)');q.addColorStop(1,'rgba(38,36,42,0)');g.fillStyle=q;g.fillRect(0,y-62,w,124)}
 for(const[x,y,a,b]of[[180,560,250,150],[900,90,330,120],[1290,730,200,170]]){const pts=Array.from({length:14},(_,i)=>{const t=i/14*TAU,k=.86+rnd()*.2;return[x+a/2+Math.cos(t)*a/2*k*1.15,y+b/2+Math.sin(t)*b/2*k*1.15]});wrap(g,w,()=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fillStyle='rgba(44,42,48,.62)';g.fill();g.strokeStyle='rgba(28,26,32,.5)';g.lineWidth=5;g.stroke()})}
 for(let i=0;i<11;i++){let x=rnd()*w,y=rnd()*h,a=rnd()*TAU;const pts=[[x,y]];for(let j=0;j<16;j++){a+=(rnd()-.5)*1.1;x+=Math.cos(a)*22;y+=Math.sin(a)*15;pts.push([x,y])}wrap(g,w,()=>{g.strokeStyle='rgba(30,28,34,.75)';g.lineWidth=2.6;g.lineJoin='round';g.beginPath();pts.forEach((p,j)=>j?g.lineTo(...p):g.moveTo(...p));g.stroke();g.translate(2,2);g.strokeStyle='rgba(150,146,142,.22)';g.stroke()})}
 for(let i=0;i<8;i++){const x=rnd()*w,y=300+rnd()*420,r=14+rnd()*30;wrap(g,w,()=>{const q=g.createRadialGradient(x,y,2,x,y,r);q.addColorStop(0,'rgba(24,22,28,.5)');q.addColorStop(1,'rgba(24,22,28,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)})}
 // painted lines, chipped by traffic
 g.fillStyle='#e8e4d8';for(let i=0;i<2;i++)g.fillRect(120+i*768,503,390,19);g.fillStyle='#d9a92c';g.fillRect(0,44,w,13);g.fillRect(0,h-57,w,13);for(let i=0;i<620;i++){const y=pickOf([512,512,50,h-50]);g.fillStyle=pickOf(['#5d5c60','#57565b','#67666a']);g.beginPath();g.ellipse(rnd()*w,y+(rnd()-.5)*20,2+rnd()*9,1+rnd()*3,rnd()*3,0,TAU);g.fill()}
 for(const y of[0,h-46]){for(let i=0;i<1300;i++){g.fillStyle=pickOf(['rgba(196,170,128,.5)','rgba(178,150,108,.45)']);g.fillRect(rnd()*w,y+rnd()**1.7*46*(y?-1:1)+(y?46:0),5,3)}}});
const dustT=tex(512,512,(g,w,h)=>{g.fillStyle='#c2a37a';g.fillRect(0,0,w,h);speck(g,w,h,9000,['#b39469','#d0b48c','#a98a62','#c9ab82'],4);for(let i=0;i<70;i++){g.fillStyle=pickOf(['#94856a','#b0a184','#7f8050','#8d8c56']);g.beginPath();g.ellipse(rnd()*w,rnd()*h,2+rnd()*6,1.5+rnd()*3,rnd()*3,0,TAU);g.fill()}});
const paveT=tex(512,256,(g,w,h)=>{g.fillStyle='#9d9184';g.fillRect(0,0,w,h);for(let r=0;r<4;r++)for(let c=0;c<8;c++){g.fillStyle=pickOf(['#b9aa99','#aea08f','#c3b4a2','#a69a8b','#b0705a']);g.fillRect(c*64+2,r*64+2,60,60)}speck(g,w,h,2600,['rgba(80,70,60,.25)','rgba(230,220,200,.25)'],3)});
for(const t of[roadT,dustT,paveT])t.wrapS=t.wrapT=THREE.RepeatWrapping;
const floor=(t,w,d,y,z,ru,rv)=>{t=t.clone();t.needsUpdate=true;t.repeat.set(ru,rv);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),lam({map:t}));m.rotation.x=-Math.PI/2;m.position.set(0,y,z);m.receiveShadow=true;S.add(m);return{t,k:ru/w}};
const floors=[floor(roadT,264,8,0,0,22,1),floor(dustT,264,44.6,-.03,25.7,44,7.4),floor(dustT,264,60,-.03,-36,44,10),floor(paveT,264,2.6,.2,-5.5,66,.65)];
// shop fronts and flats. Each is painted twice: by day, and the glow of its windows at night
const SIGNS=[['چائے',P.red,P.wht],['بیکری',P.yel,P.red],['Books & copies',P.blu,P.wht],['درزی',P.grn,P.wht],['Mobile repair',P.org,P.ink],['کباب',P.deep,P.yel],['Cold drinks',P.red,P.yel],['پھل',P.grn,P.yel]];
const facade=(cw,floorsN,wall,si,shop=true)=>{const w=cw*150,fh=200,h=floorsN*fh+(shop?0:0);const E=document.createElement('canvas');E.width=w;E.height=h;const e=E.getContext('2d');e.fillStyle='#000';e.fillRect(0,0,w,h);
 const map=tex(w,h,g=>{g.fillStyle=wall;g.fillRect(0,0,w,h);speck(g,w,h,w*7,['rgba(255,255,255,.12)','rgba(60,40,30,.1)','rgba(120,90,60,.12)'],7);
  for(let i=0;i<cw*3;i++){const x=rnd()*w,y=rnd()*h*.7,l=80+rnd()*220,q=g.createLinearGradient(0,y,0,y+l);q.addColorStop(0,'rgba(60,48,40,.3)');q.addColorStop(1,'rgba(60,48,40,0)');g.fillStyle=q;g.fillRect(x,y,6+rnd()*26,l)}
  for(let f=0;f<floorsN;f++){const y=f*fh,ground=shop&&f===floorsN-1;g.fillStyle='rgba(40,30,28,.35)';g.fillRect(0,y+fh-9,w,9);g.fillStyle='rgba(255,250,235,.35)';g.fillRect(0,y+fh-14,w,5);
   if(ground){let x=8,n=si;while(x<w-60){const sw=Math.min(w-x-8,170+rnd()*90),S0=SIGNS[n++%SIGNS.length],open=rnd()>.3;g.fillStyle='#2a2530';g.fillRect(x,y+62,sw,fh-62);
     if(open){const q=g.createLinearGradient(0,y+62,0,y+fh);q.addColorStop(0,'#6b5138');q.addColorStop(1,'#352b2c');g.fillStyle=q;g.fillRect(x+6,y+66,sw-12,fh-66);const kind=Math.floor(rnd()*3);for(let r=0;r<3;r++){g.fillStyle='#8c6b48';g.fillRect(x+10,y+98+r*30,sw-20,4);for(let k=x+14;k<x+sw-20;k+=13){g.fillStyle=pickOf([[P.red,P.yel,P.grn,P.sky,P.wht,P.org],['#c9a227','#b5502b','#d98b2b','#8a9a3a'],['#c8ccd2','#9aa3ad','#d8c08a','#7d8790']][kind]);if(kind)dot(g,k+6,y+90+r*30,kind>1?5+rnd()*2:6.5,g.fillStyle);else g.fillRect(k,y+82+r*30-rnd()*5,9,18)}}e.fillStyle='#ffc877';e.fillRect(x+6,y+66,sw-12,fh-66)}
     else{g.fillStyle=pickOf(['#7f8b94','#6f8b83','#8d7a6a']);g.fillRect(x+4,y+66,sw-8,fh-66);g.fillStyle='rgba(20,20,30,.28)';for(let k=y+72;k<y+fh;k+=9)g.fillRect(x+4,k,sw-8,3)}
     g.fillStyle=S0[1];g.fillRect(x-2,y+18,sw+4,44);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x-2,y+60,sw+4,5);g.fillStyle=S0[2];g.textAlign='center';g.textBaseline='middle';const ur=/[^\x00-\x7f]/.test(S0[0]);g.font=ur?'30px Gulzar,serif':'700 25px "Anek Latin",sans-serif';g.fillText(S0[0],x+sw/2,y+(ur?38:42),sw-14);e.fillStyle='#a98955';e.fillRect(x-2,y+18,sw+4,44);x+=sw+12}}
   else{const n=Math.round(w/112),s=w/n;for(let i=0;i<n;i++){const x=i*s+s/2,wy=y+46,ww=54,wh=84,lit=rnd()>.55;g.fillStyle='rgba(255,248,232,.55)';g.fillRect(x-ww/2-8,wy-8,ww+16,wh+16);g.fillStyle=pickOf(['#33424f','#2b3946','#3d4c55']);g.fillRect(x-ww/2,wy,ww,wh);g.fillStyle='rgba(190,215,225,.28)';g.beginPath();g.moveTo(x-ww/2,wy+wh*.6);g.lineTo(x+ww/2,wy+8);g.lineTo(x+ww/2,wy+30);g.lineTo(x-ww/2,wy+wh);g.fill();if(lit){e.fillStyle=pickOf(['#ffcf7d','#ffd99a','#ffe7c0','#ffb860']);e.fillRect(x-ww/2,wy,ww,wh)}
     for(const c of[g,e]){c.fillStyle=c===g?'#5a4a40':'#000';for(let k=0;k<5;k++)c.fillRect(x-ww/2+k*ww/4-1.5,wy,3,wh);c.fillRect(x-ww/2,wy+wh/2-2,ww,4)}
     const t=rnd();if(t<.3){g.fillStyle='rgba(20,16,20,.3)';g.fillRect(x-s*.44,y+fh-32,s*.88,24);g.fillStyle=pickOf(['#7a5a48','#4d6a62','#6a5a78']);for(let k=x-s*.44;k<x+s*.44;k+=9)g.fillRect(k,y+fh-66,3,50);g.fillRect(x-s*.46,y+fh-70,s*.92,6);g.fillRect(x-s*.46,y+fh-20,s*.92,8);if(rnd()>.35)for(let k=0;k<4;k++){g.fillStyle=pickOf([P.red,P.wht,P.sky,P.yel,P.pnk,'#6f7fa8']);g.fillRect(x-s*.4+k*s*.2,y+fh-64,s*.15,26+rnd()*14)}}
     else if(t<.6){g.fillStyle='rgba(20,16,20,.35)';g.fillRect(x-20,wy+wh+36,44,5);g.fillStyle='#d9d5cb';g.fillRect(x-22,wy+wh+10,44,27);g.fillStyle='#8f8d88';g.beginPath();g.arc(x-8,wy+wh+23,10,0,TAU);g.fill()}}}}
  g.fillStyle='rgba(255,255,255,.18)';g.fillRect(0,0,w,8);const q=g.createLinearGradient(0,h-60,0,h);q.addColorStop(0,'rgba(120,92,60,0)');q.addColorStop(1,'rgba(120,92,60,.45)');g.fillStyle=q;g.fillRect(0,h-60,w,60)});
 const em=new THREE.CanvasTexture(E);em.colorSpace=THREE.SRGBColorSpace;const m=lam({map,emissiveMap:em,emissive:'#fff',emissiveIntensity:0});glows.push(m);return{m,wall:lam({color:new THREE.Color(wall).multiplyScalar(.86)}),w:cw,h:floorsN*1.45}};
const glows=[],roofM=lam({color:'#a89a88'});
const F=[facade(4,3,'#d9b98c',0),facade(3,4,'#b9c9bf',3),facade(5,3,'#d8a58c',2),facade(3,3,'#e4dccb',5),facade(4,4,'#c7b0a0',6),facade(4,2,'#a9bcc9',1)],T2=[facade(5,6,'#cfc2ae',0,false),facade(4,7,'#bfc6c4',0,false),facade(6,5,'#d3b7a0',0,false)];
const world=[],lists=[...F,...T2].map(()=>[]),tanks=[],posts=[],rail=[];
const put1=(i,x,z,ry)=>{const f=[...F,...T2][i],h=f.h;lists[i].push([x,h/2,z,1,1,1,ry]);const s=ry?-1:1;rail.push([x,h+.12,z+s*2.4,f.w,.3,.1]);if(rnd()>.25)tanks.push([x+(rnd()-.5)*(f.w-1.6),h+.75,z+rnd()*1.5,1,1,1,0,pickOf(['#2f6fb0','#e6e2d6','#3c3f4a','#2f6fb0'])]);for(let k=0;k<2;k++)posts.push([x+(rnd()-.5)*(f.w-.6),h+.5,z,.05,1+rnd(),.05])};
{let x=-36,i=0;while(x<35.9){const j=[0,3,2,5,1,4][i++%6],w=F[j].w;if(x+w>36.1)break;put1(j,x+w/2,-10.2,0);x+=w+(rnd()>.72?1.2:.04)}
 x=-36;i=0;while(x<32){const j=6+i++%3,w=[5,4,6][j-6];put1(j,x+w/2,-22,0);x+=w+1.6+rnd()*3}
 x=-36;i=2;while(x<33){const j=[2,4,0,1,3,5][i++%6],w=F[j].w;put1(j,x+w/2,37,Math.PI);x+=w+.4+rnd()*2}}
[...F,...T2].forEach((f,i)=>{if(lists[i].length)world.push(strip(B(f.w,f.h,5),[f.wall,f.wall,roofM,roofM,f.m,f.wall],lists[i],1))});
{const t=new THREE.CylinderGeometry(.5,.55,1.05,14);world.push(strip(t,lam({color:'#fff'}),tanks,1),strip(B(1,1,1),roofM,rail,1),strip(B(1,1,1),lam({color:'#5b5048'}),posts,1))}
// far skyline, and Quaid's mausoleum on the horizon
{const a=[];let x=-36;while(x<35){const w=2+rnd()*4.5,h=6+rnd()*9;a.push([x+w/2,h/2,-58,w,h,3,0,pickOf(['#b7b0ab','#a9aaad','#c2b5a6'])]);x+=w+rnd()*2.2}world.push(strip(B(1,1,1),lam({color:'#fff'}),a,.35));
 const mz=merge([new THREE.CylinderGeometry(3.1,4.2,5.4,4).rotateY(Math.PI/4).translate(0,2.7,0),new THREE.SphereGeometry(2.7,28,14,0,TAU,0,Math.PI/2).translate(0,5.3,0),B(9.5,.6,9.5).translate(0,.3,0),new THREE.CylinderGeometry(.05,.05,1.4,6).translate(0,8.6,0)]);world.push(strip(mz,lam({color:'#fbf7ee'}),[[-14,1.4,-47,1,1,1]],.45))}
// street trees: neem and date palm
{const leafT=tex(256,64,(g)=>{g.clearRect(0,0,256,64);g.strokeStyle='#5f7a34';g.lineWidth=4;g.beginPath();g.moveTo(0,32);g.lineTo(250,32);g.stroke();for(let i=0;i<44;i++){const x=6+i*5.6,l=28*Math.sin(Math.min(1,(i+4)/12)*Math.PI/2)*(1-i/60);for(const s of[-1,1]){g.strokeStyle=pickOf(['#4d7a35','#5f8c3c','#3f6a30']);g.lineWidth=3.2;g.beginPath();g.moveTo(x,32);g.lineTo(x+13,32+s*l);g.stroke()}}});
 const fr=[];for(let i=0;i<13;i++){const p=new THREE.PlaneGeometry(2.3,.75,7,1),q=p.attributes.position;for(let j=0;j<q.count;j++){const u=(q.getX(j)+1.15)/2.3;q.setXYZ(j,u*2.05,Math.sin(u*2.5+.1)*.55-u*u*(i%2?1.35:.75),-q.getY(j))}{const n=p.attributes.normal;for(let j=0;j<n.count;j++)n.setXYZ(j,.2,.9,.4)}fr.push(p.rotateY(i/13*TAU+(i%2)*.2))}
 const pal=[],neem=[],pt=[],nt=[];for(let i=0;i<9;i++){const x=-34+i*8+rnd()*1.6;if(i%3===1){const h=4.1+rnd()*1.1;pal.push([x,h,-6.4,1,1,1,rnd()*6]);pt.push([x,h/2,-6.4,1,h,1])}else{const k=.85+rnd()*.35;neem.push([x,2.5+k,-6.5,k,k,k,rnd()*6]);nt.push([x,1.4,-6.5,1,2.8,1])}}
 for(let i=0;i<7;i++){const k=1+rnd()*.5;neem.push([-33+i*10.4,2.4+k,31,k,k,k,rnd()*6]);nt.push([-33+i*10.4,1.4,31,1,2.8,1])}
 world.push(strip(merge(fr),lam({map:leafT,side:THREE.DoubleSide,alphaTest:.35}),pal,1),strip(new THREE.CylinderGeometry(.12,.17,1,9),lam({color:'#8a6f52'}),pt,1),strip(new THREE.CylinderGeometry(.09,.15,1,8),lam({color:'#6f5946'}),nt,1));
 const lt=tex(256,256,g=>{g.clearRect(0,0,256,256);for(let i=0;i<900;i++){const a=rnd()*TAU,r=Math.sqrt(rnd())*118;g.fillStyle=pickOf(['#4c7431','#5c8a3a','#3a5f2a','#6f9a45','#456b2e']);g.beginPath();g.ellipse(128+Math.cos(a)*r,128+Math.sin(a)*r,11,4.5,rnd()*3,0,TAU);g.fill()}});
 const cl=[];for(let i=0;i<20;i++){const p=new THREE.PlaneGeometry(1.7,1.7);p.rotateX((rnd()-.5)*1.4);p.rotateY(rnd()*TAU);p.translate((rnd()-.5)*1.9,(rnd()-.35)*1.35,(rnd()-.5)*1.5);const n=p.attributes.normal;for(let j=0;j<n.count;j++)n.setXYZ(j,.3,.85,.45);cl.push(p)}
 world.push(strip(merge(cl),lam({map:lt,side:THREE.DoubleSide,alphaTest:.4}),neem,1))}
// power poles, lamps and sagging wires
const lampGlow=new THREE.MeshBasicMaterial({color:'#8d8d88'});{const a=[],b=[],c=[],d=[],pts=[];for(let i=0;i<6;i++){const x=-30+i*12;a.push([x,2.9,-4.75,1,5.8,1]);b.push([x,5.35,-4.75,.08,.08,1.5],[x,4.95,-4.75,.08,.08,1.1]);c.push([x,4.5,-4.1,.07,.07,1.3]);d.push([x,4.44,-3.5,.2,.08,.42]);if(i%3===0)b.push([x,4.1,-4.95,.5,.8,.4])}
 for(let k=-9;k<9;k++)for(const[y,z,s]of[[5.42,-5.4,.5],[5.42,-4.75,.62],[5.42,-4.1,.45],[5,-5.2,.8],[5,-4.3,.95],[4.8,-4.75,1.1]])for(let j=0;j<10;j++)for(const q of[j,j+1]){const u=q/10;pts.push(-30+k*12+u*12,y-Math.sin(u*Math.PI)*s*.55,z)}
 world.push(strip(new THREE.CylinderGeometry(.09,.14,1,9),lam({color:'#9a948b'}),a,1),strip(B(1,1,1),lam({color:'#5d5a57'}),[...b,...c],1),strip(B(1,1,1),lampGlow,d,1));const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));const w=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#2d2830'}));w.frustumCulled=false;w.userData.s=1;S.add(w);world.push(w)}
// pools of light under the lamps
const poolM=new THREE.MeshBasicMaterial({map:tex(256,256,g=>{g.clearRect(0,0,256,256);const q=g.createRadialGradient(128,128,4,128,128,126);q.addColorStop(0,'rgba(255,214,140,.95)');q.addColorStop(1,'rgba(255,190,110,0)');g.fillStyle=q;g.fillRect(0,0,256,256)}),transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});world.push(strip(new THREE.PlaneGeometry(8,5.4).rotateX(-Math.PI/2),poolM,Array.from({length:6},(_,i)=>[-30+i*12,.03,-1.5,1,1,1]),1));
// kerb stones, black and yellow
{const st=c=>tex(128,64,g=>{g.fillStyle=c;g.fillRect(0,0,128,64);speck(g,128,64,190,['rgba(140,132,120,.75)','rgba(90,84,78,.4)'],6);g.fillStyle='rgba(120,96,66,.4)';g.fillRect(0,48,128,16)});['#e2ac24','#2b2930'].forEach((c,k)=>world.push(strip(B(.98,.24,.26),lam({map:st(c)}),Array.from({length:36},(_,i)=>[-36+i*2+k+.5,.11,-4.12,1,1,1]),1,true)))}
// clouds
const cloudT=tex(512,256,(g)=>{g.clearRect(0,0,512,256);for(let i=0;i<46;i++){const x=90+rnd()*332,r=26+rnd()*48,y=165-rnd()*70*Math.sin((x-60)/392*Math.PI)-r*.25,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(255,255,255,.34)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}});
const cloudM=new THREE.MeshBasicMaterial({map:cloudT,transparent:true,opacity:.85,depthWrite:false,fog:false});const clouds=[];for(const[x,y,k]of[[-70,30,26],[-38,37,20],[-8,28,24],[26,36,28],[60,30,22]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(k,k*.5),cloudM);m.position.set(x,y,-95);m.renderOrder=-1;S.add(m);clouds.push(m)}

/* ---------- night, kites, traffic, dust, petals ---------- */
const starG=new THREE.BufferGeometry();{const a=[];for(let i=0;i<260;i++)a.push(-150+rnd()*240,16+rnd()*60,-97-rnd()*8);starG.setAttribute('position',new THREE.Float32BufferAttribute(a,3))}const starM=new THREE.PointsMaterial({color:'#fff',size:2.4,sizeAttenuation:false,transparent:true,opacity:0,depthWrite:false,fog:false});S.add(new THREE.Points(starG,starM));
const moonM=new THREE.MeshBasicMaterial({color:'#fff3cf',transparent:true,opacity:0,fog:false});const moon=new THREE.Mesh(new THREE.CircleGeometry(4,48),moonM);moon.position.set(-81,22,-90);S.add(moon);
const kites=[];[[-9,8.2,-9,1,P.red,P.yel],[-3.5,9.6,-11,.8,P.pnk,P.wht],[3,8.6,-10,.9,P.grn,P.yel],[-15,10.5,-12,1.1,P.blu,P.pnk],[8,10.4,-12,1,P.org,P.wht]].forEach(([x,y,z,k,a,b],i)=>{const G=new THREE.Group(),tri=(p,c)=>{const s=new THREE.Shape();p.forEach((q,j)=>j?s.lineTo(...q):s.moveTo(...q));G.add(new THREE.Mesh(new THREE.ShapeGeometry(s),new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide})))};tri([[0,.8],[-.6,0],[0,-.8]],a);tri([[0,.8],[.6,0],[0,-.8]],b);tri([[0,-.7],[-.22,-1.05],[.22,-1.05]],a);const tail=[];for(let j=0;j<6;j++){const m=new THREE.Mesh(new THREE.CircleGeometry(.09,3),new THREE.MeshBasicMaterial({color:j%2?a:b,side:THREE.DoubleSide}));G.add(m);tail.push(m)}G.scale.setScalar(k);S.add(G);kites.push({G,x,y,z,tail,i})});
const rick=new THREE.Group();S.add(rick);{const gl=flat('#2c4a78',{roughness:.1}),bl=ink;put(B(1.9,.62,1.15),grn,.15,.72,0,rick);put(B(1.55,.7,1.1),yel,.3,1.42,0,rick);put(B(1.75,.12,1.2),red,.25,1.82,0,rick);const n=put(B(.55,.5,.75),grn,-1.0,.68,0,rick);n.rotation.z=.35;const g=put(B(.05,.6,1),gl,-.52,1.42,0,rick);g.rotation.z=-.2;for(const z of[-.56,.56])put(B(.6,.44,.02),gl,.1,1.45,z,rick);put(new THREE.SphereGeometry(.12,12,8),lampM,-1.3,.82,0,rick);for(const[x,z]of[[-1,0],[.75,.5],[.75,-.5]]){const w=put(new THREE.CylinderGeometry(.28,.28,.14,20),bl,x,.28,z,rick);w.rotation.x=Math.PI/2}}
const puffT=tex(128,128,g=>{g.clearRect(0,0,128,128);const q=g.createRadialGradient(64,64,4,64,64,62);q.addColorStop(0,'rgba(214,190,152,.75)');q.addColorStop(1,'rgba(214,190,152,0)');g.fillStyle=q;g.fillRect(0,0,128,128)});
const PF=46,puffs=Array.from({length:PF},()=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:puffT,transparent:true,depthWrite:false,opacity:0}));m.visible=false;S.add(m);return{l:0,m}});let pfN=0;
const puff=(x,z)=>{Object.assign(puffs[pfN++%PF],{x,y:.12,z:z+(Math.random()-.5)*.3,vx:-1.2-Math.random()*1.5,vy:.5+Math.random()*.6,l:1,k:.16+Math.random()*.2})};
const PT=110,pets=Array.from({length:PT},()=>({l:0})),petG=new THREE.CircleGeometry(.11,8);petG.scale(1,.55,1);const petI=new THREE.InstancedMesh(petG,new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.6}),PT);petI.frustumCulled=false;for(let i=0;i<PT;i++)petI.setColorAt(i,new THREE.Color([P.red,P.yel,P.pnk,P.wht,P.org][i%5]));S.add(petI);
const burst=()=>pets.forEach(p=>{const a=Math.random()*TAU,u=1.5+Math.random()*3.2;Object.assign(p,{x:4.3+Math.random()*.6,y:4.6+Math.random(),z:(Math.random()-.5)*2,vx:Math.cos(a)*u+.8,vy:3+Math.random()*4.5,vz:Math.sin(a)*u,l:3.2,r:Math.random()*6,w:3+Math.random()*7})});

const truckMats=new Set();truck.traverse(o=>{for(const m of[].concat(o.material||[]))if(m.isMeshStandardMaterial){m.userData.env=m.envMapIntensity;truckMats.add(m)}});

/* ---------- drive ---------- */
const now={...VIEWS.hero,tx:VIEWS.hero.t[0],ty:VIEWS.hero.t[1]},inkNow=new THREE.Color(P.ink),bgT=new THREE.Color(),inkT=new THREE.Color();
const blocks=[...document.querySelectorAll('[data-v]')],arts=[...document.querySelectorAll('article')];let mobile,w,h,mx=0;
const skyN=[new THREE.Color('#38a9d6'),new THREE.Color('#d9f0ee')],tv=V(),sv3=V(),eu=new THREE.Euler();const mids=()=>{const y=mobile?innerHeight*.72:innerHeight*.5;for(const b of blocks){const r=b.getBoundingClientRect();if(r.top<=y&&r.bottom>y)T.view=b.dataset.v}let best,d=1e9;for(const a of arts){const r=a.getBoundingClientRect(),k=Math.abs((r.top+r.bottom)/2-y);if(k<d){d=k;best=a}}if(best.dataset.m!==want)want=best.dataset.m};
let want='film';
const size=()=>{mobile=innerWidth<=820;w=canvas.clientWidth;h=canvas.clientHeight;R.setPixelRatio(Math.min(devicePixelRatio,1.75));R.setSize(w,h,false);cam.aspect=w/h;dirty=8};let dirty=8;
addEventListener('resize',size);addEventListener('scroll',()=>{mids();dirty=8},{passive:true});addEventListener('pointermove',e=>{if(e.pointerType==='mouse')mx=(e.clientX/innerWidth-.5)*2});
size();mids();
let v=0,last=0,dist=0,ride=.3,rv=0,first=true,tm=0,night=0,open=0,swap=0,vTot=0,intro=calm||T.view!=='hero'||scrollY>40?1:0,spin=0,sv=0,grab=null,fl=0,emT=0;const jump=()=>{const q=document.querySelector('h1');q.classList.remove('hop');void q.offsetWidth;q.classList.add('hop')};
// take hold of the truck and turn it
addEventListener('pointerdown',e=>{if(e.button||e.target.closest('a,button,input,textarea,.col>*,.top div,h1 span')||(mobile&&e.target!==canvas))return;grab=e.clientX;sv=0;document.documentElement.classList.add('grab')});addEventListener('pointermove',e=>{if(grab===null)return;const d=(grab-e.clientX)*(mobile?.55:.3);spin+=d;sv=d;grab=e.clientX;dirty=30});for(const k of['pointerup','pointercancel'])addEventListener(k,()=>{grab=null;document.documentElement.classList.remove('grab')});
function frameLoop(t){requestAnimationFrame(frameLoop);const dt=Math.min(.05,(t-last)/1000||.016);last=t;if(document.hidden)return;
 const lab=T.view==='lab';if(lab)tick(dt);if(!T.parked&&!calm)tm+=dt;const roll=T.parked||calm?0:dt;
 // cruise with the page; the emulator takes the wheel in its own section
 const goal=T.parked?0:lab&&core?T.speed*.14:lab?0:5.2,old=v;v+=(goal-v)*Math.min(1,dt*(lab?3.4:1.6));if(Math.abs(v)<.004)v=0;dist+=v*dt;
 // arrival: the truck comes in from down the road and brakes
 let ix=0;if(intro<1){intro=Math.min(1,intro+dt/2.7);ix=-34*(1-intro)**3;if(intro>.93&&!T.came){T.came=1;T.flash=.9;jump()}}const vi=34*3*(1-intro)**2/2.7;truck.position.x=ix;const vn=v+vi,acc=Math.max(-26,Math.min(26,(vn-vTot)/dt));vTot=vn;
 const V2=VIEWS[T.view],e=calm||first?1:1-Math.exp(-dt*3.2),e0=first||calm?1:1-Math.exp(-dt*3.4);for(const k of['a','r','y','s'])now[k]+=(V2[k]-now[k])*e;now.tx+=(V2.t[0]-now.tx)*e;now.ty+=(V2.t[1]-now.ty)*e;
 col.lerp(bgT.set(V2.bg),first?1:1-Math.exp(-dt*5));inkNow.lerp(inkT.set(V2.ink),first?1:1-Math.exp(-dt*9));first=false;
 const rs=document.documentElement.style;rs.setProperty('--bg','#'+col.getHexString());document.body.style.color='#'+inkNow.getHexString();
 const K=V2.sky;for(let q=0;q<2;q++)skyN[q].lerp(tmp.set(K[q]),e0);rs.setProperty('--sky','#'+skyN[0].getHexString());rs.setProperty('--hor','#'+skyN[1].getHexString());S.fog.color.copy(skyN[1]).lerp(skyN[0],.12);sun.color.lerp(tmp.set(V2.sun[0]),e0);sun.intensity+=(V2.sun[1]-sun.intensity)*e0;hemi.intensity+=(V2.amb-hemi.intensity)*e0;
 for(const q of floors)q.t.offset.x=dist*q.k%1;clouds.forEach((m,q)=>{m.position.x-=roll*(.25+q*.05);if(m.position.x<-110)m.position.x=90});
 // the coin leaves the panel, turns over and lands with the next project on it
 if(T.motif!==want||swap>0){swap+=calm?1:dt*1.9;if(swap>=.5)T.motif=want;if(swap>=1)swap=0}const sw=swap<=0?0:swap*swap*(3-2*swap);for(const c of coins){c.rotation.y=sw*TAU;c.position.z=Math.sin(sw*Math.PI)*1.15;c.scale.setScalar(1+Math.sin(sw*Math.PI)*.18)}
 suns.forEach(q=>q.rotation.z=-tm*.35-sw*3);if((emT+=dt)>.03&&(T.view!=='lab'||swap)){emT=0;embT.redraw(g=>emblem(g,calm?.5:tm))}
 // night falls on the emulator, the hood lifts beside the text about it
 night+=((lab?1:0)-night)*e;starM.opacity=moonM.opacity=night;moon.visible=night>.02;cloudM.opacity=.85-night*.75;for(const m of glows)m.emissiveIntensity=night*1.15;lampGlow.color.set('#8d8d88').lerp(tmp.set('#fff0b8'),night);poolM.opacity=night*.5;for(const m of truckMats)m.envMapIntensity=m.userData.env*(1+night*1.1);
 open+=((T.view==='about'?1:0)-open)*(calm?1:1-Math.exp(-dt*2.6));hatch.rotation.z=open*1.75;chip.visible=open>.02;const oc=Math.max(0,(open-.35)/.65);chip.position.set(4.9+oc*1.15,1.17+oc*.42+Math.sin(tm*1.6)*.05*oc,oc*.15);chip.scale.setScalar(.6+oc*1.0);chip.rotation.set(0,Math.sin(tm*.8)*.55*oc-.1,Math.sin(tm*.6)*.1*oc);
 // kites, rickshaw
 for(const k of kites){const q=tm*.9+k.i*2;k.G.position.set(k.x+Math.sin(q*.6)*1.3,k.y+Math.sin(q)*.5,k.z);k.G.rotation.set(0,.5+Math.sin(q*.5)*.4,Math.sin(q*1.3)*.28);k.tail.forEach((m,j)=>{m.position.set(Math.sin(q*3-j*.7)*.1*(j+1),-1.15-j*.22,0);m.rotation.z=j+q})}
 {const c=(tm+4)%13;rick.visible=c<7&&!calm;rick.position.set(38-c*11.5,Math.abs(Math.sin(tm*13))*.03,-2.75)}
 // dust and petals
 if(!calm&&(Math.abs(acc)>3.5||intro<1&&vn>7||vn>9)&&Math.random()<dt*34)for(const z of[-1,1])puff((Math.random()<.5?-2.2:3.4)+ix,z);
 puffs.forEach(p=>{p.m.visible=p.l>0;if(p.l>0){p.l-=roll*.85;p.x+=p.vx*roll-v*roll*.5;p.y+=p.vy*roll*.7;const q=1-p.l;p.m.position.set(p.x,p.y,p.z);p.m.scale.setScalar(p.k*(3+q*9));p.m.material.opacity=Math.sin(Math.min(1,Math.max(0,q))*Math.PI)*.6}});
 if(T.flash>fl&&T.view!=='lab'&&!calm)burst();fl=T.flash;
 pets.forEach((p,j)=>{let k=0;if(p.l>0){p.l-=dt;p.vy-=7*dt;p.vx*=1-dt*1.1;p.vz*=1-dt*1.1;p.vy=Math.max(-1.7,p.vy);p.x+=(p.vx+Math.sin(p.l*5+j)*.7-v*.12)*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;k=Math.min(1,p.l*2)}petI.setMatrixAt(j,M4.compose(tv.set(p.x||0,p.y||0,p.z||0),Q.setFromEuler(eu.set((p.r||0)+p.l*(p.w||0),p.l*(p.w||0)*.7,j)),sv3.set(k,k,k)))});petI.instanceMatrix.needsUpdate=true;
 if(grab===null){spin+=sv;sv*=Math.exp(-dt*5);spin*=Math.exp(-dt*(Math.abs(sv)<.3?1.5:.2))}spin=Math.max(-18-now.a,Math.min(198-now.a,spin));
 // suspension
 const tgt=(lab&&core?T.ride:30)/100*.55-.1;if(T.hop){rv+=2.6;T.hop=0}rv+=((tgt-ride)*95-rv*8)*dt;ride+=rv*dt;const shake=calm||T.parked?0:Math.sin(t*.043)*.0035+Math.sin(t*.0061)*.006*(v/5);
 body.position.y=ride-.06+shake;body.rotation.z=Math.max(-.05,Math.min(.05,acc*.0035))+(calm?0:Math.sin(t*.0043)*.0025*v/5);
 for(const q of wheels)q.rotation.z=-(dist+ix)/.52;
 // chains
 let i=0;const zero=new THREE.Quaternion(),one=V(1,1,1);strands.forEach((s,j)=>{if(!calm){s.v+=(-s.k*s.a-s.c*s.v-acc*1.5-v*.22+Math.sin(t*.009+j*1.7)*v*.75)*dt+rv*dt*(j%2?1.6:-1.6);s.a+=s.v*dt;s.a=Math.max(-1,Math.min(1,s.a))}let x=s.x,y=s.y;for(let k=0;k<s.n;k++){const a=s.a*(1+k*.16);x+=Math.sin(a)*.062;y-=Math.cos(a)*.062;chainI.setMatrixAt(i++,M4.compose(V(x,y,s.z),zero,one))}const a=s.a*1.7;pend.setMatrixAt(j,M4.compose(V(x+Math.sin(a)*.07,y-Math.cos(a)*.07,s.z),Q.setFromEuler(new THREE.Euler(0,0,a)),one))});chainI.instanceMatrix.needsUpdate=pend.instanceMatrix.needsUpdate=true;
 // lights
 T.flash=Math.max(0,T.flash-dt);const on=lab&&core&&T.lights||T.flash>0&&(calm||Math.sin(t*.022)>0);lampM.emissiveIntensity=on?3:.15;bulbM.emissiveIntensity=on?2.6:.2;tailM.emissiveIntensity=on?2.4:acc<-.6?1.8:.2;beamM.opacity=on&&lab?.24:0;
 for(const m of world)m.position.x=-(dist*m.userData.s%L);S.fog.near=now.r*(mobile?1.7:1)+9;S.fog.far=S.fog.near+(lab?85:78);document.documentElement.dataset.view=T.view;
 if(calm&&!core&&dirty--<0&&!T.flash)return;
 const a=(now.a+spin+(calm||mobile?0:mx*5))*Math.PI/180,far2=now.r*(mobile?Math.max(1,1.18/cam.aspect*1.05):Math.max(1,1.62/cam.aspect));
 cam.position.set(now.tx+Math.cos(a)*far2,now.y,Math.sin(a)*far2);cam.lookAt(now.tx,now.ty,0);
 if(mobile)cam.clearViewOffset();else cam.setViewOffset(w,h,-w*now.s,T.view==='hero'?-h*.07:0,w,h);cam.updateProjectionMatrix();R.render(S,cam)}
requestAnimationFrame(frameLoop);
})();
