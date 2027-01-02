// Segunda leva de bordas do cartão, para fechar os combos. Mesmas regras de bordas.js.
BORDAS.push(['Torre da Companhia', 'torreb'], ['Veneno', 'peconha'], ['Cristal', 'cristalb'], ['Estilhaços', 'estilha'], ['Relógio', 'relogio'], ['Almas', 'almas'], ['Escamas', 'escamas'], ['Eclipse', 'eclipseb']);
window.FB2 = `
vec3 lin(vec3 c,float d){return mix(c,vec3(.02,.015,.03),S(-1.2,-.2,d)*.85);}
float cx(vec2 q,vec2 b){q=abs(q)-b;return max(q.x,q.y);}
float los(vec2 q,float a,float b){q=abs(q);return (q.x/a+q.y/b-1.)*a*b/sqrt(a*a+b*b);}
vec2 cant(int i){return vec2(i<2?-1.:1.,i==0||i==2?1.:-1.);}
vec3 lat(float l){return mix(vec3(.16,.09,.04),mix(vec3(.78,.55,.24),vec3(1.,.93,.70),S(.55,1.,l)),S(.05,.65,l));}
// Torre: trilho duplo azul com pedras claras, estrelas-lâmina nos cantos e a chave no alto
vec4 torreb(vec2 p,float w){vec2 c=con(p);float s=c.x,y=c.y;float br=S(.09,.0,abs(fract(s/Lp-t/4.8+.5)-.5))+S(.09,.0,abs(fract(s/Lp-t/4.8)-.5));vec4 o=luz(vec3(.20,.48,1.)*exp(-abs(y+2.)*.10)*(.45+.6*br),.5);
 float d=abs(y+2.)-7.5;vec3 k=mix(vec3(.05,.09,.22),vec3(.16,.26,.52),S(-9.,5.,y));o=cor(o,lin(k,d),bp(d));
 for(int i=0;i<2;i++){float yy=i==0?4.2:-8.2,e=abs(y-yy)-1.2;o=cor(o,mix(vec3(.45,.58,.82),vec3(.96,.98,1.),S(-1.,1.,y-yy)),bp(e));}
 float C=cel(34.),u=mod(s,C)-C*.5;float e=max(abs(y+2.)-3.2,abs(u)-8.5+abs(y+2.)*.6);float fc=step(0.,y+2.)*.5+.25+.25*step(0.,u);vec3 z=mix(vec3(.42,.55,.82),vec3(.95,.98,1.),fc)+vec3(.3,.5,.9)*br;o=cor(o,lin(z,e+.3),bp(e));
 float v=mod(s+C*.5,C)-C*.5;e=los(vec2(v,y+2.),3.,3.4);o=cor(o,vec3(.45,.72,1.)*(.7+.9*br)+.05,bp(e));
 for(int i=0;i<4;i++){vec2 q=p-cant(i)*(H-6.);vec2 g=ro(q,PI*.25);o+=luz(vec3(.30,.58,1.)*exp(-length(q)*.09)*(.7+.35*sin(w+float(i)*1.6)),.5)*(1.-o.a);
  e=los(g,13.,13.);float l=.5+.5*sign(g.x*g.y);o=cor(o,lin(mix(vec3(.12,.20,.44),vec3(.38,.54,.88),l),e),bp(e));
  e=min(los(q,24.,5.4),los(q,5.4,24.));l=step(0.,abs(q.x)>abs(q.y)?q.y*sign(q.x):-q.x*sign(q.y));o=cor(o,lin(mix(vec3(.42,.55,.80),vec3(.98,.99,1.),l),e),bp(e));o=cor(o,vec3(.03,.06,.16),bp(length(q)-4.6));o=cor(o,mix(vec3(.10,.34,.95),vec3(.85,.95,1.),S(3.,-2.,length(q-vec2(-1.,1.1)))),bp(length(q)-3.3));}
 // a chave deitada, no alto
 vec2 q=p-vec2(0.,H.y+1.);e=los(q,40.,11.);o=cor(o,lin(mix(vec3(.08,.14,.34),vec3(.22,.35,.68),S(-9.,9.,q.y)),e),bp(e));e=abs(e+2.6)-.7;o=cor(o,vec3(.80,.89,1.),bp(e));
 float a=atan(q.y,q.x+14.),r=length(q+vec2(14.,0.));e=abs(r-5.6-.9*cos(a*4.))-1.7;e=min(e,cx(q-vec2(3.,0.),vec2(13.,1.6)));e=min(e,cx(q-vec2(-6.,0.),vec2(1.3,3.2)));e=min(e,cx(q-vec2(12.5,-3.4),vec2(1.5,3.6)));e=min(e,cx(q-vec2(8.,-2.8),vec2(1.3,2.8)));
 o=cor(o,vec3(.02,.04,.12),bp(e-1.2));float gl1=S(5.,0.,abs(q.x-mix(-60.,60.,fract(t/4.8*2.))));o=cor(o,mix(vec3(.62,.74,.95),vec3(1.),S(-2.,3.,q.y))+gl1,bp(e));o=cor(o,vec3(.18,.45,1.),bp(r-2.));return o;}
// Veneno: caldo que ferve, bolhas que crescem no contorno e estouram
float cald(vec2 c,float w){float y=c.y+2.;float d=abs(y)-(3.6+3.2*nv(c.x+10.*sin(w),30.,2.)+1.6*sin(c.x*TAU/cel(56.)+w));
 for(int j=0;j<2;j++){float J=float(j),C=cel(j==0?33.:19.),n=floor(Lp/C+.5),id=floor(c.x/C);for(int i=-1;i<2;i++){float a=mod(id+float(i)+n,n),h=h1(a+J*40.),q=fract(t/4.8*(1.+J)+h);float R=(j==0?9.:5.)*(.65+.6*h1(a+9.+J))*S(0.,.75,q)*S(1.,.985,q);vec2 z=vec2(c.x-(id+float(i)+.5+.5*(h1(a+5.)-.5))*C,y-(h1(a+21.)-.35)*8.);if(R>.4)d=sm(d,length(z)-R,3.);}}return d;}
vec4 peconha(vec2 p,float w){vec2 c=con(p);float d=cald(c,w);vec4 o=luz(vec3(.35,1.,.10)*exp(-max(d,0.)*.11)*.42,.45);
 // vapor que sobe
 float ne=fb(vec2(p.x*.045,p.y*.045)+vec2(cos(w),sin(w)-2.)*.55);o+=luz(vec3(.22,.62,.10)*S(.42,.80,ne)*S(26.,4.,c.y)*S(-14.,2.,c.y)*.75,.5)*(1.-o.a);
 if(d<1.5){vec2 e=vec2(.9,0.),n=vec2(cald(c+e,w)-d,cald(c+e.yx,w)-d)/.9;float k=clamp(-d/6.,0.,1.);vec3 N=normalize(vec3(n*(1.-k)*1.2,sqrt(1.-pow(1.-k,2.))+.10));float up=dot(N,normalize(vec3(-.35,.75,.55)));vec3 z=mix(vec3(.03,.14,.03),vec3(.22,.66,.08),S(-.2,.6,up));z=mix(z,vec3(.72,1.,.22),S(.55,.95,up)*.85);z=mix(z,vec3(1.,1.,.86),S(.945,.97,up)*S(1.,2.2,-d));z=mix(z,vec3(.02,.07,.02),S(-1.2,-.2,d)*.85);o=cor(o,z,bp(d));}
 for(int i=0;i<10;i++){float f=float(i),q=fract(t/4.8+h1(f+3.));vec2 b=vec2((h1(f+8.)*2.-1.)*H.x+5.*sin(w+f*2.),H.y+4.+20.*q);if(h1(f+1.)>.55)b=vec2(sign(h1(f+30.)-.5)*(H.x+8.+3.*sin(w+f)),mix(-H.y,H.y,h1(f+12.))+38.*q);float R=2.+2.4*h1(f+6.),e=abs(length(p-b)-R)-.55;float al=S(0.,.1,q)*S(1.,.9,q);o=cor(o,vec3(.62,1.,.25),bp(e)*al);o=cor(o,vec3(.95,1.,.8),bp(length(p-b-vec2(-.35,.4)*R)-.8)*al);}
 return o;}
// Cristal: agulhas de rubi que nascem do contorno, maiores nos cantos
vec4 cristalb(vec2 p,float w){vec2 c=con(p);float s=c.x,y=c.y+7.;vec4 o=luz(vec3(1.,.06,.18)*exp(-abs(y-6.)*.10)*(.40+.10*sin(w)),.45);vec2 ab=abs(p)-H;float qn=S(-70.,6.,ab.x+ab.y+20.-abs(ab.x-ab.y)*.35);
 for(int j=0;j<3;j++){float J=float(j),C=cel(j==0?34.:j==1?25.:15.),n=floor(Lp/C+.5),id=floor(s/C);
  for(int i=-1;i<2;i++){float a=mod(id+float(i)+n,n),h=h1(a+J*60.),L=(j==0?21.+10.*h:j==1?14.+9.*h:7.+5.*h)*(.78+.38*qn),W=(j==0?8.6:j==1?6.6:4.2)*(.8+.4*h1(a+7.));float in1=(h1(a+13.+J)-.5)*.75;vec2 q=ro(vec2(s-(id+float(i)+.5)*C,y),in1);float cp=L*.62;float hw=W*mix(.72,1.,S(0.,cp,q.y))*(q.y>cp?1.-(q.y-cp)/(L-cp):1.);float d=max(abs(q.x)-hw,max(-q.y,q.y-L))*.92;
   if(d<1.){float m=q.x/W,f=m<-.28?.95:m<.30?.55:.16;if(q.y>cp)f=m<0.?1.12-.3*step(-.18*(1.-(q.y-cp)/(L-cp)),m):.36;vec3 k=mix(vec3(.16,.0,.05),vec3(.80,.03,.15),S(.0,.6,f));k=mix(k,vec3(1.,.50,.56),S(.6,1.1,f));k+=vec3(.55,.05,.10)*S(9.,0.,q.y)*.5;float tw=pow(max(0.,sin(w+h*6.28+J)),14.);k+=vec3(1.,.75,.78)*tw*.55*step(m,-.28);k=mix(k,vec3(1.,.82,.84),S(.55,.1,abs(m+.28)*W)*.55*step(d,-1.));k=mix(k,vec3(.10,.0,.03),S(-1.2,-.2,d)*.85);o=cor(o,k*(.74+.13*J),bp(d));}}}
 float e=abs(y-.5)-2.1;o=cor(o,lin(mix(vec3(.24,.05,.09),vec3(1.,.74,.70),S(-1.,2.,y)),e),bp(e));
 for(int i=0;i<8;i++){float f=float(i),q=pow(max(0.,sin(w+f*2.4)),12.);vec2 b=cant(int(mod(f,4.)))*(H-1.)+(vec2(h1(f),h1(f+4.))-.5)*34.;o+=luz(vec3(1.,.82,.85)*estr((p-b)/60.,.22)*q*1.3,.8);}
 return o;}
// Estilhaços: cacos de espelho soltos, cada um com o seu reflexo e a beira furta-cor
vec3 pris(float h){return clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);}
vec4 estilha(vec2 p,float w){vec2 c=con(p);float s=c.x,y=c.y+1.;vec4 o=vec4(0.);o+=luz(vec3(.75,.85,1.)*gl(y+4.,.6)*.55,.5);
 for(int j=0;j<2;j++){float J=float(j),C=cel(j==0?23.:38.),n=floor(Lp/C+.5),id=floor(s/C);
  for(int i=-1;i<2;i++){float a=mod(id+float(i)+n,n),h=h1(a+J*70.),z=(j==0?6.6:12.5)*(.75+.5*h1(a+4.+J));float yc=j==0?(h1(a+31.)-.35)*24.:j==1?(h1(a+32.)-.5)*9.:-1.+(h-.5)*5.;yc+=1.6*sin(w+a*2.);yc=max(yc,z*1.05-9.);float sc=(id+float(i)+.5+.35*(h1(a+2.)-.5))*C,hc=PI*11.;vec2 ac=H-22.;sc=mod(sc,Lp);if(j>0){float k1=2.*ac.x+hc*.5,k2=k1+2.*ac.y+hc,mi=min(min(abs(sc-k1),abs(sc-k2)),min(abs(sc-k1-Lp*.5),abs(sc-k2-Lp*.5)));if(mi<hc*.5+z*.6)continue;}vec2 q=ro(vec2(mod(s-sc+Lp*.5,Lp)-Lp*.5,y-yc),h*6.28+.16*sin(w+a));
   float d=-99.;for(int g=0;g<4;g++){float G=float(g),b=G*1.571+(h1(a+G*3.+J)-.5)*1.1;d=max(d,dot(q,dr(b))-z*(.50+.48*h1(a+G*7.+11.+J)));}
   if(d<1.2){float l=.40+.35*h1(a+17.)+.45*S(-.25,.25,sin(dot(q,vec2(.23,.35))+h*9.+w));vec3 k=mix(vec3(.13,.16,.25),vec3(.74,.82,.93),clamp(l,0.,1.));float be=S(-2.8,-1.2,d);k=mix(k,mix(vec3(1.),pris(fract(atan(q.y,q.x)/TAU+h+t/4.8)),.26)*1.02,be*.85);float fl=pow(max(0.,sin(w+a*2.7)),18.);k+=fl*.7;k=mix(k,vec3(.06,.07,.12),S(-1.5,-.4,d)*.95);o=cor(o,k,bp(d));}}}
 for(int i=0;i<12;i++){float f=float(i),k1=mod(f,3.),z=k1<.5?13.:k1<1.5?8.:6.,h=h1(f+61.);vec2 e=cant(int(floor(f/3.)));vec2 q=p-e*(H+(k1<.5?3.:2.))-e*(k1<.5?vec2(0.):k1<1.5?vec2(-19.,1.):vec2(2.,-20.))-1.4*vec2(cos(w+f),sin(w+f));q=ro(q,h*6.28+.14*sin(w+f));float d=-99.;for(int g=0;g<4;g++){float G=float(g),b=G*1.571+(h1(f*5.+G*3.)-.5)*1.1;d=max(d,dot(q,dr(b))-z*(.45+.70*h1(f*3.+G*7.+11.)));}
  if(d<1.2){float l=.40+.35*h1(f+17.)+.45*S(-.25,.25,sin(dot(q,vec2(.23,.35))+h*9.+w));vec3 k=mix(vec3(.13,.16,.25),vec3(.74,.82,.93),clamp(l,0.,1.));k=mix(k,mix(vec3(1.),pris(fract(atan(q.y,q.x)/TAU+h+t/4.8)),.26)*1.02,S(-2.8,-1.2,d)*.85);k=mix(k,vec3(.06,.07,.12),S(-1.5,-.4,d)*.95);o=cor(o,k,bp(d));}}
 for(int i=0;i<8;i++){float f=float(i),q=pow(max(0.,sin(w+f*1.9)),14.);vec2 b=vec2((h1(f)*2.-1.)*H.x,sign(h1(f+2.)-.5)*H.y);if(mod(f,2.)>.5)b=vec2(sign(h1(f+5.)-.5)*H.x,(h1(f+7.)*2.-1.)*H.y);o+=luz(vec3(.95,.97,1.)*estr((p-b)/60.,.26)*q*1.4,.8);}
 return o;}
// Relógio: trilho com os minutos, engrenagens que casam nos cantos e o mostrador no alto
float eng(vec2 q,float R,float N,float g){float r=length(q),a=atan(q.y,q.x)-g,u=abs(mod(a+PI/N,TAU/N)-PI/N)*r;return min(r-R+2.4,max(u-(R*PI/N*.52),abs(r-R+1.)-2.4));}
vec4 roda(vec4 o,vec2 q,float R,float N,float g,float esc){float r=length(q),e=eng(q,R,N,g),a=atan(q.y,q.x)-g;float ra=abs(mod(a+TAU/N,TAU/N*2.)-TAU/N)*r;float furo=max(max(R*.30-r,r-R*.64),1.5-ra+.0);e=max(e,-furo-0.);vec2 nn=q/max(r,.01);float l=.46+.36*dot(nn,vec2(-.45,.89))+.28*S(1.4,0.,abs(r-R*.78))-.2*S(1.2,0.,abs(r-R*.70));o=cor(o,vec3(0.),bp(length(q-vec2(1.2,-1.8))-R+1.)*.35);o=cor(o,lin(lat(l)*esc,e),bp(e));e=r-R*.17;return cor(o,lin(mix(vec3(.5,.02,.06),vec3(1.,.4,.42),S(1.5,-1.5,length(q-vec2(-.6,.8)))),e),bp(e));}
vec4 relogio(vec2 p,float w){vec2 c=con(p);float s=c.x,y=c.y+2.;vec4 o=luz(vec3(1.,.62,.18)*exp(-abs(y)*.10)*.34,.45);float d=abs(y)-6.5;o=cor(o,lin(mix(vec3(.10,.065,.05),vec3(.20,.13,.09),S(-6.,6.,y)),d),bp(d));for(int i=0;i<2;i++){float yy=i==0?5.4:-5.4,e=abs(y-yy)-1.5;o=cor(o,lin(lat(.55+.35*(y-yy)),e),bp(e));}
 float C=cel(8.),id=floor(s/C),u=mod(s,C)-C*.5,big=step(mod(id,5.),.5),n=floor(Lp/C+.5),pos=floor(t/4.8*n),br=S(14.,0.,mod(pos-id+n,n));float e=max(abs(u)-(.65+.55*big),max(abs(y)-(1.9+1.5*big),-9.));o=cor(o,mix(vec3(.80,.60,.30),vec3(1.,.96,.78),max(big*.5,br))+br*.4,bp(e));
 for(int i=0;i<4;i++){vec2 z=cant(i),q=p-z*(H-9.);float f=float(i),g=w/14.*(i==0||i==3?1.:-1.)*2.;o=roda(o,q-z*vec2(-21.,7.),9.,8.,-g*14./8.+.39,.80);o=roda(o,q-z*vec2(7.,-21.),9.,8.,-g*14./8.+.2,.80);o=roda(o,q,17.,14.,g,1.);}
 vec2 q=p-vec2(0.,H.y-1.);float r=length(q),a=atan(q.y,q.x);o=roda(o,q+vec2(21.,2.),8.,8.,w/4.,.8);o=roda(o,q-vec2(21.,-2.),8.,8.,-w/4.,.8);e=r-18.;o=cor(o,lin(lat(.5+.42*dot(q/max(r,.01),vec2(-.45,.89))),e),bp(e));o=cor(o,mix(vec3(.96,.91,.79),vec3(.78,.68,.50),S(4.,15.,r)),bp(r-14.4));o=cor(o,vec3(.12,.07,.05),S(.8,.1,abs(r-14.4))*.8);
 float m=mod(a+PI/12.,PI/6.)-PI/12.,m3=mod(a+PI/4.,PI/2.)-PI/4.;e=max(abs(m*r)-.55,abs(r-12.)-1.3);e=min(e,max(abs(m3*r)-.95,abs(r-11.4)-2.));o=cor(o,vec3(.16,.09,.07),bp(e));
 vec2 h=ro(q,-(PI*.5-w));e=max(abs(h.y)-1.15*S(12.5,3.,h.x),max(-h.x-3.,h.x-11.5));vec2 h2_=ro(q,-(PI*.30));e=min(e,max(abs(h2_.y)-1.7*S(9.,2.,h2_.x),max(-h2_.x-2.5,h2_.x-7.5)));o=cor(o,vec3(.13,.05,.06),bp(e));o=cor(o,vec3(.72,.04,.10),bp(r-1.9));
 return o;}
// Almas: fogo-fátuo que corre pelo contorno, com rostos na ponta
vec4 almas(vec2 p,float w){vec2 c=con(p);float s=c.x,y=c.y+2.;vec3 k=vec3(0.);float n1=nv(s-t/4.8*floor(Lp/42.+.5)*0.+16.*sin(w),42.,y*.10+3.),n2=nv(s+12.*cos(w),19.,y*.16+9.);k+=vec3(.10,.72,.70)*exp(-abs(y+(n1-.5)*16.)*.16)*(.35+.8*n2)*.85+vec3(.45,1.,.92)*gl(y+(n1-.5)*16.,1.3)*(.25+.6*n2);vec4 o=luz(k,.55);
 float C=cel(96.),x=s-t/4.8*C,n=floor(Lp/C+.5);
 for(int i=-1;i<2;i++){float id=floor(x/C)+float(i),a=mod(id+floor(mod(0.,1.))+n,n),v=0.;vec2 q=vec2(x-(id+.62)*C,y-2.5*sin(w*2.+id*2.1)*0.-1.);float T=clamp(-q.x/66.,0.,1.);float on=sin(q.x*.11+w*2.)*7.*T;float wd=mix(9.2,.0,pow(T,.75));float d=q.x>0.?length(q)-9.2:abs(q.y-on)-wd;d=max(d,-q.x-66.);
  float t2=sin(q.x*.17-w*2.+2.)*9.*T;d=sm(d,q.x>0.?99.:max(abs(q.y-t2)-5.*(1.-T*1.35),-q.x-50.),3.);
  if(d<9.){o+=luz(vec3(.20,.95,.85)*exp(-max(d,0.)*.28)*.55,.5)*(1.-o.a);float m=bp(d)*mix(1.,.25,T);vec3 z=mix(vec3(.05,.36,.42),vec3(.45,.95,.88),S(0.,-5.,d));z=mix(z,vec3(.94,1.,.98),S(-3.,-8.,d+T*5.));z=mix(z,vec3(.02,.17,.22),S(-1.2,-.2,d)*.7);
   vec2 f=q-vec2(1.5,0.);vec2 e=vec2(abs(f.x-.8)-3.,f.y-1.6);if(p.y<0.)e.y=-f.y-1.6+0.;vec2 g=f;if(p.y<0.)g.y=-g.y;bool la=abs(p.x)-H.x>abs(p.y)-H.y;if(la){g=vec2(f.y*(p.x>0.?1.:-1.),0.);g=vec2(p.x>0.?f.y:-f.y,p.x>0.?-f.x:f.x);e=vec2(abs(g.x)-3.,g.y-1.6);}else e=vec2(abs((p.y>0.?f.x:-f.x))-3.,g.y-1.6);
   float ro2=min(length(ro(e,.25)*vec2(1.,.72))-1.65,length((g-vec2(0.,-3.6))*vec2(1.,.62))-1.5);z=mix(z,vec3(.01,.10,.14),bp(ro2));o=cor(o,z,m);}}
 for(int i=0;i<14;i++){float f=float(i),q=fract(t/4.8+h1(f+2.));vec2 b=vec2((h1(f+8.)*2.-1.)*H.x+5.*sin(w+f*2.),H.y+4.+20.*q);if(h1(f+1.)>.5)b=vec2(sign(h1(f+30.)-.5)*(H.x+7.+4.*sin(w+f)),mix(-H.y,H.y,h1(f+12.))+40.*q);o+=luz(vec3(.45,1.,.92)*gl(length(p-b),1.2)*sin(PI*q)*1.3,.7)*(1.-o.a);}
 return o;}
// Escamas: o corpo da serpente dá a volta no cartão; a cabeça descansa no alto e morde a cauda
vec4 escamas(vec2 p,float w){vec2 c=con(p);float s=c.x,y=c.y+1.;vec4 o=luz(vec3(.95,.68,.28)*exp(-abs(y)*.09)*.28,.4);float hx=(H.x-42.)+(H.x-22.)+27.;float s0=mod(s-hx+Lp,Lp);float fin=S(0.,90.,s0),h=mix(3.4,9.2,fin)+.6*sin(s*TAU/cel(70.)+w);float d=abs(y)-h;
 if(d<1.){float C=cel(9.),x=s/C+t/4.8*4.,v=y/C;vec2 g=vec2(x+v,x-v),fc=fract(g)-.5;vec2 ig=floor(g);float n=floor(Lp/C+.5);float hh=h1(mod(ig.x+ig.y,8.)*.7+(ig.x-ig.y)*3.1);float bd=max(abs(fc.x),abs(fc.y)),u=y/h,cy=sqrt(max(0.,1.-u*u));vec2 lz=vec2(0.,1.);float li=.18+.62*cy*(.66+.34*u)+.26*(fc.x+(.0-fc.y))*1.;li+=.10*(hh-.5);
  vec3 k=mix(vec3(.09,.06,.05),vec3(.80,.60,.30),S(.12,.70,li));k=mix(k,vec3(1.,.93,.70),S(.66,1.,li));float dor=step(1.5,mod(x,4.)-.0*n)*step(mod(x,4.),3.5)*S(.75,.2,abs(u));k=mix(k,k*vec3(.75,.16,.16)*1.25,dor*.75);k*=1.-.66*S(.36,.49,bd);float br=S(.07,.0,abs(fract(s/Lp+t/4.8)-.5));k+=vec3(1.,.8,.45)*br*cy*.5*S(.5,.2,bd);k=mix(k,vec3(.045,.03,.02),S(-1.3,-.2,d)*.88);o=cor(o,k,bp(d));}
 // cabeça de perfil, no alto à direita, olhando para a cauda
 vec2 q=(p-vec2(H.x-42.,H.y+1.))/1.30;q.x=-q.x;q.x=-q.x;float X=q.x+2.,Y=q.y;float ln2=S(.55,.62,fract(t/4.8*2.))*S(.98,.90,fract(t/4.8*2.));
 {float L=20.*ln2,tx=X-24.,yy=Y+3.-.8*sin(tx*.4+w*4.);float e=max(abs(yy-sign(yy)*max(0.,tx-L*.62)*.45)-.85,max(-tx,tx-L));if(ln2>.05)o=cor(o,mix(vec3(.25,.0,.03),vec3(.95,.10,.16),bp(e+.3)),bp(e));}
 float top=10.5*sqrt(clamp((26.-X)/36.,0.,1.))*mix(1.,1.12,S(-6.,4.,X))-1.5*S(8.,20.,X)*0.,bot=-(8.6*sqrt(clamp((25.-X)/30.,0.,1.))+1.8*exp(-pow((X+3.)/8.,2.)));top*=mix(.55,1.,S(-20.,-3.,X));float el=max(max(Y-top,bot-Y)*.9,X-26.),e=max(el,-X-20.);e=max(e,X-26.);
 if(e<1.){float u=(Y-bot)/max(top-bot,.1);float li=.15+.70*S(.0,.8,u)-.18*S(.85,1.,u);vec2 g=vec2(X+Y,X-Y)/6.2,fc=fract(g)-.5;float bd=max(abs(fc.x),abs(fc.y)),pl=S(6.,-4.,X);li+=.18*(fc.x-fc.y)*pl;vec3 k=mix(vec3(.10,.07,.05),vec3(.84,.63,.32),S(.12,.70,li));k=mix(k,vec3(1.,.93,.70),S(.70,1.,li));k*=1.-.55*S(.36,.49,bd)*pl;
  float bc=Y+3.4+1.6*S(14.,2.,X)-.05*(X-10.);k=mix(k,vec3(.12,.02,.02),S(1.1,.3,abs(bc))*step(-6.,X));k=mix(k,k*1.15+vec3(.10,.08,.03),S(0.,-1.,bc)*.7);
  float sb=abs(Y-(6.4-.30*(X-8.)))-.9;k=mix(k,vec3(1.,.90,.60),bp(sb)*step(1.,X)*step(X,17.));
  vec2 ee=ro(vec2(X-9.,Y-2.6),.22);float ey=length(ee/vec2(4.6,3.));k=mix(k,vec3(.04,.02,.02),S(1.35,1.15,ey));k=mix(k,mix(vec3(1.,.16,.08),vec3(1.,.84,.30),S(.95,.2,ey)),S(1.05,.9,ey));k=mix(k,vec3(.03,0.,0.),S(1.05,.5,abs(ee.x))*S(1.,.85,ey));k=mix(k,vec3(1.),bp(length(ee-vec2(-1.4,1.))-.8));
  k=mix(k,vec3(.05,.02,.02),bp(length((q-vec2(20.,1.4))*vec2(.7,1.))-1.));k=mix(k,vec3(.045,.03,.02),S(-1.4,-.2,el)*.9);o=cor(o,k,bp(e)*S(-20.,-11.,X));
  float fg=max(abs(X-19.+ .12*(Y+4.))-1.15*S(-10.,-4.,Y),max(Y+3.4,-Y-9.6));o=cor(o,lin(vec3(1.,.97,.88),fg),bp(fg));}
 return o;}
// Eclipse: trilho negro com a coroa do sol por trás e o anel de diamante que dá a volta
vec4 eclipseb(vec2 p,float w){vec2 c=con(p);float s=c.x,y=c.y+4.;vec3 k=vec3(0.);float a1=nv(s,26.,1.+0.),a2=nv(s+14.*sin(w),13.,4.),a3=nv(s-9.*cos(w),6.,7.);float L=5.+12.*a1*a1*(.45+.55*a2)+5.*a3*a2;float fora=max(y,0.),dn=max(-y,0.);k+=vec3(1.,.42,.08)*exp(-fora/L*2.2)*S(-3.,3.,y)*1.15;k+=vec3(1.,.86,.55)*exp(-fora/L*5.)*S(-2.,3.,y)*1.2;k+=vec3(.95,.22,.05)*exp(-dn*.16)*.5;k*=S(25.,9.,fora);float ri=nv(s,3.6,11.)*nv(s+6.*sin(w),9.,5.);k+=vec3(1.,.55,.18)*ri*exp(-fora/L*1.6)*S(0.,5.,y)*1.1*S(25.,12.,fora);
 vec4 o=luz(k,.55);float d=abs(y)-4.6;vec3 z=mix(vec3(.015,.01,.02),vec3(.10,.07,.09),S(1.5,4.6,abs(y)));o=cor(o,z,bp(d));o+=luz(vec3(1.,.72,.34)*(gl(y-4.8,.8)*1.1+gl(y+4.8,.6)*.5),.6)*.9;
 for(int i=0;i<2;i++){float g=(fract(s/Lp-t/4.8+float(i)*.5+.5)-.5)*Lp;vec2 q=vec2(g,y-4.8);o+=luz(vec3(1.,.95,.84)*(gl(length(q),2.6)*2.2+gl(length(q),10.)*.55+estr(q/60.,.55)*1.8)+vec3(1.,.6,.2)*gl(y-4.8,1.2)*S(60.,0.,abs(g))*1.2,.75);}
 if(H.y<70.){for(int i=0;i<5;i++){float f=float(i)-2.;vec2 q=p-vec2(f*25.,H.y-3.);float r=length(q),R=i==2?8.6:7.;o=cor(o,vec3(.02,.012,.02),bp(r-R-1.6));vec3 z=mix(vec3(.93,.60,.24),vec3(1.,.95,.80),S(R,-R,dot(q,vec2(.5,-.6)))*(.75+.25*ns(q*.55+f)));z*=1.-.28*bp(length(q-vec2(-1.5,2.))-1.7)-.22*bp(length(q-vec2(2.4,-1.8))-1.3);float lua=i==2?-(r-R+2.4):length(q-vec2(-f*R*.72,0.))-R;o=cor(o,z,bp(max(r-R,-lua)));o+=luz(vec3(1.,.66,.28)*gl(r-R,1.)*.5,.4);}return o;}
 for(int i=0;i<1;i++){vec2 q=(p-vec2(0.,H.y-3.))*.84;float r=length(q),a=atan(q.y,q.x),f=float(i);float fa=(w-sin(w))+f*1.571;float ra=.55+.45*ns(vec2(cos(a),sin(a))*4.+f*7.+.3*vec2(sin(w),cos(w)));o+=luz((vec3(1.,.45,.10)*exp(-max(r-14.,0.)/(9.*ra)*2.)*1.1+vec3(1.,.88,.60)*gl(r-14.4,1.1)*1.2)*S(12.,14.5,r),.6);o=cor(o,mix(vec3(.05,.03,.05),vec3(.01,.008,.015),S(0.,12.,length(q-vec2(-4.,5.)))),bp(r-13.6));vec2 b=q-14.*dr(fa);o+=luz(vec3(1.,.96,.88)*(gl(length(b),1.8)*2.+estr(b/60.,.34)*1.4),.7);}
 return o;}
`;
/* Bordas que são um objeto inteiro (dono, 01/01/2027): imagem de 640x960 com os quatro cantos próprios. `c`: o meio dos trilhos (esquerda,
   direita, alto, baixo), que cai na beira do cartão; `t` e `b`: os trechos lisos do alto e de baixo; `v`: o trecho liso dos lados. */
