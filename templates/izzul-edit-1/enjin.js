// Enjin Izzul Edit 1: teks ayat tergantung dalam ruang 3D, satu kamera terbang ikut bacaan.
// Semua gerakan dikira daripada masa (saat), jadi setiap frame boleh dijana berasingan dan hasilnya sama.
import {TEMA,GLSL,KESAN} from './latar.js';
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), mix=(a,b,t)=>a+(b-a)*t, D=Math.PI/180;
const lembut=x=>{x=clamp(x,0,1);return x*x*x*(x*(x*6-15)+10)};               // ease masuk & keluar, puncak di tengah
const rawak=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const V={tolak:(a,b)=>a.map((x,i)=>x-b[i]),tambah:(a,b,k=1)=>a.map((x,i)=>x+b[i]*k),mix:(a,b,t)=>a.map((x,i)=>mix(x,b[i],t)),
 silang:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit:a=>{const l=Math.hypot(...a);return a.map(x=>x/l)}};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);

let W,H,K,gl,P={},blok=[],seg=[],zarah,FB={},TAN,asp,tamat,babak=[];

// ---------- tekstur teks ----------
// Teks disimpan dalam pengekodan Tanzil. Untuk fon Amiri Quran: tanwin + mim kecil = tanwin terbuka (idgham/ikhfa), dan sukun biasa = kepala kha.
// Mim iqlab yang sebenar datang selepas baris TUNGGAL, jadi ia tidak disentuh.
export const paparArab=s=>s.replace(/\u064B[\u06E2\u06ED]/g,'\u08F0').replace(/\u064C[\u06E2\u06ED]/g,'\u08F1').replace(/\u064D[\u06E2\u06ED]/g,'\u08F2').replace(/\u0652/g,'\u06E1');
function balut(c,teks,lebar){const o=[];let b='';for(const k of teks.split(/ +/)){const u=b?b+' '+k:k;if(b&&c.measureText(u).width>lebar){o.push(b);b=k}else b=u}o.push(b);return o}
function seimbang(c,teks,lebar){ // baris hampir sama panjang
  const n=balut(c,teks,lebar).length;if(n<2)return balut(c,teks,lebar);let a=lebar/3,b=lebar;for(let i=0;i<14;i++){const m=(a+b)/2;balut(c,teks,m).length<=n?b=m:a=m}return balut(c,teks,b)}
function lukisTeks(b,tajuk){
  const s=document.createElement('canvas'),c=s.getContext('2d'),tegak=asp<1,G=(tajuk?330:190);
  const fa=`${G}px IE-Arab`,gl_=tajuk?0:(tegak?62:58),fl=`${gl_}px IE-Latin, IE-Ext, serif`,maks=tajuk?3000:(tegak?1250:2500),pad=90;
  c.font=fa;c.direction='rtl';const A=seimbang(c,paparArab(b.arab).replace(/ ([\u06D6-\u06DC])/g,'$1')+(b.tanda?'\u00a0'+b.tanda:''),maks);const wa=Math.max(...A.map(x=>c.measureText(x).width)),bawah=Math.max(...A.map(x=>c.measureText(x).actualBoundingBoxDescent)),atas=Math.max(...A.map(x=>c.measureText(x).actualBoundingBoxAscent));
  c.font=fl;c.direction='ltr';const L=b.maksud?seimbang(c,b.maksud,clamp(wa*1.02,tegak?1000:1300,maks)):[];const wl=L.length?Math.max(...L.map(x=>c.measureText(x).width)):0;
  const ha=Math.max(G*1.5,atas+bawah+G*.10),hl=gl_*1.38,w=Math.ceil(Math.max(wa,wl)+pad*2),h=Math.ceil(pad*2+A.length*ha+(L.length?hl*L.length+G*.16:0));
  s.width=w;s.height=h;c.fillStyle='#fff';c.textAlign='center';
  c.shadowColor='rgba(0,0,0,.92)';c.shadowBlur=tajuk?7:4;c.shadowOffsetX=tajuk?15:8;c.shadowOffsetY=tajuk?17:9; // bayang kanan bawah
  c.font=fa;c.direction='rtl';A.forEach((x,i)=>c.fillText(x,w/2,pad+ha*i+atas));
  c.font=fl;c.direction='ltr';c.shadowOffsetX=5;c.shadowOffsetY=6;c.shadowBlur=3;L.forEach((x,i)=>c.fillText(x,w/2,pad+A.length*ha+G*.06+hl*(i+.72)));
  // kotak isi sebenar untuk kawalan "jangan terpotong"
  const d=c.getImageData(0,0,w,h).data;let x0=w,x1=0,y0=h,y1=0;for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2)if(d[(y*w+x)*4+3]>40){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  return{s,w,h,isi:[x0/w*2-1,1-y1/h*2,x1/w*2-1,1-y0/h*2],baris:A.length,barisMaksud:L.length}}
