// All the GLSL. Everything is lit by the same light and the same imaginary room, in world space,
// with lengths in centimetres.

export const MAX_LAYERS = 14; // seven in Make your own, and seven more that are still draining away
export const RINGS = 48;                    // heights sampled up each cup
export const BODY_POINTS = RINGS * 2 + 8;   // outside, rim and inside of the glass
export const SHADOW_SLICES = 7;

export const COMMON = /* glsl */ `
  const vec3 LIGHT = vec3(-.52,.70,.49);
  uniform vec3 uBg;
  uniform float uTime;
  vec3 srgb(vec3 c){
    c=max(c,0.);
    return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
  }
  float hash(vec3 p){
    p=fract(p*.1031);
    p+=dot(p,p.zyx+31.32);
    return fract((p.x+p.y)*p.z);
  }
  float noise(vec3 p){
    vec3 i=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(
      mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
      mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
  }
  float fbm(vec3 p){ return noise(p)*.55+noise(p*2.07+9.1)*.29+noise(p*4.3+3.7)*.16; }
  float band(float x,float a,float b,float soft){ return smoothstep(a-soft,a+soft,x)*(1.-smoothstep(b-soft,b+soft,x)); }
  // Two window reflections on a curved wall: a wide one on the left, a thin one on the right.
  float windows(vec3 r){
    return band(r.x,-.77,-.60,.03)+band(r.x,.71,.755,.02)*.55;
  }
`;

const ICE = /* glsl */ `
  #define CUBES 6
  uniform mat4 uIce[CUBES];
  uniform float uIceHalf,uIceOn;
  // Distance to the nearest ice cube, in cm. Negative inside.
  float iceDistance(vec3 p){
    float d=9.;
    for(int i=0;i<CUBES;i++){
      vec3 q=abs((uIce[i]*vec4(p,1.)).xyz)-uIceHalf+.32;
      d=min(d,length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-.32);
    }
    return d;
  }
`;

/** Cup walls and the liquid inside them share this. The shape arrives as a list of points. */
export const latheVertex = (points: number) => /* glsl */ `
  uniform vec4 uShape[${points}]; // radius, height, normal out, normal up
  varying vec3 vN,vW,vL;
  varying float vPoint;
  void main(){
    vec4 s=uShape[int(position.z+.5)];
    vec3 p=vec3(position.x*s.x,s.y,position.y*s.x);
    vL=p;
    vPoint=position.z;
    vN=normalize(mat3(modelMatrix)*vec3(position.x*s.z,s.w,position.y*s.z));
    vec4 w=modelMatrix*vec4(p,1.);
    vW=w.xyz;
    gl_Position=projectionMatrix*viewMatrix*w;
  }
`;

export const plainVertex = /* glsl */ `
  varying vec3 vN,vW,vL;
  varying vec2 vUv;
  void main(){
    vUv=uv;
    vL=position;
    vec4 p=vec4(position,1.);
    vec3 n=normal;
    #ifdef USE_INSTANCING
      p=instanceMatrix*p;
      n=mat3(instanceMatrix)*n;
    #endif
    vN=normalize(mat3(modelMatrix)*n);
    vec4 w=modelMatrix*p;
    vW=w.xyz;
    gl_Position=projectionMatrix*viewMatrix*w;
  }
`;

/**
 * Clear glass. Output is premultiplied: tint covers what is behind it, reflections only add light.
 * BACK is the far wall. BODY has a thick base, a rim and cold droplets.
 */
