precision highp float; uniform vec2 R; const float PI=3.14159265;
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 #define H(a) h(i.xy+a.xy+(i.z+a.z)*vec2(37.,17.))
 return mix(mix(mix(H(vec3(0,0,0)),H(vec3(1,0,0)),f.x),mix(H(vec3(0,1,0)),H(vec3(1,1,0)),f.x),f.y),mix(mix(H(vec3(0,0,1)),H(vec3(1,0,1)),f.x),mix(H(vec3(0,1,1)),H(vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return .55*n3(p)+.3*n3(p*2.1)+.15*n3(p*4.3);}
const vec3 D=vec3(0.,1.68,0.); const float DS=.6;
const float W=5.2, ZB=7., HT=5.4;
// slab box: t near, normal
vec2 box(vec3 o,vec3 d,vec3 c,vec3 b,out vec3 n){vec3 m=1./d,k=abs(m)*b,q=-m*(o-c);vec3 a=q-k,e=q+k;float N=max(max(a.x,a.y),a.z),F=min(min(e.x,e.y),e.z);n=-sign(d)*step(a.yzx,a.xyz)*step(a.zxy,a.xyz);if(N>F||F<0.)return vec2(-1.);return vec2(N,F);}
// lasers: endpoints on the walls
void laser(int i,out vec3 a,out vec3 b){float f=float(i);vec2 s=vec2(f*1.37,f*2.11);float r1=h(s),r2=h(s+3.),r3=h(s+5.),r4=h(s+9.);
 if(i<17){a=vec3(-W,.2+r1*4.2,-2.6+r3*7.6);b=vec3(W,.2+r2*4.2,-2.6+r4*7.6);}
 else if(i<22){a=vec3(-4.4+r1*8.8,0.,-1.6+r3*6.);b=vec3(-4.4+r2*8.8,HT,-1.6+r4*6.);}
 else{a=vec3(-W,.2+r1*3.,-1.+r2*4.);b=vec3(-3.+r3*7.,.6+r4*3.8,ZB);} }
// closest approach of ray to segment: distance, ray t
vec2 seg(vec3 o,vec3 d,vec3 a,vec3 b){vec3 u=b-a,w=o-a;float B=dot(d,u),C=dot(u,u),D1=dot(d,w),E=dot(u,w),den=C-B*B;float s=clamp((E-B*D1)/max(den,1e-4),0.,1.);float t=max(dot(a+u*s-o,d),0.);return vec2(length(o+d*t-a-u*s),t);}
float ps(vec3 p,vec3 a,vec3 b){vec3 u=b-a;return length(p-a-u*clamp(dot(p-a,u)/dot(u,u),0.,1.));}
vec3 lasers(vec3 o,vec3 d,float far){vec3 c=vec3(0.);for(int i=0;i<27;i++){vec3 a,b;laser(i,a,b);vec2 q=seg(o,d,a,b);if(q.y>far+.02)continue;vec3 p=o+d*q.y;float z=.55+.9*fbm(p*1.7);float px=q.y/R.y*1.1;
 float core=exp(-pow(q.x/(.0065+px*.55),2.)),glow=.0009/(q.x*q.x+.0016)+.012/(q.x+.09);
 c+=vec3(1.,.27,.2)*core*1.5*z+vec3(1.,.035,.045)*glow*.3*z;}return c;}
vec3 laserLit(vec3 p){vec3 c=vec3(0.);for(int i=0;i<27;i++){vec3 a,b;laser(i,a,b);float r=ps(p,a,b);c+=vec3(1.,.04,.05)*.012/(r*r+.05);float e=min(length(p-a),length(p-b));c+=vec3(1.,.25,.18)*.012/(e*e+.0025);}return c;}
float spot(vec3 p){vec3 L=vec3(0.,HT,0.);vec3 v=p-L;float a=length(v.xz)/max(-v.y,.01);return smoothstep(.3,.14,a);}
// the room
vec3 wall(vec3 o,vec3 d,out float t,out vec3 n){vec3 k=vec3((sign(d.x)*W-o.x)/d.x,((d.y>0.?HT:0.)-o.y)/d.y,((d.z>0.?ZB:-12.)-o.z)/d.z);t=min(k.x,min(k.y,k.z));vec3 p=o+d*t;vec3 alb=vec3(.10,.11,.135);n=vec3(0.);
 if(t==k.y){n.y=-sign(d.y);if(d.y<0.){vec2 g=fract(p.xz/1.3);float c=mod(floor(p.x/1.3)+floor(p.z/1.3),2.);alb=mix(vec3(.035,.04,.05),vec3(.10,.11,.13),c)*(.75+.5*fbm(vec3(p.xz*3.,1.)));alb*=smoothstep(0.,.012,min(min(g.x,1.-g.x),min(g.y,1.-g.y)));}else alb*=.4;}
 else{bool bk=t==k.z;n=bk?vec3(0,0,-sign(d.z)):vec3(-sign(d.x),0,0);vec2 q=bk?p.xy:vec2(p.z-.2,p.y);
  // paintings in gilt frames, wainscot, cornice
  float cell=bk?3.3:3.5;vec2 g=vec2(mod(q.x+cell*.5,cell)-cell*.5,q.y-2.55);float id=floor((q.x+cell*.5)/cell);vec2 s=bk?vec2(1.05,1.2):vec2(1.1,.85);
  vec2 e=abs(g)-s;float m=max(e.x,e.y);
  if(m<0.){if(m>-.12){alb=vec3(.42,.27,.09)*(.6+.6*sin(m*160.));}else{float f=fbm(vec3(g*1.6,id*7.+(bk?3.:0.)));vec3 A=mix(vec3(.07,.09,.12),vec3(.34,.25,.15),smoothstep(.3,.7,f));alb=mix(A,vec3(.10,.15,.17),smoothstep(-.1,-.35,g.y+.3*f));}}
  else alb*=1.-.6*smoothstep(.22,0.,m);
  if(q.y<1.){float pn=mod(q.x,1.1)-.55;float mm=max(abs(pn)-.42,abs(q.y-.5)-.32);alb=vec3(.055,.06,.075)*(1.+1.6*smoothstep(.02,0.,abs(mm)));}
  if(abs(q.y-1.02)<.035||abs(q.y-4.75)<.05)alb=vec3(.2,.2,.22);}
 return alb;}
vec3 shadeRoom(vec3 o,vec3 d,out float t,out vec3 n){vec3 a=wall(o,d,t,n);vec3 p=o+d*t;vec3 c=a*vec3(.10,.15,.24)*.55;
 float s=spot(p)*step(n.y,1.5)*max(n.y,0.);vec3 nn;if(length(p.xz)>.0&&s>0.){vec2 q=box(p+vec3(0,.002,0),normalize(vec3(0,HT,0)-p),vec3(0.,.6,0.),vec3(.55,.6,.55),nn);if(q.x>0.)s*=.12;}
 c+=a*vec3(1.,.9,.74)*s*5.;
 // picture lights over the frames
 if(abs(n.y)<.5){c+=a*vec3(1.,.72,.42)*exp(-pow((p.y-3.5)*1.25,2.))*.55;}
 c+=a*laserLit(p+n*.01)*2.4;return c;}
// the stone: convex planes
float gem(vec3 o,vec3 d,bool ins,out vec3 n){float N=-1e9,F=1e9;vec3 nn=vec3(0),nf=vec3(0);
 for(int i=0;i<41;i++){float f=float(i);vec3 m;float w;
  if(i==0){m=vec3(0,1,0);w=.33;}
  else if(i<9){float a=(f-1.)*PI/4.;m=normalize(vec3(cos(a)*.62,.785,sin(a)*.62));w=.655;}
  else if(i<25){float a=(f-9.+.5)*PI/8.;m=normalize(vec3(cos(a)*.76,.65,sin(a)*.76));w=.772;}
  else if(i<33){float a=(f-25.)*PI/4.;m=normalize(vec3(cos(a)*.655,-.755,sin(a)*.655));w=.652;}
  else{float a=(f-33.+.5)*PI/4.;m=normalize(vec3(cos(a)*.69,-.724,sin(a)*.69));w=.668;}
  float dn=dot(d,m),k=(w-dot(o,m))/dn;if(dn<0.){if(k>N){N=k;nn=m;}}else if(dn>0.){if(k<F){F=k;nf=m;}}else if(dot(o,m)>w)return -1.;}
 if(ins){n=-nf;return F;}if(N>F||N<0.)return -1.;n=nn;return N;}
vec3 env(vec3 d){vec3 c=vec3(.02,.035,.06);float u=max(d.y,0.);c+=vec3(1.,.95,.86)*pow(u,14.)*9.;
 float a=atan(d.z,d.x);c+=vec3(.55,.8,1.)*smoothstep(.86,1.,sin(a*5.+1.))*smoothstep(.15,.6,d.y)*2.2;
 c+=vec3(1.,.06,.07)*smoothstep(.93,1.,sin(a*7.+d.y*13.))*1.6;c+=vec3(1.,.66,.3)*smoothstep(.9,1.,sin(a*3.-d.y*8.))*.8;return c;}
vec3 shadeGem(vec3 o,vec3 d,vec3 p,vec3 n){vec3 r=reflect(d,n);float fr=.17+.83*pow(1.-max(dot(-d,n),0.),5.);vec3 c=env(r)*fr;
 for(int ch=0;ch<3;ch++){float ior=ch==0?2.38:ch==1?2.43:2.49;vec3 q=p-n*.0005,e=refract(d,n,1./ior);float en=1.;float acc=0.;
  for(int b=0;b<7;b++){vec3 m;float t=gem(q,e,true,m);q+=e*t;vec3 x=refract(e,m,ior);if(dot(x,x)>.01){vec3 v=env(x);acc+=en*.8*(ch==0?v.r:ch==1?v.g:v.b);en*=.2;}e=reflect(e,m);q+=m*.0005;en*=.95;}
  if(ch==0)c.r+=acc;else if(ch==1)c.g+=acc;else c.b+=acc;}
 return c;}
vec3 scene(vec3 o,vec3 d,out float far,out vec3 P,out vec3 N,out float mat){vec3 n,c;float t;c=shadeRoom(o,d,t,n);mat=n.y>.5?1.:0.;far=t;
 vec3 m;vec2 q=box(o,d,vec3(0,.57,0),vec3(.55,.57,.55),m);vec2 q2=box(o,d,vec3(0,1.13,0),vec3(.66,.05,.66),n);vec2 q3=box(o,d,vec3(0,.06,0),vec3(.68,.07,.68),P);vec3 nb=m;
 if(q2.x>0.&&(q.x<0.||q2.x<q.x)){q=q2;nb=n;}if(q3.x>0.&&(q.x<0.||q3.x<q.x)){q=q3;nb=P;}
 N=n;if(q.x>0.&&q.x<far){far=q.x;P=o+d*far;float v=fbm(P*vec3(5.,3.,5.)+fbm(P*4.)*2.);vec3 a=mix(vec3(.045,.05,.062),vec3(.2,.21,.24),smoothstep(.52,.6,v)*.7);c=a*(vec3(.10,.15,.24)*.5+vec3(1.,.9,.74)*spot(P)*max(nb.y,0.)*4.+laserLit(P+nb*.02)*2.6);c+=vec3(.9,.6,.25)*.05*max(nb.y,0.);mat=2.;N=nb;
   // brass plate
   vec3 g=P-vec3(0,.83,-.55);if(abs(g.x)<.17&&abs(g.y)<.055&&nb.z<-.5)c=vec3(.75,.48,.16)*(.4+laserLit(P-vec3(0,0,.05))*.6);}
 // cushion of light under the stone
 vec3 gn;vec3 go=(o-D)/DS;float a=.38;mat2 rt=mat2(cos(a),-sin(a),sin(a),cos(a));vec3 gd=d;go.xz=rt*go.xz;gd.xz=rt*gd.xz;float ti=.1;mat2 rx=mat2(cos(ti),-sin(ti),sin(ti),cos(ti));go.yz=rx*go.yz;gd.yz=rx*gd.yz;
 float k=gem(go,gd,false,gn);if(k>0.&&k*DS<far){far=k*DS;c=shadeGem(go,gd,go+gd*k,gn)*1.9+.03;mat=3.;}
 P=o+d*far;return c;}
vec3 haze(vec3 o,vec3 d,float far){vec3 c=vec3(0);for(int i=0;i<40;i++){float t=1.+(float(i)+h(gl_FragCoord.xy))*far/40.;if(t>far)break;vec3 p=o+d*t;c+=vec3(1.,.88,.7)*spot(p)*(.35+.9*fbm(p*2.))*.02*far/8.*smoothstep(0.,1.4,p.y);}return c;}
vec3 render(vec2 u){vec3 o=vec3(.5,1.3,-4.6),ta=vec3(0.,1.6,0.);vec3 f=normalize(ta-o),r=normalize(cross(vec3(0,1,0),f)),v=cross(f,r);vec3 d=normalize(f*1.62+r*u.x+v*u.y);
 float t,m;vec3 P,N;vec3 c=scene(o,d,t,P,N,m);
 if(m>.5&&m<1.5){float t2,m2;vec3 P2,N2;vec3 w=vec3(fbm(P*9.)-.5,0.,fbm(P*9.+5.)-.5)*.012;vec3 rd=normalize(reflect(d,vec3(0,1,0))+w);vec3 rr=scene(P+vec3(0,.002,0),rd,t2,P2,N2,m2)+lasers(P+vec3(0,.002,0),rd,t2);c+=rr*(.2+.8*pow(1.-abs(d.y),5.))*.75;}
 c+=lasers(o,d,t)+haze(o,d,t);
 // glass case: edges and a faint sheen
 vec3 gn;vec2 g=box(o,d,vec3(0,1.78,0),vec3(.62,.6,.62),gn);if(g.x>0.&&g.x<t+3.){for(int s=0;s<2;s++){float tt=s==0?g.x:g.y;if(tt>t+.01)continue;vec3 q=abs(o+d*tt-vec3(0,1.78,0))/vec3(.62,.6,.62);float a=max(min(q.x,q.y),max(min(q.y,q.z),min(q.x,q.z)));c+=vec3(.65,.85,1.)*smoothstep(.972,.99,a)*(s==0?.5:.2);}
  vec3 q=o+d*g.x;c+=vec3(.5,.7,1.)*.035*smoothstep(.1,0.,abs(fract((q.x+q.y)*.9)-.5)-.12);}
 // the stone's own flare
 vec3 dd=D+vec3(0,.12,0)-o;float along=dot(dd,d);vec3 off=o+d*along-D-vec3(0,.12,0);float ox=dot(off,r),oy=dot(off,v);c+=vec3(.8,.92,1.)*(.0035/(ox*ox*60.+oy*oy+.012)*.12+.0035/(oy*oy*60.+ox*ox+.012)*.12+.012/(ox*ox+oy*oy+.12));
 return c;}
void main(){vec3 c=vec3(0);for(int i=0;i<4;i++){vec2 j=vec2(mod(float(i),2.),floor(float(i)/2.))*.5-.25;vec3 s=render((gl_FragCoord.xy+j-.5*R)/R.y*2.);c+=1.-exp(-s*1.25);}c*=.25;
 vec2 q=gl_FragCoord.xy/R-.5;c*=1.-dot(q,q)*.9;c=pow(max(c,0.),vec3(1./1.5));c+=(h(gl_FragCoord.xy*.7)-.5)*.018;gl_FragColor=vec4(c,1.);}