function tekstur(src){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
  const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8);return t}

// ---------- shader ----------
const KAM=`uniform vec3 O,R,U,F;uniform vec2 TN,PX,LN;uniform highp float KG;uniform float KD,ZF;
vec4 proj(vec3 p){vec3 d=p-O;float z=dot(d,F);vec2 q=vec2(dot(d,R),dot(d,U))/TN;float r=KG+KD*abs(1.-ZF/max(z,.05));q+=LN*r*2./PX*z;return vec4(q,z*1.0002-.1,z);}`;
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;\n'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p,u}}
const FS=`out vec2 v;void main(){v=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(v*2.-1.,0,1);}`;
function fbo(w,h,f){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,f,w,h);for(const[a,b]of[['MIN_FILTER','LINEAR'],['MAG_FILTER','LINEAR'],['WRAP_S','CLAMP_TO_EDGE'],['WRAP_T','CLAMP_TO_EDGE']])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+a],gl[b]);
  const b=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,b);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,b,w,h}}

// ---------- kamera ----------
function asas(pos,sasar,roll){const F=V.unit(V.tolak(sasar,pos));let R=V.unit(V.silang(F,[0,1,0])),U=V.silang(R,F);const c=Math.cos(roll),s=Math.sin(roll);return{O:pos,F,R:R.map((x,i)=>x*c+U[i]*s),U:U.map((x,i)=>x*c-R[i]*s)}}
function unjur(k,p){const d=V.tolak(p,k.O),z=V.dot(d,k.F);return[V.dot(d,k.R)/z/(TAN*asp),V.dot(d,k.U)/z/TAN,z]}
const arah=(y,p)=>[Math.sin(y)*Math.cos(p),Math.sin(p),Math.cos(y)*Math.cos(p)];
function pose(b,yaw,pitch,roll,ganda){ // kamera menghadap blok; jarak dikira supaya keempat-empat penjuru dalam kawasan selamat
  const n=arah(b.yaw+yaw,pitch),tg=asp<1&&!b.tajuk,[lo,hi]=tg?(b.teks||[-.60,.46]):[-.74,.80],lx=tg?.82:.86;let T=b.tajuk?b.tengah:V.tambah(b.tengah,[0,.55,0]),a=.5,z=90;
  const halau=m=>{if(tg)T=V.tambah(b.tengah,[0,1,0],-(lo+hi)/2*TAN*m)};
  for(let i=0;i<22;i++){const m=(a+z)/2;halau(m);const k=asas(V.tambah(T,n,m),T,roll);const muat=b.sudut.every(s=>{const q=unjur(k,s);return q[2]>.3&&Math.abs(q[0])<lx&&q[1]<hi&&q[1]>lo});muat?z=m:a=m}
  halau(z);return{pos:V.tambah(T,n,z*ganda),sasar:T,roll}}
function singgah(s,t){ // s = satu persinggahan pada satu blok
  const b=s.b,x=t-s.a,L=Math.max(2,s.z-s.a),A=clamp(L/6,.35,1);
  if(b.tajuk){const u=lembut((t+.25)/Math.min(2.6,Math.max(1.8,s.z)));return pose(b,mix(10,-5,u)*D,mix(7,3,u)*D,2.5*D,mix(2.25,1.10,u))}
  const pusing=Math.PI*2/clamp(L/Math.max(1,Math.round(L/7)),5,9);
  const yaw=(s.tanda*15*Math.cos(x*pusing+.5)*A+2)*D,g=1.05+.24*(1+Math.cos(x/L*Math.PI*2*Math.max(1,Math.round(L/12))))*.5;
  return pose(b,yaw,(-6+2.2*Math.sin(x*.55+s.i))*D,(1.5+2.2*Math.sin(x*.42+s.i*1.7))*D,g)}