export const glassFragment = COMMON + /* glsl */ `
  varying vec3 vN,vW,vL;
  #ifdef PANELS
    varying float vPoint;
    uniform vec3 uPanels; // count, depth, top in cm
  #endif
  #ifdef BODY
    uniform float uBase,uTall,uFrost,uFrostTop;
    uniform vec3 uBottom;
    uniform float uFull;
  #endif
  void main(){
    vec3 v=normalize(cameraPosition-vW),n=normalize(vN);
    float cut=0.;
    #ifdef PANELS
      // Flat panels cut into the outside. They catch the light one after another as the glass turns.
      if(uPanels.y>.01&&vPoint<${RINGS + 1}.5){
        float wedge=6.28318/uPanels.x;
        float across=fract(atan(vL.z,vL.x)/wedge)-.5;
        float arch=uPanels.z*(1.-.22*across*across*4.);
        float on=(1.-smoothstep(arch-.10,arch+.04,vL.y))*uPanels.y;
        float turn=-across*wedge*on,c=cos(turn),s=sin(turn);
        n=vec3(n.x*c-n.z*s,n.y,n.x*s+n.z*c);
        float ridge=smoothstep(.455,.495,abs(across))*on;
        float lip=band(vL.y,arch-.10,arch+.02,.04)*uPanels.y;
        cut=max(ridge,lip*.8);
      }
    #endif
    if(dot(n,v)<0.)n=-n;
    float grazing=1.-dot(n,v);
    vec3 r=reflect(-v,n);
    float edge=pow(grazing,2.6);
    float line=smoothstep(.72,.96,grazing);
    vec3 tint=mix(uBg*1.25+.10,uBg*.42,line);
    float alpha=edge*.62+.025;
    float shine=windows(r)*.27+pow(grazing,5.)*.22;
    shine+=pow(max(dot(r,LIGHT),0.),90.)*.9;
    #ifdef PANELS
      if(vPoint<${RINGS + 1}.5)shine*=1.-.38*uPanels.y*(1.-smoothstep(uPanels.z*.8,uPanels.z,vL.y));
    #endif
    #ifdef HANDLE
      // A solid rod of glass: it bends more light than a thin wall, so it stands out from the drink.
      alpha=.20+.60*pow(grazing,1.6);
      tint=mix(uBg*1.15+.16,uBg*.38,smoothstep(.45,.95,grazing));
      shine=shine*1.2+smoothstep(.20,.05,grazing)*.05;
    #endif
    shine+=cut*.13;
    alpha=max(alpha,cut*.16);
    #ifdef BODY
      float up=vL.y/uTall;
      shine*=smoothstep(.0,.16,up)*(1.-.55*smoothstep(.84,1.,up));
      // The thick base bends light: a dark lens with bright lines, stained by the drink above it.
      float inBase=1.-smoothstep(uBase*.86,uBase*1.02,vL.y);
      float k=clamp(vL.y/uBase,0.,1.);
      vec3 lens=mix(uBg*.62,mix(uBg*.75,uBottom,.72),uFull*smoothstep(.25,.95,k+.12*n.x));
      lens+=band(k,.12,.2,.05)*.16+band(k+.1*n.x,.62,.68,.04)*.10;
      tint=mix(tint,lens,inBase);
      alpha=mix(alpha,.62+.25*edge,inBase);
      shine+=inBase*windows(r)*.35;
      // Rim: a crisp bright ring.
      float rim=band(vPoint,${RINGS}.4,${RINGS + 5}.6,.5);
      shine+=rim*(.16+.5*pow(max(dot(n,normalize(LIGHT+v)),0.),18.));
      alpha=max(alpha,rim*.22);
      // Condensation: a cold haze, then droplets that each catch the light.
      if(uFrost>.001&&vPoint<${RINGS + 2}.){
        float cold=uFrost*smoothstep(uFrostTop+.5,uFrostTop-.7,vL.y)*smoothstep(.1,.9,vL.y);
        vec2 sheet=vec2(atan(vL.z,vL.x)*3.7,vL.y);
        for(int i=0;i<2;i++){
          float size=i==0?.46:.21;
          vec2 g=sheet/size+float(i)*7.3,id=floor(g),f=fract(g)-.5;
          float a=hash(vec3(id,1.)),b=hash(vec3(id,2.)),c=hash(vec3(id,3.));
          vec2 o=f-(vec2(a,b)-.5)*.55;
          o.y*=.86;
          float rad=(.12+.26*c)*smoothstep(c*.7,c*.7+.3,uFrost);
          float d=length(o)/max(rad,.001);
          float drop=(1.-smoothstep(.82,1.,d))*step(.32,c)*cold;
          vec2 dn=o/max(rad,.001);
          // A drop shows the room upside down: dark above, bright below, with a small highlight.
          vec3 bead=mix(uBg*.55,vec3(.95),smoothstep(-.7,.9,-dn.y));
          tint=mix(tint,bead,drop);
          alpha=mix(alpha,.40,drop);
          shine+=drop*smoothstep(.34,.10,length(dn-vec2(-.34,.40)))*.55;
        }
        float haze=cold*(.05+.08*fbm(vec3(sheet*1.3,4.)));
        tint=mix(tint,vec3(.9),haze/(haze+alpha));
        alpha+=haze;
      }
    #endif
    #ifdef BACK
      shine*=.35; alpha*=.7;
    #endif
    alpha=clamp(alpha,0.,.95);
    gl_FragColor=vec4(srgb(tint)*alpha+vec3(shine)*.85,alpha);
  }
`;

