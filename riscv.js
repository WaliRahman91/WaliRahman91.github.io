/* RISC-V assembler and CPU (a subset of RV32I) */
const RV=(()=>{
const names='zero ra sp gp tp t0 t1 t2 s0 s1 a0 a1 a2 a3 a4 a5 a6 a7 s2 s3 s4 s5 s6 s7 s8 s9 s10 s11 t3 t4 t5 t6'.split(' ');
const R={add:[0,0],sub:[0,32],sll:[1,0],slt:[2,0],sltu:[3,0],xor:[4,0],srl:[5,0],sra:[5,32],or:[6,0],and:[7,0]};
const I={addi:0,slti:2,sltiu:3,xori:4,ori:6,andi:7},S={slli:[1,0],srli:[5,0],srai:[5,32]},B={beq:0,bne:1,blt:4,bge:5,bltu:6,bgeu:7};
function assemble(text){
 const labels={},rows=[],words=[],lines=[];
 text.split('\n').forEach((raw,n)=>{let s=raw.replace(/#.*/,'').trim(),m;
  while(m=s.match(/^([A-Za-z_]\w*):\s*/)){labels[m[1]]=rows.length*4;s=s.slice(m[0].length)}
  if(s){const[op,...rest]=s.split(/\s+/);rows.push({op:op.toLowerCase(),a:rest.join(' ').split(',').map(x=>x.trim()).filter(Boolean),n})}});
 rows.forEach((r,i)=>{
  const bad=t=>{const e=new Error(`Line ${r.n+1}: ${t}`);e.line=r.n;throw e};
  const reg=x=>{let k=names.indexOf(x);if(x==='fp')k=8;const m=/^x(\d+)$/.exec(x||'');if(m)k=+m[1];if(k<0||k>31)bad(`"${x||''}" is not a register`);return k};
  const num=(x,lo=-2048,hi=2047)=>{const v=Number((x||'').replace(/^-/,''))*(/^-/.test(x)?-1:1);if(!x||!Number.isInteger(v))bad(`"${x||''}" is not a whole number`);if(v<lo||v>hi)bad(`${x} is out of range (${lo} to ${hi})`);return v};
  const off=x=>{if(!(x in labels))bad(`there is no label called "${x||''}"`);return labels[x]-i*4};
  const mem=x=>{const m=/^(-?\w*)\((\w+)\)$/.exec((x||'').replace(/\s/g,''));if(!m)bad('write addresses like 0(t0)');return[num(m[1]||'0'),reg(m[2])]};
  const iT=(o,f,rd,rs,im)=>(im&0xfff)<<20|rs<<15|f<<12|rd<<7|o;
  const bT=(f,a,b,o)=>{if(o<-4096||o>4094)bad('that label is too far away');return(o>>12&1)<<31|(o>>5&63)<<25|b<<20|a<<15|f<<12|(o>>1&15)<<8|(o>>11&1)<<7|0x63};
  const jT=(rd,o)=>(o>>20&1)<<31|(o>>1&1023)<<21|(o>>11&1)<<20|(o>>12&255)<<12|rd<<7|0x6f;
  const{op,a}=r;let w;
  if(op in R)w=R[op][1]<<25|reg(a[2])<<20|reg(a[1])<<15|R[op][0]<<12|reg(a[0])<<7|0x33;
  else if(op in I)w=iT(0x13,I[op],reg(a[0]),reg(a[1]),num(a[2]));
  else if(op in S)w=iT(0x13,S[op][0],reg(a[0]),reg(a[1]),S[op][1]<<5|num(a[2],0,31));
  else if(op in B)w=bT(B[op],reg(a[0]),reg(a[1]),off(a[2]));
  else switch(op){
   case'li':w=iT(0x13,0,reg(a[0]),0,num(a[1]));break;case'mv':w=iT(0x13,0,reg(a[0]),reg(a[1]),0);break;case'nop':w=0x13;break;
   case'beqz':w=bT(0,reg(a[0]),0,off(a[1]));break;case'bnez':w=bT(1,reg(a[0]),0,off(a[1]));break;
   case'j':w=jT(0,off(a[0]));break;case'jal':w=a.length>1?jT(reg(a[0]),off(a[1])):jT(1,off(a[0]));break;case'ret':w=iT(0x67,0,0,1,0);break;
   case'lui':w=num(a[1],0,1048575)<<12|reg(a[0])<<7|0x37;break;
   case'lw':{const[o,b]=mem(a[1]);w=iT(3,2,reg(a[0]),b,o);break}
   case'sw':{const[o,b]=mem(a[1]);w=(o>>5&127)<<25|reg(a[0])<<20|b<<15|2<<12|(o&31)<<7|0x23;break}
   default:bad(`this emulator doesn't know "${op}"`)}
  words.push(w>>>0);lines.push(r.n)});
 if(!words.length)throw new Error('The program is empty. Pick one above or write your own.');
 return{words,lines}}
function cpu(p,store){const x=new Int32Array(32),ram=new Int32Array(512);let pc=0;
 return{x,get pc(){return pc},step(){
  const w=p.words[pc>>2];if(w===undefined)return false;
  const o=w&127,rd=w>>>7&31,f=w>>>12&7,a=x[w>>>15&31],b=x[w>>>20&31],im=(w|0)>>20,hi=w>>>30&1;let n=pc+4,v;
  const alu=(q,r)=>{const s=q&31;return[o===0x33&&hi?a-q:a+q,a<<s,+(a<q),+(a>>>0<q>>>0),a^q,hi?a>>s:a>>>s,a|q,a&q][r]};
  const at=ad=>{if(ad<0||ad>2044||ad&3)throw new Error(`Memory stops at 0x7fc and goes in steps of 4, but the program used ${ad}.`);return ad>>2};
  if(o===0x33)v=alu(b,f);else if(o===0x13)v=alu(im,f);else if(o===0x37)v=w&0xfffff000;else if(o===3)v=ram[at(a+im)];
  else if(o===0x23){const ad=a+((w|0)>>25<<5|w>>>7&31);ram[at(ad)]=b;store(ad,b)}
  else if(o===0x63){const c=[a===b,a!==b,,,a<b,a>=b,a>>>0<b>>>0,a>>>0>=b>>>0][f];if(c)n=pc+((w|0)>>31<<12|(w>>>7&1)<<11|(w>>>25&63)<<5|(w>>>8&15)<<1)}
  else if(o===0x6f){v=n;n=pc+((w|0)>>31<<20|(w>>>12&255)<<12|(w>>>20&1)<<11|(w>>>21&1023)<<1)}
  else if(o===0x67){v=n;n=a+im&~1}
  if(v!==undefined&&rd)x[rd]=v;pc=n;return w}}}
return{assemble,cpu,names}})();