const goyang=(t,f,s)=>Math.sin(t*f*6.283+s)*.6+Math.sin(t*f*6.283*1.73+s*2.1)*.4;
export function kamera(t){let p;const i=seg.findIndex(s=>t<s.keluar1);const s=seg[i<0?seg.length-1:i],n=seg[i+1];p=singgah(s,t);
  if(i>=0&&n&&t>s.keluar0){const q=singgah(n,t),u=lembut((t-s.keluar0)/(s.keluar1-s.keluar0)),len=Math.sin(u*Math.PI);p={pos:V.mix(p.pos,q.pos,u),sasar:V.mix(p.sasar,q.sasar,u),roll:mix(p.roll,q.roll,u)};p.pos[2]+=len*.9}
  const d=Math.hypot(...V.tolak(p.pos,p.sasar))*.0042;p.sasar=[p.sasar[0]+goyang(t,.34,1)*d,p.sasar[1]+goyang(t,.41,4)*d,p.sasar[2]];
  const k=asas(p.pos,p.sasar,p.roll);k.zf=Math.hypot(...V.tolak(p.pos,p.sasar));return k}
const kabur=t=>{const a=1-lembut(t/1.55),b=lembut((t-(tamat-1.8))/2.1);return Math.max(a*17,b*13)*H0/1080};let H0=1080;

// Blok lain memudar jika ia hampir bertindih dengan ayat yang sedang dibaca: dua ayat tidak boleh bertindan.
const kotak=(k,b)=>{const q=b.sudut.map(s=>unjur(k,s));return q.some(p=>p[2]<.3)?null:[Math.min(...q.map(p=>p[0])),Math.min(...q.map(p=>p[1])),Math.max(...q.map(p=>p[0])),Math.max(...q.map(p=>p[1]))]};
function pudar(k,t){const i=seg.findIndex(s=>t<s.keluar1),s=seg[i],n=seg[i+1],u=n?lembut((t-s.keluar0)/(s.keluar1-s.keluar0)):0;
  const lawan=(b,a)=>{if(a===b)return 1;const p=kotak(k,a),q=kotak(k,b);if(!p||!q)return 1;const j=Math.max(p[0]-q[2],q[0]-p[2],p[1]-q[3],q[1]-p[3]);const x=clamp((j-.02)/.10,0,1);return x*x*(3-2*x)};
  const z=b=>V.dot(V.tolak(b.tengah,k.O),k.F),aktif=b=>b===s.b||(n&&b===n.b&&u>0);
  return blok.map(b=>{let a=mix(lawan(b,s.b),n?lawan(b,n.b):1,n?u:0);if(!aktif(b))for(const c of blok)if(c!==b&&!aktif(c)&&z(c)>.3&&z(c)<z(b))a*=lawan(b,c);return a})}