/** Liquid seen through the side of the glass. */
export const liquidFragment = COMMON + ICE + /* glsl */ `
  uniform float uLevel,uCount,uChurn,uSkin;
  uniform vec2 uTilt;
  uniform vec3 uSkinColor;
  uniform float uBound[${MAX_LAYERS}],uBlend[${MAX_LAYERS}],uFoam[${MAX_LAYERS}];
  uniform vec3 uColor[${MAX_LAYERS}];
  varying vec3 vN,vW,vL;
  // Tapioca pearls (2) and jelly cubes (3) pressed against the glass, in rows, each a little out of place.
  // rgb is the colour, a is how much of it shows. They're drawn whole, or not yet.
  vec4 bits(float kind,float top,vec3 dye,vec3 n){
    float cubes=step(2.5,kind),around=mix(25.,17.,cubes),tall=mix(.60,.86,cubes);
    float turn=atan(vL.z,vL.x)/6.28318+.5,wide=6.28318*length(vL.xz)/around;
    vec4 best=vec4(0.);
    // The two nearest rows, because rows sit in each other's gaps.
    for(int r=0;r<2;r++){
      float row=floor(vL.y/tall-.5)+float(r),shift=mod(row,2.)*.5,u=turn*around+shift,id=mod(floor(u),around);
      if(row<0.)continue;
      vec3 seed=vec3(id,row,7.);
      vec2 mid=vec2(.5+(hash(seed)-.5)*.16,(row+.5+(hash(seed+3.)-.5)*.16)*tall);
      vec2 o=vec2((fract(u)-mid.x)*wide,vL.y-mid.y);
      float half_=mix(.315,.33,cubes),grow=smoothstep(-.1,.25,top-mid.y+half_*.2);
      if(grow<.01)continue;
      vec3 side=normalize(vec3(-n.z,0.,n.x));
      if(cubes<.5){
        float d=length(o)/(half_*grow);
        if(d>1.05)continue;
        vec3 m=normalize(n*sqrt(max(1.-d*d,0.))+side*o.x/half_+vec3(0.,o.y/half_,0.));
        float lit=.5+.5*dot(m,LIGHT);
        vec3 c=dye*(.7+1.5*lit*lit)+vec3(.10,.035,.012)*smoothstep(.55,1.,d);
        c+=pow(max(dot(m,normalize(LIGHT+vec3(0.,.1,.9))),0.),40.)*.55;
        best=mix(best,vec4(c,1.),smoothstep(1.03,.95,d));
      }else{
        float a=(hash(seed+5.)-.5)*.9,cs=cos(a),sn=sin(a);
        vec2 q=vec2(cs*o.x+sn*o.y,cs*o.y-sn*o.x)/grow,b=abs(q)-half_+.09;
        float d=length(max(b,0.))+min(max(b.x,b.y),0.)-.09;
        if(d>.03)continue;
        // Jelly lets light through: a clear amber edge, a dark heart, and a wet shine along the top.
        vec3 c=mix(vec3(.30,.105,.03),dye*1.5,smoothstep(0.,-.17,d))*(.85+.5*smoothstep(-.3,.3,q.y));
        c+=smoothstep(.05,.0,abs(q.y-half_+.09))*smoothstep(.0,-.05,d)*.20;
        best=mix(best,vec4(c,1.),smoothstep(.02,-.015,d));
      }
    }
    return best;
  }
  void main(){
    float level=uLevel+dot(vL.xz,uTilt),h=vL.y;
    if(h>level||uLevel<.004)discard;
    vec2 q=normalize(vL.xz+1e-4);
    float swirl=fbm(vec3(q*2.3,h*.34-uTime*.06))-.5;
    float fingers=fbm(vec3(q*3.4+swirl*.9,h*.24+uTime*.035))-.5;
    vec3 col=uColor[0];
    float foam=uFoam[0];
    if(uFoam[0]>1.5){
      // Whatever is poured next runs down between them.
      foam=0.;
      col=mix(vec3(.20,.085,.03),uCount>1.5?uColor[1]:col,smoothstep(0.,.5,uLevel-uBound[0]));
    }
    for(int i=0;i<${MAX_LAYERS - 1};i++){
      if(float(i)+1.>=uCount||uBound[i]>=uLevel)break;
      float w=uBlend[i+1];
      float bend=(swirl*1.5+fingers*.9)*w+swirl*.05;
      float s=smoothstep(uBound[i]-w*.75-.03,uBound[i]+w*.45+.03,h+bend);
      // Coffee and milk meet as warm caramel, never grey. Two dark liquids just stay dark.
      float apart=smoothstep(.08,.3,abs(dot(col-uColor[i+1],vec3(.3,.55,.15))));
      col=mix(col,uColor[i+1],s);
      col=mix(col,vec3(.40,.175,.062),4.*s*(1.-s)*.62*apart*smoothstep(.1,1.,w));
      foam=mix(foam,uFoam[i+1],s);
    }
    if(uFoam[0]>1.5){
      vec4 b=bits(uFoam[0],min(uBound[0],uLevel),uColor[0],normalize(vN));
      col=mix(col,b.rgb,b.a);
    }
    // Milk foam is stained by the coffee surface just under the rim of the drink.
    col=mix(col,uSkinColor,uSkin*smoothstep(.13,.03,level-h+swirl*.07));
    if(uIceOn>.01){
      float d=iceDistance(vL);
      float inside=smoothstep(.42,.02,d)*uIceOn;
      // Through milk, ice is pale. Through black coffee it's only a warmer brown, never a grey patch.
      float black=1.-smoothstep(.03,.22,dot(col,vec3(.3,.55,.15)));
      col=mix(col,mix(mix(col,uBg*.35+.30,.30),col*1.55+vec3(.022,.009,.003),black),inside);
      col+=smoothstep(.09,.0,abs(d-.36))*.035*uIceOn*(1.-black*.8);
    }
    vec3 n=normalize(vN),v=normalize(cameraPosition-vW);
    float lit=.5+.5*dot(n,LIGHT),facing=max(dot(n,v),0.);
    // Fine bubbles in foam and crema.
    vec2 cell=vec2(atan(vL.z,vL.x)*26.,h*13.);
    float bubble=noise(vec3(cell,1.))*.6+noise(vec3(cell*2.3,5.))*.4;
    col*=1.-foam*(.13*smoothstep(.42,.72,bubble));
    float bright=dot(col,vec3(.3,.55,.15));
    float thin=1.-smoothstep(.01,.16,bright);
    col*=.50+.62*lit*lit+.10*lit;
    // Dark coffee glows red where light passes through its thin edges.
    col+=vec3(.20,.045,.010)*thin*(pow(1.-facing,2.2)*1.1+.10*lit);
    col*=1.-.38*pow(1.-facing,3.5);
    col*=1.-.22*smoothstep(.9,.0,h);
    col+=col*.35*smoothstep(.07,.0,level-h);
    gl_FragColor=vec4(srgb(col),1.);
  }
`;

export const surfaceVertex = /* glsl */ `
  uniform float uRadius,uLevel;
  uniform vec2 uTilt;
  varying vec3 vW,vL;
  varying vec2 vP;
  void main(){
    vP=position.xz;
    vec3 p=vec3(position.x*uRadius,0.,position.z*uRadius);
    p.y=uLevel+dot(p.xz,uTilt);
    vL=p;
    vec4 w=modelMatrix*vec4(p,1.);
    vW=w.xyz;
    gl_Position=projectionMatrix*viewMatrix*w;
  }
`;

