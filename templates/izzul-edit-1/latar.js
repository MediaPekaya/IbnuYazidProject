// aset/bulan.jpg: peta Bulan LRO, NASA Scientific Visualization Studio (domain awam).
// Latar bertema. Hanya bahagian ini berubah mengikut ayat; gaya teks, kamera, sinar dan zarah kekal.
// warna = [gelap, tengah, terang] dalam hex. Semua latar mesti cukup gelap untuk teks putih.
export const TEMA = {
  'gradien':      {id:0, warna:['#5b0700','#970c00','#ea1500'], untuk:'asal video rujukan; hari kiamat, amaran'},
  'langit-malam': {id:1, warna:['#02040f','#0b1a45','#3a5bb0'], untuk:'malam, bintang, bulan, penciptaan langit, tahajud'},
  'laut':         {id:2, warna:['#001019','#014055','#1aa0b0'], untuk:'laut, kapal, Nabi Musa, Nabi Yunus, sungai'},
  'api':          {id:3, warna:['#120200','#6d1400','#ff6a12'], untuk:'neraka, azab, api'},
  'awan':         {id:4, warna:['#16304f','#3d6a96','#a9c4d8'], untuk:'langit, angin, rezeki, rahmat, hujan yang menghidupkan'},
  'cahaya':       {id:5, warna:['#1d0f02','#6b4109','#f0b54a'], untuk:'hidayah, cahaya, al-Quran, doa, ketenangan'},
  'gunung':       {id:6, warna:['#120b1c','#5a2f45','#e58a5c'], untuk:'gunung, bumi, padang pasir, kisah para nabi, sabar'},
  'taman':        {id:7, warna:['#03140b','#0d4a2b','#7fc46a'], untuk:'syurga, kebun, buah-buahan, tumbuhan, nikmat'},
  'hujan':        {id:8, warna:['#070b10','#1d2c3a','#6f8ca3'], untuk:'hujan, ribut, kesedihan, ujian, taubat'},
  'fajar':        {id:9, warna:['#0a1030','#6a3550','#ffb067'], untuk:'subuh, harapan, kesenangan selepas kesusahan, dhuha'},
  'bulan-belah':  {id:10, warna:['#03030a','#1a1020','#d9b48a'], aset:'aset/bulan.jpg', teks:[-.66,.33], untuk:'hari kiamat sudah dekat (54:1, dirujuk Ibn Kathir pada 33:63)'},
};
export const GLSL = `
uniform float KL;uniform sampler2D G;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.;a*=.5;}return s;}
vec3 tiga(float x){return x<.5?mix(W0,W1,x*2.):mix(W1,W2,x*2.-1.);}
// Babak bulan terbelah. kl = saat sejak blok terakhir babak ini mula dibaca: retak menjalar sebelumnya, belah selepasnya.
float garis(float y){return .020*sin(y*31.)+.030*(ns(vec2(y*17.,3.))-.5)+.016*(ns(vec2(y*61.,8.))-.5)+y*.16;}
vec3 bulan(vec2 v,float a,float t){
  float kl=KL, buka=smoothstep(0.,6.2,kl), retak=smoothstep(-6.5,-.2,kl);
  vec2 C=a<1.?vec2(.5,.795):vec2(.5,.74); float sk=a<1.?1.:a*.62; vec2 q=(v-C)*vec2(a,1.)/a*sk; float R=.205; // unit = lebar skrin
  vec2 p=vec2(v.x*a,v.y)/a*.9;
  float n=fb(p*2.2+vec2(t*.010,1.)),m=fb(p*4.3+n*2.-vec2(0.,t*.014));
  vec3 c=mix(vec3(.012,.012,.030),vec3(.10,.030,.045),smoothstep(.95,-.05,v.y)); c+=vec3(.26,.075,.050)*pow(smoothstep(.34,.95,m),1.4)*(.30+.9*smoothstep(.75,.0,v.y)+.5*buka);
  c+=vec3(.55,.13,.05)*exp(-v.y*6.5)*(.35+.45*buka); // ufuk merah
  for(int k=0;k<3;k++){float s=30.+float(k)*34.;vec2 g=p*s,i=floor(g);float h=h1(i+float(k)*9.);vec2 o=vec2(h1(i+3.),h1(i+8.))*.6+.2;
    c+=step(.84,h)*smoothstep(.095,.0,length(fract(g)-o))*(.3+.7*h1(i+5.))*(.65+.35*sin(t*(1.+h*2.)+h*40.))*vec3(1.,.93,.86)*smoothstep(.02,.35,v.y);}
  for(int k=0;k<7;k++){float f=float(k),T=3.2+1.6*h1(vec2(f,2.)),x=t/T+h1(vec2(f,4.)),i=floor(x),u=fract(x);float h=h1(vec2(f*3.1,i)); // bintang gugur
    vec2 d=normalize(vec2(-.55-.2*h,-1.)),s0=vec2(.15+1.2*h1(vec2(i,f+1.)),1.15),w=vec2(v.x,(v.y)/a*.9)-vec2(s0.x,s0.y/a*.9)-d*u*3.4;
    float l=dot(w,-d),b=abs(dot(w,vec2(-d.y,d.x)));c+=vec3(1.,.72,.46)*step(0.,l)*exp(-l*9.)*smoothstep(.0035,.0,b)*(.10+.75*buka);}
  float r0=length(q); c+=vec3(.95,.62,.42)*(.22*exp(-max(r0-R,0.)*11.)+.10*exp(-max(r0-R,0.)*3.2))*(1.-.35*buka);
  float cel=exp(-abs(q.x-garis(q.y)*.5)*26.)*smoothstep(R*2.1,0.,abs(q.y));c+=vec3(1.,.36,.10)*cel*buka*1.25; // cahaya dari celah
  float gp=.068*buka+.0016*retak,sd=.24*buka;
  for(int k=0;k<2;k++){float s=k==0?-1.:1.,an=s*.10*buka;vec2 w=q-vec2(s*gp,-.010*buka*s);w=mat2(cos(an),-sin(an),sin(an),cos(an))*w;
    float e=R*R-dot(w,w),tepi=s*(w.x-garis(w.y)),lk=sqrt(max(1.-w.y*w.y/(R*R),0.));
    float dlm=sd*R*lk; if(e<0.&&tepi>0.)continue; if(tepi<-dlm)continue;
    if(tepi>0.){vec3 N=vec3(w,sqrt(e))/R;float lo=atan(N.x,N.z),la=asin(clamp(N.y,-1.,1.));vec2 uv=vec2(.5+lo/6.2832,.5+la/3.14159);
      vec3 x=textureLod(G,uv,0.).rgb;vec2 px1=vec2(1./1280.,1./640.)*1.3;float hx=textureLod(G,uv+vec2(px1.x,0.),0.).r-textureLod(G,uv-vec2(px1.x,0.),0.).r,hy=textureLod(G,uv+vec2(0.,px1.y),0.).r-textureLod(G,uv-vec2(0.,px1.y),0.).r;
      N=normalize(N+vec3(-hx,-hy,0.)*.9);float li=clamp(dot(N,normalize(vec3(-.55,.42,.66))),0.,1.);
      vec3 b=pow(x,vec3(1.25))*1.55*vec3(1.04,.95,.84)*(li*1.12+.035); b+=vec3(1.,.30,.07)*exp(-tepi*(buka>.0?34.:80.))*(.9*buka+.0);
      float aa=smoothstep(0.,.0022,sqrt(max(e,0.))*.12); float jl=(1.-retak)*2.*R-R; // retak menjalar dari atas
      b=mix(b,vec3(.02,.008,.006),smoothstep(.0030,.0008,tepi)*step(jl,w.y)*retak); b+=vec3(1.,.42,.12)*smoothstep(.010,.0,tepi)*step(jl,w.y)*retak*.55;
      c=mix(c,b,clamp(aa,0.,1.));
    }else{float j=-tepi/max(dlm,1e-4),y=w.y/R;float n2=fb(w*46.+s*7.);vec3 b=mix(vec3(.10,.07,.065),vec3(.30,.22,.19),n2);float pusat=exp(-dot(vec2(j*.9,y*1.15),vec2(j*.9,y*1.15))*3.2);
      b+=vec3(1.45,.46,.09)*pusat*(.55+1.1*pow(n2,1.5))+vec3(1.3,1.,.55)*pow(pusat,4.)*.7;c=mix(c,b,smoothstep(0.,.0015,(1.-j)*dlm));}}
  for(int k=0;k<34;k++){float f=float(k),h=h1(vec2(f,11.)),y=(h1(vec2(f,12.))-.5)*2.;vec2 o=vec2(garis(y*R)+(h-.5)*.02,y*R*.92),d=vec2((h-.5)*.50,(y*.35-.10)+.10*h1(vec2(f,13.)));
    float u=max(kl-.4-h1(vec2(f,14.))*2.5,0.);o+=d*(1.-exp(-u*.16))*.75;float s=(.0016+.0075*pow(h1(vec2(f,15.)),3.));vec2 w=q-o;float an=u*(h-.5)*2.;w=mat2(cos(an),-sin(an),sin(an),cos(an))*w;
    float g=max(abs(w.x)*.9+abs(w.y)*.45,abs(w.y)*.95)-s*(.8+.5*ns(w*420.+f));vec3 b=mix(vec3(.75,.33,.14),vec3(.40,.33,.29),h)*(.35+.65*clamp(.5+(w.y-w.x)/s*.6,0.,1.)); c=mix(c,b,smoothstep(.0009,-.0006,g)*step(.001,u));}
  return c;}
// v: 0..1 (y ke atas), a: nisbah lebar/tinggi, t: saat
vec3 latar(vec2 v,float a,float t){
  vec2 p=vec2(v.x*a,v.y);
  if(TM==0){ // gradien diagonal: kiri atas & kanan bawah gelap, kanan atas & kiri bawah terang
    vec2 w=v+.02*vec2(sin(t*.5),cos(t*.43));
    float d=(w.x-.5)*(w.y-.5)*4.; d=d*.75+.0*t;
    vec2 q=abs(w-.5)*2.; float s=pow(max(q.x,q.y),1.6);
    vec3 c=W1; c=mix(c,W2,smoothstep(.0,.72,d)*s); c=mix(c,W0*.55,smoothstep(.0,.75,-d)*s); return c; }
  if(TM==1){ float n=fb(p*1.7+vec2(t*.012,0.)); float m=fb(p*3.1-n+4.);
    float pita=exp(-pow((v.y-.5-(v.x-.5)*.55+.16*(n-.5))*3.2,2.));
    vec3 c=mix(W0,W1,.25+.55*n*v.y+.1)+W2*pita*(.10+.42*m*m);
    for(int k=0;k<3;k++){float s=26.+float(k)*30.;vec2 g=p*s,i=floor(g);float r=h1(i+float(k)*9.);
      vec2 o=vec2(h1(i+3.),h1(i+8.))*.6+.2; float d=length(fract(g)-o);
      c+=step(.86,r)*smoothstep(.10,.0,d)*(.35+.65*r)*(.6+.4*sin(t*(1.+r*2.)+r*40.))*vec3(.85,.92,1.);} return c; }
  if(TM==2){ float w=0.;vec2 q=p*4.;for(int i=1;i<5;i++){float f=float(i);q+=vec2(sin(q.y*.9+t*.45+f),cos(q.x*.8-t*.38+f*1.7));}
      w=pow(abs(sin(q.x*.5)*cos(q.y*.5)),3.);
    float atas=smoothstep(-.1,1.2,v.y); vec2 d=v-vec2(.72,1.25); float an=atan(d.x*a,-d.y);
    float sh=.5+.5*sin(an*17.+fb(vec2(an*6.,t*.12))*6.); sh*=smoothstep(.0,1.,v.y+.15);
    return mix(W0,W1,atas)+W2*(.20*sh*atas+.30*w*atas*atas); }
  if(TM==3){ vec2 q=p*vec2(2.1,1.5)-vec2(0.,t*.28); float n=fb(q+fb(q*1.6+t*.1)*1.5);
    float k=clamp(1.15-v.y*1.15,0.,1.); float f=pow(clamp(n*1.45*k+.12*k,0.,1.),2.2);
    vec3 c=mix(W0,W1,smoothstep(.0,.55,f))+W2*smoothstep(.28,.95,f)*.85;
    vec2 g=vec2(p.x*13.+sin(p.y*5.+t)*.4,p.y*9.-t*1.3),i=floor(g);float r=h1(i);
    c+=step(.90,r)*smoothstep(.13,.0,length(fract(g)-vec2(.3+.4*h1(i+2.),.5)))*vec3(1.,.55,.18)*(1.-v.y)*1.1; return c; }
  if(TM==4){ vec3 c=mix(W1,W0,smoothstep(0.,1.1,v.y)); float n=fb(p*1.5+vec2(t*.02,0.)+fb(p*2.6)*.7);
    float m=smoothstep(.40,.70,n); float l=fb(p*1.5+vec2(t*.02,0.)+fb(p*2.6)*.7+vec2(.10,.16)); return mix(c,mix(W1*.8,W2,smoothstep(-.10,.16,n-l+.03)),m*.72); }
  if(TM==5){ vec2 d=v-vec2(.5,1.18);d.x*=a; float r=length(d),an=atan(d.x,-d.y);
    float s=.5+.5*sin(an*13.+t*.10)*sin(an*29.-t*.07+2.); s=mix(s,fb(vec2(an*7.+t*.03,2.)),.55);
    return mix(W0,W1,exp(-r*.95)*1.25)+W2*exp(-r*1.9)*(.35+1.0*s); }
  if(TM==6){ vec3 c=mix(W2*.85,W0,smoothstep(.34,1.05,v.y+.06*fb(p*2.+t*.01))); c=mix(c,W1,.38*smoothstep(.0,.6,v.y));
    for(int k=0;k<4;k++){float f=float(k); float y=.46-.11*f+.17*(fb(vec2(p.x*(1.1+.5*f)+f*9.+t*.004*(f+1.),f))-.5)*2.;
      c=mix(c,mix(mix(W2,W1,.72),W0*.6,(f+1.)/4.),smoothstep(.004,-.004,v.y-y));} return c*.9; }
  if(TM==7){ vec3 c=mix(W0,W1,.25+.8*fb(p*1.3+t*.015)); 
    for(int k=0;k<26;k++){float f=float(k);vec2 o=vec2(h1(vec2(f,1.))*a,fract(h1(vec2(f,2.))+t*.006*(1.+h1(vec2(f,3.)))));
      float r=.035+.085*h1(vec2(f,5.)); float d=length(p-o); c+=W2*(smoothstep(r,r*.82,d)*(.05+.07*smoothstep(r*.6,r,d)))*(.6+.4*sin(t*.5+f));}
    vec2 d=v-vec2(.85,1.15); c+=W2*.42*exp(-length(d)*1.8); return c; }
  if(TM==8){ vec3 c=mix(W1,W0,smoothstep(1.,.0,v.y)); c=mix(c,W2,.34*smoothstep(.45,.9,fb(p*1.7+vec2(t*.03,0.)))*v.y);
    for(int k=0;k<3;k++){float f=float(k);vec2 g=vec2((p.x+p.y*.10)*(38.+f*26.),p.y*(2.2+f)+t*(5.2-f));vec2 i=floor(g);float r=h1(i+f*7.);vec2 u=fract(g);
      c+=step(.80,r)*smoothstep(.16,.0,abs(u.x-.5))*smoothstep(.0,.3,u.y)*smoothstep(.75,.3,u.y)*W2*(.34-.08*f);} return c; }
  if(TM==10) return bulan(v,a,t);
  float y=v.y+.03*(fb(p*3.+t*.02)-.5); vec3 c=mix(W2,W1,smoothstep(.10,.42,y)); c=mix(c,W0,smoothstep(.34,1.,y));
  float aw=smoothstep(.5,.8,fb(vec2(p.x*1.3+t*.012,v.y*5.5))); c=mix(c,W2,aw*.28*smoothstep(.85,.25,v.y));
  c+=W2*.30*exp(-length((v-vec2(.5,.14))*vec2(a*.9,2.2))*3.); c*=mix(.52,.85,smoothstep(.2,.9,v.y)); return mix(W0*.55,c,smoothstep(.06,.12,v.y+.05*fb(vec2(p.x*2.2,1.)))); 
}`;