// ---------- sedia ----------
export async function sedia(k){K=k;[W,H]=k.saiz;H0=Math.min(W,H);asp=W/H;TAN=Math.tan((asp<1?66:54)/2*D)*(asp<1?1:1);if(asp>=1)TAN=.52;
  const c=document.getElementById('c');c.width=W;c.height=H;gl=c.getContext('webgl2',{antialias:false,preserveDrawingBuffer:true,alpha:false});if(!gl||!gl.getExtension('EXT_color_buffer_float'))throw Error('WebGL2 float tiada');
  await Promise.all(['IE-Arab','IE-Latin','IE-Ext'].map(f=>document.fonts.load('80px '+f,f=='IE-Arab'?'يَوْمَ':'Aā')));
  tamat=k.tamat;
  // susunan: tajuk tengah atas; ayat berselang kanan, kiri, tengah jauh; setiap kumpulan tiga turun dan menjauh
  
  const senarai=Array.isArray(k.latar)?k.latar:[k.latar];k.blok.forEach((b,i)=>{const l=senarai.find(l=>!l.blok||(i>=l.blok[0]&&i<=l.blok[1]))||{};b.teks=l.teks||(TEMA[l.tema]||{}).teks});
  const buat=(b,tajuk,i)=>{const T=lukisTeks(b,tajuk),u=1/300,g=Math.floor(i/3),m=i%3;let x=0,y=0,z=0,yaw=0,rz=0;
    if(tajuk){x=0;y=1.25;z=-1.2;yaw=3;rz=3}
    else{const tg=T.h*u/2;x=[2.3+T.w*u/2,-2.1-T.w*u/2,.3][m];z=[-2,-2.4,-7.5][m]-g*9;y=-.05-tg-[0,.1,1.9][m]-g*7.2;yaw=[11,-10,2][m];rz=[4,3,3.5][m]}
    yaw*=D;rz*=D;const hw=T.w*u/2,hh=T.h*u/2,X=[Math.cos(yaw)*Math.cos(rz),Math.sin(rz),-Math.sin(yaw)*Math.cos(rz)],Y=[-Math.cos(yaw)*Math.sin(rz),Math.cos(rz),Math.sin(yaw)*Math.sin(rz)],O=[x,y,z],at=(a,q)=>V.tambah(V.tambah(O,X,a*hw),Y,q*hh),[l,bw,r,at_]=T.isi;
    return{...b,tajuk,O,X:X.map(v=>v*hw),Y:Y.map(v=>v*hh),yaw,tengah:at((l+r)/2,(bw+at_)/2),sudut:[at(l,bw),at(r,bw),at(l,at_),at(r,at_)],tex:tekstur(T.s),baris:T.baris,barisMaksud:T.barisMaksud}};
  blok=[buat({arab:k.tajuk},true,0),...k.blok.map((b,i)=>buat(b,false,i))];
  // persinggahan: bacaan berturut pada blok sama digabung; pan memuncak pada permulaan bacaan
  seg=[{b:blok[0],a:0,i:0,tanda:1}];for(const r of k.bacaan){const l=seg.at(-1);const b=blok[r.blok+1];if(l.b===b)continue;seg.push({b,a:r.mula,i:seg.length,tanda:seg.length%2?1:-1})}
  seg.forEach((s,i)=>{const n=seg[i+1];s.z=n?n.a:tamat;if(n){const mn=Math.min(s.z-s.a,(seg[i+2]?seg[i+2].a:tamat)-n.a),d=clamp(mn*.62,.9,i?2.5:1.5);s.keluar0=n.a-d*.5;s.keluar1=n.a+d*.5}else s.keluar0=s.keluar1=1e9});
  // zarah di sekeliling laluan kamera
  const r=rawak(786),dt=[];for(const s of seg){const T=s.b.tengah;for(let i=0;i<620;i++)dt.push(T[0]+(r()-.5)*24,T[1]+(r()-.5)*15,T[2]+7-r()*22,r())}zarah={n:dt.length/4};
  const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(dt),gl.STATIC_DRAW);zarah.va=gl.createVertexArray();gl.bindVertexArray(zarah.va);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);gl.bindVertexArray(null);
  P.teks=prog(KAM+`uniform vec3 Q,X,Y;out vec2 v;void main(){v=vec2(gl_VertexID&1,gl_VertexID>>1);vec2 s=v*2.-1.;gl_Position=proj(Q+X*s.x+Y*s.y);}`,`in vec2 v;uniform sampler2D T;uniform float KG,AL;out vec4 o;void main(){o=texture(T,v)*AL;o.rgb*=1.+.9*smoothstep(1.,9.,KG);}`);
  P.zarah=prog(KAM+`layout(location=0)in vec4 a;uniform float t,sk;out float g;out float hl;void main(){vec3 p=a.xyz+.25*vec3(sin(t*.3+a.w*40.),cos(t*.23+a.w*70.),sin(t*.2+a.w*90.));gl_Position=proj(p);float z=gl_Position.w;float b=.5+a.w*a.w*a.w*2.2;gl_PointSize=clamp(b*78./max(z,.4),3.6,46.)*sk;g=smoothstep(.7,2.6,z)*smoothstep(30.,13.,z)*(.5+.5*a.w)*(.75+.25*sin(t*2.+a.w*99.));hl=step(.90,a.w);}`,
   `in float g;in float hl;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.;float a=exp(-d*d*13.)*1.15+ .2*hl*pow(max(0.,1.-d),1.6);o=vec4(a*g);}`);
  P.salin=prog(FS,`in vec2 v;uniform sampler2D T;uniform float w;out vec4 o;void main(){o=texture(T,v)*w;}`);
  P.sinar=prog(FS,`in vec2 v;uniform sampler2D T;uniform float s,jt;out vec4 o;void main(){vec4 a=vec4(0);float w=0.;for(int i=0;i<16;i++){float f=float(i)/16.;float k=1.-jt*f;a+=texture(T,.5+(v-.5)*(1.-s*f))*k;w+=k;}o=a/w;}`);
  // babak latar: satu atau lebih, setiap satu meliputi julat blok [dari,hingga]; bertukar semasa kamera menyapu
  const f=x=>x.map(y=>y.toFixed(5)).join(),L=Array.isArray(k.latar)?k.latar:[k.latar];babak=[];
  for(const l of L){const T=TEMA[l.tema]||TEMA.gradien,w=(l.warna||T.warna).map(hex),[d,h]=l.blok||[0,k.blok.length-1];
    const bl=seg.filter(s=>{const i=blok.indexOf(s.b)-1;return i>=d&&i<=h}),s0=seg.indexOf(bl[0]),s1=seg.indexOf(bl.at(-1));
    babak.push({...l,w2:w[2],a:d===0?0:bl[0].a,kl:bl.at(-1).a,masuk0:s0>1?seg[s0-1].keluar0:-1,masuk1:s0>1?seg[s0-1].keluar1:-1,img:null,
      p:prog(FS,`#define TM ${l.fail?-1:T.id}\n#define KESAN ${{lautan:1,pusar:2,kabus:3,suria:4}[l.kesan]||0}\nconst vec3 W0=vec3(${f(w[0])}),W1=vec3(${f(w[1])}),W2=vec3(${f(w[2])});uniform float t,ra,trg,ks,gp;uniform vec2 px,gs;in vec2 v;out vec4 o;
${GLSL}
${KESAN}
void main(){vec3 b;vec2 z=(v-.5)*.965+.5+gs;float a=px.x/px.y;if(TM<0){b=rakaman(z,a,t);b*=(1.-gp*exp(-pow(abs(v.y-.45)/.25,4.)));}else b=latar(${T.id===0?'v':'z'},a,t);o=vec4(b*trg,1);}`)});
    if(!l.fail&&T.aset)babak.at(-1).img=await muat(T.aset);if(l.fail&&!l.video)babak.at(-1).img=await muat(l.fail)}
  P.akhir=prog(FS,`const vec3 W0=vec3(0),W1=W0,W2=W0;
#define TM -1
uniform sampler2D T,S,B0,B1;uniform vec3 w0,w1;uniform float t,tk,cr;uniform vec2 px;in vec2 v;out vec4 o;
${GLSL}
void main(){vec3 b=texture(B0,v).rgb;float m=0.;if(tk>0.){m=cr>.5?smoothstep(0.,.22,tk*1.75-.3-v.y-.34*(fb(vec2(v.x*px.x/px.y*4.,v.y*3.-t*1.2))-.5)):tk;vec3 n=texture(B1,v).rgb;b=mix(b,n,m);if(cr>.5)b+=vec3(1.,.36,.07)*m*(1.-m)*2.2;}
 float tp=abs(v.y-.47);b*=mix(.80,1.,smoothstep(.0,.5,tp)); // sedikit gelap di tengah untuk teks putih
 vec3 W=mix(w0,w1,m),s=texture(S,v).rgb;vec4 c=texture(T,v);b=b+s*.95*mix(vec3(1.),W/max(max(W.r,W.g),W.b),.25);b=b*(1.-clamp(c.a,0.,1.))+c.rgb;
 b+=(h1(gl_FragCoord.xy+fract(t)*91.)-.5)/255.*1.5;o=vec4(b,1);}`);
  FB.b0=fbo(W,H,gl.RGBA16F);FB.b1=fbo(W,H,gl.RGBA16F);
  FB.a=fbo(W,H,gl.RGBA16F);FB.j=fbo(W,H,gl.RGBA16F);const w2=W>>1,h2=H>>1;FB.s=fbo(w2,h2,gl.RGBA16F);FB.q=fbo(w2,h2,gl.RGBA16F);
  return{segmen:seg.map(s=>({tajuk:!!s.b.tajuk,mula:s.a,tamat:s.z,pan:[s.keluar0,s.keluar1]})),baris:blok.map(b=>[b.baris,b.barisMaksud])}}