/** The top of the drink. uCrema, uArt and uMarble are 0 to 1. */
export const surfaceFragment = COMMON + ICE + /* glsl */ `
  uniform float uRadius,uAgitation,uCrema,uArt,uMarble,uLanding,uFoamTop,uTurn;
  uniform vec3 uTop,uUnder;
  uniform float uOnTop[9];      // how much of each topping has landed, in the order of TOPPINGS in types.ts
  uniform vec3 uOnTopColor[9];
  varying vec3 vW,vL;
  varying vec2 vP;
  float dot2(vec2 a){ return dot(a,a); }
  float heart(vec2 p){
    p.x=abs(p.x);
    if(p.y+p.x>1.)return sqrt(dot2(p-vec2(.25,.75)))-.35355;
    return sqrt(min(dot2(p-vec2(0.,1.)),dot2(p-.5*max(p.x+p.y,0.))))*sign(p.x-p.y);
  }
  float ripple(vec2 p,float x){
    float d=length(p-vec2(x,0.));
    return sin(d*11.-uTime*19.)*exp(-d*1.25);
  }
  vec2 turned(vec2 p,float a){ float c=cos(a),s=sin(a); return vec2(c*p.x+s*p.y,c*p.y-s*p.x); }
  // Caramel from a squeezy bottle: lines one way, then the other.
  float drizzle(vec2 p){
    float line=9.;
    for(int i=0;i<2;i++){
      vec2 q=turned(p,i==0?.62:-.72);
      q.y+=.13*sin(q.x*1.9+float(i)*2.);
      line=min(line,abs(fract(q.y/1.15+.5)-.5)*1.15);
    }
    return line;
  }
  // Short curls of zest, one to a square, and never cut by the square's edge.
  float curls(vec2 p,float on){
    const float S=.92;
    vec2 id=floor(p/S),mid=(id+.5)*S;
    float pick=hash(vec3(id,11.));
    if(pick>.74||length(mid)>uRadius*.74)return 0.;
    vec2 q=turned(p-mid,hash(vec3(id,12.))*6.283);
    q.y+=1.1*q.x*q.x-.05;
    float d=length(vec2(max(abs(q.x)-.27,0.),q.y));
    return smoothstep(.075,.045,d)*smoothstep(pick,pick+.22,on);
  }
  // Broken nuts: uneven pieces, most of them near the middle.
  float pieces(vec2 p,float on){
    const float S=.52;
    vec2 id=floor(p/S),mid=(id+.5)*S;
    float pick=hash(vec3(id,21.)),far=length(mid)/uRadius;
    if(pick>.95-far*.75||far>.86)return 0.;
    vec2 q=turned(p-mid,hash(vec3(id,22.))*6.283)*vec2(.8,1.15);
    float size=mix(.10,.19,hash(vec3(id,23.)));
    return smoothstep(size,size-.035,length(q)+.05*sin(atan(q.y,q.x)*3.+pick*9.))*smoothstep(pick*.75,pick*.75+.25,on);
  }
  // A strip of peel, bent round on itself.
  float peel(vec2 p,float width){
    p=turned(p-vec2(.10,.05),-.5);
    float a=atan(p.y,p.x),r=.92+.09*a;
    vec2 tip=vec2(cos(2.25),sin(2.25));
    if(abs(a)<2.25)return abs(length(p)-r)-width;
    return length(p-tip*vec2(1.,sign(p.y))*(.92+.09*2.25*sign(p.y)))-width;
  }
  // Three beans in the middle. x is the distance to the nearest edge, y how far across that bean.
  vec2 threeBeans(vec2 p,float on){
    vec2 best=vec2(9.,0.);
    for(int i=0;i<3;i++){
      float a=.5+float(i)*2.0944,grow=smoothstep(float(i)*.28,float(i)*.28+.3,on);
      vec2 q=turned(p-vec2(cos(a),sin(a))*.78,a);
      float d=(length(q/vec2(.62,.42))-1.)*.42+(1.-grow)*.6;
      if(d<best.x)best=vec2(d,q.y+.05*sin(q.x*5.));
    }
    return best;
  }
  // Three fresh leaves from one stem. x is the distance to the nearest edge, y across that leaf, z along it.
  vec3 leaves(vec2 p,float on){
    vec3 best=vec3(9.,0.,0.);
    for(int i=0;i<3;i++){
      float a=float(i)*1.95+.55,size=mix(1.45,1.15,float(i)*.5),grow=smoothstep(float(i)*.25,float(i)*.25+.4,on);
      vec2 q=turned(p-vec2(.75,.35),a)/max(grow,.01);
      float along=q.x/size,wide=.46*size*pow(max(sin(3.14159*pow(clamp(along,0.,1.),.8)),0.),.75);
      // Small teeth along the edge.
      float d=abs(q.y+.05*sin(along*3.))-wide*(1.-.10*abs(fract(along*7.)-.5)*2.);
      d=max(d,max(-q.x,q.x-size));
      if(d<best.x)best=vec3(d+(1.-grow)*.5,q.y+.05*sin(along*3.),along);
    }
    return best;
  }
  // A wheel of citrus. Returns the distance to its edge.
  float wheel(vec2 p){ return length(p-vec2(-.85,.45))-min(1.55,uRadius*.52); }
  // Popcorn: each one a few round lobes. x is the distance to the edge, y the height of that lobe.
  vec2 popped(vec2 p,float on){
    vec2 best=vec2(9.,0.);
    for(int i=0;i<4;i++){
      float a=float(i)*1.75+.4,grow=smoothstep(float(i)*.2,float(i)*.2+.3,on);
      vec2 mid=vec2(cos(a),sin(a))*(.62+.5*hash(vec3(float(i),71.,2.)));
      for(int j=0;j<4;j++){
        float b=a*2.3+float(j)*1.6;
        float r=.36+.10*hash(vec3(float(i),float(j),72.));
        float d=length(p-mid-vec2(cos(b),sin(b))*.27)-r;
        if(d<best.x)best=vec2(d+(1.-grow)*.8,sqrt(max(1.-pow(max((d+r)/r,0.),2.),0.)));
      }
    }
    return best;
  }
  void main(){
    float edge=length(vP);
    vec2 cm=vL.xz;
    // Streams stay still while the cup turns, so ripples are placed in world space.
    vec2 fixedCm=vW.xz;
    vec3 flow=vec3(cm*.9,uTime*.05);
    float drift=fbm(flow+fbm(flow*1.3+4.)*1.6);
    vec3 col=uTop*(.90+.22*drift);
    // Crema: tiger stripes, dark flecks, and a ring of bubbles against the glass.
    if(uCrema>.01){
      float a=atan(vP.y,vP.x);
      float stripe=fbm(vec3(cm*vec2(1.5,2.5)+vec2(drift*3.4,drift*2.4),uTime*.03));
      vec3 c=mix(uTop*.60,uTop*1.24,smoothstep(.20,.80,stripe));
      c=mix(c,uTop*1.6,smoothstep(.50,.85,fbm(vec3(cm*4.6,2.)))*.35);
      c*=1.-.30*smoothstep(.66,.80,noise(vec3(cm*8.,6.)))*smoothstep(.35,.6,stripe);
      float beads=noise(vec3(cos(a)*17.,sin(a)*17.,edge*22.));
      c=mix(c,uTop*1.55,smoothstep(.86,.97,edge)*smoothstep(.45,.75,beads)*.75);
      col=mix(col,c,uCrema);
    }
    if(uMarble>.01){
      float m=fbm(vec3(cm*.75+vec2(drift*2.6,-drift*1.9),uTime*.035));
      vec3 c=mix(uTop*.62,mix(uTop,uUnder,.62),smoothstep(.46,.72,m));
      c=mix(c,uUnder*.92,smoothstep(.68,.82,m)*.55);
      col=mix(col,c,uMarble);
    }
    if(uArt>.001){
      // Poured from the back towards the drinker, so the point ends nearest to you.
      vec2 p=vec2(vP.x,-vP.y);
      float grow=mix(.35,1.,uArt);
      p=p/(1.22*grow)+vec2(0.,.56);
      p.x*=1.-.10*p.y;
      p+=(vec2(noise(vec3(vP*3.,1.)),noise(vec3(vP*3.,8.)))-.5)*.05;
      float d=heart(p);
      float white=smoothstep(.018,-.018,d)*smoothstep(0.,.25,uArt);
      // Fine coffee lines left inside the heart by the pour.
      float lines=band(d,-.118,-.096,.012)*.5*smoothstep(-.35,.25,p.y-.35);
      col*=1.+.18*smoothstep(.22,.02,d);
      col=mix(col,vec3(.98,.90,.79)*(.96+.06*drift),white*(1.-lines));
    }
    float pores=noise(vec3(cm*15.,3.));
    col*=1.-uFoamTop*.07*smoothstep(.55,.85,pores);
    float wave=ripple(fixedCm,-uLanding)+(uLanding>0.?ripple(fixedCm,uLanding):0.);
    col*=1.+wave*.16*uAgitation;
    if(uIceOn>.01){
      float d=iceDistance(vL);
      col=mix(col,mix(col,uBg*.5+.4,.35),smoothstep(.02,-.10,d)*uIceOn);
      col+=smoothstep(.11,.0,abs(d-.03))*.10*uIceOn;
    }
    // Whatever is on top, each with a small shadow away from the light.
    vec2 shade=cm-vec2(.055,-.035);
    if(uOnTop[0]>.001){
      float reach=1.-smoothstep(.55,.93,edge+(fbm(vec3(cm*.9,31.))-.5)*.5);
      float fine=noise(vec3(cm*6.5,32.))*.55+noise(vec3(cm*14.,33.))*.45;
      col=mix(col,uOnTopColor[0]*(.8+.4*fine),smoothstep(.72,.36,1.-fine+(1.-uOnTop[0])*.5)*reach*.85);
    }
    if(uOnTop[5]>.001){
      col*=1.-.35*pieces(shade,uOnTop[5]);
      col=mix(col,uOnTopColor[5]*mix(.75,1.25,noise(vec3(cm*7.,51.))),pieces(cm,uOnTop[5]));
    }
    if(uOnTop[1]>.001){
      float on=1.-smoothstep(.80,.86,edge),drawn=smoothstep(0.,.12,uOnTop[1]*1.12-(cm.x/uRadius*.5+.5));
      col*=1.-.28*smoothstep(.17,.08,drizzle(shade))*on*drawn;
      float line=drizzle(cm);
      col=mix(col,uOnTopColor[1]*(1.+.55*smoothstep(.05,.0,abs(line-.035))),smoothstep(.115,.085,line)*on*drawn);
    }
    if(uOnTop[2]>.001){
      col*=1.-.32*curls(shade,uOnTop[2]);
      col=mix(col,uOnTopColor[2]*(.92+.2*noise(vec3(cm*9.,41.))),curls(cm,uOnTop[2]));
    }
    if(uOnTop[3]>.001){
      float wide=.21*smoothstep(0.,.6,uOnTop[3]),d=peel(cm,wide),on=smoothstep(0.,.3,uOnTop[3]);
      col*=1.-.38*smoothstep(.10,-.06,peel(cm-vec2(.11,-.07),wide))*on;
      vec3 skin=uOnTopColor[3]*(.88+.24*noise(vec3(cm*8.,61.)));
      col=mix(col,mix(vec3(.93,.86,.62),skin,smoothstep(-.02,-.055,d)),smoothstep(.015,-.015,d)*on);
    }
    if(uOnTop[4]>.001){
      col*=1.-.42*smoothstep(.10,-.10,threeBeans(cm-vec2(.12,-.08),uOnTop[4]).x);
      vec2 b=threeBeans(cm,uOnTop[4]);
      vec3 skin=uOnTopColor[4]*(1.15+1.6*smoothstep(-.10,-.40,b.x)*smoothstep(.25,-.2,b.y));
      skin*=1.-.75*smoothstep(.055,.02,abs(b.y))*smoothstep(-.03,-.10,b.x);
      col=mix(col,skin,smoothstep(.012,-.012,b.x));
    }
    if(uOnTop[7]>.001){
      float on=smoothstep(0.,.4,uOnTop[7]),d=wheel(cm),r=min(1.55,uRadius*.52);
      vec3 flesh=uOnTopColor[7];
      vec2 o=cm-vec2(-.85,.45);
      col*=1.-.40*smoothstep(.12,-.08,wheel(cm-vec2(.12,-.08)))*on;
      // Ten segments with thin white walls, a white ring, and the peel.
      float a=atan(o.y,o.x)*10./6.28318,wall=(.5-abs(fract(a)-.5))/10.*6.28318*length(o);
      float inside=smoothstep(.0,.05,wall-.03)*smoothstep(-.17,-.23,d)*smoothstep(.10,.17,length(o));
      vec3 pith=mix(vec3(.93,.88,.74),flesh,.12),cell=flesh*(.80+.45*noise(vec3(length(o)*3.,a*4.,81.)));
      // Grapefruit and orange have an orange peel. Lemon and lime keep their own colour.
      vec3 rind=flesh.r>flesh.g*2.?vec3(.84,.40,.07):flesh*vec3(.92,.85,.6);
      vec3 c=mix(mix(pith,cell,inside),rind,smoothstep(-.10,-.06,d));
      col=mix(col,c,smoothstep(.015,-.015,d)*on);
    }
    if(uOnTop[8]>.001){
      col*=1.-.55*smoothstep(.16,-.10,popped(cm-vec2(.10,-.07),uOnTop[8]).x);
      vec2 b=popped(cm,uOnTop[8]);
      vec3 puff=mix(uOnTopColor[8]*.45,mix(uOnTopColor[8],vec3(1.,.95,.80),smoothstep(.72,1.,b.y)*.8),smoothstep(.1,.75,b.y));
      col=mix(col,puff*(.90+.14*noise(vec3(cm*6.,91.))),smoothstep(.015,-.015,b.x));
    }
    if(uOnTop[6]>.001){
      col*=1.-.42*smoothstep(.10,-.08,leaves(cm-vec2(.12,-.08),uOnTop[6]).x);
      vec3 b=leaves(cm,uOnTop[6]);
      vec3 leaf=uOnTopColor[6]*(1.+.45*smoothstep(-.02,.3,b.y)+.25*noise(vec3(cm*5.,95.)));
      // A pale vein down the middle, and thin ones off it.
      leaf=mix(leaf,uOnTopColor[6]*2.1+.03,smoothstep(.035,.012,abs(b.y))*.7);
      leaf*=1.-.22*smoothstep(.10,.02,abs(fract(b.z*6.-abs(b.y)*1.6)-.5))*smoothstep(.03,.08,abs(b.y));
      col=mix(col,leaf,smoothstep(.015,-.015,b.x));
    }
    // Soft window light lying across the surface, and shade from the near wall.
    vec2 s=(vW.xz/uRadius)-vec2(-.38,-.42);
    float sheen=exp(-dot(s*vec2(1.1,2.6),s*vec2(1.1,2.6))*2.4);
    col+=sheen*(col*.35+vec3(.035,.028,.022))*(1.+wave*uAgitation*.8);
    col*=1.-.30*smoothstep(.86,1.,edge);
    col*=.93+.09*(-vW.x/uRadius);
    gl_FragColor=vec4(srgb(col),1.);
  }
`;

