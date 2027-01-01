/**
 * One world per project, each lit by a different light source. `scene` is the
 * whole surface around the picture (or behind the name, when there's no
 * picture); `over` is the same light falling on the picture: rgb is light
 * added, a is how much the picture is shaded.
 *
 * The lights and surfaces come from the pictures in Bonnie's Lightwire folder,
 * two or three mixed into each (named in brackets).
 *
 * T is where the light is: T.y slides as the case scrolls past (about -.4 to
 * .4), T.x follows a finger or the mouse. Nothing moves on its own.
 * p is in CSS px; R is the size of the canvas.
 */
const HEAD = `
precision highp float;
uniform vec2 uR; uniform float uDpr; uniform vec2 uTilt; uniform vec4 uHole;
uniform float uReveal; uniform float uGloss; uniform float uSeed;
const float PI = 3.14159265;
#define R uR
#define T uTilt
float h1(vec2 p){ p = fract(p*vec2(123.34, 345.45)); p += dot(p, p+34.345); return fract(p.x*p.y); }
vec2 h2(vec2 p){ float n = h1(p); return vec2(n, h1(p+n+7.1)); }
float ns(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x), mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ return .5*ns(p)+.27*ns(p*2.03+7.)+.15*ns(p*4.1+3.)+.08*ns(p*8.2+1.); }
mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }
float seg(vec2 p, vec2 a, vec2 b){ vec2 u=b-a, w=p-a; return length(w-u*clamp(dot(w,u)/dot(u,u),0.,1.)); }
float box(vec2 p, vec2 c, vec2 b){ vec2 d=abs(p-c)-b; return length(max(d,0.))+min(max(d.x,d.y),0.); }
// voronoi: distance to the nearest edge, and the cell's id
vec3 cells(vec2 g){ vec2 b=floor(g), id=b; float d1=9., d2=9.;
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 c=b+vec2(float(i),float(j)); vec2 o=c+h2(c+uSeed)-g; float d=dot(o,o);
    if(d<d1){d2=d1;d1=d;id=c;} else if(d<d2) d2=d; }
  return vec3(sqrt(d2)-sqrt(d1), id); }
`

const MAIN = `
void main(){
  vec2 p = vec2(gl_FragCoord.x, uR.y*uDpr - gl_FragCoord.y)/uDpr;
  vec2 d = min(p-uHole.xy, uHole.xy+uHole.zw-p);
  float on = smoothstep(0., 1., uReveal);
  if (uHole.z > 0. && min(d.x, d.y) > 0.) {
    if (uGloss < .5) { gl_FragColor = vec4(0.); return; }
    vec4 o = over(p);
    float a = mix(.86, clamp(o.a, 0., 1.), on);
    gl_FragColor = vec4(min(max(o.rgb, 0.)*on, 1.), a);
    return;
  }
  vec3 c = scene(p)*(.12+.88*on);
  c = 1.-exp(-c*1.25);
  c += (h1(floor(p*uDpr))-.5)*.018;
  gl_FragColor = vec4(clamp(c, 0., 1.), 1.);
}`