// Kesan di atas rakaman sebenar (medan "kesan" dalam latar). G = bingkai rakaman, ra = nisbahnya.
export const KESAN = `
vec3 pad(vec2 z,float a){vec2 u=z-.5;u*=a>ra?vec2(1.,ra/a):vec2(a/ra,1.);return texture(G,u*ks+.5).rgb;}
vec3 rakaman(vec2 z,float a,float t){
  if(KESAN==1){ // lautan api: barisan api bersusun hingga ke ufuk
    float uf=.735; vec3 b=mix(vec3(.16,.030,.006),vec3(.030,.008,.008),smoothstep(uf-.02,1.,z.y)); b+=vec3(.85,.26,.05)*exp(-abs(z.y-uf)*13.)*.75;
    float as=fb(vec2(z.x*2.6*a*2.,z.y*3.2-t*.05)+fb(z*5.+t*.03)); b+=vec3(.34,.085,.03)*smoothstep(.45,.85,as)*smoothstep(uf-.05,uf+.12,z.y);
    for(int k=0;k<8;k++){float f=float(k)/7.,d=pow(f,1.75),y0=mix(uf-.015,-.14,d),h=mix(.060,.62,d),lb=h*ra/a*.78; // dari jauh ke dekat
      float q=(z.y-y0)/h; if(q>1.)continue; if(q<0.){b*=mix(.97,.72,f);continue;}
      vec3 c=vec3(0.); for(int j=0;j<2;j++){ // dua lapisan berselang supaya tiada garis sambungan
        float x=z.x/lb+h1(vec2(float(k),3.))*7.+float(j)*.5+sin(t*.13+float(k))*.03,i=floor(x);x=fract(x);float w=x*(1.-x)*4.;w*=w; x=x*.60+.40*h1(vec2(i,float(k*2+j)+5.)); // jendela berlainan, tidak dicermin
        float g=.80+.45*h1(vec2(i*1.7,float(k)+9.)); c+=textureLod(G,vec2(mix(.04,.96,x),clamp(mix(.16,1.,q/g),0.,.99)),mix(1.6,0.,f)).rgb*w*smoothstep(1.,.45,q/g);}
      c*=smoothstep(0.,.16,q)*mix(.50,.95,f); c=mix(c*vec3(1.,.66,.45),c,f); b=b*(1.-.5*min(c.r,1.)*f)+c; b+=vec3(.30,.060,.012)*(1.-f)*exp(-q*3.)*.22; }
    return b; }
  if(KESAN==2){ // pusaran: api sebenar ditarik berpusing ke tengah
    vec2 q=(z-vec2(.5,.47))*vec2(a,1.); float l=length(q)+1e-4,an=atan(q.y,q.x)/6.28318; vec3 s=vec3(0.);
    for(int k=0;k<2;k++){float ph=fract(t*.085+float(k)*.5),w=1.-abs(ph*2.-1.);float lr=log(l)*.42+ph*.9+float(k)*.37;
      float x=an*2.+log(l)*.55+t*.045+float(k)*.31; x=abs(fract(x)*2.-1.); s+=textureLod(G,vec2(mix(.05,.95,x),.15+.80*abs(fract(lr)*2.-1.)),0.).rgb*w;}
    float l2=smoothstep(.02,.50,l); s*=mix(.10,1.15,l2); s+=vec3(1.,.30,.05)*exp(-l*5.5)*.22; return s*vec3(1.06,.86,.72); }
  vec3 b=pad(z,a);
  if(KESAN==3){ // jalan ditelan kabus gelap; habis hilang selepas blok terakhir babak dibaca
    float p=smoothstep(-20.,5.,KL),g=dot(b,vec3(.3,.5,.2)); b=mix(vec3(g),b,.60)*vec3(.90,.86,.86); b=(b-.42)*1.35+.42; b=max(b,0.);
    float jl=abs(z.x-.5)*a/(.02+.62*max(.72-z.y,0.)); b*=mix(vec3(1.),mix(vec3(1.10,1.06,1.0),vec3(.46),smoothstep(.55,1.6,jl)),smoothstep(.725,.66,z.y)); // jalan lebih terang daripada tanah sekeliling
    float n=fb(vec2(z.x*a*3.2-t*.055,z.y*4.+t*.03)+fb(z*6.-t*.04)*1.3),jauh=smoothstep(.06,.74,z.y);
    float k=clamp(jauh*(.55+1.1*p)+p*1.20-.42+(n-.5)*1.1*(.35+p),0.,1.); vec3 kb=mix(vec3(.040,.036,.050),vec3(.27,.235,.26),n)*(1.-.60*p);
    return mix(b,kb,k*.97); }
  if(KESAN==4){ // jalan lurus menuju cahaya
    vec2 s0=vec2(.5,.715); vec2 q=(z-s0)*vec2(a,1.); float l=length(q); b*=vec3(1.10,.88,.62)*.80; float dk=smoothstep(.72,.98,z.y); b=mix(b,b*vec3(.38,.46,.72),dk*.8);
    float an=atan(q.x,q.y); float sr=.5+.5*sin(an*11.+t*.10)*sin(an*23.-t*.07); b+=vec3(1.,.72,.36)*(exp(-l*7.5)*.95+exp(-l*2.6)*.34*(.55+.75*sr));
    b+=vec3(1.,.80,.50)*exp(-pow(abs(q.x)/(.018+.20*max(s0.y-z.y,0.)),2.))*smoothstep(.0,.06,s0.y-z.y)*.20; b+=vec3(1.,.93,.78)*smoothstep(.034,.022,l)*.9; return b; }
  return b; }`;