/** A falling stream. It thins as it speeds up, and wobbles more the further it falls. */
export const streamVertex = /* glsl */ `
  uniform float uTime,uFrom,uTo,uThick,uWobble;
  varying vec3 vN,vW;
  varying float vFall;
  void main(){
    float down=1.-position.y;
    float y=mix(uFrom,uTo,down);
    float fallen=max(uFrom-y,0.);
    vFall=fallen;
    float r=uThick*(1.+.55/(1.+fallen*.55));
    r*=1.+uWobble*.11*sin(y*2.3+uTime*24.)+uWobble*.06*sin(y*5.9+uTime*37.);
    // Spreads slightly where it meets the surface.
    r*=1.+.7*smoothstep(.22,0.,y-uTo);
    vec3 p=vec3(position.x*r,y,position.z*r);
    p.x+=uWobble*.045*sin(y*1.7+uTime*11.)*min(fallen*.2,1.);
    vN=normalize(vec3(position.x,0.,position.z));
    vec4 w=modelMatrix*vec4(p,1.);
    vW=w.xyz;
    gl_Position=projectionMatrix*viewMatrix*w;
  }
`;
export const streamFragment = COMMON + /* glsl */ `
  uniform vec3 uPour;
  uniform float uFadeIn;
  varying vec3 vN,vW;
  varying float vFall;
  void main(){
    vec3 n=normalize(vN),v=normalize(cameraPosition-vW);
    float lit=.5+.5*dot(n,LIGHT);
    vec3 col=uPour*(.55+.62*lit);
    col+=vec3(.22,.06,.015)*(1.-smoothstep(.01,.16,uPour.g))*.35;
    float shine=pow(max(dot(n,normalize(LIGHT+v)),0.),36.)*.55;
    float a=smoothstep(0.,uFadeIn,vFall);
    gl_FragColor=vec4((srgb(col)+shine)*a,a);
  }
`;

