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
};
export const GLSL = `
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.;a*=.5;}return s;}
vec3 tiga(float x){return x<.5?mix(W0,W1,x*2.):mix(W1,W2,x*2.-1.);}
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
  float y=v.y+.03*(fb(p*3.+t*.02)-.5); vec3 c=mix(W2,W1,smoothstep(.10,.42,y)); c=mix(c,W0,smoothstep(.34,1.,y));
  float aw=smoothstep(.5,.8,fb(vec2(p.x*1.3+t*.012,v.y*5.5))); c=mix(c,W2,aw*.28*smoothstep(.85,.25,v.y));
  c+=W2*.30*exp(-length((v-vec2(.5,.14))*vec2(a*.9,2.2))*3.); c*=mix(.52,.85,smoothstep(.2,.9,v.y)); return mix(W0*.55,c,smoothstep(.06,.12,v.y+.05*fb(vec2(p.x*2.2,1.)))); 
}`;