window.BOBJ = (() => {
  const reduz = (i, w, h) => { const o = document.createElement('canvas'); o.width = w; o.height = h; const g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, w, h); return o };
  const P = { 1: { c: [52, 588, 64, 888], t: [204, 206, 426, 428], b: [350, 462], v: [205, 385] },
    4: { c: [52, 588, 68, 890], t: [155, 318, 322, 485], b: [250, 485], v: [191, 601] },
    5: { c: [52, 587, 64, 888], t: [155, 315, 319, 480], b: [268, 485], v: [156, 482] },
    6: { c: [51, 588, 65, 888], t: [155, 310, 314, 469], b: [212, 485], v: [197, 578] },
    7: { c: [62, 575, 67, 886], t: [155, 293, 297, 436], b: [242, 485], v: [210, 610] },
    8: { c: [53, 586, 66, 893], t: [156, 297, 301, 442], b: [233, 485], v: [263, 582] },
    9: { c: [53, 587, 66, 889], t: [171, 309, 313, 452], b: [257, 444], v: [268, 545] },
    0: { c: [60, 579, 66, 891], t: [155, 318, 322, 485], b: [241, 485], v: [264, 667] },
    2: { c: [52, 587, 64, 889], t: [155, 307, 311, 464], b: [292, 485], v: [156, 502] },
    3: { c: [64, 575, 65, 888], t: [155, 295, 299, 439], b: [299, 476], v: [176, 521] },
    10: { c: [51, 588, 68, 888], t: [162, 304, 308, 451], b: [266, 484], v: [256, 580] },
    11: { c: [52, 586, 66, 889], t: [155, 292, 296, 433], b: [264, 485], v: [219, 598] },
    12: { c: [50, 588, 65, 889], t: [176, 309, 313, 447], b: [280, 455], v: [272, 484] },
    13: { c: [52, 587, 66, 888], t: [155, 282, 286, 414], b: [260, 485], v: [189, 511] },
    14: { c: [52, 574, 64, 890], t: [172, 326, 330, 485], b: [193, 456], v: [335, 564] },
    15: { c: [52, 587, 64, 886], t: [169, 313, 317, 462], b: [278, 485], v: [181, 642] },
  }, I = [];
  const img = k => I[k] ||= (() => { const i = new Image(); i.src = `/v3/perfil/bd-${k}.webp`; i.vez = i.decode().then(() => i.ok = 1).catch(() => 0); return i })();
  // x: contexto; z: px do aparelho por px da tela; fora: sobra do canvas em volta do cartão; e: escala da peça
  const f = (x, k, z, fora, e, depois) => {
    const c = x.canvas, i = img(k), { c: [l, r, a, d], t, b, v } = P[k], W = c.width, H = c.height; if (!i.ok) { x.clearRect(0, 0, W, H); i.vez.then(() => i.ok && depois && depois()); return }
    const L = fora * z, R = W - L, A = fora * z, B = H - A; let s = e * z; s = Math.min(s, (B - A) / (v[0] - a + d - v[1] + 24), (R - L) / (t[0] - l + t[2] - t[1] + r - t[3] + 12)); x.clearRect(0, 0, W, H); x.imageSmoothingQuality = 'high';
    const n = Math.round, X0 = L - l * s, X1 = R + (640 - r) * s, Y0 = A - a * s, Y1 = B + (960 - d) * s, M = (L + R) / 2, mw = (t[2] - t[1]) * s;
    // primeiro reduz a peça inteira, depois corta em pixel exato: o fio sai com a mesma nitidez no canto e no trecho esticado
    const w = n(640 * s), h = n(960 * s), o = reduz(i, w, h), u = a => n(a * s), xl = n(X0), xr = n(X1) - w, yt = n(Y0), yb2 = n(Y1) - h;
    const linha = (q, a, b, y0, y1) => { for (const [s0, s1, x0, x1] of q) if (s1 > s0 && b > a && x1 > x0 && y1 > y0) x.drawImage(o, s0, a, s1 - s0, b - a, x0, y0, x1 - x0, y1 - y0) };
    const tt = t.map(u), bb = b.map(u), va = u(v[0]), vb = u(v[1]), m0 = n(M - mw / 2), m1 = m0 + tt[2] - tt[1], esq = tt[0] + xl, g = tt[3] + xr;
    linha([[0, tt[0], xl, esq], ...(t[2] - t[1] < 12 ? [[tt[0], tt[3], esq, g]] : [[tt[0], tt[1], esq, m0], [tt[1], tt[2], m0, m1], [tt[2], tt[3], m1, g]]), [tt[3], w, g, xr + w]], 0, va, yt, yt + va);
    linha([[0, u(240), xl, xl + u(240)], [u(400), w, xr + u(400), xr + w]], va, vb, yt + va, yb2 + vb);
    linha([[0, bb[0], xl, xl + bb[0]], [bb[0], bb[1], xl + bb[0], xr + bb[1]], [bb[1], w, xr + bb[1], xr + w]], vb, h, yb2 + vb, yb2 + h);
    c.onde = { s, xl, xr, yt, yb: yb2, l, r, a, d, v: (c.onde?.v || 0) + 1 }; // onde cada canto caiu, para o movimento
  };
  f.tem = k => k in P;
  /* o movimento: nada de brilho correndo pela linha; quem se mexe é a própria peça do canto.
     B = canto de baixo à esquerda, C = canto de cima à direita, nas medidas da arte (640×960):
     [meio x, meio y, raio x, raio y, eixo x, eixo y, o fio fica firme?], giro, escala x, escala y, anda x, anda y */
  const vai = (...a) => BNOVA.vai(...a), mola = (...a) => BNOVA.mola(...a);
  const GESTO = {
    // o cadeado pende da corrente e leva um tranco; a corrente do alto balança
    0: (t, B, C, o) => { const k = mola(t % 5 - .3, 9, 1.3); B([100, 832, 96, 98, 100, 768, 0, .28], .05 * o(1.4, 0) + .13 * k); B([190, 855, 70, 50, 150, 860], -.1 * k, 1, 1, 0, 4 * o(1.4, 1)); C([580, 170, 62, 130, 574, 70, 1], .075 * o(1.5, .6) + .06 * k) },
    // as rosas abrem e fecham uma depois da outra, o botão acena, as folhas batem
    1: (t, B, C, o) => { [[106, 812, 96, 84, 0], [106, 742, 70, 62, 1.3], [188, 862, 62, 56, 2.5]].forEach(([x, y, a, b, f]) => { const q = 1 + .06 * o(1.1, f); B([x, y, a, b, x, y], .07 * o(.8, f), q, q) }); B([66, 638, 52, 62, 76, 672, 1], .22 * o(1.7, 0)); B([262, 858, 74, 46, 206, 866], .1 * o(1.5, 1)); const q = 1 + .07 * o(1.1, 3); C([566, 90, 76, 68, 566, 90], .08 * o(.8, 2), q, q); C([543, 36, 40, 52, 556, 66], .2 * o(1.5, 2)); C([494, 58, 66, 46, 530, 70], .1 * o(1.6, 0)) },
    // as chamas sobem, encolhem e deitam, presas pela base
    2: (t, B, C, o) => { [[96, 566, 40, 76, 78, 650, 0], [96, 700, 90, 112, 96, 800, 1.2], [66, 790, 66, 96, 74, 870, 2.4], [150, 810, 84, 78, 130, 870, 3.1], [236, 850, 96, 54, 160, 872, .8]].forEach(([x, y, a, b, c, d, f]) => B([x, y, a, b, c, d, 1], .12 * o(3, f) + .06 * o(5.1, f * 2), 1 - .06 * o(3.3, f), 1 + .12 * o(3.3, f) + .06 * o(5.7, f))); C([560, 66, 96, 82, 590, 120, 1], .09 * o(3.2, 1) + .05 * o(5.5, 0), 1 + .06 * o(3, 0), 1 + .12 * o(3.6, 2)); C([500, 56, 66, 40, 550, 66, 1], .08 * o(3.8, 2)) },
    // as nuvens andam e engordam; quando o raio cai, tudo treme
    3: (t, B, C, o) => { const k = mola(t % 3.4, 34, 5) + .7 * mola(t % 3.4 - .3, 34, 6); B([92, 790, 128, 112, 92, 800], .03 * o(.7, 0), 1 + .07 * o(.9, 0), 1 + .06 * o(1.1, 1), 7 * o(.6, 0), 5 * k); B([196, 840, 110, 70, 150, 850], .05 * o(.8, 2), 1 + .05 * o(1, 2), 1, 6 * o(.7, 2), 6 * k); C([566, 62, 110, 92, 566, 62], -.05 * o(.7, 1), 1 + .07 * o(.9, 2), 1 + .06 * o(1.1, 3), -6 * o(.6, 1), 5 * k); B([82, 610, 62, 110, 82, 700, 1], .09 * k) },
    // a esfera gira para lá e para cá, a lua embala a estrela, a constelação se balança
    4: (t, B, C, o) => { B([100, 806, 126, 126, 100, 806, 0, .28], .13 * o(.6, 0)); B([92, 668, 56, 112, 90, 752, 1], .07 * o(.9, 1)); B([222, 850, 66, 42, 180, 850], -.12 * o(1, 2)); C([550, 92, 88, 84, 550, 92, 0, .3], .09 * o(.7, 1)); C([500, 60, 62, 46, 530, 70, 1], .2 * o(1, 0)); C([582, 158, 46, 56, 580, 124, 1], .14 * o(1, 2)) },
    // o rubi bate como um coração e os ramos respondem
    5: (t, B, C, o) => { const u = t % 2, k = Math.exp(-Math.pow((u - .25) / .1, 2)) + .6 * Math.exp(-Math.pow((u - .58) / .12, 2)); B([82, 626, 62, 120, 84, 740, 1], .07 * o(1.1, 0) + .05 * k); B([226, 862, 92, 48, 150, 872, 1], -.06 * o(1.2, 1) - .05 * k); C([578, 46, 42, 46, 580, 80], .2 * o(1.4, 0), 1 + .12 * k, 1 + .12 * k); C([520, 52, 78, 44, 570, 70], .07 * o(1.2, 2)); C([590, 140, 46, 62, 586, 90, 1], -.08 * o(1.1, 1)) },
    // o anjo ergue a cabeça, abre a asa devagar e volta a rezar; a rosácea roda
    6: (t, B, C, o) => { const v = vai(t, 8, 1.6, 2, 1.8); B([72, 764, 54, 84, 92, 806], -.12 * v); B([110, 746, 40, 42, 106, 776], -.16 * v); B([126, 786, 34, 36, 112, 806], -.1 * v) },
    // a chave dá a volta na fechadura e a estrela gira um quarto
    8: (t, B, C, o) => { const v = vai(t, 6, .5, 1, .7), g = vai(t, 6, .9, 1.2, 1.2, 5.2); B([118, 815, 158, 148, 82, 752, 0, .3], .06 * v + .025 * mola(t % 6 - .5, 16, 3)); B([72, 640, 62, 78, 62, 708, 1], .12 * o(1.3, 0)); B([196, 812, 50, 42, 164, 834], .14 * o(1.5, 1)); C([558, 98, 104, 118, 558, 98, 0, .3], .05 * g, 1 + .07 * g, 1 + .07 * g); C([500, 46, 62, 46, 540, 62], .17 * o(1.4, 2)); C([592, 140, 44, 62, 582, 168, 1], .14 * o(1.3, 1)) },
    // o frasco se inclina e o veneno vai junto; o que escorre do alto estica até pingar
    9: (t, B, C, o) => { const v = vai(t, 6, 1, .8, 1.1); B([126, 812, 128, 122, 108, 878, 0, .3], .12 * v + .025 * o(1.8, 0)); B([80, 640, 56, 112, 66, 740, 1], .08 * o(1.2, 0)); B([246, 850, 82, 48, 184, 866], .1 * o(1.4, 1)); C([528, 160, 88, 112, 528, 80], .012 * o(1.3, 0), 1, 1 + .11 * o(1.6, 0)); C([584, 90, 52, 96, 576, 70], .05 * o(1.3, 2)) },
    // os cristais crescem um depois do outro e recolhem
    10: (t, B, C, o) => { const c = f => vai(t, 6, 1.1, 1, 1.7, 6 - f); B([104, 742, 78, 150, 88, 870], .03 * c(.2), 1, .86 + .2 * c(.1)); B([54, 790, 48, 96, 74, 866], -.05 * c(.6), 1, .86 + .2 * c(.6)); B([190, 838, 112, 66, 84, 870], 0, .88 + .17 * c(1), .92 + .1 * c(1)); C([600, 42, 44, 52, 580, 78], 0, .86 + .2 * c(1.4), .86 + .2 * c(1.4)); C([520, 72, 86, 62, 580, 78], 0, .9 + .15 * c(1.7), .9 + .15 * c(1.7)); C([562, 160, 62, 96, 588, 80, 1], .05 * c(2), 1, .9 + .15 * c(2)) },
    // o espelho trinca: as lâminas saltam num estalo, lascas voam e tudo volta devagar
    11: (t, B, C, o) => { const v = vai(t, 5.4, .14, .8, 1.9), w = vai(t, 5.4, .14, .8, 1.9, 5.25); B([112, 790, 190, 250, 62, 876, 1], -.02 * v, 1 + .07 * v, 1 + .07 * v); C([540, 100, 170, 190, 594, 90, 1], .02 * w, 1 + .08 * w, 1 + .08 * w) },
    // as engrenagens andam um dente por segundo, cada uma para o seu lado
    12: (t, B, C, o) => { const q = Math.floor(t), f = t - q, g = (q % 2 ? 1 : -1) * (f < .22 ? -Math.cos(f / .22 * Math.PI) : 1); B([68, 674, 54, 52, 68, 674], .26 * g); B([92, 738, 54, 28, 90, 752, 0, .3], -.12 * g); B([176, 826, 30, 50, 168, 826], .22 * g); C([554, 166, 40, 40, 554, 166, 0, .3], -.24 * g) },
    // as almas sobem em onda, a caveira vira devagar, os cabelos flutuam
    13: (t, B, C, o) => { [[88, 545, 40, 54, 0], [72, 626, 62, 74, 1], [84, 690, 66, 76, 2], [70, 764, 70, 70, 3]].forEach(([x, y, a, b, f]) => B([x, y, a, b, x, y], .05 * o(1.3, -f), 1 + .05 * o(1.1, -f), 1, 9 * o(1.5, -f), 4 * o(1.1, -f))); B([116, 832, 72, 70, 96, 866], .09 * o(.8, 0)); C([510, 50, 78, 50, 560, 66], .12 * o(1.2, 0), 1, 1, 0, 6 * o(1.5, 1)); C([566, 50, 66, 52, 580, 70], .05 * o(.9, 1)); C([594, 130, 52, 84, 592, 80, 1], .13 * o(1.3, 2)) },
    // a serpente respira, desliza e levanta a cabeça para dar o bote
    14: (t, B, C, o) => { const b = vai(t, 6.5, .8, 1.3, .3) * .45, d = vai(t, 6.5, .12, .25, .9, 6.5 - 2.15); B([112, 588, 92, 52, 66, 612, 0, .35], -.18 * b + .12 * d + .04 * o(1.2, 0), 1 - .03 * b + .04 * d, 1, -10 * b + 7 * d, -4 * b + 6 * d); [[74, 680, 66, 74, 1], [62, 776, 70, 66, 2], [104, 846, 104, 60, 3]].forEach(([x, y, a, c, f]) => B([x, y, a, c, x, y], 0, 1 + .055 * o(1.2, -f), 1 + .03 * o(1.2, -f), 5 * o(1.2, -f), 0)); C([552, 60, 92, 52, 552, 60], .03 * o(1.2, 0), 1, 1 + .07 * o(1.2, 0), 4 * o(1.2, 0), 0); C([576, 150, 60, 92, 576, 150], 0, 1 + .07 * o(1.2, -1.2), 1, 6 * o(1.2, -1.2), 0) },
    // a lua embala os planetas e o sol gira os raios
    15: (t, B, C, o) => { B([104, 796, 128, 134, 92, 796, 0, .3], .06 * o(.7, 0)); B([164, 758, 54, 44, 164, 758], .22 * o(.9, 1), 1, 1, 8 * o(.9, 0), -7 * o(.9, 1.5)); B([96, 874, 50, 46, 96, 874], .4 * o(.6, 1)); B([206, 888, 36, 32, 206, 888], 0, 1, 1, 10 * o(.9, 2), -3 * o(.9, 2)); C([562, 82, 104, 98, 562, 82, 0, .35], .12 * o(.6, 0), 1 + .05 * o(1.1, 0), 1 + .05 * o(1.1, 0)); C([608, 150, 36, 36, 608, 150], 0, 1, 1, -6 * o(1, 0), 9 * o(1, 0)); C([490, 42, 36, 30, 490, 42], 0, 1, 1, 10 * o(1, 1), 0) },
  };
  // f.anda: desenha a peça guardada (`base`, um canvas) no instante t; t nulo = parada
  f.anda = (x, k, base, t) => {
    const W = x.canvas.width, H = x.canvas.height, p = base.onde; x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'copy'; x.drawImage(base, 0, 0); x.globalCompositeOperation = 'source-over'; if (t == null || !p || !window.BNOVA) return;
    const { s, xl, xr, yt, yb } = p, bx = a => xl + a * s, by = a => yb + a * s, cx = a => xr + a * s, cy = a => yt + a * s, o = (v, f = 0) => Math.sin(t * v + f);
    if (GESTO[k]) { const eh = [k, W, H, p.v] + ''; if (x.ge !== eh) { x.ge = eh; x.malha = null } x.fixo = base;
      const L = [], poe = (fx, fy) => ([a, b, rx, ry, c, d, fio, duro], ...v) => L.push([[fx(a) / s, fy(b) / s, rx, ry, fx(c) / s, fy(d) / s, 0, fio, duro], ...v]); GESTO[k](t, poe(bx, by), poe(cx, cy), o); BNOVA.dobra(x, s, v => v * s, L, [bx(p.l) / s, cx(p.r) / s, 6, 13, W / 2 / s, yb + p.d * s, yt + p.a * s]) }
    // o que gira é recortado em círculo e roda inteiro; o aro em volta não se mexe
    const roda = (X, Y, R, an, es = 1) => { x.save(); x.beginPath(); x.arc(X, Y, R, 0, 7); x.clip(); x.clearRect(X - R, Y - R, R * 2, R * 2); x.translate(X, Y); x.rotate(an); x.scale(es, es); const q = R * 1.3, sx = Math.max(0, X - q), sy = Math.max(0, Y - q), sw = Math.min(W, X + q) - sx, sh = Math.min(H, Y + q) - sy; x.drawImage(base, sx, sy, sw, sh, sx - X, sy - Y, sw, sh); x.restore() };
    if (k === 12) { const q = Math.floor(t), f = t - q; roda(cx(555), cy(92), 41 * s, (q + (f < .22 ? 1 - Math.pow(1 - f / .22, 2) * Math.cos(f * 30) : 1)) * Math.PI / 15) } // a roda grande anda um dente por segundo, sempre para o mesmo lado
    else if (k === 6) roda(cx(569), cy(93), 25 * s, t * .22) // a rosácea roda devagar dentro da pedra
    else if (k === 5) { const u = t % 2, v = Math.exp(-Math.pow((u - .25) / .1, 2)) + .6 * Math.exp(-Math.pow((u - .58) / .12, 2)); if (v > .01) roda(bx(95), by(812), 34 * s, 0, 1 + .13 * v) } // só o rubi incha; a garra segura
    else if (k === 14) { const u = (t + 6.5 - 2.15 + .55) % 6.5, a = u < .5 ? Math.abs(Math.sin(u * Math.PI * 4)) : 0, h = vai(t, 6.5, .8, 1.3, .3), d = vai(t, 6.5, .12, .25, .9, 6.5 - 2.15); if (a > .05) { const X = bx(153 - 9 * h + 18 * d), Y = by(589 - 20 * h + 12 * d), L = 24 * a * s; x.strokeStyle = '#b3202e'; x.lineCap = 'round'; x.lineWidth = Math.max(.9, 2 * s); x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + L * .5, Y + 2 * s, X + L * .7, Y); x.lineTo(X + L, Y - 4 * s); x.moveTo(X + L * .7, Y); x.lineTo(X + L, Y + 4 * s); x.stroke() } } // a língua sai duas vezes antes do bote
    // a tempestade acende quando o raio cai
    if (k === 3) { const u = t % 3.4, a = Math.max(Math.exp(-u * 7), u > .3 ? .8 * Math.exp(-(u - .3) * 6) : 0); if (a > .05) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = .35 * a; x.drawImage(base, 0, 0); } }
    // o código falha: quase sempre quieto; de repente as fatias dos cantos saem do lugar
    else if (k === 7) { const u = t % 2.9, n = Math.floor(t * 14), r = i => { const v = Math.sin(n * 12.9898 + i * 78.233) * 43758.5453; return v - Math.floor(v) }, q = u < .5 && !(u > .2 && u < .28) ? 1 : u > 1.7 && u < 1.85 ? .5 : 0, M = Math.round(W / 2); if (q) for (let i = 0; i < 9; i++) { const baixo = i < 5, y0 = baixo ? by(640) : cy(16), y1 = baixo ? by(905) : cy(170), h = Math.max(2, Math.round((8 + r(i) * 26) * s)), y = Math.round(y0 + r(i + 9) * (y1 - y0 - h)), d = Math.round((r(i + 20) - .5) * 64 * s * q), ax = baixo ? 0 : M; x.save(); x.beginPath(); x.rect(ax, y, M, h); x.clip(); x.clearRect(ax, y, M, h); x.drawImage(base, d, 0); x.restore() } }
    // as lascas que voam do espelho quando ele trinca
    else if (k === 11) { const q = Math.floor(t / 5.4), u = (t % 5.4) / .9; if (u < 1) for (let i = 0; i < 12; i++) { const r = (i * .618 + q * .37) % 1, r2 = (i * .381 + q * .71) % 1, b = i < 7, A = (i % 2 ? (b ? -Math.PI / 2 : Math.PI / 2) : b ? 0 : Math.PI) + (r - .5) * .4, d = (b ? 120 + 40 * r2 : 76 + 34 * r2) + 60 * (1 - Math.pow(1 - u, 3)), X = b ? bx(66 + Math.cos(A) * d) : cx(590 + Math.cos(A) * d), Y = b ? by(872 + Math.sin(A) * d) : cy(92 + Math.sin(A) * d) , T = (4 + 7 * r2) * s, g = u * (r - .5) * 9 + i; x.save(); x.translate(X, Y + u * u * 8 * s); x.rotate(g); x.globalAlpha = Math.max(0, Math.min(1, u * 12, (.62 - u) * 4)); x.fillStyle = i % 3 ? '#8fb3bb' : '#e6f4f6'; x.strokeStyle = 'rgba(240,252,255,.9)'; x.lineWidth = Math.max(.6, s); x.beginPath(); x.moveTo(0, -T * 1.5); x.lineTo(T * .7, T * .5); x.lineTo(-T * .5, T); x.closePath(); x.fill(); x.stroke(); x.restore() } }
    // o ponteiro dos segundos anda de verdade
    else if (k === 12) { const q = Math.floor(t), f0 = t - q, e = f0 < .16 ? 1 - Math.pow(1 - f0 / .16, 2) * Math.cos(f0 * 40) : 1; x.translate(bx(88), by(825)); x.rotate((q + e) * Math.PI / 30); x.strokeStyle = x.fillStyle = '#9c2434'; x.lineCap = 'round'; x.lineWidth = Math.max(.8, 2.4 * s); x.beginPath(); x.moveTo(0, 11 * s); x.lineTo(0, -40 * s); x.stroke(); x.beginPath(); x.arc(0, 0, 3.4 * s, 0, 7); x.fill() }
    // o veneno pinga do fio mais comprido
    else if (k === 9) for (const [X, Y0, f] of [[494, 136, 0], [537, 188, 1.3]]) { const u = ((t + f) % 2.6) / .9; if (u < 1) { const Y = cy(Y0 + 6) + u * u * 120 * s, R = 4.6 * s; x.globalAlpha = Math.min(1, (1 - u) * 3); x.fillStyle = '#b6d61e'; x.beginPath(); x.moveTo(cx(X), Y - R * 2.6); x.quadraticCurveTo(cx(X) + R * .4, Y - R, cx(X) + R, Y); x.arc(cx(X), Y, R, 0, Math.PI); x.quadraticCurveTo(cx(X) - R * .4, Y - R, cx(X), Y - R * 2.6); x.fill() } }
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over' };
  return f;
})();