/** Ice above the surface: clear edges, a cloudy heart, bright corners. */
export const iceFragment = COMMON + /* glsl */ `
  uniform float uIceOn;
  varying vec3 vN,vW,vL;
  void main(){
    vec3 v=normalize(cameraPosition-vW),n=normalize(vN);
    float bump=noise(vL*2.4+3.)-.5;
    n=normalize(n+vec3(bump,noise(vL*2.1+9.)-.5,-bump)*.35);
    float facing=max(dot(n,v),0.),graze=1.-facing;
    vec3 r=reflect(-v,n);
    float cloud=smoothstep(.35,.75,fbm(vL*1.1+2.))*facing;
    vec3 col=mix(uBg*.72+.16,vec3(.93,.97,1.),.30+.40*cloud+.35*graze*graze);
    float alpha=.40+.28*cloud+.38*graze*graze;
    float shine=pow(max(dot(r,LIGHT),0.),26.)*.75+windows(r)*.16+pow(graze,4.)*.18;
    shine+=smoothstep(.60,.72,noise(vL*vec3(5.,.8,.8)+7.))*.07;
    alpha*=uIceOn;
    gl_FragColor=vec4(srgb(col)*alpha+shine*uIceOn,alpha);
  }
`;

const SHADOW = /* glsl */ `
  uniform vec4 uSlice[${SHADOW_SLICES}]; // centre x, centre z, radius, height
  uniform float uSliceFull;              // height of the liquid
  // How much of the light the cup blocks at a point on the table, and how much it focuses.
  vec2 cupShadow(vec2 p,float ground){
    float dark=0.,glow=0.;
    for(int i=0;i<${SHADOW_SLICES};i++){
      vec4 s=uSlice[i];
      float h=max(s.w-ground,0.);
      vec2 c=vec2(.60,-.34)*h;
      float soft=.30+h*.30,d=length(p-c);
      float cover=1.-smoothstep(s.z-soft,s.z+soft,d);
      float solid=1.-smoothstep(uSliceFull-.6,uSliceFull+.6,s.w);
      // Clear glass only darkens along its outline.
      float ring=i==${SHADOW_SLICES - 1}?cover*smoothstep(s.z-soft-.6,s.z,d):cover*.45;
      dark=max(dark,max(cover*solid*.62,ring*.34));
      glow+=exp(-dot(p-c*1.25,p-c*1.25)/(s.z*s.z*.30))*solid;
    }
    return vec2(dark,glow/float(${SHADOW_SLICES}));
  }
`;

