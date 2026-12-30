// Bordas do cartão: um programa por borda, laço de 4,8 s. Tudo em pixels da tela; d < 0 é dentro do cartão.
const BORDAS = [['Correntes', 'correntes'], ['Roseiral', 'roseiral'], ['Chamas', 'chamas'], ['Tempestade', 'tempestade'], ['Constelação', 'constela'], ['Carmesim', 'carmesim'], ['Arcos da catedral', 'arcos'], ['Código do Sistema', 'codigo']];
const FB = FS.slice(0, FS.indexOf('vec4 orbita(')) + FS.slice(FS.indexOf('vec2 dr(float a)'), FS.indexOf('float qd(vec2 p)')) + `
uniform vec2 M;float Lp;vec2 H;
vec4 cor(vec4 o,vec3 c,float m){return vec4(c,1.)*m+o*(1.-m);}
float bp(float d){return S(.65,-.65,d);}
// posição ao longo do contorno (x) e distância para fora (y)
vec2 con(vec2 p){float R=22.;vec2 a=H-R,q=abs(p);float h=PI*.5*R;Lp=4.*(a.x+a.y)+4.*h;float s,d;
 if(q.x>a.x&&q.y>a.y){vec2 u=q-a;d=length(u)-R;float t1=atan(u.x,u.y),t2=PI*.5-t1;s=p.x>0.?(p.y>0.?2.*a.x+R*t1:2.*a.x+h+2.*a.y+R*t2):(p.y<0.?4.*a.x+2.*h+2.*a.y+R*t1:4.*a.x+3.*h+4.*a.y+R*t2);}
 else if(q.y-H.y>q.x-H.x){d=q.y-H.y;s=p.y>0.?p.x+a.x:2.*a.x+2.*h+2.*a.y+a.x-p.x;}else{d=q.x-H.x;s=p.x>0.?2.*a.x+h+a.y-p.y:4.*a.x+3.*h+2.*a.y+p.y+a.y;}
 return vec2(s,d);}
float cel(float c){return Lp/floor(Lp/c+.5);}
// ruído que fecha a volta do contorno
float nv(float s,float k,float y){float n=floor(Lp/k+.5),x=s/Lp*n,i=floor(x),f=fract(x);f=f*f*(3.-2.*f);float j=floor(y),g=fract(y);g=g*g*(3.-2.*g);return mix(mix(h2(vec2(mod(i,n),j)),h2(vec2(mod(i+1.,n),j)),f),mix(h2(vec2(mod(i,n),j+1.)),h2(vec2(mod(i+1.,n),j+1.)),f),g);}
float st(vec2 q,float l,float r){q.x=max(abs(q.x)-l,0.);return length(q)-r;}
vec3 aco(float l){return mix(vec3(.07,.07,.085),mix(vec3(.50,.51,.56),vec3(.98,.97,.94),S(.55,1.,l)),S(.05,.62,l));}
vec4 correntes(vec2 p,float w){vec2 c=con(p);float C=cel(44.),x=c.x-t/4.8*C,y=c.y;vec4 o=vec4(0.,0.,0.,.30*S(11.,3.,abs(y+3.)));float br=S(.10,.0,abs(fract(c.x/Lp-t/4.8+.5)-.5));
 for(int j=0;j<2;j++){float u=mod(x+C*.5,C)-C*.5;vec2 q=vec2(u,y);if(j==0){float e=st(q,8.,9.2),d=abs(e+2.6)-2.7;float n=clamp(-(e+2.6)/2.7,-1.,1.),an1=atan(q.y,q.x);vec2 N=normalize(vec2(sign(q.x)*max(abs(q.x)-8.,0.),q.y)+.001)*(-n);float l=.42+.42*dot(N,vec2(-.45,.89))+.30*S(.35,.0,abs(n+.35*N.y));vec3 k=aco(l)+vec3(1.,.95,.85)*br*.35;k=mix(k,vec3(.02),S(-1.1,-.2,d)*.85);o=cor(o,k,bp(d));}
  else{float v=mod(x,C)-C*.5;vec2 z=vec2(v,y);float d=st(z,11.5,3.4);float l=.35+.75*S(-3.,2.4,z.y)-.45*S(1.2,3.2,z.y);l*=.62+.38*S(15.,6.,abs(v));vec3 k=aco(l)+vec3(1.,.95,.85)*br*.35;k=mix(k,vec3(.02),S(-1.2,-.3,d)*.85);o=cor(o,k,bp(d));}}
 for(int i=0;i<4;i++){vec2 z=vec2(i<2?-1.:1.,mod(float(i),2.)<.5?1.:-1.),q=p-z*(H-7.);float r=length(q),a=atan(q.y,q.x);float e=r-15.5;vec2 N=q/max(r,.01);float l=.42+.34*dot(N,vec2(-.45,.89))*S(9.,15.,r)+.22*S(1.6,.0,abs(r-13.6))-.22*S(1.5,.0,abs(r-10.6));vec3 k=aco(l);k=mix(k,vec3(.02),S(-1.2,-.3,e)*.85);o=cor(o,k,bp(e));
  float g=abs(mod(a+PI/8.,PI/4.)-PI/8.)*r;float c8=min(max(g-1.7,abs(r-6.)-3.6),r-3.2);o=cor(o,vec3(.03,.03,.04),bp(r-10.));o=cor(o,aco(.50+.40*dot(N,vec2(-.45,.89))),bp(c8));o=cor(o,mix(vec3(.45,.01,.05),vec3(1.,.25,.32),S(3.,-2.,length(q-vec2(-1.,1.2)))),bp(r-2.6));}
 return o;}
vec4 rosa(vec2 q,float R,float g){vec4 o=vec4(0.);q=ro(q,g);for(int i=0;i<5;i++){float f=float(i),k=R*(1.-f*.185),n=f<1.?5.:f<2.?5.:f<3.?4.:3.;vec2 z=q+vec2(sin(f*2.),cos(f*2.))*f*.45;float a=atan(z.y,z.x)+f*1.05,r=length(z);float pt=abs(sin(a*n*.5));float e=r-k*(.86+.17*pow(pt,.55));float l=S(k*.35,k*1.0,r);vec3 c=mix(vec3(.22,.0,.04),vec3(.88,.06,.16),l);c=mix(c,vec3(1.,.52,.54),S(.80,1.02,r/k)*pt*.65);c*=.72+.30*S(-1.,1.,dot(normalize(z+.01),vec2(-.5,.85)));c=mix(c,vec3(.07,.0,.02),S(-1.2,-.2,e)*.8);o=cor(o,c,bp(e));}return o;}
vec4 folha(vec4 o,vec2 q,float l){float h=l*.36*pow(max(0.,sin(PI*clamp(q.x/l,0.,1.))),.75),d=max(abs(q.y)-h,max(-q.x,q.x-l));vec3 c=mix(vec3(.04,.16,.09),vec3(.20,.46,.24),step(0.,q.y)*.6+.4*S(0.,l,q.x));c=mix(c,vec3(.45,.68,.42),S(.9,.2,abs(q.y))*.5);c=mix(c,vec3(.01,.05,.03),S(-1.2,-.2,d)*.85);return cor(o,c,bp(d));}
vec4 roseiral(vec2 p,float w){vec2 c=con(p);float C=cel(62.),s=c.x,y=c.y+2.;vec4 o=vec4(0.,0.,0.,.22*S(12.,2.,abs(y+3.)));float ba=.5*sin(w);
 float F=cel(31.),fu=mod(s,F)-F*.5,id=floor(s/F),sg=mod(id,2.)*2.-1.;vec2 fq=ro(vec2(fu,y*sg-1.),-(.80+.12*sin(w+id)));o=folha(o,fq,16.+5.*h1(id));
 for(int i=0;i<2;i++){float f=float(i),ph=TAU*s/C+f*PI,yy=5.6*sin(ph)+ba,sl=5.6*TAU/C*cos(ph);float th=2.9,d=(abs(y-yy)-th)/sqrt(1.+sl*sl);float T=C/3.,tu=mod(s+f*T*.5,T)-T*.5,td=y-yy,q1=sign(sin(floor((s+f*T*.5)/T)*2.7+.5));float th2=max(abs(tu+td*q1*.35)-(2.7-.33*max(0.,td*q1)),max(-td*q1,td*q1-9.));d=min(d,th2*.9);float l=.5+.5*(y-yy)/th;vec3 k=mix(vec3(.10,.06,.06),vec3(.42,.29,.24),clamp(l,0.,1.));k=mix(k,vec3(.68,.52,.44),S(.65,.9,l)*step(abs(y-yy),th));k=mix(k,vec3(.02,.01,.01),S(-1.1,-.2,d)*.85);o=cor(o,k,bp(d)*(i==1||cos(ph)>-2.?1.:0.));}
 for(int i=0;i<4;i++){float f=float(i);vec2 z=vec2(f<2.?-1.:1.,mod(f,2.)<.5?1.:-1.),q=p-z*(H-7.);float g=f*1.7+.10*sin(w+f);for(int j=0;j<4;j++){float a=float(j)*1.57+.5+f+.06*sin(w+float(j));o=folha(o,ro(q,-a)-vec2(9.,0.),21.);}vec4 r=rosa(q,18.,g);o=r+o*(1.-r.a);}
 vec2 q=p-vec2(0.,H.y-1.);vec4 r=rosa(q-vec2(-15.,-1.),10.5,.4);o=folha(o,ro(q,-2.9)-vec2(20.,0.),18.);o=folha(o,ro(q,-.25)-vec2(20.,0.),18.);o=r+o*(1.-r.a);r=rosa(q-vec2(15.,-1.),10.5,1.9);o=r+o*(1.-r.a);r=rosa(q,14.5,1.1+.08*sin(w));o=r+o*(1.-r.a);
 for(int i=0;i<9;i++){float f=float(i),z=fract(t/4.8+h1(f));vec2 u=p-vec2((h1(f+3.)*2.-1.)*H.x+9.*sin(w+f*2.),mix(H.y,-H.y,z));float d=max(length(u-vec2(2.4,0.)),length(u+vec2(2.4,0.)))-4.6;o=cor(o,mix(vec3(.55,.02,.08),vec3(.95,.20,.28),S(-3.,3.,u.y)),bp(d)*S(0.,.1,z)*S(1.,.85,z)*S(26.,8.,-con(p).y));}
 return o;}
// fogo
// ruído que fecha o laço na vertical: subir k casas em 4,8 s volta ao começo
float vl(vec2 x,float k){vec2 i=floor(x),f=x-i;f=f*f*(3.-2.*f);float a=mod(i.y,k),b=mod(i.y+1.,k);return mix(mix(h2(vec2(i.x,a)),h2(vec2(i.x+1.,a)),f.x),mix(h2(vec2(i.x,b)),h2(vec2(i.x+1.,b)),f.x),f.y);}
// fogo de verdade: um calor que sobe pela borda carbonizada e se rasga em línguas; as cores são degraus, como tinta
float calor(vec2 p,float y,float T){float topo=S(H.y-30.,H.y+3.,p.y),pe=S(-H.y+34.,-H.y,p.y),de=pe*S(-1.,3.,-y),fo=mix(max(y,0.),max(-y,0.),de),sg=p.x>0.?1.:-1.;
 vec2 q=vec2(p.x-sg*(1.-topo)*(1.-pe)*fo*.35,(p.y-(1.-topo)*(1.-pe)*fo*1.5)*mix(1.,.62,topo));
 float a=vl(vec2(q.x*.030+7.,q.y*.020-T*5.),5.);q.x+=(a-.5)*(10.+fo*1.1);
 float b=vl(vec2(q.x*.085,q.y*.030-T*7.),7.),c=vl(vec2(q.x*.20+3.,q.y*.062-T*12.),12.);
 float r=1.-abs(2.*b-1.),f=r*.50+b*.18+c*.32,vi=vl(vec2(q.x*.013+20.,q.y*.010-T*3.),3.);
 float lg=S(.34,.66,vi);float R=mix(mix(5.+27.*lg,31.*(.55+.85*vi),topo),mix(4.+7.*lg,(6.+13.*lg),de),pe);return f*1.30-pow(fo/R,.80)*1.02-max(-y-3.,0.)*.16*(1.-de);}
vec4 chamas(vec2 p,float w){vec2 c=con(p);float y=c.y+4.,T=t/4.8,h=calor(p,y,T);
 float vi=vl(vec2(p.x*.013+20.,p.y*.010-T*3.),3.);vec4 o=luz(vec3(1.,.30,.06)*exp(-abs(y)*.085)*(.05+.30*S(H.y-46.,H.y-4.,p.y)),.5);
 float g=.035;
 o=cor(o,vec3(.36,.02,.09),S(.10-g*.5,.10+g*.5,h));o=cor(o,vec3(.80,.10,.10),S(.17-g*.5,.17+g*.5,h));o=cor(o,vec3(1.,.31,.07),S(.29-g*.5,.29+g*.5,h));o=cor(o,vec3(1.,.71,.18),S(.50-g*.5,.50+g*.5,h));o=cor(o,vec3(1.,.90,.47),S(.70-g*.5,.70+g*.5,h));
 // a borda é madeira queimada: escura, rachada, com a brasa viva por dentro das rachas
 float d=abs(y+.6)-(2.7+1.2*(nv(c.x,9.,3.)-.5)),ra=abs(nv(c.x+y*1.5,13.,y*.30+5.)-.5),vi2=vl(vec2(c.x*.02,-T*4.),4.);vec3 k=mix(vec3(.055,.03,.035),vec3(.20,.12,.10),S(.2,2.4,y+.6)*nv(c.x,5.,8.));k=mix(k,mix(vec3(.85,.16,.05),vec3(1.,.78,.32),vi2),S(.085,.02,ra)*(.55+.45*vi2));o=cor(o,k,bp(d));
 // fagulhas: riscos curtos que sobem em curva e apagam
 for(int i=0;i<16;i++){float f=float(i),z=fract(T*(1.+step(.6,h1(f)))+h1(f+1.)),la=step(.55,h1(f+7.)),s=h1(f+3.)>.5?1.:-1.;vec2 a=mix(vec2((h1(f+4.)*2.-1.)*H.x,H.y-2.+34.*z),vec2(s*(H.x+2.+13.*z),mix(-H.y,H.y,h1(f+5.))+52.*z),la);a.x+=5.*sin(z*7.+f*2.)*z;vec2 u=p-a;u.x-=u.y*.35*cos(z*7.+f*2.);float e=length(u*vec2(1.,.42))-(1.35-.9*z);o=cor(o,mix(vec3(1.,.88,.50),vec3(.95,.25,.08),z),bp(e)*S(1.,.7,z)*S(0.,.08,z));}
 return o;}
vec4 tempestade(vec2 p,float w){vec2 c=con(p);vec3 k=vec3(0.);float T=t/4.8*24.;for(int i=0;i<4;i++){float f=float(i),n=floor(T/(2.+f)),l=fract(T/(2.+f)),e=mod(n,24./(2.+f))+f*31.;float j=(nv(c.x+e*37.,34.,e)-.5)*17.+(nv(c.x+e*11.,11.,e+4.)-.5)*9.+(nv(c.x,4.,e+9.)-.5)*3.;float d=abs(c.y+2.-j)*.75;float ce=h1(e),on=i==0?1.:S(.20,.05,abs(fract(c.x/Lp-ce+.5)-.5));float g=nv(c.x,60.,e+2.);on*=.25+1.1*g*g;on*=1.-.55*l;k+=on*(vec3(.92,.93,1.)*gl(d,.85)*1.5+vec3(.50,.42,1.)*gl(d,3.2)*.55+vec3(.30,.18,.95)*gl(d,12.)*.16);
   float C=Lp/9.,id=floor(c.x/C),u=mod(c.x,C)-C*(.3+.4*h1(id+e));float yy=c.y+2.,ln=8.+18.*h1(id*3.+e),sd=h1(id+e*2.)>.5?1.:-1.,v=yy*sd/ln;if(v>0.&&v<1.&&i<2){float bx=u-yy*(h1(id+e*5.)-.5)*1.4-(ns(vec2(yy*.35,id+e))-.5)*7.;k+=on*(1.-v)*(vec3(.92,.93,1.)*gl(bx,.7*(1.2-v))*1.1+vec3(.45,.36,1.)*gl(bx,3.)*.35);}}
 return luz(k,.62);}
vec4 constela(vec2 p,float w){vec2 c=con(p);float C=cel(50.),n=floor(Lp/C+.5);vec3 k=vec3(0.);float ne=nv(c.x+20.*sin(w),70.,c.y*.05+3.);k+=mix(vec3(.16,.12,.75),vec3(.62,.16,.70),nv(c.x,90.,7.))*exp(-abs(c.y+2.)*.10)*S(.2,.8,ne)*.95*(1.-cl);
 float id=floor(c.x/C);for(int i=-1;i<2;i++){float a=mod(id+float(i)+n,n),b=mod(a+1.,n);vec2 A=vec2((id+float(i)+.5+.55*(h1(a)-.5))*C,(h1(a+40.)-.5)*22.-2.+1.5*sin(w+a)),B=vec2((id+float(i)+1.5+.55*(h1(b)-.5))*C,(h1(b+40.)-.5)*22.-2.+1.5*sin(w+b)),q=c;float ld=sg2(q,A,B);float pu=S(.10,.0,abs(fract((id+float(i))/n-t/4.8+.5)-.5));k+=vec3(.62,.70,1.)*gl(ld,.55)*(.42+1.2*pu);float s=.55+.45*sin(w*(1.+floor(2.*h1(a)))+a*2.);k+=vec3(.92,.94,1.)*(estr((q-A)/60.,.28+.22*h1(a+9.))*(.7+.6*s)+gl(length(q-A),1.7)*1.4);}
 for(int i=0;i<2;i++){float f=float(i),G=cel(9.+f*4.),z=floor(c.x/G),nn=floor(Lp/G+.5);z=mod(z,nn);vec2 u=vec2(mod(c.x,G)-G*(.2+.6*h1(z+f*50.)),c.y+2.-(h1(z+70.+f)-.5)*34.);k+=vec3(.80,.82,1.)*gl(length(u),.75)*(.35+.65*abs(sin(w*.5*2.+z*1.7)))*.9;}
 if(cl>.5){float m=max(k.r,max(k.g,k.b)),a=S(.28,.62,m);vec3 c=mix(vec3(.46,.22,.86),vec3(.20,.06,.50),S(.6,1.3,m));vec4 o=luz(mix(vec3(.16,.12,.75),vec3(.62,.16,.70),nv(c.x*0.+con(p).x,90.,7.))*exp(-abs(con(p).y+2.)*.10)*S(.2,.8,ne)*.34,.7);return cor(o,c,a);}
 return luz(k,.70);}
float liqb(vec2 p,float w){vec2 c=con(p);float up=S(-H.y*.2,H.y,p.y),d=abs(c.y+1.)-(2.2+up*4.+4.5*nv(c.x+14.*sin(w),46.,2.)*(.35+up)+1.5*sin(c.x*.09+w*2.)*up);
 float G=H.x*2./9.;for(int i=0;i<9;i++){float f=float(i),x=-H.x+G*(f+.5+.55*(h1(f)-.5)),q=fract(t/4.8+h1(f+2.)),l=(7.+27.*h1(f+5.))*(.80+.20*sin(w+f*2.)),z=2.6+2.5*h1(f+7.);vec2 u=p-vec2(x,H.y-3.);float y=clamp(-u.y/l,0.,1.);d=sm(d,length(u+vec2(0.,l*y))-z*(1.2-.6*S(0.,.5,y)+.65*S(.6,1.,y)),6.);float qq=S(.3,1.,q);if(h1(f+11.)>.45&&q>.3)d=min(d,length((u+vec2(0.,l+58.*qq*qq))*vec2(1.,.8))-z*.85*S(1.,.85,q));}
 for(int i=0;i<2;i++)for(int j=0;j<3;j++){float f=float(j)+float(i)*7.,sx=i==0?-1.:1.,q=fract(t/4.8+h1(f+20.)),y0=H.y*(1.-1.75*q);vec2 u=p-vec2(sx*(H.x-1.),y0);float al=min(38.,max(H.y-2.-y0,1.)),tl=clamp(u.y/al,0.,1.);d=sm(d,length(u-vec2(0.,al*tl))-mix(5.4,2.2,tl)*S(0.,.1,q)*S(1.,.9,q),4.);}return d;}
vec4 carmesim(vec2 p,float w){float d=liqb(p,w);vec4 o=luz(vec3(1.,.05,.10)*exp(-max(d,0.)*.13)*.36,.45);if(d<1.5){vec2 e=vec2(.9,0.),n=vec2(liqb(p+e,w)-d,liqb(p+e.yx,w)-d)/.9;float k=clamp(-d/5.,0.,1.);vec3 N=normalize(vec3(n*(1.-k)*1.15,sqrt(1.-pow(1.-k,2.))+.12));float df=dot(N,normalize(vec3(-.45,.75,.55)));vec3 c=mix(vec3(.20,.0,.03),vec3(.74,.02,.08),S(-.2,.6,df));c=mix(c,vec3(1.,.18,.20),S(.55,.95,df)*.8);c=mix(c,vec3(1.,.93,.90),S(.94,.965,dot(N,normalize(vec3(-.40,.74,.62))))*S(1.,2.,-d));c+=vec3(.7,.05,.08)*S(.1,.6,dot(N,normalize(vec3(.4,-.8,.2))))*.6;c=mix(c,vec3(.10,.0,.02),S(-1.2,-.2,d)*.85);o=cor(o,c,bp(d));}return o;}
vec4 arcos(vec2 p,float w){vec2 c=con(p);bool hz=abs(p.y)-H.y>abs(p.x)-H.x;float ld=2.*((hz?H.x:H.y)-20.),e0=(hz?p.x:p.y)+ld*.5,C=ld/floor(ld/25.+.5),id=floor(e0/C),u=mod(e0,C)-C*.5,y=c.y+7.,forac=max(-e0,e0-ld);vec4 o=luz(vec3(1.,.55,.18)*exp(-abs(y-6.)*.10)*.30,.4);float an1=length(vec2(abs(u)+7.5,max(y-6.,0.)))-(C*.5+7.5);float corpo=max(y<6.?-99.:an1,-y-3.);corpo=max(corpo,y-22.);corpo=max(corpo,forac);
 float fa=S(.13,.0,abs(fract(c.x/Lp-t/4.8+.5)-.5));float in1=max(length(vec2(abs(u)+7.5,max(y-6.,0.)))-(C*.5+5.),1.5-y);float mu=abs(u)-.75;float tri=length(vec2(u,y-8.5))-2.7;float vi=max(in1,-max(min(mu,99.),y-6.5));vi=max(vi,-(abs(tri)-.6));
 if(corpo<1.5){vec3 g=mod(id,2.)<.5?vec3(.80,.05,.10):vec3(.24,.12,.52);g*=.45+.75*ns(vec2(u*.35+id*9.,y*.4))+1.6*fa;g=mix(g,vec3(1.,.72,.30)*(.7+fa),bp(tri+.7));float l=.42+.30*S(-3.,14.,y)+.28*S(1.6,.0,abs(in1-1.));vec3 k=mix(vec3(.20,.12,.06),vec3(.93,.75,.46),l)+vec3(1.,.8,.45)*fa*.45;k=mix(k,vec3(1.,.93,.76),S(.9,.2,abs(y+1.2)));vec3 z=mix(k,g,bp(vi));z=mix(z,vec3(.05,.02,.02),S(.9,.2,abs(vi))*.55);z=mix(z,vec3(.05,.02,.02),S(-1.2,-.2,corpo)*.8);o=cor(o,z,bp(corpo));}
 {float fx=abs(y-1.)-4.;vec3 k=mix(vec3(.45,.29,.14),vec3(1.,.90,.66),S(4.,0.,abs(y-2.)));k=mix(k,vec3(.05,.02,.02),S(-1.2,-.2,fx)*.8);if(forac>-1.)o=cor(o,k,bp(fx));}
 float v=mod(e0+C*.5,C)-C*.5;float fi=forac>1.?9.:(abs(v)/2.3+abs(y-17.)/8.-1.)*2.2;fi=min(fi,length(vec2(v,y-11.))-2.1);o=cor(o,mix(vec3(.50,.32,.15),vec3(1.,.90,.66),step(v,0.)),bp(fi));
 for(int i=0;i<4;i++){float f=float(i);vec2 z=vec2(f<2.?-1.:1.,mod(f,2.)<.5?1.:-1.),q=p-z*(H-2.);float r=length(q),a=atan(q.y,q.x),lu=.5+.5*dot(q/max(r,.01),vec2(-.45,.89));vec3 ou=mix(vec3(.40,.25,.11),vec3(1.,.90,.66),lu);
  vec2 aq=abs(q);float ra=min((aq.x/3.8+aq.y/25.-1.)*3.6,(aq.x/25.+aq.y/3.8-1.)*3.6);o=cor(o,mix(ou,vec3(.05,.02,.02),S(-1.2,-.2,ra)*.8),bp(ra));
  float s8=mod(a+PI/8.,PI/4.)-PI/8.;vec2 b=vec2(cos(s8),sin(s8))*r;float pe=length(b-vec2(12.,0.))-5.6,di=min(r-13.5,pe);o=cor(o,mix(ou,vec3(.05,.02,.02),S(-1.2,-.2,di)*.8),bp(di));
  float g8=mod(floor((a+PI/8.)/(PI/4.)),2.);vec3 vd=(g8<.5?vec3(.80,.05,.10):vec3(.30,.15,.62))*(.75+.35*sin(w+f*1.6+a*2.));o=cor(o,vd,bp(max(length(b-vec2(12.,0.))-3.7,7.6-b.x)));
  o=cor(o,mix(vec3(.62,.02,.08)*(1.+.35*sin(w+f*1.6)),vec3(1.,.55,.55),S(5.,-1.,length(q-vec2(-1.8,2.)))),bp(r-5.2));o=cor(o,vec3(.05,.02,.02),S(.9,.2,abs(r-5.4))*.75);o=cor(o,vec3(1.,.92,.88),bp(length(q-vec2(-1.8,2.))-1.2));}
 return o;}
vec4 codigo(vec2 p,float w){vec2 c=con(p);float s=c.x,y=c.y;vec3 k=vec3(0.),A=vec3(.35,.85,1.),B=vec3(1.,.25,.42);float T=t/4.8;
 k+=A*(gl(y+1.,.6)*.75+gl(y+1.,5.)*.12);float C=cel(6.),id=floor(s/C),u=mod(s,C)-C*.5,big=step(mod(id,5.),.5);float tk=S(.9,.3,abs(u))*step(y,-4.)*step(-7.-5.*big,y);float ru=S(.16,.0,abs(fract(s/Lp-T+.5)-.5))+S(.16,.0,abs(fract(s/Lp+T+.0)-.5));k+=A*tk*(.35+1.1*ru);
 float D=cel(9.),n=floor(Lp/D+.5);for(int i=0;i<2;i++){float f=float(i),z=floor(s/D),m=mod(z+floor(T*n/8.*(i==0?1.:-1.)+.5),n);float h=h1(m+f*90.),v=mod(s,D);float bl=step(.52,h)*step(1.,v)*step(v,D-.5)*step(3.+f*6.,y)*step(y,7.+f*6.);k+=mix(A,B,step(.93,h))*bl*(.35+.75*h1(m+7.))*1.1;}
 float g=fract(s/Lp-T);k+=vec3(.9,.98,1.)*gl(y+1.,1.5)*S(.12,.02,1.-g)*S(.0,.02,1.-g)*1.8;g=fract(s/Lp-T+.5);k+=vec3(.9,.98,1.)*gl(y+1.,1.5)*S(.12,.02,1.-g)*S(.0,.02,1.-g)*1.8;
 vec2 q=abs(p)-H;float co=min(max(abs(q.x-9.)-1.1,abs(q.y+9.)-19.),max(abs(q.y-9.)-1.1,abs(q.x+9.)-19.));k+=vec3(.75,.95,1.)*(bp(co)*1.3+gl(max(co,0.),2.5)*.25);
 return luz(k,.66);}
`.replace('vec4 constela(', 'float sg2(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}\nvec4 constela(') + FS.slice(FS.indexOf('float sm(float a'), FS.indexOf('float liq(vec2 p')) .replace(/^/, '\n');
// sm() precisa vir antes de carmesim
const FBF = (() => { const f = FB.slice(FB.indexOf('float sm(float a')); return FB.replace(f, '').replace('float liqb(', f + 'float liqb(') })();
// pinta a borda k em x: escala = px do aparelho por px do cartão; fora = sobra em volta; dentro = quanto a linha entra
const GB = (() => { const c = document.createElement('canvas'), g = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false }), P = [];
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  const faz = k => { const pr = g.createProgram(); for (const [ty, s] of [[g.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}'], [g.FRAGMENT_SHADER, ENXUGA(FBF + (k > 7 ? window.FB2 : ''), `uniform vec2 V;void main(){H=M;Lp=1.;vec4 o=${BORDAS[k][1]}(v*V,TAU*t/4.8);o=clamp(o,0.,1.);vec2 e=V-abs(v*V);o*=S(0.,11.,min(e.x,e.y));gl_FragColor=o;}`)]]) { const h = g.createShader(ty); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) window.ERRO = (window.ERRO || '') + BORDAS[k][1] + ': ' + g.getShaderInfoLog(h); g.attachShader(pr, h) }
    g.bindAttribLocation(pr, 0, 'a'); g.linkProgram(pr); const u = n => g.getUniformLocation(pr, n); return { pr, T: u('t'), C: u('cl'), M: u('M'), V: u('V') } };
  return (x, k, t, esc, fora, dentro) => { const W = x.canvas.width, A = x.canvas.height; if (c.width !== W || c.height !== A) { c.width = W; c.height = A } g.viewport(0, 0, W, A); const q = P[k] ||= faz(k); g.useProgram(q.pr); g.uniform1f(q.T, t); g.uniform1f(q.C, document.documentElement.classList.contains('claro') ? 1 : 0); g.uniform2f(q.V, W / esc / 2, A / esc / 2); g.uniform2f(q.M, W / esc / 2 - fora - dentro, A / esc / 2 - fora - dentro); g.drawArrays(g.TRIANGLES, 0, 3); x.clearRect(0, 0, W, A); x.drawImage(c, 0, 0) } })();
