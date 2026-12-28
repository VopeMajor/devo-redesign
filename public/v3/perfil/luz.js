// Decorações de luz: um só shader, laço de 4,8 s. Foto = raio 1; a folha vai até 1.4.
const L = 4.8, NOMES = ['Órbita das horas', 'Areia no vazio', 'Relâmpago', 'Mariposas do Tempo', 'Almas perdidas', 'Fios do destino', 'Lua das doze horas', 'Fogo dourado', 'Eclipse', 'Veneno', 'Coroa de cristal', 'Mar de estrelas', 'Espelho partido', 'Serpente do Tempo', 'Chave da Companhia', 'Olho da Ordem', 'Nuvem de trovão', 'Coroa de espinhos', 'Roseira', 'Grilhões', 'Leitura do Sistema'];
const FN = ['orbita', 'vazio', 'raio', 'borb', 'fatuo', 'rastro', 'lua', 'fogo', 'eclipse', 'veneno', 'cristal', 'galaxia', 'espelho', 'serpente', 'companhia', 'ordem', 'trovao', 'espinhos', 'roseira', 'grilhoes', 'leitura'];
const FS = `precision highp float;varying vec2 v;uniform float t;uniform float cl;
#define PI 3.14159265
#define TAU 6.2831853
#define S(a,b,x) smoothstep(a,b,x)
float h1(float n){return fract(sin(n*127.1+3.7)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
vec2 ro(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
float gl(float d,float w){return w*w/(d*d+w*w);}
float an(float a){return abs(mod(a+PI,TAU)-PI);}
float estr(vec2 p,float r){float d=length(p);return (gl(p.x,r*.05)*gl(p.y,r*.55)+gl(p.y,r*.05)*gl(p.x,r*.55))*S(r,0.,d)+gl(d,r*.09)*S(r,0.,d);}
// luz: cor somada + um pouco de véu para aparecer também no tema claro
vec4 luz(vec3 c,float veu){float m=max(c.r,max(c.g,c.b));vec3 q=1.-exp(-c*1.25);if(cl>.5){float a=clamp(1.12*(1.-exp(-m*m*2.6-m*.25)),0.,1.);vec3 h=c/max(m,.001);h=mix(h*h,h,.22)*mix(.88,.60,S(.35,.95,min(h.r,min(h.g,h.b))))*mix(1.,.46,S(.75,1.7,m));return vec4(h*a,a);}return vec4(q,clamp(m*veu,0.,1.));}
vec4 orbita(vec2 p,float w){vec3 c=vec3(0.);float r=length(p),o=S(.955,1.0,r);
 for(int i=0;i<4;i++){float f=float(i);vec2 q=ro(p,f*.82+.10*sin(w+f*1.7));q.y*=1.+.055+.035*sin(w+f*2.1);q-=vec2(.028*cos(f*2.4+w),.022*sin(f*1.9));float a=atan(q.y,q.x),d=length(q)-1.115;
  float e=.35+.65*pow(.5+.5*cos(a-w*(i<2?1.:-1.)-f*1.9),2.);c+=mix(vec3(1.,.55,.12),vec3(1.,.9,.62),e)*(gl(d,.0085)*1.5*e+gl(d,.03)*.22*e);}
 c+=vec3(1.,.62,.16)*exp(-abs(r-1.05)*17.)*.32;
 for(int i=0;i<9;i++){float f=float(i),a=TAU*h1(f)+w*(h1(f+30.)>.5?1.:0.),b=.5+.5*sin(w*(1.+floor(3.*h1(f+7.)))+f*2.);c+=vec3(1.,.86,.55)*estr(p-(1.08+.17*h1(f+50.))*vec2(cos(a),sin(a)),.10+.08*h1(f+4.))*b*.9;}
 float a=atan(p.y,p.x),h=abs(mod(a+PI/12.,PI/6.)-PI/12.)*r,q3=S(.02,.0,abs(mod(a+PI/4.,PI/2.)-PI/4.));float tk=gl(h,.007+.004*q3)*S(1.150,1.165,r)*S(1.225+.05*q3,1.21+.05*q3,r);c+=vec3(1.,.74,.30)*tk*(.55+.9*pow(.5+.5*cos(a+w),6.));
 vec2 m=ro(p,w);c+=vec3(1.,.93,.70)*gl(m.y,.007+.012*S(1.30,1.02,m.x))*S(1.0,1.03,m.x)*S(1.33,1.27,m.x)*1.5+vec3(1.,.6,.2)*gl(m.y,.05)*S(1.,1.05,m.x)*S(1.33,1.2,m.x)*.4;
 return luz(c*o,.75);}
vec4 vazio(vec2 p,float w){float r=length(p),a=atan(p.y,p.x);vec3 c=vec3(0.);
 for(int i=0;i<3;i++){float f=float(i);vec2 q=ro(p,-w*(f<1.?1.:f<2.?1.:2.)+ (r-1.1)*(5.+f*2.));float x=fb(vec2(r*(26.+f*16.)+f*9.,0.)+normalize(q)*(1.6+f));float y=fb(normalize(q)*(3.+f*3.)+f*5.);
  c+=vec3(1.,.95,.86)*pow(x,2.6)*3.6*S(.22,.75,y);}
 float m=S(.965,1.03,r)*S(1.27,1.03,r);c*=m;c+=vec3(1.,.93,.80)*gl(r-1.012,.012)*S(.98,1.,r)*(.55+.45*cos(a-w));
 vec2 g=ro(p,-w);float ab=S(.55,1.35+.35*fb(p*9.),an(a+.12));c*=ab*(.5+.5*S(.6,2.,an(a+.12)));float gr=0.;for(int i=0;i<190;i++){float f=float(i),q=fract(t/4.8*(h1(f)>.6?2.:1.)+h1(f+.7)),k=h1(f+3.),b=mix(1.15,-1.05,k),R=1.03+.17*h1(f+5.);vec2 g0=R*vec2(cos(b),sin(b))+vec2(.20*q*S(-.3,1.,b)+.03*sin(6.*q+f)*q,-(.10*q+.95*q*q));float z=.0024+.0034*h1(f+21.)*h1(f+22.);gr+=gl(length((p-g0)*vec2(1.,.85)),z)*S(0.,.08,q)*S(1.,.7,q)*1.7;}for(int i=0;i<26;i++){float f=float(i),b=TAU*h1(f+.3),R=1.04+.30*h1(f+9.)*h1(f+77.)*1.3;gr+=gl(length(g-R*vec2(cos(b),sin(b))),.0045+.004*h1(f+2.))*(.5+.5*sin(2.*w+f*4.));}
 return luz(c*.95+vec3(1.,.97,.9)*gr*S(.98,1.02,r),.8);}
float rai(float a,float s){return (fb(vec2(cos(a),sin(a))*5.+s)-.5)*.30+(ns(vec2(cos(a),sin(a))*17.+s*3.)-.5)*.075+(ns(vec2(cos(a),sin(a))*46.+s)-.5)*.022;}
vec4 raio(vec2 p,float w){float r=length(p),a=atan(p.y,p.x);vec3 c=vec3(0.);float T=t/4.8*24.;
 for(int i=0;i<3;i++){float f=float(i),n=floor(T/ (1.+f)),l=fract(T/(1.+f)),s=h1(mod(n,24./(1.+f))+f*31.)*60.,ce=TAU*h1(mod(n,24./(1.+f))+f*13.+.5),ab=f<1.?1.95:1.0;
  if(f<1.){s=h1(floor(mod(T/2.,12.)))*60.;l=fract(T/2.);ce=-2.6-w;}
  float d=abs(r-1.075-rai(a,s))*.72/(.35+1.9*pow(ns(vec2(cos(a),sin(a))*3.+s),1.6)),e=S(ab,ab*.45,an(a-ce))*(1.-.65*l);
  c+=e*(vec3(1.,.93,.6)*gl(d,.0052)*1.7+vec3(1.,.68,.08)*gl(d,.020)*.55+vec3(.9,.42,.02)*gl(d,.075)*.13);
  float b=ce+ab*.62;float R=1.085+rai(b,s);c+=vec3(1.,.85,.4)*(estr(p-R*vec2(cos(b),sin(b)),.15)+gl(length(p-R*vec2(cos(b),sin(b))),.022))*(1.-l)*.8;}
 for(int i=0;i<4;i++){float f=float(i),n=floor(T/6.),l=fract(T/6.),z=h1(n+f*17.+2.),ce=-2.6-w+(z-.5)*3.1;vec2 q=ro(p-1.08*vec2(cos(ce),sin(ce)),-ce-(h1(n+f*5.)-.5)*2.2);float x=q.x/.26,y=(ns(vec2(q.x*26.+z*50.,f))-.5)*.10*S(0.,.4,x);float e=S(-.02,.03,x)*S(1.,.55,x)*(1.-l)*step(f,2.+z);c+=e*(vec3(1.,.93,.6)*gl(q.y-y,.0045*(1.2-x))*1.5+vec3(1.,.68,.08)*gl(q.y-y,.02)*.4);}
 return luz(c*S(.93,1.0,r),.62);}
// borboleta: asas de cima e de baixo, com recorte, veios e bater de asas
float el(vec2 q,vec2 c,float a,vec2 r){q=ro(q-c,a);return (1.-length(q/r))*min(r.x,r.y);}
vec4 bor(vec2 p,float s,float g,float f,vec3 co){p=ro(p,g)/s;float ab=.30+.70*abs(cos(f));vec2 q=vec2(abs(p.x)/ab,p.y);
 float up=el(q,vec2(.47,.40),-.72,vec2(.62,.36));up=min(up,-el(q,vec2(1.05,.08),.2,vec2(.34,.24))+.0);float lo=el(q,vec2(.33,-.36),.80,vec2(.44,.27));lo=max(lo,el(q,vec2(.42,-.78),1.25,vec2(.24,.055)));
 float d=max(up,lo),in1=S(0.,.022,d);float A1=atan(q.y+.05,q.x+.02),R=length(q);float ve=S(.80,1.,abs(sin(A1*7.5)))*S(.12,.35,R)*S(.95,.6,R);
 float bd=gl(d-.022,.020);float pt=0.;for(int i=0;i<4;i++){float z=float(i);pt+=S(.045,.02,length(q-vec2(.86-.10*z,.72-.0*z)*vec2(1.,1.-.17*z)));}
 float cor=S(.055,.02,abs(p.x))*S(.40,.34,abs(p.y+.02));float an1=gl(abs(abs(p.x)-(.05+.20*(p.y-.34)))-.0,.012)*S(.34,.36,p.y)*S(.72,.66,p.y);
 vec3 c=co*in1*(.55+.35*S(0.,.9,R))+vec3(1.)*in1*(bd*1.1+ve*.35+pt*.5)+vec3(1.)*(cor*1.3+an1*.7);
 vec2 rl=(q-vec2(.50,.44));float rr=length(rl),av=f*.0;c+=vec3(1.,.95,.88)*in1*(gl(rr-.19,.013)*1.1+gl(rl.x,.016)*step(0.,rl.y)*step(rl.y,.15)+gl(rl.y-.35*rl.x,.016)*step(0.,rl.x)*step(rl.x,.11));
 c+=co*exp(-max(0.,-d)*6.)*.38*S(1.9,.6,length(p));return vec4(c,1.);}
vec4 borb(vec2 p,float w){vec3 c=vec3(0.),co=vec3(1.,.50,.40);float r=length(p);
 for(int i=0;i<7;i++){float f=float(i),q=fract(t/4.8+f/7.),z=h1(f+2.),a=-2.05+q*(2.95+.15*z),R=1.05+.085*q*(.6+z)+.035*sin(TAU*q*2.+f),s=(.045+.145*S(0.,.8,q)*(.55+.45*z));vec2 o=R*vec2(cos(a),sin(a));c+=bor(p-o,s,a-.35+.25*sin(TAU*q*2.+f),4.*w+f*1.7,co).rgb*S(0.,.10,q)*S(1.,.86,q);}
 vec2 n=1.05*vec2(cos(-2.05),sin(-2.05));c+=vec3(1.,.72,.50)*(gl(length(p-n),.022)*(.8+.2*sin(2.*w))+estr(p-n,.17)*.5);
 for(int i=0;i<26;i++){float f=float(i),q=fract(t/4.8+h1(f)),a=-2.05+q*(1.2+2.*h1(f+3.));vec2 o=(1.04+.24*h1(f+8.)*q)*vec2(cos(a),sin(a));c+=vec3(1.,.66,.48)*gl(length(p-o),.0065)*sin(PI*q);}
 return luz(c*1.05,.78);}
vec4 fatuo(vec2 p,float w){vec3 c=vec3(0.);float r=length(p),ol=0.;
 for(int i=0;i<4;i++){float f=float(i),z=i==0?1.32:i==1?.70:i==2?1.02:.56,a0=(i==0?2.3:i==1?1.25:i==2?-.75:-2.45)+w+.10*sin(w+f*2.),R=1.13+.035*sin(2.*w+f*2.4);
  for(int j=0;j<30;j++){float g=float(j)/29.,a=a0-g*.62*z;float n=.055*sin(8.*g-2.*w+f*3.)*g;vec2 o=(R+n+g*.04)*vec2(cos(a),sin(a));float d=length(p-o),b=pow(1.-g,1.3),k=(1.-.86*g);c+=(vec3(.05,.62,.47)*gl(d,.085*z*k)*.07+vec3(.30,1.,.78)*S(.085*z*k,.055*z*k,d)*.13)*b;}
  vec2 o=R*vec2(cos(a0),sin(a0)),q=ro(p-o,-a0-PI/2.)/z;c+=vec3(.55,1.,.88)*S(.100,.058,length(q*vec2(1.12,q.y<0.?.86:1.)))*.62;vec2 qf=ro(p-o,.16*sin(w+f*2.))/z;vec2 e1=ro(qf-vec2(-.036,.004),.38),e2=ro(qf-vec2(.036,.004),-.38);ol=max(ol,max(S(1.12,.8,length(e1/vec2(.0185,.034))),S(1.12,.8,length(e2/vec2(.0185,.034)))));ol=max(ol,S(1.12,.8,length((qf-vec2(0.,-.056))/vec2(.0085,.024))));}
 for(int i=0;i<18;i++){float f=float(i),q=fract(t/4.8+h1(f+.2)),b=TAU*h1(f+5.)+q*.7;c+=vec3(.55,1.,.85)*gl(length(p-(1.03+.28*q*h1(f+9.)+.02)*vec2(cos(b),sin(b))),.007)*sin(PI*q)*.8;}
 c=max(c-.035,0.)*S(.90,1.02,r)*S(1.42,1.12,r);vec4 o=luz(c,.70);return vec4(o.rgb*(1.-ol)+vec3(.0,.09,.08)*ol*o.a,o.a);}
// pincelada: borda seca, miolo claro, ponta fina
vec4 rastro(vec2 p,float w){float r=length(p),a=atan(p.y,p.x);vec3 c=vec3(0.);
 for(int i=0;i<3;i++){float f=float(i),ln=i==0?3.1:i==1?2.2:1.5,x=mod(a+w+f*2.25+PI*4.,TAU)/ln;if(x<1.){float e=S(0.,.30,x)*S(1.,.55,x);
  for(int j=0;j<9;j++){float g=float(j),u=(g-4.)/4.;float y=1.09+.03*f*.5+(.085*u*cos(x*ln*(2.2+f*.5)+f*2.)+.035*sin(x*ln*3.+g*1.3+f))*S(0.,.35,x)*(1.-.35*x)+.05*x*u;float d=abs(r-y);float br=.45+.55*pow(.5+.5*sin(x*ln*4.+g*2.1+2.*w),3.);c+=e*br*(vec3(.80,.90,1.)*gl(d,.0036)*1.25+vec3(.16,.42,1.)*gl(d,.015)*.20);}
 }}
 for(int i=0;i<14;i++){float f=float(i),q=fract(t/4.8+h1(f+.4)),b=TAU*h1(f+6.)-q*.6;c+=vec3(.6,.75,1.)*gl(length(p-(1.03+.24*h1(f+9.))*vec2(cos(b),sin(b))),.006)*sin(PI*q);}
 return luz(c*S(.94,1.0,r),.72);}
float sg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
float rom(vec2 q,float h){float n=h<1.5?1.:h<2.5?11.:h<3.5?111.:h<4.5?12.:h<5.5?2.:h<6.5?21.:h<7.5?211.:h<8.5?2111.:h<9.5?13.:h<10.5?3.:h<11.5?31.:311.;
 float W=0.,m=n;for(int i=0;i<4;i++){float k=mod(m,10.);W+=k<.5?0.:k<1.5?.020:.046;m=floor(m/10.);}float x=W*.5,d=1.;m=n;
 for(int i=0;i<4;i++){float k=mod(m,10.);if(k>.5){float l=k<1.5?.020:.046;x-=l*.5;vec2 z=q-vec2(x,0.);float H=.043;if(k<1.5)d=min(d,sg(z,vec2(0.,-H),vec2(0.,H))-.0012);else if(k<2.5)d=min(d,min(sg(z,vec2(-.017,H),vec2(0.,-H))-.0022,sg(z,vec2(.017,H),vec2(0.,-H))));else d=min(d,min(sg(z,vec2(-.017,H),vec2(.017,-H))-.0022,sg(z,vec2(.017,H),vec2(-.017,-H))));x-=l*.5;}m=floor(m/10.);}
 return min(d,min(max(abs(abs(q.y)-.046),abs(q.x)-W*.5)-.0008,1.));}
vec4 lua(vec2 p,float w){float r=length(p);vec2 q=p-vec2(.20+.15*sin(w),.02+.05*cos(w));float f=length(q),cr=S(1.0,1.02,r)*0.;float cor=S(1.165,1.15,r)*S(.93,1.20,f);
 float n=fb(p*3.4+3.),n2=fb(p*9.+n*2.);float cra=0.;float at=atan(p.y,p.x),hr=floor((PI*.5-at)/(PI/6.)+.5),aa=PI*.5-hr*PI/6.;vec2 nq=ro(p,PI*.5-aa)-vec2(0.,1.090);float nh=mod(hr+11.,12.)+1.,nd=rom(nq,nh),gv=S(.0052,.0018,nd);gv=max(gv,max(S(.0042,.0014,abs(r-1.028)),S(.0042,.0014,abs(r-1.150)))*.8);float lz=S(.0052,.0018,rom(nq-vec2(.004,-.005),nh))*(1.-gv);
 vec3 c=mix(vec3(.45,.05,.06),vec3(1.,.45,.33),S(.25,.75,n*.6+n2*.4));c*=1.-.55*clamp(cra,-.6,1.);c=mix(c,vec3(1.,.80,.68),S(1.05,1.16,r)*.62*S(.3,-.9,p.x));
 float m=cor*S(.62,.10,p.x+.0*n)*S(.86,1.0,r);c=mix(c,vec3(.16,.0,.02),gv*.9);c+=vec3(1.,.62,.45)*lz*.45;vec4 o=vec4(c*1.05,1.)*m;
 float lado=S(.9,-.8,p.x);vec3 g=vec3(.95,.20,.14)*(exp(-abs(r-1.15)*mix(9.,15.,cl))*.55*step(1.15,r)+exp(-abs(r-1.01)*14.)*.25*step(1.,r))*lado*(.86+.14*sin(w));
 float br=fb(ro(p,-.18*sin(w))*2.6+vec2(cos(w),sin(w))*.25);g+=vec3(.75,.12,.10)*S(.42,.8,br)*S(1.0,1.06,r)*S(1.4,1.1,r)*.55*S(.95,-.3,p.x)*(1.-.92*cl);
 for(int i=0;i<16;i++){float z=float(i),qq=fract(t/4.8+h1(z)),a=PI*.75+2.*PI*1.05*h1(z+3.);vec2 oo=(1.03+.30*h1(z+6.))*vec2(cos(a),sin(a))+vec2(.10*qq,.10*qq);g+=vec3(1.,.62,.48)*(estr(p-oo,.09*h1(z+1.)+.03)+gl(length(p-oo),.006))*sin(PI*qq);}
 vec4 l=luz(g,.6);return l*(1.-o.a)+o;}
vec4 fogo(vec2 p,float w){float r=length(p),a=atan(p.y,p.x);vec4 o=vec4(0.);
 for(int i=0;i<5;i++){float f=float(i),A=a-w-f*TAU/5.-.4*sin(f*3.),len=i==0?1.55:i==1?.75:i==2?1.25:i==3?.6:.95,x=mod(-A+PI*4.,TAU)/len;float b=i==0?1.:i==1?.55:i==2?.8:i==3?.5:.68;
  if(x<1.){float n=fb(vec2(x*len*3.4-0.,r*4.)+vec2(cos(2.*w+f),sin(2.*w+f))*.55+f*5.)-.5;float ce=1.10+.16*n*S(.1,.6,x)+.02*sin(2.*w+f)+.035*x;float hf=fb(vec2(x*len*9.+2.*f,r*3.)+vec2(cos(3.*w+f),sin(3.*w+f))*.5)-.5;float wd=.125*b*S(0.,.22,x)*pow(1.-x,.95)*1.25;wd*=1.+.9*n*S(.1,.5,x);float li=.5+.5*sin(x*len*12.+2.*w+f*3.+(r-ce)*22.);wd*=mix(1.,.45+.75*li,S(.22,.75,x));
   float ld=step(ce,r),x2=x*len*(5.5+f*.4)-2.*w+(r-ce)*5.;float lg=pow(.5+.5*sin(x2*2.+(r-ce)*(13.+105.*(r-ce))+1.5*sin(x2)),2.4);wd*=1.+ld*(1.15*lg*S(.06,.3,x)*S(1.,.6,x)-.15)+.8*hf;float d=(abs(r-ce)-wd)*.8,e=-d/max(.135*b,.01);float m=S(.005,-.005,d);vec3 c=vec3(1.,.31,.07);c=mix(c,vec3(1.,.71,.18),S(.12,.17,e));c=mix(c,vec3(1.,.88,.40),S(.36,.42,e));c=mix(c,vec3(1.,.985,.86),S(.60,.67,e));vec4 q=vec4(c,1.)*m;o=q+o*(1.-q.a);
   float g=exp(-max(0.,d)*15.)*.40*S(1.,.55,x)*S(0.,.14,x);o.rgb+=vec3(1.,.36,.06)*g*(1.-o.a);o.a=max(o.a,g*.6);}}
 for(int i=0;i<11;i++){float f=float(i),q=fract(t/4.8*2.+h1(f)),b=w+TAU*f/11.-.55*q;vec2 z=ro(p-(1.07+.22*q+.02*sin(q*9.+f))*vec2(cos(b),sin(b)),-b+PI*.5+.7);float k=(.030+.022*h1(f+4.))*(1.-q)*S(0.,.12,q)+.0005,y=z.x/k;float g=length(vec2(z.y*(1.6+.9*max(0.,y)),z.x*(y>0.?.42:1.)))/k;o=mix(o,vec4(1.,.36,.07,1.),S(1.,.82,g));o=mix(o,vec4(1.,.74,.22,1.),S(.70,.55,g));o=mix(o,vec4(1.,.96,.70,1.),S(.38,.25,g));}
 return o*S(.945,.985,r);}
// ---------- as chamativas: peças opacas usam cob(), por cima do que já foi pintado ----------
vec2 dr(float a){return vec2(cos(a),sin(a));}
float bo(float d){return S(.0045,-.0045,d);}
vec4 cob(vec4 o,vec3 c,float m){return vec4(c,1.)*m+o*(1.-m);}
float qd(vec2 p){return S(1.395,1.34,max(abs(p.x),abs(p.y)));}
vec4 eclipse(vec2 p,float w){float r=length(p),a=atan(p.y,p.x),x=max(r-1.045,0.);vec2 d=dr(a),g=dr(w)*.30;
 vec3 c=vec3(1.,.70,.30)*exp(-x*13.)*.55;for(int i=0;i<30;i++){float f=float(i),B=TAU*(f+.8*h1(f))/30.,k=mod(f,3.)<.5?1.:0.,l=(k>.5?.27+.09*h1(f+3.):.12+.12*h1(f+3.))*(.82+.18*sin(w+f*2.7)),wd=(k>.5?.115:.085)*(.75+.5*h1(f+6.));vec2 q=ro(p,-B);float X=(q.x-1.02)/l;if(X>-.2&&X<1.){float X0=max(X,0.),y=q.y+(h1(f+8.)-.5)*.34*X0*X0+.012*sin(X0*5.+w+f)*X0,h=wd*pow(1.-X0,1.25)*(.55+.45*S(0.,.25,X0)),u=abs(y)/max(h,.001);if(u<1.){float fi=.62+.55*pow(.5+.5*sin(y/max(h,.004)*9.+f*4.+X0*3.),2.);float e=pow(1.-u,1.15)*fi*(1.-X0*.55);c+=mix(vec3(1.,.95,.82),vec3(1.,.55,.16),S(.0,.95,X0))*e*(k>.5?1.35:.95);}}}
 c+=vec3(1.,.95,.86)*gl(x,.011)*1.1;
 float b=2.2-w;vec2 e=1.03*dr(b),q=p-e;float pu=.85+.15*sin(3.*w);c+=vec3(1.,.97,.90)*(gl(length(q),.050)*1.5+estr(q,.42)*1.4)*pu+vec3(1.,.72,.36)*gl(length(q),.13)*.30;c+=vec3(1.,.90,.72)*gl(r-1.035,.010)*S(1.5,.0,an(a-b))*1.3;
 c*=S(1.40,1.20,r);vec4 o=luz(c*1.1,.55);if(cl>.5){float m=1.-exp(-max(c.r,c.g)*1.5);o=vec4(mix(vec3(1.,.66,.16),vec3(.94,.36,.04),S(.25,.95,m))*m,m);}float di=S(1.046,1.036,r)*S(.985,1.,r);o=cob(o,vec3(.015,.012,.02),di*(1.-.95*S(.13,.03,length(q))));return o*S(.985,1.,r);}
float sm(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float liq(vec2 p,float w){float r=length(p),a=atan(p.y,p.x);vec2 d=dr(a),g=dr(w)*.30;float lo=S(.9,-1.,sin(a+.5)),n=fb(d*1.7+g+3.);float T=.012+.135*S(.30,.72,n)*(.45+.75*lo)+.050*lo;float e=max(r-1.0-T-.014*sin(7.*a+2.*w)*lo,.985-r);
 for(int i=0;i<9;i++){float f=float(i),b=-2.95+f*.335+.12*h1(f),q=fract(t/4.8+h1(f+2.)),l=(.05+.15*h1(f+5.))*S(0.,.62,q)*S(1.,.86,q),z=.016+.014*h1(f+7.);vec2 c=1.045*dr(b),u=p-c;float y=clamp(-u.y/max(l,.001),0.,1.);float cap=length(u+vec2(0.,l*y))-z*(1.05-.40*y+.55*S(.72,1.,y));e=sm(e,cap,.045);
  float qf=S(.80,1.,q);if(q>.78)e=min(e,length((u+vec2(0.,(.05+.15*h1(f+5.))+.30*qf*qf))*vec2(1.,.82))-z*.95*S(1.,.93,q));}
 for(int i=0;i<4;i++){float f=float(i),b=i==0?-2.42:i==1?-1.86:i==2?-1.30:-.80,l=(i==0?.33:i==1?.17:i==2?.27:.42)*(.86+.14*sin(w+f*1.9)),z=i==0?.036:i==1?.028:i==2?.042:.032;vec2 u=p-1.04*dr(b);float y=clamp(-u.y/l,0.,1.);e=sm(e,length(u+vec2(0.,l*y))-z*(1.25-.55*S(0.,.55,y)+.62*S(.62,1.,y)),.060);}
 for(int i=0;i<7;i++){float f=float(i),b=w+TAU*f/7.+.4*h1(f),R=1.10+.10*sin(2.*w+f*2.2)+.06*h1(f+4.);e=sm(e,length(p-R*dr(b))-.018-.022*h1(f+9.),.055);}return e;}
vec4 veneno(vec2 p,float w){float r=length(p),d=liq(p,w);vec4 o=luz(vec3(.30,1.,.16)*exp(-max(d,0.)*13.)*.42*S(.98,1.02,r),.5);
 if(d<.01){vec2 e=vec2(.006,0.),n=vec2(liq(p+e,w)-d,liq(p+e.yx,w)-d)/.006;float k=clamp(-d/.050,0.,1.),z=sqrt(1.-pow(1.-k,2.));vec3 N=normalize(vec3(n*(1.-k)*1.1,z+.12));float df=dot(N,normalize(vec3(-.45,.75,.55)));
  float re=fb(p*7.+dr(w)*.35);vec3 c=mix(vec3(.01,.16,.08),vec3(.10,.66,.12),S(-.25,.45,df));c=mix(c,vec3(.55,.96,.12),S(.35,.85,df+.35*(re-.5)));c=mix(c,vec3(.86,1.,.42),S(.0,.55,dot(N,normalize(vec3(.35,-.85,.25))))*.75*(1.-k));
  float sp=dot(N,normalize(vec3(-.40,.72,.72)));c=mix(c,vec3(1.,1.,.93),S(.955,.975,sp)*S(.004,.014,-d));c=mix(c,vec3(.0,.10,.06),S(-.0075,-.002,d)*.85);
  float gn=dot(normalize(n+.0001),normalize(vec2(-.5,.85))),br=S(.012,.016,-d)*S(.027,.022,-d)*S(.55,.72,gn+.35*(re-.5));c=mix(c,vec3(.97,1.,.86),br);c*=1.-.45*S(.2,-.8,gn)*S(.045,.010,-d);c=mix(c,vec3(.05,.42,.12),S(.030,.075,-d)*S(.42,.62,fb(p*5.+dr(w)*.5+9.))*.75);
  for(int i=0;i<16;i++){float f=float(i),q=fract(t/4.8*(1.+step(.6,h1(f)))+h1(f+1.)),b=TAU*h1(f+3.),z2=(.007+.013*h1(f+6.))*S(0.,.3,q);vec2 u=p-(1.03+.11*h1(f+8.))*dr(b)-vec2(.008*sin(3.*w+f),.09*q);float l=length(u);c=mix(c,vec3(.90,1.,.62),(S(.0035,.0,abs(l-z2))*.8+S(.004,.001,length(u-z2*vec2(-.35,.4))))*S(1.,.85,q)*S(-.004,-.012,d));}
  o=cob(o,c,bo(d));}
 return o*S(.985,1.,r);}
vec4 cristal(vec2 p,float w){vec4 o=vec4(0.);float r=length(p),a=atan(p.y,p.x);vec3 g=vec3(1.,.10,.24)*exp(-abs(r-1.05)*9.)*.55*(.8+.2*sin(w));o=luz(g*S(.98,1.02,r),.5);
 for(int j=0;j<2;j++)for(int i=0;i<19;i++){float f=float(i)+float(j)*40.,b=TAU*(float(i)+.5*float(j))/19.+(h1(f)-.5)*.16,up=.5+.5*sin(b);float l=(j==0?.15:.10)+(j==0?.21:.09)*h1(f+4.)*(.35+.65*up)+.05*up*up*float(1-j),wd=(j==0?.050:.040)+.028*h1(f+9.);
  vec2 q=ro(p,-b)-vec2(.985,0.);q.y+=q.x*(h1(f+2.)-.5)*.55;float tp=.60+.16*h1(f+6.),x=q.x/l;float cu=mix(1.,0.,S(0.,1.,0.)+max(0.,(x-tp)/(1.-tp)));float hw=wd*cu*(.80+.20*min(1.,x/tp)),d=max(abs(q.y)-hw,-q.x-.03);if(d<.006&&x<1.02){
   float cr=(h1(f+7.)-.5)*wd*.7*cu,ld=step(cr,q.y),tip=step(tp+.10*(q.y/wd)*(ld*2.-1.)*.5,x);float lum=ld>.5?.62:.22;lum=mix(lum,ld>.5?.95:.40,tip);lum+=.20*(ns(vec2(q.x*30.,q.y*46.)+f*4.)-.5);lum*=.70+.45*x;
   vec3 c=mix(vec3(.16,.0,.05),vec3(.93,.06,.20),S(.05,.62,lum));c=mix(c,vec3(1.,.66,.72),S(.60,1.05,lum));float ed=S(.0055,.001,abs(q.y-cr))*.55+S(.007,.001,abs(d+.004))*.75;c=mix(c,vec3(1.,.80,.84),ed);
   float sw=S(.16,.0,abs(mod(b-w+PI+x*.5,TAU)-PI));c+=vec3(1.,.72,.76)*sw*(.35+.5*ld);o=cob(o,c,bo(d));}
  float tw=pow(max(0.,sin(w+f*2.3)),22.);if(j==0)o+=luz(vec3(1.,.82,.86)*estr(p-(.985+l)*dr(b-(h1(f+2.)-.5)*.0),.17)*tw*1.3,.8)*(1.-o.a*.4);}
 return o*S(.985,1.,r);}
vec4 galaxia(vec2 p,float w){float r=length(p),a=atan(p.y,p.x);float th=3.*a-w-9.*log(r);vec2 d=dr(th);float n=fb(d*1.3+r*7.),n2=mix(fb(dr(3.*a-w-6.*log(r))*3.2+r*13.+5.),.50+.25*sin(3.*a-w-6.*log(r)+2.*n),cl*.80),br=.5+.5*cos(th+2.2*(n-.5));
 float ff=S(1.40,1.08,r);vec3 c=mix(vec3(.20,.16,1.),vec3(.95,.28,.90),S(.3,.75,n2))*pow(br,1.7)*(.35+1.5*pow(n2,1.5))*ff*1.15;c+=vec3(1.,.80,.95)*pow(br,7.)*S(.35,.75,n2)*ff*.95;c*=1.-.62*(1.-cl)*S(.52,.72,fb(dr(3.*a-w-10.*log(r))*4.+r*20.))*S(1.0,1.1,r);c+=vec3(.75,.70,1.)*gl(r-1.012,.013)*(.6+.4*br);
 for(int i=0;i<64;i++){float f=float(i),R=1.03+.33*h1(f+3.),b=TAU*h1(f)+w/3.*0.+.10*sin(w+f),s=h1(f+8.);float tw=.55+.45*sin(w*(1.+floor(3.*h1(f+5.)))+f*3.);vec3 k=mix(vec3(.70,.82,1.),vec3(1.,.78,.92),h1(f+6.));c+=k*(gl(length(p-R*dr(b)),.0035+.006*s*s*s)*1.3+(s>.80?estr(p-R*dr(b),.17)*1.1:0.))*tw;}
 float m=mod(a-w*1.-1.+4.*PI,TAU),cm=S(1.15,0.,m);c+=vec3(.86,.93,1.)*gl(r-1.17-.03*m,.006*(1.-m*.6)+.0012)*cm*cm*1.7+vec3(.45,.55,1.)*gl(r-1.17-.03*m,.028)*cm*.35;c+=vec3(1.)*(estr(p-1.17*dr(w+1.),.24)+gl(length(p-1.17*dr(w+1.)),.020))*1.2;
 vec4 o=luz(c,.74);if(cl>.5){float z=0.;for(int i=0;i<40;i++){float f=float(i),b=TAU*h1(f+30.)-w/3.*0.;vec2 q=p-(1.05+.19*h1(f+41.))*dr(b);float tw=.5+.5*sin(w*(1.+floor(2.*h1(f+5.)))+f*2.);z=max(z,max(gl(length(q),.006+.006*h1(f+9.)),h1(f+60.)>.7?estr(q,.13)*1.6:0.)*(.35+.65*tw));}o.rgb=mix(o.rgb,vec3(o.a),clamp(z*1.5,0.,1.));}return o*S(.985,1.005,r);}
vec4 espelho(vec2 p,float w){vec4 o=vec4(0.);float r=length(p);o=luz(vec3(.55,.75,1.)*(exp(-abs(r-1.02)*22.)*.42),.5);
 for(int i=0;i<34;i++){float f=float(i),fr=i<20?1.:0.,b=TAU*(i<20?f/20.:(f-20.)/14.)+(h1(f)-.5)*.20+(1.-fr)*.10,fl=.5-.5*cos(w+f*2.4),R=(fr>.5?1.075:1.235)+.045*(h1(f+3.)-.5)+(.012+.030*(1.-fr))*fl,sz=(fr>.5?.098:.046)*(.72+.55*h1(f+5.));vec2 q=ro(p-R*dr(b),-b-(h1(f+7.)-.5)*1.3-.16*sin(w+f*1.7)*(1.+1.5*(1.-fr)));q.y*=.62+.20*h1(f+8.);
  float d=-1.;vec2 nn=vec2(0.);for(int j=0;j<5;j++){float z=float(j),k=TAU*(z+.75*(h1(f*3.+z)-.5))/5.;float e=dot(q,dr(k))-sz*(.50+.62*h1(f*7.+z+1.));if(e>d){d=e;nn=dr(k);}}
  if(d<.012){float gr=q.x*5.+q.y*9.+h1(f+12.)*6.;float re=fb(vec2(gr*.55,h1(f)*9.))*.7+.16;vec3 c=mix(vec3(.07,.09,.15),vec3(.62,.72,.86),re);float sw=mod(gr*.09+h1(f+1.)-t/4.8,1.);float fx=S(.0,.02,sw)*S(.16,.14,sw)+.7*S(.20,.21,sw)*S(.26,.25,sw);c=mix(c,vec3(.97,.99,1.),fx*.88);
   vec3 pr=.5+.5*cos(vec3(0.,2.1,4.2)+gr*2.2+w+f);float bz=S(-.020,-.010,d);c=mix(c,mix(vec3(.80,.90,1.),pr,.62)*(.62+.55*S(-.6,1.,dot(nn,vec2(-.6,.8)))),bz*.9);c=mix(c,vec3(1.),S(.0045,.0,abs(d+.0035))*.75);o=cob(o,c,bo(d)*.965);}
  float tw=pow(max(0.,sin(w+f*1.9)),26.);if(tw>.02)o+=luz(vec3(.86,.94,1.)*estr(p-R*dr(b),.20)*tw*1.5,.8);}
 return o*S(.985,1.,r);}
vec4 serpente(vec2 p,float w){float r=length(p),a=atan(p.y,p.x);vec4 o=luz(vec3(.95,.70,.32)*exp(-abs(r-1.12)*9.)*.30*S(.98,1.03,r),.4);float hd=.9-w,LN=6.10,x=mod(hd-a+4.*PI,TAU);
 // x=0 na nuca, cresce para a cauda
 float ce=1.145+.022*sin(5.*x+2.*w)*S(.0,.6,x)*S(LN,LN-.8,x),wd=.030+.058*S(0.,1.5,x)*1.;wd*=pow(max(0.,1.-x/LN),.62)*1.22;wd=max(wd,.019);wd=mix(.062,wd,S(.0,.75,x));
 if(x<LN){float u=(r-ce)/max(wd,.001),d=abs(r-ce)-wd;float ln=x*1.145;vec2 g=vec2(ln*15.5,u*2.6*S(.0,.05,wd)+.0);g.x+=.0;vec2 cel=vec2(g.x+g.y,g.x-g.y),fc=fract(cel)-.5;float bd=max(abs(fc.x),abs(fc.y));float hh=h2(floor(cel)+9.);float cy=sqrt(max(0.,1.-u*u));float li=.20+.62*cy*(.62+.38*u)+.18*(fc.x+fc.y);
  float ven=S(-.42,-.58,u);li=mix(li,.42+.30*cy+.16*step(.5,fract(ln*17.)),ven);vec3 c=mix(vec3(.10,.07,.06),vec3(.80,.62,.36),S(.12,.70,li+.12*(hh-.5)));c=mix(c,vec3(1.,.93,.74),S(.66,.98,li));c=mix(c,vec3(.93,.86,.72)*(.45+.6*li),ven*.75);c*=1.-.62*S(.36,.50,bd)*(1.-ven);
  float br=S(.42,.0,abs(mod(x-w*2.+PI,TAU)-PI));c+=vec3(1.,.80,.45)*br*cy*.45*S(.5,.2,bd);c=mix(c,vec3(.05,.03,.03),S(-.010,-.003,d)*.85);o=cob(o,c,bo(d)*S(LN,LN-.03,x));}
 // cabeça vista de cima, larga atrás e fina no focinho, por cima da ponta da cauda
 vec2 q=ro(p-1.150*dr(hd),-hd-PI*.5)/1.22;float X=q.x,Y=q.y-X*X*.43,ay=abs(Y);float ln2=S(.55,.62,fract(t/4.8*3.))*S(.98,.90,fract(t/4.8*3.));
 float lx=(X-.235)/.105/max(ln2,.01),tg=max(abs(ay-.026*max(0.,lx-.45)*1.6)-.0052*(1.1-.5*lx),max(-lx,lx-1.)*.1);if(tg<.008&&ln2>.05){o=cob(o,vec3(.30,.0,.03),bo(tg-.004));o=cob(o,vec3(.92,.08,.14),bo(tg));}
 float hw=(.062+.050*exp(-pow((X-.030)/.062,2.)))*mix(1.,sqrt(clamp((.250-X)/.195,0.,1.)),step(.055,X));float cb=max(max((ay-hw)*.82,-X-.10),X-.248);
 if(cb<.012){float u=ay/max(hw,.002),cy=sqrt(max(0.,1.-u*u*.9));float li=.22+.62*cy+.16*S(.020,.006,abs(ay-.040+.10*max(0.,X-.06)));vec2 ce2=vec2(X*17.+Y*17.,X*17.-Y*17.),fc=fract(ce2)-.5;float bd=max(abs(fc.x),abs(fc.y)),pl=S(.10,.02,X);li+=.10*(fc.x+fc.y)*pl;
  vec3 c=mix(vec3(.12,.08,.06),vec3(.82,.63,.36),S(.12,.70,li));c=mix(c,vec3(1.,.93,.74),S(.70,1.,li));c*=1.-.55*S(.37,.50,bd)*pl;
  float pla=min(min(abs(ay-.0),abs(length(vec2(X-.075,Y*.8))-.050)),abs(X-.150+ay*.8));c*=1.-.55*S(.0045,.001,pla)*S(.03,.07,X)*step(X,.20);
  float en=length(vec2(X-.045,ay-.060)/vec2(.060,.030));c=mix(c,vec3(.45,.05,.05),S(1.,.3,en)*.55);
  vec2 e=ro(vec2(X-.098,ay-.064),.42);float ey=length(e/vec2(.026,.0155));c=mix(c,vec3(.04,.02,.02),S(1.50,1.30,ey));c=mix(c,mix(vec3(1.,.14,.08),vec3(1.,.82,.30),S(.95,.2,ey)),S(1.05,.92,ey));c=mix(c,vec3(.04,.0,.0),S(.0048,.002,abs(e.x))*S(1.,.85,ey));c=mix(c,vec3(.05,.02,.02),S(.0075,.004,length(vec2(X-.218,ay-.018))));
  c=mix(c,vec3(.05,.03,.03),S(-.0085,-.002,(ay-hw)*.82)*.9);o=cob(o,c,bo(max(ay-hw,X-.248))*S(-.10,-.05,X));o.rgb+=vec3(1.,.22,.08)*gl(length(e),.018)*.28*o.a;}
 for(int i=0;i<12;i++){float f=float(i),b=hd-TAU*h1(f+.4)*.9,z=pow(max(0.,sin(w+f*2.1)),18.);o+=luz(vec3(1.,.90,.66)*estr(p-(1.19+.02*h1(f))*dr(b),.13)*z*1.2,.8);}
 return o*S(.985,1.,r);}
float losa(vec2 q,float l,float h){return (abs(q.x)/l+abs(q.y)/h-1.)*h*.98;}
vec4 companhia(vec2 p,float w){float r=length(p),a=atan(p.y,p.x);vec3 g=vec3(.20,.48,1.)*exp(-abs(r-1.09)*10.)*.62;float pu=pow(.5+.5*cos(w),10.);g+=vec3(.55,.78,1.)*exp(-abs(r-1.09)*20.)*pu*.9;
 // feixes que saem das quatro pontas
 g+=vec3(.55,.76,1.)*(gl(p.x,.012)+gl(p.y,.012))*S(1.0,1.1,r)*(.35+.9*pu);vec4 o=luz(g*S(.98,1.02,r),.6);
 // três anéis de fechadura: giram e se alinham uma vez por laço
 for(int i=0;i<3;i++){float f=float(i),R=1.040+.058*f,s=i==1?-1.:1.;float gi=s*(w-sin(w))*(1.);float A=a-gi-PI*.5,N=i==0?12.:i==1?8.:4.;float ca=abs(mod(A+PI/N,TAU/N)-PI/N)*r;float h=.021;float d=max(abs(r-R)-h,(i==2?.055:.014)-ca);float den=max(abs(r-R+h*.55)-h*.5,ca-(i==0?.040:.055));
  float li=.55+.40*sin(a*2.-1.+f)+.25*(r-R)/h;vec3 c=mix(vec3(.11,.18,.34),vec3(.90,.95,1.),S(.1,1.,li));c=mix(c,vec3(.06,.11,.25),bo(max(abs(ca-(TAU/N*.25)*r)-.006,abs(r-R)-.011)));if(i==1)c=mix(c,vec3(.10,.22,.50),bo(max(abs(r-R)-.008,.05-ca)));c=mix(c,vec3(.03,.06,.15),S(-.0075,-.002,d)*.8);c+=vec3(.35,.6,1.)*pu*.30;o=cob(o,c,bo(d));}
 // três lâminas da estrela
 for(int i=0;i<4;i++){float b=PI*.5*float(i);if(i==1)continue;vec2 q=ro(p,-b)-vec2(1.155,0.);float d=losa(q,.215,.042);d=min(d,losa(q,.05,.088));if(d<.01){float ld=step(0.,q.y*(q.x>0.?1.:-1.));vec3 c=mix(vec3(.30,.42,.66),vec3(.97,.99,1.),ld);c=mix(c,vec3(.03,.06,.15),S(-.007,-.002,d)*.85);o=cob(o,c,bo(d));}}
 // a chave no alto
 vec2 q=p-vec2(0.,1.);float gk=1.;float br=1.;vec2 b0=q-vec2(0.,.300);float tf=min(min(abs(length(b0-vec2(0.,.036))-.026),abs(length(b0-vec2(-.040,-.012))-.026)),abs(length(b0-vec2(.040,-.012))-.026))-.0105;float ks=max(abs(q.x)-.0135,abs(q.y-.130)-.128);float cl1=max(abs(q.x)-.030,abs(q.y-.238)-.009);cl1=min(cl1,max(abs(q.x)-.024,abs(q.y-.214)-.006));
 float de=max(abs(q.x-.040)-.030,abs(q.y-.055)-.040);de=max(de,-max(abs(q.x-.062)-.014,abs(q.y-.055)-.010));de=max(de,-(max(abs(q.x-.045)-.006,abs(q.y-.092)-.012)));float k=min(min(tf,ks),min(cl1,de));k=min(k,losa(b0-vec2(0.,.004),.014,.016));
 o=cob(o,vec3(.03,.06,.15),bo(k-.013));float kl=.62+.38*S(.02,-.02,q.x)+.22*sin(q.y*30.);vec3 kc=mix(vec3(.42,.55,.80),vec3(1.),clamp(kl,0.,1.));float sw=S(.05,.0,abs(q.y-mix(-.1,.5,fract(t/4.8+.5))));kc+=vec3(.4,.6,1.)*sw;o=cob(o,kc,bo(k));
 o+=luz(vec3(.75,.88,1.)*(estr(p-vec2(0.,1.304),.55)*pu*1.5),.8);
 for(int i=0;i<16;i++){float f=float(i),qq=fract(t/4.8+h1(f)),b=TAU*h1(f+2.);o+=luz(vec3(.65,.82,1.)*estr(p-(1.20+.16*qq)*dr(b),.07)*sin(PI*qq),.7)*(1.-o.a);}
 return o*S(.985,1.,r);}
vec4 ordem(vec2 p,float w){float r=length(p),a=atan(p.y,p.x);float br=.75+.25*sin(w);vec4 o=luz(vec3(1.,.13,.10)*(exp(-abs(r-1.13)*7.)*.62*br)*S(.98,1.03,r),.6);
 float N=24.,A=mod(a+PI*.5+PI/N,TAU/N)-PI/N,id=floor(mod(a+PI*.5+PI/N+TAU,TAU)/(TAU/N));vec2 q=vec2(r*cos(A),r*sin(A)); // cada vidro, eixo x para fora
 float mu=abs(q.y)-(.1316*q.x-.0085),R0=.1316*1.150-.0085,lo=length(vec2(q.x-1.150,abs(q.y)+.060))-R0-.060;float pe=max(q.x<1.150?mu:lo,1.045-r);pe=max(pe,.0065-abs(r-1.118));float corpo=q.x<1.150?max(r-1.32,.99-r):lo-.019;
 float ol=length(q-vec2(1.212,0.))-.030;pe=max(pe,.0055-abs(ol));
 if(corpo<.012){float fo=step(1.118,r),ce=step(ol,0.),par=mod(id,2.),ac=pow(.5+.5*cos(TAU*id/N*2.-w),4.),fa=S(.55,.0,abs(mod(a+w+PI,TAU)-PI)),vv=ns(q*vec2(44.,60.)+id*7.)*.5+ns(q*22.+id*3.)*.5;
  vec3 vi=ce>.5?vec3(1.,.62,.20):fo>.5?(par<.5?vec3(.86,.04,.09):vec3(.52,.02,.12)):(par<.5?vec3(.36,.02,.10):vec3(.72,.10,.06));vi*=.40+.62*vv+.85*ac+.75*fa;vi+=vec3(1.,.36,.16)*(ac*.35+fa*.35)*S(.12,.0,length(q-vec2(1.19,0.)));
  float gd=.50+.38*sin(a*3.+1.)+.22*sin(r*70.);vec3 ou=mix(vec3(.26,.14,.06),vec3(.96,.78,.48),S(.15,.85,gd));ou+=vec3(1.,.72,.34)*fa*.55;vec3 c=mix(ou,vi,bo(pe));c=mix(c,vec3(.07,.01,.02),S(.0035,.001,abs(pe-.0005))*.75);c=mix(c,vec3(.05,.01,.02),S(-.0075,-.002,corpo)*.85);o=cob(o,c,bo(corpo));}
 // remates em ponta no encontro dos vidros
 float A2=mod(a+PI*.5,TAU/N*2.)-TAU/N;A2=mod(a+PI*.5,TAU/N)-PI/N;vec2 q2=vec2(r*cos(A2)-1.262,r*sin(A2));float fi=losa(q2,.074,.0165);fi=min(fi,length(q2-vec2(-.022,0.))-.0145);if(fi<.01){vec3 c=mix(vec3(.45,.28,.13),vec3(1.,.90,.66),step(0.,q2.y));c=mix(c,vec3(.05,.01,.02),S(-.006,-.002,fi)*.8);o=cob(o,c,bo(fi));}
 float A3=mod(a+PI*.5+TAU/N*2.,TAU/N*2.)-TAU/N;vec2 q3=vec2(r*cos(A3)-1.205,r*sin(A3));float pt=min(losa(q3,.172,.021),losa(q3-vec2(.008,0.),.030,.044));if(pt<.01){vec3 c=mix(vec3(.50,.31,.14),vec3(1.,.92,.68),step(0.,q3.y*(q3.x>.008?1.:-1.)));c=mix(c,vec3(.05,.01,.02),S(-.006,-.002,pt)*.85);o=cob(o,c,bo(pt));}
 // o olho no alto
 vec2 e=(p-vec2(0.,1.195))/1.48;float pis=1.-.96*pow(max(0.,cos(w-2.6)),60.);float esp=losa(e.yx,.128,.022);if(esp<.01){vec3 c=mix(vec3(.55,.36,.17),vec3(1.,.92,.70),step(0.,e.x));c=mix(c,vec3(.05,.01,.02),S(-.006,-.002,esp)*.85);o=cob(o,c,bo(esp*1.48));}
 float al=(length(vec2(e.x,abs(e.y)+.185))-.292)*1.,ab=(length(vec2(e.x,abs(e.y)/max(pis,.05)+.215))-.292)*max(pis,.2);
 if(al<.012){vec3 c=mix(vec3(.55,.34,.15),vec3(1.,.90,.64),S(-.09,.09,e.y+.03*sin(e.x*20.)));c=mix(c,vec3(.05,.01,.02),S(-.007,-.002,al)*.9);
  vec2 oi=e-vec2(.030*sin(w)+.018*sin(2.*w),0.);float ri=length(oi),ai=atan(oi.y,oi.x);vec3 gb=vec3(.97,.90,.80)*(1.-.55*S(.03,.21,abs(e.x)));vec3 ir=mix(vec3(1.,.70,.24),vec3(.80,.04,.08),S(.018,.056,ri))*(.72+.5*ns(vec2(ai*9.,2.)));ir=mix(ir,vec3(.10,.0,.02),S(.050,.058,ri));gb=mix(gb,ir,S(.061,.057,ri));gb=mix(gb,vec3(.03,.0,.01),S(1.05,.9,length(oi/vec2(.0115,.043))));gb=mix(gb,vec3(1.),S(.0105,.007,length(oi-vec2(-.021,.023))));gb*=1.-.55*S(-.028,.0,ab)*step(0.,e.y);c=mix(c,gb,bo(ab));c=mix(c,vec3(.06,.01,.02),S(.006,.002,abs(ab)));o=cob(o,c,bo(al*1.48));}
 o+=luz(vec3(1.,.42,.22)*gl(length(e),.05)*.35*br*pis,.3)*(1.-o.a*.5);
 for(int i=0;i<20;i++){float f=float(i),z=fract(t/4.8+h1(f)),b=TAU*h1(f+2.);vec2 u=(1.16+.03*h1(f+5.))*dr(b)+vec2(.03*sin(w+f)*z,.22*z);o+=luz(vec3(1.,.50,.20)*gl(length(p-u),.0065)*sin(PI*z)*1.4,.8)*(1.-o.a*.6);}
 return o*S(.985,1.,r);}
// ---------- as que completam combos ----------
#define KP 107.
float bq(float d){return S(.65,-.65,d);}
float stF(vec2 q,float l){q.x=max(abs(q.x)-l,0.);return length(q);}
vec3 acoF(float l){return mix(vec3(.07,.07,.085),mix(vec3(.50,.51,.56),vec3(.98,.97,.94),S(.55,1.,l)),S(.05,.62,l));}
vec4 rosaF(vec2 q,float R,float g){vec4 o=vec4(0.);q=ro(q,g);for(int i=0;i<5;i++){float f=float(i),k=R*(1.-f*.185),n=f<1.?5.:f<2.?5.:f<3.?4.:3.;vec2 z=q+vec2(sin(f*2.),cos(f*2.))*f*.45;float a=atan(z.y,z.x)+f*1.05,r=length(z);float pt=abs(sin(a*n*.5));float e=r-k*(.86+.17*pow(pt,.55));float l=S(k*.35,k*1.0,r);vec3 c=mix(vec3(.22,.0,.04),vec3(.88,.06,.16),l);c=mix(c,vec3(1.,.52,.54),S(.80,1.02,r/k)*pt*.65);c*=.72+.30*S(-1.,1.,dot(normalize(z+.01),vec2(-.5,.85)));c=mix(c,vec3(.07,.0,.02),S(-1.2,-.2,e)*.8);o=cob(o,c,bq(e));}return o;}
vec4 folhaF(vec4 o,vec2 q,float l){float h=l*.36*pow(max(0.,sin(PI*clamp(q.x/l,0.,1.))),.75),d=max(abs(q.y)-h,max(-q.x,q.x-l));vec3 c=mix(vec3(.04,.16,.09),vec3(.20,.46,.24),step(0.,q.y)*.6+.4*S(0.,l,q.x));c=mix(c,vec3(.45,.68,.42),S(.9,.2,abs(q.y))*.5);c=mix(c,vec3(.01,.05,.03),S(-1.2,-.2,d)*.85);return cob(o,c,bq(d));}
float bil(vec2 p){float a=.55,s=0.;for(int i=0;i<5;i++){s+=a*abs(2.*ns(p)-1.);p=mat2(1.6,1.2,-1.2,1.6)*p+5.7;a*=.5;}return s;}
float nuvem(vec2 p,float w,float J){float r=length(p),a=mod(atan(p.y,p.x)+PI*2.,TAU)-1.5*PI,la=sqrt(max(0.,1.-a*a/(2.0+.5*J)));if(la<=0.)return -1.;float b=(r-1.15-.01*J)/(.150*la+.02);vec2 q=p*(3.1+J*.9)+vec2(.10*sin(w+J*2.),.08*cos(w))+J*9.;return la*(1.-b*b)*.9+1.05*(bil(q)-.42)-.18-3.*S(1.31,1.385,r);}
vec4 trovao(vec2 p,float w){vec4 o=raio(p,w);o.rgb=vec3(o.g*.62+o.b*.42,o.g*.50+o.b*.50,o.r);if(cl>.5)o.rgb=vec3(o.b*.42,o.b*.24,o.b*.98+.02*o.a);float n=floor(t/4.8*12.),fl=pow(1.-fract(t/4.8*12.),2.)*step(.62,h1(n+3.));
 // banco de nuvens embaixo: volume de fumaça, iluminado por cima e pelo relâmpago
 for(int j=0;j<2;j++){float J=float(j),d=nuvem(p,w,J);if(d>0.){float d2=nuvem(p+vec2(-.022,.050),w,J),l=clamp(.42+1.25*(d-d2)+.20*S(.0,.7,d),0.,1.),A=S(.0,.20,d);vec3 c=mix(vec3(.035,.03,.085),vec3(.19,.18,.34),S(.05,.55,l));c=mix(c,vec3(.60,.59,.80),S(.55,1.02,l));c*=.70+.30*J;c+=vec3(.46,.36,1.)*fl*(.25+.8*S(.1,.7,d))*(.9-.3*J);o=cob(o,c,A*(.94));}}
 // raio que cai da nuvem
 for(int i=0;i<2;i++){float f=float(i),x0=i==0?-.36:.44;vec2 q=p-vec2(x0,-1.20);float y=-q.y/.115;float x=q.x-(ns(vec2(y*3.+n*7.,f))-.5)*.09*y;float m=step(0.,y)*step(y,1.)*step(.45,h1(n+f*9.));o+=luz((vec3(.95,.93,1.)*gl(x,.0065*(1.05-y))*1.6+vec3(.45,.36,1.)*gl(x,.026)*.6)*m*(.25+fl),.7);}
 return o*S(.985,1.,length(p));}
vec4 espinhos(vec2 p,float w){float r=length(p),a=atan(p.y,p.x);vec4 v0=veneno(p,w);float br=S(.80,.98,min(v0.r,v0.b)/max(v0.a,.01))*v0.a;vec4 o=vec4(v0.g*.92,v0.r*.10+br*.85,v0.r*.12+v0.b*.10+br*.8,v0.a);
 for(int i=0;i<3;i++){float f=float(i),ph=a*7.+f*TAU/3.+.15*sin(w+f),yy=.030*sin(ph)+.012*sin(a*3.+f*2.),R=1.085+yy,wd=.021+.004*sin(a*11.+f);float d=abs(r-R)-wd;
  // espinhos longos
  float N=11.,A=a+f*.19+.05,k=mod(floor(A/(TAU/N)+.5)+N,N),u=(mod(A+PI/N,TAU/N)-PI/N)*r,L=.10+.075*h1(k+f*20.),sd=h1(k+f*7.)>.32?1.:.45,y=(r-R)/(L*sd);float inc=(h1(k+f*3.)-.5)*.10;float e=max(abs(u-inc*max(y,0.))-.017*pow(clamp(1.-y,0.,1.),.85),max(-y*L,(y-1.)*L));d=min(d,e*.9);
  if(d<.01){float l=.45+.45*(r-R)/wd*step(abs(r-R),wd)+.25*S(.1,.9,y)-.18*step(0.,u)*step(wd,r-R);l+=.16*sin(a*60.+f*9.)*step(abs(r-R),wd);vec3 c=mix(vec3(.05,.035,.045),vec3(.40,.32,.35),clamp(l,0.,1.));c=mix(c,vec3(.78,.70,.72),S(.78,1.02,l));c=mix(c,vec3(.72,.02,.07),S(.62,.95,y)*.85);c=mix(c,vec3(.02,.01,.015),S(-.008,-.002,d)*.85);o=cob(o,c,bo(d));}}
 return o*S(.985,1.,r);}
vec4 roseira(vec2 p,float w){float r=length(p),a=atan(p.y,p.x);vec2 P=p*KP;vec4 o=luz(vec3(.9,.08,.16)*exp(-abs(r-1.08)*9.)*.34*S(.98,1.03,r),.4);
 for(int i=0;i<18;i++){float f=float(i),b=TAU*f/18.+.12*h1(f),s=mod(f,2.)*2.-1.;if(s<0.)continue;vec2 q=ro(P-1.09*KP*dr(b),-b-(.85+.10*sin(w+f)));o=folhaF(o,q,15.+7.*h1(f+4.));}
 for(int i=0;i<2;i++){float f=float(i),ph=a*8.+f*PI,R=1.080+.036*sin(ph)+.004*sin(w),d=(abs(r-R)-.021)/sqrt(1.+.07*cos(ph)*cos(ph));float N=17.,u=(mod(a+f*.18+PI/N,TAU/N)-PI/N)*r,y=(r-R)*(f<.5?1.:1.)/.075;d=min(d,max(abs(u-.02*max(y,0.))-.015*clamp(1.-y,0.,1.),max(-y,y-1.)*.075)*.9);float l=.5+.5*(r-R)/.021;vec3 c=mix(vec3(.10,.06,.06),vec3(.42,.29,.24),clamp(l,0.,1.));c=mix(c,vec3(.68,.52,.44),S(.65,.9,l)*step(abs(r-R),.021));c=mix(c,vec3(.02,.01,.01),S(-.010,-.002,d)*.85);o=cob(o,c,bo(d));}
 // cacho grande embaixo a esquerda, cacho menor em cima a direita
 for(int i=0;i<9;i++){float f=float(i),g=i<6?1.:0.,b=i==0?-2.72:i==1?-1.92:i==2?-2.33:i==3?-3.02:i==4?-1.63:i==5?3.0:i==6?.98:i==7?.42:.71,z=i==0?17.:i==1?16.:i==2?24.:i==3?11.:i==4?11.:i==5?7.5:i==6?11.:i==7?10.:16.,R=(i==2||i==8?1.17:1.13);vec2 q=P-R*KP*dr(b);
  for(int j=0;j<3;j++){float h=b+(float(j)-1.)*1.25+.4*sin(f*3.)+.06*sin(w+f+float(j));o=folhaF(o,ro(q,-h)-vec2(z*.55,0.),z*1.05);}}
 for(int i=0;i<9;i++){float f=float(i),b=i==0?-2.72:i==1?-1.92:i==2?-2.33:i==3?-3.02:i==4?-1.63:i==5?3.0:i==6?.98:i==7?.42:.71,z=i==0?17.:i==1?16.:i==2?24.:i==3?11.:i==4?11.:i==5?7.5:i==6?11.:i==7?10.:16.,R=(i==2||i==8?1.17:1.13);vec2 q=P-R*KP*dr(b);if(length(q)<z*1.25){vec4 k=rosaF(q,z*(1.+.02*sin(w+f)),f*1.3+.07*sin(w+f*2.));o=k+o*(1.-k.a);}}
 for(int i=0;i<8;i++){float f=float(i),z=fract(t/4.8+h1(f)),b=.9+.9*(h1(f+3.)-.3);vec2 u=ro(P-KP*(1.17*dr(b)+vec2(.12*z*sin(f*2.)+.05*sin(w+f)+.16*z,-1.5*z)),w+f*2.);float d=max(length(u-vec2(2.6,0.)),length(u+vec2(2.6,0.)))-4.8;o=cob(o,mix(vec3(.55,.02,.08),vec3(.95,.20,.28),S(-3.,3.,u.y)),bq(d)*S(0.,.12,z)*S(1.,.85,z));}
 return o*S(.985,1.,r);}
vec4 grilhoes(vec2 p,float w){float r=length(p),a=atan(p.y,p.x);vec2 P=p*KP;vec4 o=vec4(0.,0.,0.,.32*S(.16,.02,abs(r-1.08)));float N=16.,R=1.105*KP,C=TAU*R/N,s=a*R+t/4.8*C,y=length(P)-R,luzc=S(.45,.0,abs(mod(a+w+PI,TAU)-PI));
 for(int j=0;j<2;j++){float u=mod(s+C*.5,C)-C*.5;if(j==0){float e=stF(vec2(u,y),7.5)-10.8,d=abs(e+3.1)-3.2;float n=clamp(-(e+3.1)/3.2,-1.,1.);vec2 M=normalize(vec2(sign(u)*max(abs(u)-7.5,0.),y)+.001)*(-n);vec2 lz=ro(vec2(-.45,.89),-a+PI*.5);float l=.42+.42*dot(M,lz)+.32*S(.35,.0,abs(n+.3*M.y));vec3 k=acoF(l)+vec3(1.,.95,.88)*luzc*.30;k=mix(k,vec3(.02),S(-1.1,-.2,d)*.85);o=cob(o,k,bq(d));}
  else{float v=mod(s,C)-C*.5;float d=stF(vec2(v,y),11.)-3.9;float l=.35+.75*S(-3.,2.4,y)-.45*S(1.2,3.6,y);l*=.62+.38*S(15.,6.,abs(v));vec3 k=acoF(l)+vec3(1.,.95,.88)*luzc*.30;k=mix(k,vec3(.02),S(-1.2,-.3,d)*.85);o=cob(o,k,bq(d));}}
 // cadeado
 vec2 q=ro(P-vec2(0.,-1.155*KP),.05*sin(w));float ar=abs(length(vec2(q.x,max(q.y-12.,0.)))-11.)-3.3;ar=max(ar,-q.y-4.);{float l=.45+.42*S(-12.,10.,-q.x)+.3*S(1.4,.0,abs(length(vec2(q.x,max(q.y-12.,0.)))-10.2));vec3 k=mix(acoF(l),vec3(.02),S(-1.1,-.2,ar)*.85);o=cob(o,k,bq(ar));}
 vec2 z=q-vec2(0.,-6.);float co=length(max(abs(z)-vec2(14.,10.),0.))-5.;co=max(co,abs(z.x)*.55+max(-z.y,0.)*.9-18.);if(co<1.){float l=.50+.30*S(-16.,14.,z.y-z.x*.5)+.12*(ns(z*.8)-.5);float bz=S(-3.4,-2.6,co);l=mix(l,.72-.4*S(6.,-8.,z.y),bz);vec3 k=acoF(l);k=mix(k,vec3(.03),S(.8,.2,abs(co+3.4))*.7);float rb=min(length(abs(z-vec2(0.,1.))-vec2(13.,8.)),99.)-1.7;k=mix(k,acoF(.95),bq(rb));k=mix(k,vec3(.02),S(.7,.1,abs(rb-.4))*.6);float pl=length((z-vec2(0.,1.))*vec2(1.,.86))-7.6;k=mix(k,mix(vec3(.30,.01,.04),vec3(.86,.05,.13),S(-6.,6.,z.y))*(1.+.35*sin(w)),bq(pl));k=mix(k,vec3(.02),S(.9,.2,abs(pl))*.8);float ke=min(length(z-vec2(0.,3.))-2.5,max(abs(z.x)-(1.+.12*(3.-z.y)),max(z.y-3.,-z.y-4.6)));k=mix(k,vec3(.02,.0,.01),bq(ke));k=mix(k,vec3(.02),S(-1.2,-.2,co)*.85);o=cob(o,k,bq(co));}
 for(int i=0;i<10;i++){float f=float(i),b=TAU*h1(f+.4),tw=pow(max(0.,sin(w+f*2.1)),20.);o+=luz(vec3(1.,.97,.92)*estr(p-1.13*dr(b),.12)*tw,.8);}
 return o*S(.985,1.,r);}
vec4 leitura(vec2 p,float w){float T=t/4.8,gt=step(.45,fract(T*2.))*step(fract(T*2.),.53),fa=floor(p.y*9.);p.x+=gt*(h1(fa+floor(T*48.))-.5)*.10;float r=length(p),a=atan(p.y,p.x);vec3 A=vec3(.35,.85,1.),B=vec3(1.,.25,.42),k=vec3(0.);
 k+=A*(gl(r-1.025,.0065)*.9+gl(r-1.025,.05)*.16);float n=96.,id=floor((a+PI)/TAU*n),u=(fract((a+PI)/TAU*n)-.5)*TAU/n*r,big=step(mod(id,8.),.5);k+=A*S(.007,.003,abs(u))*step(1.055,r)*step(r,1.075+.035*big)*(.35+.65*big+1.2*S(.5,.0,abs(mod(a-w+PI,TAU)-PI)));
 for(int i=0;i<3;i++){float f=float(i),s=i==1?-1.:1.,nn=i==0?60.:i==1?72.:84.,R=1.135+.048*f,x=(a+PI)/TAU*nn-s*floor(T*nn*(i==1?2.:1.)*.5)*1.,z=mod(floor(x),nn),h=h1(z+f*90.),v=abs(fract(x)-.5);float gr=h1(floor(z/6.)+f*40.);float bl=step(.45,gr)*step(.18,h)*step(v,.40)*step(abs(r-R),.016);k+=mix(A,B,step(.90,h))*bl*(.35+.85*h1(z+7.+f));}
 // arcos de mira que giram e travam
 for(int i=0;i<2;i++){float f=float(i),s=i==0?1.:-1.,g=s*(w-sin(w)),q=abs(mod(a-g+PI*.5*f+PI*.5,PI)-PI*.5);float R=i==0?1.285:1.255;k+=vec3(.80,.96,1.)*S(.010,.005,abs(r-R))*step(q,i==0?.52:.30)*1.1+A*gl(r-R,.03)*step(q,i==0?.52:.30)*.22;}
 for(int i=0;i<4;i++){vec2 q=ro(p,-PI*.25-PI*.5*float(i))-vec2(1.285,0.);float d=max(abs(abs(q.x)+abs(q.y)-.045)-.006,-1.);k+=vec3(.85,.97,1.)*S(.004,-.002,d)*1.2+vec3(1.,.35,.5)*S(.020,.012,abs(q.x)+abs(q.y))*(.6+.6*sin(w*2.+float(i)*1.6));}
 float va=mod(a+w+4.*PI,TAU);k+=A*S(.9,.0,va)*S(1.03,1.05,r)*S(1.27,1.22,r)*.16*(.6+.4*step(.5,fract(r*60.)));k+=vec3(.9,.98,1.)*S(.012,.0,va*r)*S(1.03,1.05,r)*S(1.27,1.25,r)*.9;
 return luz(k*S(.985,1.01,r),.66);}
`;
// deixa só as funções que o main() usa de verdade: compila muito mais rápido
const SEPARA = new Map(), ENXUGA = (fonte, fim) => {
  if (!SEPARA.has(fonte)) { const fixo = [], f = new Map(), s = fonte.replace(/\/\/[^\n]*/g, ''); let i = 0, ini = 0, n = 0; for (; i < s.length; i++) { const c = s[i]; if (c === '#' && !n) { const e = s.indexOf('\n', i); fixo.push(s.slice(i, e + 1)); i = e; ini = e + 1 } else if (c === ';' && !n) { fixo.push(s.slice(ini, i + 1)); ini = i + 1 } else if (c === '{') n++; else if (c === '}' && !--n) { const t = s.slice(ini, i + 1), m = t.match(/^\s*\w+\s+(\w+)\s*\(/); if (!m) fixo.push(t); else if (!f.has(m[1])) f.set(m[1], { t, usa: null }); ini = i + 1 } } SEPARA.set(fonte, { fixo: fixo.join('\n') + '\n', f }) }
  const { fixo, f } = SEPARA.get(fonte), out = [], vi = new Set(), entra = t => { for (const m of t.matchAll(/\b(\w+)\s*\(/g)) if (f.has(m[1]) && !vi.has(m[1])) { vi.add(m[1]); entra(f.get(m[1]).t); out.push(f.get(m[1]).t) } }; entra(fim); return fixo + out.join('\n') + '\n' + fim };
// cada peça é um programa pequeno, montado só quando aparece
const FIM = k => `void main(){vec2 p=v*1.4;float w=TAU*t/4.8;vec4 o=${FN[k]}(p,w);${k === 4 ? 'o.b=mix(o.b,o.g*.92,.85);' : ''}o*=${k < 8 ? 'S(1.40,1.22,length(p)-.17*S(.5,1.,abs(sin(2.*atan(p.y,p.x)))))' : 'qd(p)'};o.a=max(o.a,0.);gl_FragColor=o;}`;
const GL = (() => { const c = document.createElement('canvas'); c.width = c.height = 600; const g = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false }), P = [];
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  const faz = k => { const pr = g.createProgram(); for (const [ty, s] of [[g.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}'], [g.FRAGMENT_SHADER, ENXUGA(FS, FIM(k))]]) { const h = g.createShader(ty); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) window.ERRO = (window.ERRO || '') + FN[k] + ': ' + g.getShaderInfoLog(h); g.attachShader(pr, h) }
    g.bindAttribLocation(pr, 0, 'a'); g.linkProgram(pr); return { pr, T: g.getUniformLocation(pr, 't'), C: g.getUniformLocation(pr, 'cl') } };
  return (x, k, t) => { const q = P[k] ||= faz(k); g.useProgram(q.pr); g.uniform1f(q.T, t); g.uniform1f(q.C, document.documentElement.classList.contains('claro') ? 1 : 0); g.drawArrays(g.TRIANGLES, 0, 3); const n = x.canvas.width; x.clearRect(0, 0, n, n); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, n, n) } })();