export const tableFragment = COMMON + SHADOW + /* glsl */ `
  uniform float uSaucer,uFoot,uShow,uEdge;
  uniform vec3 uBottom;
  varying vec3 vN,vW,vL;
  void main(){
    vec2 p=vW.xz;
    vec2 cup=cupShadow(p,0.);
    float dark=cup.x*(1.-uSaucer);
    // Contact shadow where the glass touches the table.
    dark=max(dark,(1.-smoothstep(uFoot-.1,uFoot+.9,length(p)))*.55*(1.-uSaucer));
    float r=7.2*uSaucer;
    float plate=1.-smoothstep(r-1.1,r+.9,length(p-vec2(.75,-.42)));
    float under=1.-smoothstep(2.6*uSaucer,6.8*uSaucer+.01,length(p));
    dark=max(dark,max(plate*.42,under*.62)*smoothstep(0.,.3,uSaucer));
    dark=max(dark,cup.x*.75);
    vec3 warm=mix(uBg*1.6+.05,uBottom*2.+.12,.55);
    float glow=cup.y*.16*(1.-uSaucer);
    // Fades out before the right edge of the picture, so the scrollbar doesn't cut it off.
    float inside=smoothstep(0.,.09,1.-gl_FragCoord.x/uEdge);
    dark*=.78*uShow*inside;
    glow*=uShow*inside;
    gl_FragColor=vec4(srgb(uBg*.10)*dark+srgb(warm)*glow,dark);
  }
`;

/** Soft round shadow under each bean. */
export const blobFragment = COMMON + /* glsl */ `
  varying vec3 vN,vW,vL;
  void main(){
    float a=pow(max(1.-length(vL.xz),0.),1.5)*.62;
    gl_FragColor=vec4(srgb(uBg*.10)*a,a);
  }
`;