async function muat(u){const i=new Image();i.src=u;await i.decode();return{t:tekstur(i),r:i.width/i.height}}

// ---------- lukis ----------
const ENAM=[...Array(64)].map((_,i)=>{const a=i*2.399963;const g=i%4==3;return[Math.cos(a)*(g?.45:1),Math.sin(a)*(g?.45:1)]}); // 3/4 sampel di tepi bulatan: bokeh cincin
function pakai(p,k,n,t){gl.useProgram(p.p);const u=p.u;gl.uniform3fv(u.O,k.O);gl.uniform3fv(u.R,k.R);gl.uniform3fv(u.U,k.U);gl.uniform3fv(u.F,k.F);gl.uniform2f(u.TN,TAN*asp,TAN);gl.uniform2f(u.PX,W,H);gl.uniform2fv(u.LN,ENAM[n]);gl.uniform1f(u.KG,kabur(t));gl.uniform1f(u.KD,H0/1080*(1.6));gl.uniform1f(u.ZF,k.zf)}
function penuh(f,p,t){gl.bindFramebuffer(gl.FRAMEBUFFER,f?f.b:null);gl.viewport(0,0,f?f.w:W,f?f.h:H);gl.useProgram(p.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t)}
export function gerak(t,dt){const a=kamera(t-dt/2),b=kamera(t+dt/2);let m=0;for(const B of blok)for(const s of B.sudut){const p=unjur(a,s),q=unjur(b,s);if(p[2]>.5&&q[2]>.5&&Math.abs(p[0])<1.2&&Math.abs(p[1])<1.2)m=Math.max(m,Math.hypot((p[0]-q[0])*W/2,(p[1]-q[1])*H/2))}return m}
export async function lukis(f){const fps=K.fps,t=f/fps,dt=.5/fps; // shutter 180°
  // latar: babak semasa, dan babak seterusnya jika sedang bertukar
  let ib=0;babak.forEach((b,i)=>{if(i&&t>=b.masuk0)ib=i});const ba=babak[ib],tk=ib&&t<ba.masuk1?lembut((t-ba.masuk0)/(ba.masuk1-ba.masuk0)):1,bb=tk<1?babak[ib-1]:null,kk=kamera(t);
  const lukisLatar=async(fb,b)=>{if(b.video){const n=((Math.round((t-Math.max(0,b.masuk0))*fps))%b.video+b.video)%b.video;const x=await muat(b.fail.replace('%05d',String(1+n).padStart(5,'0')));if(b.img)gl.deleteTexture(b.img.t);b.img=x}
    gl.disable(gl.BLEND);penuh(fb,b.p,b.img?b.img.t:null);const u=b.p.u;gl.uniform1i(u.G,0);gl.uniform1f(u.t,t);gl.uniform1f(u.KL,t-b.kl);gl.uniform2f(u.px,W,H);gl.uniform2f(u.gs,clamp(kk.F[0]*.045,-.016,.016),clamp((kk.F[1]-.05)*.04,-.014,.014));gl.uniform1f(u.trg,b.terang??(b.fail?.6:1));gl.uniform1f(u.gp,b.gelap??.35);gl.uniform1f(u.ra,b.img?b.img.r:1);gl.uniform1f(u.ks,.94-.05*Math.sin(t*.12));gl.drawArrays(gl.TRIANGLES,0,3)};
  gl.disable(gl.DEPTH_TEST);await lukisLatar(FB.b0,bb||ba);if(bb)await lukisLatar(FB.b1,ba);
  const AL=pudar(kamera(t),t),gm=gerak(t,dt),kb=kabur(t),sk=1920/Math.max(W,H),N=Math.round(clamp(Math.max(gm*sk/1.6,kb>1?kb*sk*3.2:0,2),5,56));
  gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,FB.j.b);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  for(let i=0;i<N;i++){const ti=t+dt*((i+.5)/N-.5),k=kamera(ti),n=(i*(kb>1?1:7))%64;
    gl.bindFramebuffer(gl.FRAMEBUFFER,FB.a.b);gl.viewport(0,0,W,H);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    pakai(P.teks,k,n,ti);gl.activeTexture(gl.TEXTURE0);
    for(const b of[...blok].sort((p,q)=>V.dot(V.tolak(q.tengah,k.O),k.F)-V.dot(V.tolak(p.tengah,k.O),k.F))){if(b.sudut.every(s=>unjur(k,s)[2]<.2))continue;const al=AL[blok.indexOf(b)];if(al<.004)continue;gl.uniform1f(P.teks.u.AL,al);gl.bindTexture(gl.TEXTURE_2D,b.tex);gl.uniform3fv(P.teks.u.Q,b.O);gl.uniform3fv(P.teks.u.X,b.X);gl.uniform3fv(P.teks.u.Y,b.Y);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
    pakai(P.zarah,k,n,ti);gl.uniform1f(P.zarah.u.t,ti);gl.uniform1f(P.zarah.u.sk,H0/1080);gl.bindVertexArray(zarah.va);gl.drawArrays(gl.POINTS,0,zarah.n);gl.bindVertexArray(null);
    penuh(FB.j,P.salin,FB.a.t);gl.blendFunc(gl.ONE,gl.ONE);gl.uniform1f(P.salin.u.w,1/N);gl.drawArrays(gl.TRIANGLES,0,3)}
  gl.disable(gl.BLEND);penuh(FB.s,P.salin,FB.j.t);gl.uniform1f(P.salin.u.w,1);gl.drawArrays(gl.TRIANGLES,0,3);
  let A=FB.s,B=FB.q;for(const[s,j]of[[.015,0],[.24,.9]]){penuh(B,P.sinar,A.t);gl.uniform1f(P.sinar.u.s,s);gl.uniform1f(P.sinar.u.jt,j);gl.drawArrays(gl.TRIANGLES,0,3);[A,B]=[B,A]}
  penuh(null,P.akhir,FB.j.t);const u=P.akhir.u;gl.uniform1i(u.T,0);gl.uniform1i(u.S,1);gl.uniform1i(u.B0,2);gl.uniform1i(u.B1,3);[A.t,FB.b0.t,FB.b1.t].forEach((x,i)=>{gl.activeTexture(gl.TEXTURE1+i);gl.bindTexture(gl.TEXTURE_2D,x)});
  gl.uniform1f(u.t,t);gl.uniform2f(u.px,W,H);gl.uniform1f(u.tk,bb?tk:0);gl.uniform1f(u.cr,ba.masuk==='naik'?1:0);gl.uniform3fv(u.w0,(bb||ba).w2);gl.uniform3fv(u.w1,ba.w2);gl.drawArrays(gl.TRIANGLES,0,3);gl.activeTexture(gl.TEXTURE0);return N}
// semak: adakah blok yang sedang dibaca penuh dalam skrin semasa singgah?
export function semakPotong(){const o=[];for(let f=0;f<tamat*K.fps;f++){const t=f/K.fps,i=seg.findIndex(s=>t<s.keluar1),s=seg[i];if(!s||(i&&t<seg[i-1].keluar1)||t>s.keluar0||(!i&&t<1.5))continue;const k=kamera(t);if(s.b.sudut.some(p=>{const q=unjur(k,p);return Math.abs(q[0])>.97||Math.abs(q[1])>.95}))o.push(f)}return o}
window.IE={sedia,lukis,semakPotong,gerak,jpg:async f=>{const N=await lukis(f);const b=await new Promise(r=>document.getElementById('c').toBlob(r,'image/jpeg',.97));return new Promise(r=>{const x=new FileReader;x.onload=()=>r(x.result.split(',')[1]);x.readAsDataURL(b)})}};
