// GLSL used only by the espresso machine page.
import { COMMON } from '../cup/shaders';

/** Polished steel panels. Large flat metal needs softer reflections than small round chrome. */
export const steelFragment = COMMON + /* glsl */ `
  uniform float uDark; // 0 bright steel, 1 dark enamel
  varying vec3 vN,vW,vL;
  void main(){
    vec3 v=normalize(cameraPosition-vW),n=normalize(vN);
    vec3 r=reflect(-v,n);
    // Flat panels are close to the room they mirror, so the picture changes along their height.
    float up=r.y+(vW.y-9.)*.030;
    // Bright above, a soft dark horizon, and the table's colour coming up from below.
    vec3 low=uBg*.46+.10,high=vec3(.86,.85,.84);
    vec3 col=mix(low,vec3(.30,.285,.275),smoothstep(-1.0,-.40,up));
    col=mix(col,vec3(.50,.49,.48),smoothstep(-.42,-.02,up));
    col=mix(col,high,smoothstep(.02,.62,up));
    // Two tall windows lying softly across the front.
    float across=vW.x*.055+r.x*.55;
    float soft=band(across,-.62,-.28,.10)*.55+band(across,.40,.52,.06)*.35;
    col+=soft*.30*(1.-abs(n.y))*(.45+.55*smoothstep(-6.,26.,vW.y));
    col*=.70+.42*max(dot(n,LIGHT),0.);
    col*=.985+.03*noise(vec3(vW.x*.6,vW.y*40.,vW.z*.6));
    vec3 enamel=vec3(.030,.0195,.0145)*(1.+soft*1.3)+uBg*.04*smoothstep(-.2,-.9,r.y);
    col=mix(col,enamel,uDark);
    float shine=pow(max(dot(r,LIGHT),0.),40.)*.55+pow(1.-max(dot(n,v),0.),4.)*.16;
    gl_FragColor=vec4(srgb(col)+shine*mix(1.,.35,uDark),1.);
  }
`;

/** Ground coffee in the basket. The disc is bent into a heap, a flat bed or a tilted one. */
export const groundsVertex = COMMON + /* glsl */ `
  uniform float uLevel,uMound,uLean,uRough;
  varying vec3 vN,vW,vL;
  float up(vec2 p){
    float r=min(dot(p,p),1.);
    return uLevel+uMound*(1.-r)*(1.-.25*r)+uLean*p.x+uRough*(fbm(vec3(p*5.,2.))-.45)*2.;
  }
  void main(){
    vec2 p=position.xz;
    float e=.02,h=up(p);
    vec3 at=vec3(p.x*2.69,h,p.y*2.69);
    vec3 n=normalize(vec3(-(up(p+vec2(e,0.))-h)/(e*2.69),1.,-(up(p+vec2(0.,e))-h)/(e*2.69)));
    vL=at;
    vN=normalize(mat3(modelMatrix)*n);
    vec4 w=modelMatrix*vec4(at,1.);
    vW=w.xyz;
    gl_Position=projectionMatrix*viewMatrix*w;
  }
`;
export const groundsFragment = COMMON + /* glsl */ `
  uniform vec3 uRoast;
  uniform float uFine,uPressed; // 0 to 1
  varying vec3 vN,vW,vL;
  void main(){
    float size=mix(7.,21.,uFine);
    vec2 g=vL.xz*size;
    // Each grain is lit from its own angle.
    float a=noise(vec3(g,1.)),b=noise(vec3(g*1.9+7.,4.));
    vec3 n=normalize(normalize(vN)+vec3(a-.5,0.,b-.5)*mix(1.5,.5,uPressed)*mix(1.2,.7,uFine));
    float lit=.5+.5*dot(n,LIGHT);
    vec3 col=uRoast*mix(.55,1.25,a*.6+b*.4);
    col=mix(col,uRoast*2.1+.02,smoothstep(.74,.90,b)*.35);
    col*=.32+1.0*lit*lit;
    float edge=length(vL.xz)/2.69;
    col*=1.-.45*smoothstep(.84,1.,edge);
    gl_FragColor=vec4(srgb(col),1.);
  }
`;

/** A flat picture, such as a gauge or a display, under the same light. */
export const faceFragment = COMMON + /* glsl */ `
  uniform sampler2D uPicture;
  uniform float uGlow; // 1 for a screen that lights itself
  varying vec3 vN,vW,vL;
  varying vec2 vUv;
  void main(){
    vec4 p=texture2D(uPicture,vUv);
    vec3 v=normalize(cameraPosition-vW),r=reflect(-v,normalize(vN));
    float lit=mix(.80+.22*max(dot(normalize(vN),LIGHT),0.),1.,uGlow);
    // Glass over the picture.
    float shine=smoothstep(.47,.49,vUv.x*.55+vUv.y*.6)*(1.-smoothstep(.62,.64,vUv.x*.55+vUv.y*.6))*.05*(1.-uGlow);
    gl_FragColor=vec4((p.rgb*lit+shine)*p.a,p.a);
  }
`;

/** A soft shadow with the shape of a rounded rectangle. uSoft is the blurred part, from 0 to 1. */
export const patchFragment = COMMON + /* glsl */ `
  uniform float uSoft,uDeep;
  varying vec3 vN,vW,vL;
  varying vec2 vUv;
  void main(){
    vec2 q=abs(vUv-.5)*2.;
    float d=length(max(q-(1.-uSoft),0.))/uSoft;
    float a=pow(1.-clamp(d,0.,1.),1.7)*uDeep;
    gl_FragColor=vec4(srgb(uBg*.10)*a,a);
  }
`;

/** Clear glass for the bean hopper. */
export const hopperFragment = COMMON + /* glsl */ `
  varying vec3 vN,vW,vL;
  void main(){
    vec3 v=normalize(cameraPosition-vW),n=normalize(vN);
    if(dot(n,v)<0.)n=-n;
    float graze=1.-max(dot(n,v),0.);
    vec3 r=reflect(-v,n);
    float shine=windows(r)*.24+pow(graze,4.)*.30+pow(max(dot(r,LIGHT),0.),80.)*.7;
    float a=.05+.45*pow(graze,3.);
    gl_FragColor=vec4(srgb(uBg*.9+.10)*a+shine,a);
  }
`;