export const saucerFragment = COMMON + SHADOW + /* glsl */ `
  uniform float uLiftY;
  varying vec3 vN,vW,vL;
  void main(){
    vec3 v=normalize(cameraPosition-vW),n=normalize(vN);
    if(dot(n,v)<0.)n=-n;
    float r=length(vL.xz);
    vec3 glaze=vec3(.90,.855,.785);
    float lit=max(dot(n,LIGHT),0.);
    // Light, shade and a little of the table's colour bouncing up. Kept below white so the shape reads.
    vec3 col=glaze*(.40+.66*lit)+uBg*.10*(1.-lit*.6);
    col*=1.-.20*band(r,2.62,3.0,.16);
    col*=1.-.14*smoothstep(2.6,1.2,r);
    vec2 cup=cupShadow(vW.xz,vW.y);
    col=mix(col,col*mix(uBg,vec3(.35),.5)*.95,cup.x*.92);
    col*=1.-.38*(1.-smoothstep(1.5,3.1,r));
    vec3 h=normalize(LIGHT+v);
    float shine=pow(max(dot(n,h),0.),70.)*.32+pow(1.-max(dot(n,v),0.),5.)*.10;
    shine+=band(r,7.02,7.2,.05)*.06;
    gl_FragColor=vec4(srgb(col)+shine*(1.-cup.x),1.);
  }
`;

/** Coffee beans. vL is the unit bean, so the crease can be found from it. */
export const beanFragment = COMMON + /* glsl */ `
  uniform vec3 uRoast;
  uniform float uOil; // dark roasts are shiny with oil
  varying vec3 vN,vW,vL;
  void main(){
    vec3 v=normalize(cameraPosition-vW),n=normalize(vN);
    float crease=exp(-pow((vL.z-.10*sin(vL.x*3.))/.10,2.))*step(0.,vL.y);
    float grain=fbm(vec3(vL.x*2.,vL.y*3.,vL.z*7.));
    vec3 col=mix(uRoast*.62,uRoast*1.38,grain);
    col=mix(col,vec3(.30,.17,.09),crease*.30*grain);
    float lit=.5+.5*dot(n,LIGHT);
    col*=.35+1.05*lit*lit;
    col*=1.-.65*crease;
    vec3 h=normalize(LIGHT+v);
    float shine=pow(max(dot(n,h),0.),22.)*.30*(.55+.7*grain)*(1.-crease);
    shine+=uOil*(windows(reflect(-v,n))*.20+pow(max(dot(n,h),0.),70.)*.45)*(1.-crease);
    col+=uBg*.10*pow(1.-max(dot(n,v),0.),2.);
    gl_FragColor=vec4(srgb(col)+shine,1.);
  }
`;

/** Simple solid things, like the handle of the portafilter. */
export const matteFragment = COMMON + /* glsl */ `
  uniform vec3 uTint;
  uniform float uGloss;
  varying vec3 vN,vW,vL;
  void main(){
    vec3 v=normalize(cameraPosition-vW),n=normalize(vN);
    if(dot(n,v)<0.)n=-n;
    float lit=.5+.5*dot(n,LIGHT),graze=1.-max(dot(n,v),0.);
    vec3 col=uTint*(.34+.92*lit*lit)*(1.+(noise(vL*5.)-.5)*mix(.20,.015,smoothstep(.1,.5,uTint.g)));
    col+=uBg*.14*graze*graze;
    float shine=(pow(max(dot(n,normalize(LIGHT+v)),0.),38.)*.6+windows(reflect(-v,n))*.14)*uGloss;
    gl_FragColor=vec4(srgb(col)+shine,1.);
  }
`;

/** Polished chrome: a bright sky, a dark horizon, and the table's colour from below. */
export const metalFragment = COMMON + /* glsl */ `
  varying vec3 vN,vW,vL;
  void main(){
    vec3 v=normalize(cameraPosition-vW),n=normalize(vN);
    if(dot(n,v)<0.)n=-n;
    vec3 r=reflect(-v,n);
    vec3 col=mix(uBg*.30+.15,vec3(.10,.09,.09),smoothstep(-.55,-.08,r.y));
    col=mix(col,vec3(.62,.62,.63),smoothstep(-.02,.30,r.y));
    col=mix(col,vec3(.95),smoothstep(.45,.95,r.y)*.6);
    col*=.72+.40*max(dot(n,LIGHT),0.);
    float shine=windows(r)*.42+pow(max(dot(r,LIGHT),0.),60.)*.8;
    gl_FragColor=vec4(srgb(col)+shine,1.);
  }
`;

export const steamFragment = COMMON + /* glsl */ `
  uniform float uSteam;
  varying vec3 vN,vW,vL;
  varying vec2 vUv;
  void main(){
    vec2 p=vUv;
    float rise=uTime*.30;
    p.x+=(noise(vec3(p.y*2.2-rise,1.,uTime*.08))-.5)*.42*p.y;
    vec3 at=vec3(p.x*3.4,p.y*2.3-rise*1.25,uTime*.06);
    float curl=fbm(at*1.3+5.);
    float wisps=fbm(vec3(at.x*1.7+curl*2.2,at.y*.85+curl*1.5,at.z));
    float shape=smoothstep(.40+.08*p.y,.05,abs(p.x-.5))*smoothstep(.02,.20,vUv.y)*smoothstep(1.,.30,vUv.y);
    float a=pow(smoothstep(.40,.86,wisps),1.4)*shape*uSteam*.60;
    gl_FragColor=vec4(vec3(1.)*a,a);
  }
`;
