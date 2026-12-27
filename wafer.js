/* The wafer: one flat disc, ray traced in a fragment shader.
   Every chip carries the same layout, and each block of it splits light like the fine ruling on a real die. */
const Wafer=(()=>{
const DIE=[.122,.146],RIM=.965,GRID=32,HALF=16;
const cells=[];
for(let y=-HALF;y<HALF;y++)for(let x=-HALF;x<HALF;x++){
  const fits=[[0,0],[1,0],[0,1],[1,1]].every(([a,b])=>Math.hypot((x+a)*DIE[0],(y+b)*DIE[1])<RIM);
  if(fits)cells.push([x,y]);
}
const total=cells.length,dead=new Set(),tex=new Uint8Array(GRID*GRID*4);
const FRAG=`#version 300 es
precision highp float;
uniform vec2 res,off,focus;uniform float cam,spin,zoom,time,expo;uniform mat3 rot;uniform sampler2D dust;
out vec4 col;
const vec2 DIE=vec2(${DIE[0]},${DIE[1]});
float h(float n){return fract(sin(n*91.345+7.13)*4758.5453);}
vec3 rainbow(float x){return .5+.5*cos(6.28318*(x+vec3(.0,.36,.62)));}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*res)/res.y;
  vec3 ro=vec3(0,0,cam),rd=normalize(vec3(uv,-2.)),C=vec3(off,0);
  vec3 n=rot*vec3(0,0,1);
  float t=dot(C-ro,n)/dot(rd,n);
  vec3 lp=(ro+rd*t-C)*rot;
  float cs=cos(spin),sn=sin(spin);mat2 S=mat2(cs,sn,-sn,cs);
  vec2 q=S*lp.xy+focus;
  float r=length(q),px=max(fwidth(q.x),fwidth(q.y));
  // soft shadow on the floor behind
  vec3 Cs=C+vec3(.10,-.16,-.32);float ts=dot(Cs-ro,n)/dot(rd,n);
  float sh=.34*(1.-smoothstep(.86,1.1,length(((ro+rd*ts-Cs)*rot).xy)))*(1.-zoom);
  float a=1.-smoothstep(1.-px,1.+px,r);
  // light
  vec3 L=normalize(vec3(-.5,.75,.9)),H=normalize(L-rd);
  vec2 g=S*(H*rot).xy;           // half vector seen from the wafer
  float up=dot(H,n);
  float gl=dot(H.xy,vec2(.5,1.));      // light rolls over the disc as it tilts
  vec3 silver=mix(vec3(.66,.69,.73),vec3(1.),smoothstep(-.25,.75,gl+.35*sin(dot(q,vec2(1.3,.9))*2.+spin*3.)));
  vec2 id=floor(q/DIE),p=fract(q/DIE);
  vec2 far=max(abs(id*DIE),abs((id+1.)*DIE));
  float on=step(length(far),${RIM});
  float ord=(id.y+16.)*16.+(mod(id.y,2.)<.5?id.x+8.:7.-id.x);
  float lit=smoothstep(0.,1.,expo-ord),flash=lit*exp(-max(expo-ord,0.)*.16);
  // split the die into blocks
  vec2 lo=vec2(.05),hi=vec2(.95);float k=3.;
  for(int i=0;i<5;i++){vec2 s=(hi-lo)*DIE;float f=.32+.36*h(k);
    if(s.x>s.y){float m=mix(lo.x,hi.x,f);if(p.x<m){hi.x=m;k=k*2.+1.;}else{lo.x=m;k=k*2.+2.;}}
    else{float m=mix(lo.y,hi.y,f);if(p.y<m){hi.y=m;k=k*2.+1.;}else{lo.y=m;k=k*2.+2.;}}}
  vec2 e=min(p-lo,hi-p)*DIE;float edge=min(e.x,e.y),pd=min(min(p.x,1.-p.x)*DIE.x,min(p.y,1.-p.y)*DIE.y);
  float inside=smoothstep(.0008,.0008+px*1.5,edge);
  float ang=floor(h(k+.5)*4.)*.7854,pit=mix(2.2,5.2,h(k+1.7));
  vec2 dir=vec2(cos(ang),sin(ang));
  float ph=dot(g,dir)*pit+h(k+2.9)*.5+dot(q,vec2(.35,.2));
  vec3 spec=rainbow(ph);
  float tone=mix(.62,1.05,h(k+4.1));
  vec3 die=mix(silver*tone,.22+spec*.92,.52+.42*h(k+5.3));
  die=mix(silver*.8,die,inside);
  // ruling that appears as you get close
  vec2 w=q*mat2(dir.x,-dir.y,dir.y,dir.x);float freq=mix(380.,900.,h(k+6.));
  float fine=1.-smoothstep(.15,.5,px*freq);
  float lane=floor(w.y*freq),tr=abs(fract(w.y*freq)-.5);
  float seg=step(.28,h(lane+k*13.+floor(w.x*freq*.12+h(lane)*9.)*3.7));
  float wire=(1.-smoothstep(.16,.16+px*freq*1.2,tr))*seg*inside*fine;
  float run=smoothstep(.82,1.,fract(w.x*22.-time*(.35+.5*h(lane+2.))+h(lane)*7.));
  // unexposed silicon, then the flash of the stepper
  vec3 base=silver*mix(vec3(1),rainbow(g.x*1.6+g.y*1.1+q.x*.35+.1),.42);
  vec3 c=mix(base,die,on*lit*smoothstep(.002,.002+px*1.5,pd));
  c+=on*flash*vec3(.9,.85,.6);
  // dust kills the chip under it
  vec4 d=texelFetch(dust,ivec2(clamp(id+16.,0.,31.)),0);
  if(d.a>.5){c=mix(vec3(.89,.02,.25),c*vec3(.9,.1,.2),.25);vec2 z=(p-d.rg)*DIE;float bl=.011+.004*sin(atan(z.y,z.x)*5.)+.003*sin(atan(z.y,z.x)*9.+1.);c=mix(vec3(.08,.06,.05),c,smoothstep(bl-px,bl+px,length(z)));}
  // sweep of light
  c+=.35*pow(max(up,0.),60.)+.10*smoothstep(.04,.0,abs(g.x+g.y*.4));
  c*=mix(.72,1.,smoothstep(1.,.975,r));c+=.5*smoothstep(.988,.996,r)*(1.-smoothstep(.996,1.,r));
  float notch=length(q-vec2(0,-1.));a*=smoothstep(.022-px,.022+px,notch);
  // down inside the chip
  vec3 deep=vec3(.012,.10,.12)*(.75+.5*h(k+4.1));
  deep=mix(deep*.45,deep,inside)+wire*(spec*.10+vec3(.01,.06,.07))+wire*run*(spec*.34+.10);
  c=mix(c+wire*.12*(1.-zoom),deep,zoom);
  col=vec4(c*a,a)+vec4(vec3(.10,.06,0.)*sh,sh)*(1.-a);
}`;
let gl,cv,U={},P={},ok=false;
function init(c){
  cv=c;gl=c.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:true,powerPreference:'high-performance'});
  if(!gl)return false;
  const mk=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())console.error(gl.getShaderInfoLog(o));return o};
  const pr=gl.createProgram();
  gl.attachShader(pr,mk(gl.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(p,0,1);}'));
  gl.attachShader(pr,mk(gl.FRAGMENT_SHADER,FRAG));gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return false;
  gl.useProgram(pr);
  for(const u of['res','off','focus','cam','spin','zoom','time','expo','rot'])U[u]=gl.getUniformLocation(pr,u);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
  upload();c.addEventListener('webglcontextlost',e=>e.preventDefault());c.addEventListener('webglcontextrestored',()=>init(c));
  return ok=true;
}
const upload=()=>gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,GRID,GRID,0,gl.RGBA,gl.UNSIGNED_BYTE,tex);
const mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);
/* s: time, dive 0..1, mouse x and y in -1..1 */
function draw(s){
  const w=cv.clientWidth,h=cv.clientHeight,dpr=Math.min(devicePixelRatio||1,1.5),W=Math.round(w*dpr),H=Math.round(h*dpr);
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  const asp=w/h,wide=asp>1,z=ease(Math.min(1,s.dive)),still=1-z;
  const ax=(-.62+s.my*.12+Math.sin(s.time*.35)*.05)*still,ay=(.42+s.mx*.22+Math.cos(s.time*.28)*.06)*still;
  const cx=Math.cos(ax),sx=Math.sin(ax),cy=Math.cos(ay),sy=Math.sin(ay);
  // columns of Rx * Ry
  const R=[cy,sx*sy,-cx*sy, 0,cx,sx, sy,-sx*cy,cx*cy];
  const far=wide?4.15:Math.max(6.2,3.7/asp);
  P={w,h,R,cam:far*Math.pow(.24/far,z),
     off:wide?[.5*asp*still,.16*still]:[.12*still,far*.105*still],
     spin:.35*still+s.time*.05*still,focus:[DIE[0]*.5*z,DIE[1]*.5*z]};
  gl.viewport(0,0,W,H);
  gl.uniform2f(U.res,W,H);gl.uniform2fv(U.off,P.off);gl.uniform2fv(U.focus,P.focus);gl.uniform1f(U.cam,P.cam);gl.uniform1f(U.spin,P.spin);
  gl.uniform1f(U.zoom,ease(Math.max(0,Math.min(1,(s.dive-.5)/.45))));gl.uniform1f(U.time,s.time);gl.uniform1f(U.expo,s.expo);gl.uniformMatrix3fv(U.rot,false,R);
  gl.drawArrays(gl.TRIANGLES,0,3);
}
/* the same sums as the shader, to find the chip under the pointer */
function hit(x,y){
  if(!ok||!P.R)return null;
  const{w,h,R,cam,off,spin,focus}=P,rd=[(x-w/2)/h,(h/2-y)/h,-2],n=R.slice(6),d=[off[0],off[1],-cam];
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],t=dot(d,n)/dot(rd,n),v=rd.map((r,i)=>r*t-d[i]);
  const lx=dot(v,R.slice(0,3)),ly=dot(v,R.slice(3,6)),c=Math.cos(spin),s=Math.sin(spin);
  const q=[c*lx-s*ly+focus[0],s*lx+c*ly+focus[1]];
  return Math.hypot(...q)<1?q:null;
}
function drop(q){
  const x=Math.floor(q[0]/DIE[0]),y=Math.floor(q[1]/DIE[1]),key=x+','+y;
  if(dead.has(key)||!cells.some(c=>c[0]===x&&c[1]===y))return false;
  dead.add(key);tex.set([(q[0]/DIE[0]-x)*255,(q[1]/DIE[1]-y)*255,0,255],((y+HALF)*GRID+x+HALF)*4);upload();return true;
}
return{init,draw,hit,drop,total,alive:()=>total-dead.size,clean(){dead.clear();tex.fill(0);if(ok)upload()}};
})();