const SRC = {
  /** Aether Command: an orange star flaring over the rim of the planet (Cosmic Frontier) */
  orbit: `
vec2 sun(){ return vec2(R.x*(.3+1.1*T.y+.35*T.x), R.y*.035); }
vec3 glow(vec2 p){ vec2 v=p-sun(); float r=length(v); vec2 q=rot(.62)*v; float ray=exp(-abs(q.x)/2.6)*exp(-abs(q.y)/(R.x*.16))+exp(-abs(q.y)/2.6)*exp(-abs(q.x)/(R.x*.16));
  return vec3(1.,.9,.72)*(200./(r*r+90.)) + vec3(1.,.42,.1)*(exp(-r/(R.x*.12))*1.1+ray*.55) + vec3(1.,.5,.16)*exp(-abs(v.y)/3.5)*exp(-abs(v.x)/(R.x*.42))*1.1; }
vec3 scene(vec2 p){ vec2 g=p/9.; vec2 id=floor(g); float s=step(.93,h1(id)); float st=s*smoothstep(.32,.0,length(fract(g)-.5))*(.4+h1(id+3.));
  vec3 c=vec3(.006,.012,.03)+vec3(.05,.08,.15)*pow(fbm(p*.008),2.)*2.+vec3(.8,.9,1.)*st;
  float limb=abs(length(p-vec2(R.x*.5,R.y*2.7))-R.y*1.93); c+=vec3(.12,.5,1.)*(exp(-limb/12.)*1.+exp(-limb/46.)*.3)*(.4+exp(-abs(p.x-sun().x)/(R.x*.35)));
  return c+glow(p); }
vec4 over(vec2 p){ vec2 v=p-sun(); return vec4(glow(p)*.36, .24*smoothstep(R.x*.25,R.x*.95,length(v))); }`,

  /** lil swaps: gold sun shafts in a misty forest (the tiger bunny) */
  canopy: `
float shaft(vec2 p){ float x=p.x+p.y*.75+T.y*R.x*.7+T.x*60.; float a=smoothstep(.42,.72,ns(vec2(x*.018,1.)))*.7+smoothstep(.5,.8,ns(vec2(x*.047,4.)))*.4; return a*(1.15-.6*p.y/R.y); }
float dap(vec2 p){ vec2 q=rot(.35)*p*.02+vec2(T.y*2.6+T.x*.8,T.y*1.3); return smoothstep(.45,.62,fbm(q)*.62+fbm(q*2.1+9.)*.38); }
vec3 leaf(vec2 p, float sc, float sd){ vec2 g=p/sc; vec2 b=floor(g); vec3 c=vec3(0.); float best=0.;
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 id=b+vec2(float(i),float(j)); vec2 o=id+h2(id+sd); float a=h1(id+sd+4.)*6.28; vec2 q=rot(a)*(g-o); float w=.34*(1.-q.x*q.x*1.5); float m=smoothstep(.0,.06,w-abs(q.y))*step(abs(q.x),.8); float z=h1(id+sd+8.);
    if(m*z>best){ best=m*z; float vein=smoothstep(.035,.0,abs(q.y)); c=mix(vec3(.01,.06,.05),vec3(.06,.17,.05),z)*(.7+.6*step(0.,q.y))+vec3(.06,.1,.02)*vein; } }
  return c; }
float motes(vec2 p){ vec2 g=(p+vec2(T.y*60.,-T.y*90.))/44.; vec2 id=floor(g); vec2 c=h2(id+3.)*.6+.2; float r=length(fract(g)-c); return step(.5,h1(id))*(smoothstep(.07,.0,r)+exp(-r*14.)*.35); }
vec3 scene(vec2 p){ float l=shaft(p), d=dap(p); vec3 c=leaf(p,38.,uSeed)+leaf(p+17.,23.,uSeed+5.)*.4; return c*(.7+vec3(4.6,4.1,1.7)*(d*.55+l*.6))+vec3(1.,.74,.25)*l*.13+vec3(.02,.09,.09)+vec3(1.,.8,.4)*motes(p)*(.3+l); }
vec4 over(vec2 p){ float l=shaft(p), d=dap(p); return vec4(vec3(1.,.78,.3)*(l*.13+motes(p)*.3*(.3+l)), .26*(1.-clamp(d*.5+l*.7,0.,1.))); }`,

  /** Otherly & SNBN: a scanner bar crossing a CMYK misprint on matte black (System Failure) */
  scan: `
float bar(vec2 p){ float x=p.x/R.x-.5-T.y*1.25-T.x*.5; return exp(-x*x*22.); }
vec3 ink(float k){ return k<.2?vec3(0.,.85,1.):k<.4?vec3(1.,.05,.62):k<.6?vec3(1.,.88,.05):k<.72?vec3(.15,.2,1.):k<.86?vec3(.95,.97,1.):vec3(1.,.15,.1); }
vec3 blocks(vec2 p){ float row=floor(p.y/7.); float big=floor(p.y/28.); float w=9.+46.*pow(h1(vec2(row,3.)),3.); float sh=(h1(vec2(big,8.))-.5)*80.*(T.y+.3); vec2 id=vec2(floor((p.x+sh)/w),row); float k=h1(id+1.7); float dens=.2+.62*smoothstep(.35,.7,ns(vec2(p.x*.013,big*1.7))); return ink(h1(id+5.))*step(1.-dens,k); }
vec3 scene(vec2 p){ float b=bar(p); float pap=.03+.02*h1(floor(p)); vec3 k=blocks(p); return vec3(pap)*(1.+b*4.)+k*(.13+1.7*b)+vec3(.8,.95,1.)*exp(-abs(p.x/R.x-.5-T.y*1.25-T.x*.5)*R.x*.35)*.8; }
vec4 over(vec2 p){ float x=p.x-R.x*(.5+T.y*1.25+T.x*.5); float b=bar(p); vec3 f=vec3(exp(-abs(x+5.)*.22),exp(-abs(x)*.22),exp(-abs(x-5.)*.22)); return vec4(f*.42+vec3(.7,.85,1.)*b*.07, .42*(1.-b)); }`,

  /** CaMeL Symbolic Airlock: a furnace burning behind steel plates (the bareMETAL picture in the Lightwire folder) */
  forge: `
vec2 core(){ return R*vec2(.5+T.x*.4+T.y*.9,.5+T.y*.5); }
float heat(vec2 p){ vec2 v=(p-core())/R; return exp(-dot(v,v)*5.); }
float sparks(vec2 p){ vec2 q=rot(.5)*(p+vec2(-T.y*160.,T.y*260.)); vec2 g=q/vec2(30.,52.); vec2 id=floor(g); vec2 c=h2(id+2.)*.6+.2; vec2 e=(fract(g)-c)*vec2(30.,52.); return step(.62,h1(id+6.))*exp(-abs(e.x)*1.5-abs(e.y)*.35); }
vec3 scene(vec2 p){ float row=floor(p.y/74.); vec2 sz=vec2(118.,74.); vec2 q=vec2(mod(p.x+mod(row,2.)*52.,sz.x),mod(p.y,sz.y)); vec2 e=min(q,sz-q); float cut=(e.x+e.y-11.)*.707; float d=min(min(e.x,e.y),cut)-2.2; vec2 id=vec2(floor((p.x+mod(row,2.)*52.)/sz.x),row);
  float br=fbm(vec2(p.x*.018,p.y*1.5)+id*7.); float scr=smoothstep(.75,.95,ns(rot(.6+h1(id))*p*vec2(.02,1.1))); float rust=smoothstep(.5,.75,fbm(p*.03+4.)); float h=heat(p);
  vec3 a=(vec3(.15,.165,.185)*(.45+br)+scr*.09)*(1.-.35*rust)+vec3(.09,.035,.01)*rust; a+=vec3(.5,.52,.55)*smoothstep(2.6,.6,d)*step(0.,d)*.3;
  float riv=smoothstep(3.8,2.9,length(e-vec2(20.,11.))); a+=riv*vec3(.12); a*=.65+h*.8; a+=vec3(1.,.4,.08)*(exp(-max(d,0.)*.3)*1.1+exp(-max(d,0.)*.07)*.3)*h;
  vec3 fire=mix(vec3(.5,.06,.0),vec3(3.6,1.7,.45),h); return mix(a,fire*(.2+h*1.3)*(.55+.9*fbm(p*.09+T*6.)),smoothstep(.4,-.5,d))+vec3(1.,.55,.15)*sparks(p)*1.4*(.25+h); }
vec4 over(vec2 p){ vec2 q=min(p-uHole.xy,uHole.xy+uHole.zw-p); float e=exp(-min(q.x,q.y)*.04); return vec4(vec3(1.,.42,.08)*(e*heat(p)*.75)+vec3(1.,.6,.2)*sparks(p)*.75, .12); }`,

  /** bareMETAL: sun through a loft's windows, an equation etched in every pane (her loft picture) */
  loft: `
vec3 tint(vec2 id){ float h=h1(id+3.); return h<.34?vec3(1.,.5,.1):h<.58?vec3(.2,.42,.95):h<.78?vec3(.16,.62,.36):vec3(.82,.78,.74); }
// one row of panes fills each rim, the rest share the space between: index, 0-1 across, size
vec3 ax(float p, float a, float b, float L){ if(p<a) return vec3(0.,p/a,a); if(p>b) return vec3(99.,(p-b)/(L-b),L-b); float n=max(floor((b-a)/(a*1.15)+.5),1.), s=(b-a)/n, k=floor((p-a)/s); return vec3(k+1.,(p-a)/s-k,s); }
float etch(vec2 q, float w, float h){ float r=length(q), a=atan(q.y,q.x), n=5.+floor(h*4.), s=6.2832/n; float d=min(abs(r-.33),abs(r-(.12+.1*h1(vec2(h,2.))))); float aa=mod(a,s)-s*.5; d=min(d,max(abs(r*sin(mod(a+s*.5,s)-s*.5)),r-.38)); d=min(d,abs(r*cos(aa)-.33*cos(s*.5)*(.72+.2*h))); if(h>.72) d=min(d,max(abs(q.y-.13*sin(q.x*26.)),abs(q.x)-.33)); return smoothstep(w,w*.35,d)+smoothstep(.05,.03,r); }
vec3 scene(vec2 p){ vec4 f=uHole.z>0.?vec4(uHole.xy,uHole.xy+uHole.zw):vec4(56.,56.,R-56.); vec3 x=ax(p.x,f.x,f.z,R.x), y=ax(p.y,f.y,f.w,R.y); vec2 id=vec2(x.x,y.x), sz=vec2(x.z,y.z), q=vec2(x.y,y.y); vec2 e=min(q,1.-q)*sz; float d=min(e.x,e.y);
  float sun=exp(-pow(length((p-R*vec2(.24+T.y*1.3+T.x*.5,.1))/R)*1.25,2.)); vec3 t=tint(id); float s=min(sz.x,sz.y); float dirt=.55+.8*fbm(p*.045+id*5.);
  vec3 g=t*dirt*(.16+1.15*sun)+vec3(1.,.8,.55)*pow(sun,4.)*.4*dirt; g+=vec3(1.,.96,.88)*etch((q-.5)*sz/s,1.5/s,h1(id+8.))*(.16+.9*sun);
  vec3 bar=vec3(.03,.028,.026)*(.6+fbm(p*.2))+vec3(1.,.7,.4)*smoothstep(1.,.0,abs(d-2.6))*.3*sun; return mix(bar,g,smoothstep(2.4,3.6,d)); }
vec4 over(vec2 p){ vec2 q=p-uHole.xy; float h=uHole.w; vec2 g=vec2((q.x-q.y*.62)/h+T.y*1.5+T.x*.5,(q.y+q.x*.16)/h+T.y*.5)*vec2(4.6,3.1); vec2 id=floor(g), e=min(fract(g),1.-fract(g)); float pane=smoothstep(.02,.13,e.x)*smoothstep(.02,.13,e.y); float u=(q.x-q.y*.62)/uHole.z-.34-T.y*.9-T.x*.3; float band=exp(-u*u*11.); float dust=.8+.4*fbm(p*.02); return vec4(tint(id+20.)*pane*band*dust*.36+vec3(1.,.6,.25)*band*.035,.16*(1.-band*pane)); }`,

  /** Kinedic Bloom: a flower of lit gold wire, opening toward you (Ghost Crown) */
  crown: `
vec4 petal(vec2 v, float n, float o, float tw, float sd){ float r=length(v), a=atan(v.y,v.x)+tw; float st=6.2832/n; float k=floor(a/st+.5); float f=a-k*st; float side=sign(f); vec2 q=r*vec2(cos(f),abs(sin(f))); float hs=st*.5; vec2 dir=vec2(cos(hs),sin(hs));
  vec2 A=vec2(o,0.), B=dir*o*.6, C=vec2(o*.46,0.), D=dir*o*.27; float l=1e3; l=min(l,seg(q,A,B)); l=min(l,seg(q,C,B)); l=min(l,seg(q,A,D)); l=min(l,seg(q,C,D)); l=min(l,seg(q,D,A*.0+D*.35));
  vec2 e=B-A; float inside=step(0.,e.x*(q.y-A.y)-e.y*(q.x-A.x)); float cell=step(0.,(q.x-D.x)*(A.y-D.y)-(q.y-D.y)*(A.x-D.x)); float fa=h1(vec2(mod(k,n)+sd,side+cell*3.)); return vec4(l,inside*step(.45,fa)*(.3+.7*fa),length(q-A),r); }
vec3 scene(vec2 p){ float m=min(R.x,R.y); vec2 c=R*vec2(.5+T.x*.25,.46); vec2 v=(p-c)/m; vec3 o=vec3(.006,.012,.026)+vec3(.02,.03,.05)*fbm(p*.01); float op=1.+.7*T.y;
  for(int i=0;i<2;i++){ float f=float(i); vec4 w=petal(v,7.,(.82-.34*f)*op,T.y*(.9-f*1.6)+f*.449+.22,f*17.); float l=w.x*m; vec3 g=mix(vec3(1.,.5,.08),vec3(1.,.72,.25),f*.5);
    o+=g*(exp(-l*l*.7)*1.15+exp(-l*.16)*.13+w.y*.34*(1.15-w.w))+vec3(.1,.45,1.)*exp(-pow(l-2.4,2.)*1.2)*.22+vec3(1.,.9,.7)*exp(-w.z*m*.3)*.9; }
  o+=vec3(1.,.75,.35)*(.004/(dot(v,v)+.004)); return o; }
vec4 over(vec2 p){ return vec4(0.); }`,

  /** Bounce Cal: hard sun on raw concrete (Structural Defiance) */
  concrete: `
float slat(vec2 p){ vec2 q=rot(-.42-T.x*.2)*p; float s=fract(q.y/38.+T.y*2.8); float l=smoothstep(.1,.15,s)*smoothstep(.64,.59,s); return l*smoothstep(4.,6.,abs(mod(q.x,210.)-105.)); }
vec3 scene(vec2 p){ float n=fbm(p*.02)*.6+fbm(p*.16)*.4; float pit=smoothstep(.79,.86,ns(p*.23+3.))*smoothstep(.4,.7,ns(p*.03)); float brd=smoothstep(1.5,.2,abs(mod(p.y+uSeed*9.,86.)-2.)); float tie=smoothstep(5.,3.8,length(mod(p-vec2(20.,43.),vec2(150.,86.))-vec2(8.))); float s=slat(p);
  vec3 c=vec3(.5,.495,.48)*(.45+n)*(1.-.55*pit)*(1.-.45*brd)*(1.-.7*tie); return c*(vec3(.14,.155,.19)+vec3(2.5,2.25,1.85)*s); }
vec4 over(vec2 p){ float s=slat(p); return vec4(vec3(1.,.9,.7)*s*.05, .4*(1.-s)); }`,

  /** Kinedic Tripwire: the laser grid */
  laser: `
vec3 beams(vec2 p){ vec3 c=vec3(0.); float z=.6+.8*fbm(p*.02+T.y);
  for(int i=0;i<9;i++){ float f=float(i); float a=h1(vec2(f,2.)), b=h1(vec2(f,5.)); float sw=T.y*(h1(vec2(f,9.))-.5)*1.6+T.x*.12; vec2 s,e; if(i<6){ s=vec2(-4.,R.y*(a+sw)); e=vec2(R.x+4.,R.y*(b-sw)); } else { s=vec2(R.x*(a+sw),-4.); e=vec2(R.x*(b-sw),R.y+4.); }
    float d=seg(p,s,e); c+=vec3(1.,.35,.28)*exp(-d*d*.9)*1.5+vec3(1.,.03,.06)*(1.6/(d+2.2)*z*.55+exp(-d*.045)*.05); } return c; }
vec3 scene(vec2 p){ float n=fbm(p*.05); return vec3(.02,.008,.014)*(.6+n)+beams(p); }
vec4 over(vec2 p){ return vec4(beams(p)*.38, .12); }`,

  /** Tech Literacy, Translated: gold-flecked rice paper in window light (Ko Haku) */
  washi: `
float win(vec2 p){ float x=(p.x*.7-p.y*.5)/R.x-T.y*.9-T.x*.35; return .45+.55*smoothstep(.75,-.35,x); }
float fibre(vec2 p, float sc, float sd){ vec2 g=p/sc; vec2 id=floor(g); vec2 c=h2(id+sd)*.5+.25; vec2 q=rot(h1(id+sd+2.)*6.28)*(fract(g)-c); q.y+=q.x*q.x*1.6; return step(.45,h1(id+sd+4.))*smoothstep(.028,.0,abs(q.y))*smoothstep(.3,.18,abs(q.x)); }
vec2 fleck(vec2 p){ vec2 g=p/27.; vec2 id=floor(g); vec2 c=h2(id+11.)*.5+.25; vec2 q=fract(g)-c; float r=length(q)+(.1*ns(p*.5)-.05); float m=step(.52,h1(id+13.))*smoothstep(.13,.09,r/(.45+h1(id+17.))); return vec2(m,pow(.5+.5*cos(h1(id+19.)*6.28+T.y*9.+T.x*4.),3.)); }
vec3 scene(vec2 p){ float g=fbm(p*.35)*.5+fbm(p*.06)*.5; vec3 c=vec3(1.72,1.56,1.27)*(.78+.42*g); c=mix(c,vec3(.75,.5,.25),fibre(p,33.,1.)*.6); c=mix(c,vec3(.3,.25,.2),fibre(p+9.,71.,5.)*.75); vec2 f=fleck(p); c*=win(p); return mix(c,vec3(.75,.42,.07)*(.6+2.4*f.y),f.x); }
vec4 over(vec2 p){ return vec4(vec3(1.,.8,.45)*win(p)*.03, .42*(1.-win(p))); }`,

  /** The Digital Decoder: light raking across gold leaf (the gold flecks, close up) */
  gold: `
float ht(vec2 p){ vec3 c=cells(p*.022); return fbm(p*.05+h1(c.yz)*9.)*1.2+smoothstep(0.,.1,c.x)*.22+fbm(p*.4)*.09; }
vec3 scene(vec2 p){ float e=1.3; float h0=ht(p); vec2 n=vec2(ht(p+vec2(e,0.))-h0,ht(p+vec2(0.,e))-h0)/e*11.; vec3 N=normalize(vec3(-n,1.)); vec3 L=normalize(vec3(cos(T.y*3.+1.2+T.x),sin(T.y*3.+1.2)*.8-.3,.55)); vec3 H=normalize(L+vec3(0.,0.,1.)); float s=pow(max(dot(N,H),0.),26.), d=max(dot(N,L),0.);
  return vec3(.52,.29,.06)*(.16+d*.95)+vec3(1.6,1.08,.42)*s*1.2+vec3(1.,.9,.7)*pow(s,5.)*.8; }
vec4 over(vec2 p){ float b=(p.x*.8+p.y)/(R.x*.8+R.y)-.5-T.y*1.4-T.x*.5; float g=exp(-b*b*60.); return vec4(vec3(1.,.74,.28)*g*(.1+.2*step(.86,ns(p*.45))), .16*(1.-g)); }`,

  /** Skull & Beau: marquee bulbs in a wire cage (Arc Weld) */
  marquee: `
vec3 scene(vec2 p){ vec2 a=uHole.xy*.5, b=uHole.z>0.?vec2(R.x-uHole.x*.5, uHole.y*1.5+uHole.w):R-14.; vec2 z=rot(PI*.25)*p*vec2(1.); vec2 zz=abs(mod(z,13.)-6.5); float mesh=smoothstep(1.7,.7,min(zz.x,zz.y)); float mh=smoothstep(1.,.2,min(abs(zz.x-.5),abs(zz.y-.5))); vec3 c=vec3(.05,.012,.03)*(.5+fbm(p*.05))+mesh*vec3(.12,.1,.11)+mh*vec3(.12,.08,.06);
  // bulbs, spaced evenly around the frame's middle line
  vec2 sz=b-a; vec2 n=max(floor(sz/27.),1.); vec2 st=sz/n; vec2 k=clamp(floor((p-a)/st+.5),vec2(0.),n); vec2 e1=vec2(k.x, (p.y-a.y)<sz.y*.5?0.:n.y), e2=vec2((p.x-a.x)<sz.x*.5?0.:n.x, k.y);
  for(int i=0;i<2;i++){ vec2 e=i==0?e1:e2; vec2 c0=a+e*st; float r=length(p-c0); float on=.42+.58*pow(.5+.5*cos((e.x-e.y)*1.05-T.y*13.-T.x*4.),1.5); c+=vec3(1.,.8,.5)*smoothstep(5.8,4.4,r)*on*1.5+vec3(1.,.5,.2)*exp(-r*.13)*on*.62; } return c; }
vec4 over(vec2 p){ vec2 q=(p-uHole.xy)/uHole.zw; float x=.5+T.y*.9+T.x*.5; float w=.06+.2*q.y; float s=smoothstep(w,w*.55,abs(q.x-x-(q.y-.5)*T.y*.5)); vec2 d=min(q,1.-q); float e=exp(-min(d.x*uHole.z,d.y*uHole.w)*.05); return vec4(vec3(1.,.72,.92)*s*.15+vec3(1.,.5,.22)*e*.3, .2*(1.-s)); }`,

  /** Cher Bomba: a film projector's amber beam, full of dust (Emerge) */
  projector: `
vec2 pj(){ return vec2(R.x*1.03,-R.y*.05); }
float cone(vec2 p){ vec2 v=p-pj(); float a=atan(v.y,-v.x); float t=.62+T.y*.75+T.x*.3; float f=.75+.5*fbm(vec2(a*16.,2.)); return smoothstep(.34,.0,abs(a-t))*f*(.35+.65*exp(-length(v)/R.x)); }
float dust(vec2 p){ float o=0.; for(int i=0;i<2;i++){ float s=26.+18.*float(i); vec2 g=(p+vec2(T.y*90.,-T.y*60.)*(1.+float(i)))/s; vec2 id=floor(g); vec2 c=h2(id+float(i)*5.)*.7+.15; o+=step(.45,h1(id+9.))*smoothstep(.055,.0,length(fract(g)-c)); } return o; }
vec3 scene(vec2 p){ vec3 c=vec3(.035,.022,.014)*(.6+.8*fbm(p*.07)); float y1=uHole.y*.5, y2=R.y-uHole.y*.5; float k=uHole.z>0.?min(uHole.y*.27,9.):9.; float x=mod(p.x+T.y*120.,k*4.2)-k*2.1; float hol=min(box(vec2(x,p.y),vec2(0.,y1),vec2(k*.95,k*.62)),box(vec2(x,p.y),vec2(0.,uHole.y*1.5+uHole.w),vec2(k*.95,k*.62))); float b=cone(p); c+=vec3(1.,.68,.32)*b*.55+vec3(1.,.9,.7)*dust(p)*b*2.; c=mix(c,vec3(1.,.78,.46)*(.5+2.4*b),smoothstep(1.,-1.,hol)); return c+vec3(1.,.5,.15)*exp(-max(hol,0.)*.22)*(.12+.5*b); }
vec4 over(vec2 p){ float b=cone(p); return vec4(vec3(1.,.74,.38)*b*.3+vec3(1.,.9,.7)*dust(p)*b*.8, .26*(1.-b)); }`,

  /** Bunny Anarchy: a neon tube on heavy denim (Oxiom and the stitched jacket) */
  neon: `
vec4 rc(){ return uHole.z>0.?vec4(uHole.xy*.5,uHole.xy*1.5+uHole.zw):vec4(14.,14.,R-14.); }
vec3 tube(vec2 p, out float d){ vec4 f=rc(); d=abs(box(p,(f.xy+f.zw)*.5,(f.zw-f.xy)*.5-6.)-6.); float k=smoothstep(-40.,40.,p.x/R.x*400.-200.-T.y*520.+(p.y/R.y-.5)*160.); return mix(vec3(1.,.05,.42),vec3(1.,.42,.04),k); }
vec3 scene(vec2 p){ float d; vec3 k=tube(p,d); float tw=.5+.5*sin((p.x+p.y*.55)*1.75); float th=h1(vec2(floor(p.x*.8),floor(p.y*.12))); float wear=fbm(p*.035); vec3 a=mix(vec3(.02,.035,.075),vec3(.13,.2,.33),tw*(.35+.5*th))*(.5+1.1*wear);
  vec4 f=rc(); float e=box(p,(f.xy+f.zw)*.5,(f.zw-f.xy)*.5); float along=mod(p.x+p.y,9.); float st=smoothstep(6.3,5.6,along)*(smoothstep(1.3,.6,abs(e-9.))+smoothstep(1.3,.6,abs(e-14.5))); a=mix(a,vec3(.75,.36,.08),st*.85); a*=1.-.5*smoothstep(2.4,.4,abs(e-11.7));
  return a*(.35+k*4.6*exp(-d*.06)+.5*exp(-d*.05))+k*(exp(-d*d*.1)*1.5+exp(-d*.16)*.3)+vec3(1.)*exp(-d*d*.7)*1.3; }
vec4 over(vec2 p){ float d; vec3 k=tube(p,d); return vec4(k*(exp(-d*.035)*.34+exp(-d*.012)*.08), .14); }`,

  /** Kinedic Drop: stacked glass, lit from its edges in amber and cyan (Density Flux) */
  glass: `
vec3 rain(float t){ return clamp(abs(fract(t+vec3(0.,.67,.33))*6.-3.)-1.,0.,1.); }
vec3 panes(vec2 p){ vec3 c=vec3(0.); float w=uHole.z>0.?uHole.x:34.; for(int i=0;i<5;i++){ float f=float(i); float in0=w*(.18+.42*f)+f*f*3.; vec2 o=vec2(T.x*22.,T.y*34.)*(f-1.)*.55; float d=box(p,R*.5+o,R*.5-in0); vec3 k=mod(f,2.)<.5?vec3(1.,.5,.1):vec3(.15,.75,1.); float a=abs(d); float fade=1./(1.+f*.35);
    c+=k*(exp(-a*a*.8)*1.25+exp(-a*.2)*.22)*fade; vec2 q=p-R*.5-o; float t=atan(q.y/R.y,q.x/R.x); float hot=pow(.5+.5*cos(t*2.-T.y*9.-T.x*4.+f*1.7),12.); float s=smoothstep(0.,2.,-d)*smoothstep(26.,2.,-d); c+=mix(vec3(1.),rain(-d/26.+.55),.85)*hot*s*.75*fade; } return c; }
vec3 scene(vec2 p){ return vec3(.008,.016,.03)+vec3(.01,.025,.045)*fbm(p*.02)+panes(p); }
vec4 over(vec2 p){ return vec4(panes(p)*.5, .1); }`,

  /** Color Dance: a prism splitting light across scratched black steel (The Brutalist Digest) */
  prism: `
vec3 rain(float t){ return clamp(abs(fract(t*.83+vec3(0.,.67,.33))*6.-3.)-1.,0.,1.)*smoothstep(0.,.08,t)*smoothstep(1.,.92,t); }
float pos(vec2 p){ return ((p.x+p.y*.62)/(R.x+R.y*.62)-.5-T.y*.95-T.x*.4)*2.1+.5; }
vec3 leak(vec2 p){ float row=floor(p.y/5.); float j=(h1(vec2(row,floor(p.x/22.)))-.5)*.16*step(.55,h1(vec2(floor(p.y/20.),2.))); vec3 c=rain(pos(p)+j)*.9; c+=rain((pos(p)-1.22)*3.2)*.55+rain((pos(p)+.36)*4.)*.5; return c; }
vec3 scene(vec2 p){ float br=fbm(vec2(p.x*.02,p.y*1.4)); float a=smoothstep(.72,.95,ns(rot(.5)*p*vec2(.018,1.2)))+smoothstep(.75,.95,ns(rot(-.8)*p*vec2(.022,1.1))); float d=smoothstep(.5,.8,fbm(p*.025)); vec3 m=vec3(.075,.078,.085)*(.45+br)*(1.-.4*d)+a*.05; vec3 l=leak(p); return m*(1.+l*7.)+l*(.62+a*.5)*(.55+.6*br); }
vec4 over(vec2 p){ return vec4(leak(p)*.2, .1); }`,

  /** Listening Room: a record as a lit dial, amber and cyan (the reactor rings) */
  rings: `
float arc(float r, float a, float at, float w, float n, float sd){ float k=floor((a/6.2832+.5)*n); float on=step(.38,h1(vec2(k,sd))); float f=fract((a/6.2832+.5)*n); float l=abs(r-at)-w; return on*smoothstep(.02,.05,f)*smoothstep(.98,.95,f)*smoothstep(1.2,-.2,l); }
vec3 scene(vec2 p){ vec2 v=p-R*.5; float r=length(v), a=atan(v.y,v.x); float m=length(R)*.5; float t=.75+T.y*2.2+T.x; float w1=pow(abs(cos(a-t)),30.), w2=pow(abs(cos(a-t-.8)),60.); float gr=.55+.45*sin(r*2.6); float tr=smoothstep(.0,.12,abs(fract(r/43.+.2)-.5));
  vec3 c=vec3(.01,.014,.022)*(.7+gr*.6)+(vec3(1.,.58,.18)*w1*.8+vec3(.2,.75,1.)*w2*.6)*(gr*.75+.12)*tr*(.7+.6*ns(vec2(r*.55,a*3.)))*(1.-.4*r/m);
  float mr=min(R.x,R.y); vec3 A=vec3(1.,.55,.1), C=vec3(.15,.85,.95);
  for(int i=0;i<6;i++){ float f=float(i); float dir=mod(f,2.)*2.-1.; float aa=mod(a+T.y*(2.6-f*.3)*dir+f*1.3+PI,6.2832)-PI; float at=mr*(.2+.075*f); vec3 k=mod(f,3.)<1.5?A:C; float hot=.55+.9*pow(.5+.5*cos(a-t),4.); c+=k*(arc(r,aa,at,1.+2.4*h1(vec2(f,4.)),9.+f*4.,f)*hot+exp(-abs(r-at)*.13)*.1+exp(-pow(r-at-7.,2.)*1.2)*.3); }
  float lb=mr*.15; c=mix(c,vec3(.012,.018,.03)+A*exp(-abs(r-lb)*.25)*.8,smoothstep(lb+1.,lb-1.,r)); return c+C*exp(-abs(v.y)/2.5)*exp(-abs(v.x)/(R.x*.3))*.35; }
vec4 over(vec2 p){ return vec4(0.); }`,

  /** Flyli: a hot wire strung around the frame, on rough concrete (the amber tube, Kinematic Shadows) */
  filament: `
vec3 scene(vec2 p){ vec4 h=uHole.z>0.?uHole:vec4(R*.14,R*.72); vec2 c=h.xy+h.zw*.5; float rim=max(6.,min(h.x,h.y)*.5);
  float d=abs(box(p,c,h.zw*.5+rim)+1.6*sin((p.x+p.y)*.09)); vec2 l=vec2(R.x*(.5+.9*T.y+.35*T.x),R.y*(.12+.3*abs(T.y)));
  float hot=.22+1.5*exp(-dot((p-l)/R,(p-l)/R)*7.); float con=.55+.6*fbm(p*.05)+.25*ns(p*.6); float pit=smoothstep(.8,.86,ns(p*.11));
  vec3 A=vec3(1.,.55,.1); vec3 k=vec3(.028,.032,.042)*con*(1.-.6*pit); k+=A*con*(1.-.5*pit)*(exp(-d*.07)*.34+exp(-d*.018)*.1)*hot;
  float knot=smoothstep(3.2,2.,length(vec2(mod(p.x+p.y,58.)-29.,d*1.6))); return k+mix(A,vec3(1.,.93,.78),hot*.6)*(exp(-d*d*.35)*1.7+exp(-d*.42)*.55)*hot+vec3(1.,.85,.6)*knot*hot*.5; }
vec4 over(vec2 p){ return vec4(0.); }`,

  /** SNBN: test-card bars glowing through the phosphor dots of an old TV */
  broadcast: `
vec3 bars(float x){ float k=mod(floor(x*7.),7.); return k<1.?vec3(.85,.84,.78):k<2.?vec3(.92,.67,.02):k<3.?vec3(.05,.7,.68):k<4.?vec3(.12,.66,.22):k<5.?vec3(.95,.1,.5):k<6.?vec3(.82,.12,.09):vec3(.22,.2,.72); }
vec3 scene(vec2 p){ float x=p.x/R.x+T.y*.45+T.x*.12+1.; float roll=exp(-pow((p.y/R.y-.5-T.y*1.3)*2.6,2.)); float bend=(ns(vec2(floor(p.y/3.),3.))-.5)*.02*roll;
  vec3 c=bars(x+bend); vec2 q=vec2(p.x,p.y+3.*mod(floor(p.x/7.5),2.)); float s=mod(floor(q.x/2.5),3.); vec3 m=s<1.?vec3(1.,.14,.14):s<2.?vec3(.14,1.,.14):vec3(.14,.14,1.); float gap=smoothstep(0.,1.2,mod(q.y,6.));
  vec3 o=c*m*gap*(.32+1.5*roll)+c*.07; if(uHole.z>0.){ float d=box(p,uHole.xy+uHole.zw*.5,uHole.zw*.5); o*=.45+.9*exp(-d*.05); } return o; }
vec4 over(vec2 p){ float y=p.y/R.y-.5-T.y*1.3; float b=exp(-y*y*26.); return vec4(vec3(.95,.55,.85)*b*.1, .2*(1.-b)); }`,

  /** Velvet Risograph: three neon halftone plates on velvet black, a little out of register, under grain */
  riso: `
float dots(vec2 p, float a, float s, float k){ vec2 q=rot(a)*p/s; vec2 f=fract(q)-.5; return smoothstep(.08,-.08,length(f)-.56*sqrt(k)); }
float plate(vec2 p, float o){ return smoothstep(.42,.62,fbm(p*.0052+o)); }
vec3 ink(vec2 p){ vec2 sh=vec2(T.y*9.+T.x*4.,T.y*5.-T.x*2.); vec3 C=vec3(.094,.824,.961)*1.6, M=vec3(.949,.361,.635)*1.6, Y=vec3(.969,.89,.298)*1.6;
  float kc=plate(p+sh,1.), km=plate(p-sh,11.), ky=plate(p+sh.yx,23.);
  float c1=dots(p+sh,.26,6.,kc), m1=dots(p-sh,1.31,6.,km), y1=dots(p+sh.yx,0.,6.,ky);
  vec3 c=vec3(0.); c=mix(c,Y,y1); c=mix(c,M,m1*(1.-y1*.5)); c=mix(c,C,c1*(1.-max(m1,y1)*.5));
  float e=min(min(abs(kc-.5),abs(km-.5)),abs(ky-.5)); return c*smoothstep(.02,.08,e); }
vec3 scene(vec2 p){ vec3 base=vec3(.011,.010,.013)*(.8+.4*fbm(p*.03)); vec3 c=base+ink(p)*.85; float g=h1(floor(p*.75))-.5; return max(c*(1.+g*.22)+g*.012, 0.); }
vec4 over(vec2 p){ float g=h1(floor(p*.75)+3.)-.5; return vec4(vec3(1.)*max(g,0.)*.05, .04); }`,

  /** Frostbyte: cold light from inside the ice (the blue core) */
  ice: `
vec3 scene(vec2 p){ vec2 l=R*vec2(.5+T.x*.5+T.y*.6,.55-T.y*.3); vec2 w=p+18.*vec2(fbm(p*.02),fbm(p*.02+5.)); vec3 a=cells(w*.013), b=cells(w*.034+3.); float r=length((p-l)/R); float core=exp(-r*r*5.5); float fa=h1(a.yz), fb=h1(b.yz+2.);
  vec3 c=mix(vec3(.01,.045,.12),vec3(.1,.62,.95),core*(.45+.75*fa))*(.65+.5*fb); c+=vec3(.75,.95,1.)*(smoothstep(.035,.0,a.x)*.75+smoothstep(.03,.0,b.x)*.2)*(.22+core*1.2); c+=vec3(.55,.35,1.)*pow(fa,3.)*core*.4;
  vec2 d=min(p,R-p); float e=min(d.x,d.y); float fr=smoothstep(46.,0.,e+36.*(fbm(p*.07)-.5)); c+=vec3(.6,.8,.95)*fr*(.25+.6*fbm(p*.5)); vec2 g=p/7.; c+=step(.985,h1(floor(g)+floor(T*9.)*.0))*pow(.5+.5*cos(h1(floor(g))*40.+T.y*16.),6.)*smoothstep(.4,.0,length(fract(g)-.5))*1.4; return c; }
vec4 over(vec2 p){ return vec4(0.); }`,
} as const

export type WorldName = keyof typeof SRC | 'sticker'

export const worldFrag = (w: keyof typeof SRC) => HEAD + SRC[w] + MAIN
