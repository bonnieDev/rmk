/** The holographic patterns, like the embossing on old foil stickers */
export const FOILS = { rays: 0, ice: 1, dots: 2, wire: 3, tiles: 4, rings: 5, weave: 6 } as const
export type FoilName = keyof typeof FOILS

export const VERT = `attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`

/**
 * A holographic sticker, scanned and printed in CMYK.
 * 1. Each spot of foil has a groove direction (the embossing).
 * 2. Light bends off the grooves into a color that depends on the angle,
 *    so moving the light (scroll, finger) slides the rainbow along.
 * 3. The result is separated into C, M, Y and K dots, each screen at its own
 *    angle and very slightly out of register.
 * Inside the picture area the same press prints the picture itself, coarse
 * and out of register at first, then hands over to the real image.
 */
export const FRAG = `
precision highp float;
uniform vec2 uR;      // size, css px
uniform vec2 uOrigin; // spot in the page, so neighbours share one light
uniform float uDpr;
uniform vec2 uTilt;
uniform vec4 uHole;   // picture area: x, y, w, h (w = 0: none)
uniform vec4 uCover;  // picture crop: scale.xy, offset.xy
uniform float uReveal;
uniform float uTex;   // 1 = picture ready
uniform float uGloss; // 1 = a picture under glass, 0 = leave the hole alone
uniform int uFoil;
uniform float uSeed;
uniform sampler2D uImg;
const float PI = 3.14159265;

float h1(vec2 p){ p = fract(p*vec2(123.34, 345.45)); p += dot(p, p+34.345); return fract(p.x*p.y); }
vec2 h2(vec2 p){ float n = h1(p); return vec2(n, h1(p+n+7.1)); }
mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }
vec3 spectrum(float t){ return clamp(.52 + .56*cos(2.*PI*(t + vec3(0., .34, .67))), 0., 1.); }

// groove angle, phase, height (0..1)
vec3 emboss(vec2 p){
  if (uFoil == 0) {
    vec2 q = p - uR*vec2(.72, .2);
    float a = atan(q.y, q.x), n = 84./(2.*PI), k = floor(a*n), f = fract(a*n);
    return vec3(a + (h1(vec2(k, uSeed))-.5)*1.1, length(q)*.0022 + h1(vec2(k, 3.))*.35, smoothstep(0., .2, f)*smoothstep(1., .5, f));
  }
  if (uFoil == 1) {
    vec2 g = p/46., b = floor(g), id = b; float d1 = 9., d2 = 9.;
    for (int j=-1;j<=1;j++) for (int i=-1;i<=1;i++) {
      vec2 c = b + vec2(float(i), float(j)); vec2 o = c + h2(c+uSeed) - g; float d = dot(o,o);
      if (d < d1) { d2 = d1; d1 = d; id = c; } else if (d < d2) d2 = d;
    }
    float r = h1(id + uSeed*3.);
    return vec3(r*PI, r*1.7 + dot(p, vec2(cos(r*9.), sin(r*9.)))*.004, smoothstep(0., .09, sqrt(d2)-sqrt(d1)));
  }
  if (uFoil == 2) {
    vec2 g = p/13.; g.x += .5*mod(floor(g.y), 2.); vec2 q = fract(g)-.5; float d = length(q);
    return vec3(atan(q.y, q.x), d*.9, smoothstep(.47, .38, d)*(.55+.45*smoothstep(0., .3, d)));
  }
  if (uFoil == 3) {
    float x = p.x + 5.*sin(p.y*.011 + uSeed); float k = floor(x/7.);
    return vec3((h1(vec2(k, uSeed))-.5)*.7, p.y*.0016 + h1(vec2(k, 1.))*.22, .45+.55*sin(fract(x/7.)*PI));
  }
  if (uFoil == 4) {
    vec2 g = p/27., id = floor(g), q = fract(g)-.5; float s = abs(q.x) > abs(q.y) ? (q.x > 0. ? 0. : 2.) : (q.y > 0. ? 1. : 3.);
    float e = min(abs(abs(q.x)-abs(q.y)), .5-max(abs(q.x), abs(q.y)));
    return vec3(s*PI*.5 + PI*.25*mod(id.x+id.y, 2.), s*.21 + max(abs(q.x), abs(q.y))*.5, smoothstep(0., .05, e));
  }
  if (uFoil == 5) {
    vec2 g = p/vec2(44., 22.); float d = 9.; vec2 b = vec2(0.);
    for (int j=0;j<3;j++) { float y = floor(g.y) - 1. + float(j); float x = floor(g.x + .5*mod(y, 2.)) + .5 - .5*mod(y, 2.);
      vec2 q = (g - vec2(x, y + 1.))*vec2(44., 22.); if (length(q) < 24. && q.y < 1.) { d = length(q)/24.; b = q; break; } }
    return vec3(atan(b.y, b.x), d*1.3, .35+.65*abs(sin(d*PI*4.)));
  }
  vec2 q = rot(.5)*p; vec2 c = floor(q/9.); float over = mod(c.x+c.y, 2.);
  return vec3(over*PI*.5 + .5, dot(q, vec2(.0035, .005)) + over*.3, .4+.6*sin(fract((over > .5 ? q.x : q.y)/9.)*PI));
}

vec3 foil(vec2 p){
  vec3 e = emboss(p);
  vec2 light = vec2(.5 + uTilt.x*.55, .38 - uTilt.y*.8);
  vec2 v = (p/uR - light)*vec2(uR.x/uR.y, 1.);
  vec2 g = vec2(cos(e.x), sin(e.x));
  float along = dot(g, v + uTilt*.6);
  vec3 c = spectrum(along*1.15 + e.y + uTilt.y*.9 + uSeed*.13);
  float fall = exp(-dot(v, v)*1.1);
  float glint = pow(max(0., 1. - abs(dot(vec2(-g.y, g.x), normalize(v + .001)))), 1.6);
  vec3 o = vec3(.05,.06,.09) + c*(.3 + 1.05*glint)*(.5 + .85*fall)*(.35 + .65*e.z);
  o += vec3(1., .86, .6)*pow(glint, 7.)*fall*e.z*.7;
  return o*(.9 + .2*h1(floor(p*uDpr)));
}

// one ink's screen: how much of this spot is covered
float ink(vec2 p, float amt, float ang, float pitch){
  vec2 q = fract(rot(ang)*p/pitch) - .5;
  float r = sqrt(clamp(amt, 0., 1.))*.74, w = .9/(pitch*uDpr);
  return 1. - smoothstep(r-w, r+w, length(q));
}
vec4 sep(vec3 c){ vec3 i = 1.-clamp(c, 0., 1.); float k = min(i.r, min(i.g, i.b))*.92; return vec4((i-k)/(1.-k+.001), k); }
vec3 press(vec4 s, vec2 p, float pitch){
  vec3 o = vec3(1.);
  o *= mix(vec3(1.), vec3(.02,.66,.93), ink(p, s.x, .262, pitch));
  o *= mix(vec3(1.), vec3(.93,.05,.52), ink(p, s.y, 1.309, pitch));
  o *= mix(vec3(1.), vec3(1.,.92,.05), ink(p, s.z, 0., pitch));
  return o*mix(1., .03, ink(p, s.w, .785, pitch));
}
vec3 photo(vec2 p){ return texture2D(uImg, ((p-uHole.xy)/uHole.zw)*uCover.xy + uCover.zw).rgb; }

void main(){
  vec2 p = vec2(gl_FragCoord.x, uR.y*uDpr - gl_FragCoord.y)/uDpr;
  vec2 q = p + uOrigin;
  vec2 d = min(p-uHole.xy, uHole.xy+uHole.zw-p);
  bool inside = uHole.z > 0. && min(d.x, d.y) > 0.;

  if (!inside) {
    // plates a hair out of register
    vec4 s = vec4(sep(foil(p+vec2(1.1,-.5))).x, sep(foil(p-vec2(.9,.6))).y, 0., 0.);
    vec4 m = sep(foil(p)); s.zw = m.zw;
    vec3 c = mix(press(s, q, 3.4), foil(p), .42);
    gl_FragColor = vec4(c, 1.);
    return;
  }
  if (uGloss < .5) { gl_FragColor = vec4(0.); return; }

  // the sticker's gloss: one faint band of color, moving as you tilt
  float b = (p.x*.8 + p.y)/(uR.x*.8 + uR.y) - .5 - uTilt.y*1.3 - uTilt.x*.5;
  float band = exp(-b*b*46.);
  vec3 gloss = foil(p)*band*.3;
  vec4 done = vec4(gloss, band*.05);

  float a = 1. - smoothstep(.72, 1., uReveal);
  if (a > 0.) {
    float off = (1.-uReveal)*9., pitch = mix(11., 3.2, smoothstep(0., .8, uReveal));
    vec3 c;
    if (uTex > .5) {
      vec4 s = vec4(sep(photo(p+vec2(off,-off*.4))).x, sep(photo(p-vec2(off*.8,off*.5))).y, sep(photo(p+vec2(0.,off*.7))).z, sep(photo(p)).w);
      c = press(s, q, pitch);
      c = mix(c, foil(p), .55*(1.-smoothstep(0., .6, uReveal)));
    } else c = foil(p);
    done = mix(done, vec4(c, 1.), a);
  }
  gl_FragColor = done;
}`
