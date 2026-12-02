import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const F=c=>({e:c}),X=v=>v&&v.e,fin=x=>isFinite(x)?x:F('#NUM!');
const TK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
function parse(src){
 const ts=[];let m,i=0;TK.lastIndex=0;
 while(TK.lastIndex<src.length&&(m=TK.exec(src)))ts.push(m);
 const op=v=>ts[i]?.[5]===v;
 const bin=(nx,ops)=>()=>{let a=nx();while(ops.includes(ts[i]?.[5]))a=['b',ts[i++][5],a,nx()];return a};
 const prim=()=>{const t=ts[i++];
  if(t[1])return['l',+t[1]];
  if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
  if(t[3]){const[p,q=p]=t[3].replaceAll('$','').split(':').map(s=>[s.charCodeAt(0)-64,+s.slice(1)]);return['g',[p[0],p[1],q[0],q[1]],p===q]}
  if(t[4]){const w=t[4].toUpperCase(),a=[];
   if(!op('('))return w=='TRUE'?['l',true]:w=='FALSE'?['l',false]:['m',w];
   for(i++;!op(')');op(',')&&i++)a.push(cmp());
   i++;return['f',w,a]}
  const e=cmp();i++;return e};
 const un=()=>{let a=op('-')||op('+')?['n',ts[i++][5],un()]:prim();for(;op('%');i++)a=['p',a];return a};
 const cmp=bin(bin(bin(bin(bin(un,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);
 return cmp();
}
function wb(text){
 const cells=new Map();
 for(const line of text.split('\n')){
  if(!line)continue;
  const[ref,s]=line.split('\t'),c=ref.charCodeAt(0)-64,r=+ref.slice(1),x={c,r,ref};
  if(s[0]=='='){x.a=parse(s.slice(1));x.f=1}
  else x.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:s==+s?+s:s;
  cells.set(r*32+c,x);
 }
 const fs=[...cells.values()].filter(x=>x.f);
 const get=(c,r)=>{const x=cells.get(r*32+c);if(!x)return null;if(!x.f)return x.v;if(x.b)throw F('#CIRC!');if(x.v!==undefined)return x.v;x.b=1;let v;try{v=ev(x.a)}catch(e){v=e&&e.e=='#CIRC!'?e:F('#VALUE!')}x.b=0;return x.v=v===null?0:v};
 const NT=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+))\s*(%?)\s*$/;
 const toN=v=>{if(typeof v!='string')return typeof v=='number'?v:v===null?0:X(v)?v:+v;const m=NT.exec(v);return m?m[2]=='%'?+m[1]/100:+m[1]:F('#VALUE!')};
 const toT=v=>typeof v=='string'?v:v===null?'':X(v)?v:typeof v=='boolean'?(v?'TRUE':'FALSE'):+v.toPrecision(15)+'';
 const toB=v=>typeof v=='boolean'?v:X(v)?v:v===null?false:typeof v=='number'?v!==0:/^true$/i.test(v)?true:/^false$/i.test(v)?false:F('#VALUE!');
 const rk=v=>typeof v=='number'?0:typeof v=='string'?1:2;
 const nz=(v,t)=>v===null?(t[0]=='n'?0:t[0]=='s'?'':false):v;
 const ord=(a,b)=>{a=nz(a,typeof b);b=nz(b,typeof a);const x=rk(a),y=rk(b);if(x!=y)return x<y?-1:1;if(x==1){a=a.toLowerCase(),b=b.toLowerCase();return a<b?-1:a>b?1:0}return+a<+b?-1:+a>+b?1:0};
 const wh=v=>X(v)?v:v|0;
 const rc=n=>n[0]=='g'?n[1]:null;
 const co=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(get(c,r));return o};
 const look=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x===null||X(x)||rk(x)!=rk(v))continue;const o=ord(x,v);if(t==0?o==0:t==1?o<=0:o>=0){if(t==0)return k;f=k}else if(t)break}return f};
 const nm=a=>{const o=[];for(const n of a){const q=rc(n);if(q){for(const v of co(q))if(typeof v=='number'||X(v))o.push(v)}else o.push(toN(ev(n)))}return o.find(X)||o};
 const IA=(a,i)=>wh(toN(ev(a[i])));
 const sm2=a=>{const x=nm(a);if(X(x))return x;let s=0;for(const v of x)s+=v;return[s,x.length]};
 const ex=(a,h)=>{const x=nm(a);if(X(x))return x;let m=x[0]||0;for(const v of x)if(h?v>m:v<m)m=v;return m};
 const sd=(a,l)=>{const t=toT(ev(a[0]));if(X(t))return t;const n=a.length==2?IA(a,1):1;if(X(n))return n;return l?t.slice(0,n):t.slice(-n)};
 const pt=(a,k)=>{const n=toN(ev(a[0]));if(X(n))return n;const d=new Date((n-25569)*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]};
 const FN={
  SUM:a=>{const r=sm2(a);return X(r)?r:fin(r[0])},
  AVERAGE:a=>{const r=sm2(a);return X(r)?r:r[1]?fin(r[0]/r[1]):F('#DIV/0!')},
  MIN:a=>ex(a,0),MAX:a=>ex(a,1),
  COUNT:a=>{let n=0;for(const x of a){const q=rc(x);if(q){for(const v of co(q))if(typeof v=='number')n++}else{const v=ev(x);n+=v===null||X(v)?0:typeof v=='string'?!X(toN(v)):1}}return n},
  IF:a=>{const c=toB(ev(a[0]));if(X(c))return c;return c?ev(a[1]):ev(a[2])},
  VLOOKUP:a=>{const v=ev(a[0]);if(X(v))return v;if(v===null)return F('#N/A');const q=rc(a[1]);if(!q)return F('#VALUE!');const c=IA(a,2);if(X(c))return c;const p=toB(a.length==4?ev(a[3]):true);if(X(p))return p;if(c>q[2]-q[0]+1)return F('#REF!');const k=look(v,co([q[0],q[1],q[0],q[3]]),p?1:0);return k<0?F('#N/A'):get(q[0]+c-1,q[1]+k)},
  INDEX:a=>{const q=rc(a[0]);if(!q)return F('#VALUE!');let r=IA(a,1);if(X(r))return r;let c=a.length==3?IA(a,2):1;if(X(c))return c;if(r<1||c<1)return F('#VALUE!');if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return F('#REF!');return get(q[0]+c-1,q[1]+r-1)},
  MATCH:a=>{const v=ev(a[0]);if(X(v))return v;if(v===null)return F('#N/A');const q=rc(a[1]);if(!q)return F('#VALUE!');let t=a.length==3?IA(a,2):1;if(X(t))return t;const k=look(v,co(q),Math.sign(t));return k<0?F('#N/A'):k+1},
  CONCAT:a=>{let s='';for(const n of a){const q=rc(n);for(const v of q?co(q):[ev(n)]){const t=toT(v);if(X(t))return t;s+=t}}return s},
  LEFT:a=>sd(a,1),RIGHT:a=>sd(a,0),
  LEN:a=>{const t=toT(ev(a[0]));return X(t)?t:t.length},
  DATE:a=>{const p=a.map((n,i)=>IA(a,i)),e=p.find(X);if(e)return e;if(p[0]<1900||p[0]>9999)return F('#NUM!');return Date.UTC(p[0],p[1]-1,p[2])/864e5+25569},
  YEAR:a=>pt(a,0),MONTH:a=>pt(a,1),DAY:a=>pt(a,2),
 };
 const bn=(o,a,b)=>{
  if(o=='&'){const s=toT(a);if(X(s))return s;const t=toT(b);return X(t)?t:s+t}
  if('<=>'.includes(o[0])){if(X(a))return a;if(X(b))return b;const r=ord(a,b);return o=='='?r==0:o=='<>'?r!=0:o=='<'?r<0:o=='>'?r>0:o=='<='?r<=0:r>=0}
  const x=toN(a);if(X(x))return x;const y=toN(b);if(X(y))return y;
  if(o=='/')return y==0?F('#DIV/0!'):fin(x/y);
  if(o=='^'){if(!x)return!y?F('#NUM!'):y<0?F('#DIV/0!'):0;const p=x**y;return p!==p?F('#NUM!'):fin(p)}
  return fin(o=='+'?x+y:o=='-'?x-y:x*y)};
 function ev(n){const k=n[0];
  if(k=='l')return n[1];
  if(k=='g')return n[2]?get(n[1][0],n[1][1]):F('#VALUE!');
  if(k=='m')return F('#NAME?');
  if(k=='n'){const v=ev(n[2]);if(n[1]=='+')return v;const x=toN(v);return X(x)?x:-x}
  if(k=='p'){const x=toN(ev(n[1]));return X(x)?x:x/100}
  if(k=='f')return FN[n[1]]?FN[n[1]](n[2]):F('#NAME?');
  return bn(n[1],ev(n[2]),ev(n[3]))}
 const fm=v=>X(v)?v.e:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):''+(v||0);
 return fs.map(x=>x.ref+'\t'+fm(get(x.c,x.r))+'\n').join('');
}
for(const id of readdirSync(I)){
 const d=O+'/'+id;
 mkdirSync(d,{recursive:true});
 writeFileSync(d+'/values.txt',wb(readFileSync(I+'/'+id+'/workbook.txt','utf8')));
}
