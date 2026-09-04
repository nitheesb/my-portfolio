/**
 * Fragment shader for the hero topology background.
 *
 * Three parallax layers composed on paper:
 *   deep  — drifting topographic contours (3-octave value noise, fwidth-antialiased)
 *   mid   — fine node cluster
 *   near  — the primary mesh: a jittered-grid triangulation whose edges are
 *           complete by construction, plus packets travelling along a subset
 *
 * Tuning constants live in the #defines at the top. See heroTopology.ts for the
 * JS-side knobs (speed, density, intensity, parallax, cursor, render scale).
 */
export const HERO_FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_res;   /* internal framebuffer px */
uniform float u_pix;  /* uv units per CSS px */
uniform float u_t;
uniform vec2 u_ptr;   /* pointer, hero-space (y up, height=1) */
uniform float u_scr;  /* scroll in hero heights */
uniform vec4 u_safe;  /* text safe ellipse: cx cy rx ry */
uniform float u_in;   /* entrance reveal 0..1 */
uniform float u_glow; /* cursor influence */
uniform vec4 u_k;     /* x:unused y:density z:intensity w:parallax */
#define LW .62
#define EDGEP .74
#define PKP .48
#define PKS .2
#define JIT .34
#define CN 9.
/* Palette, fed from the CSS custom properties so the shader follows the theme.
   These were hardcoded light values, which painted a cream field behind the
   dark theme and made the headline unreadable. */
uniform vec3 PAPER, WASH, LIGHT, PRIM, DEEP;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+1.),f.x),f.y);}
float sdSeg(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h);}
vec2 pt(vec2 c,float t){vec2 o=h2(c);return .5+.34*sin(t*JIT+6.2832*o);}
/* one edge A-B between cells cA-cB. Direction and hash are edge-symmetric so every cell that draws it agrees. */
void seg(vec2 fp,vec2 A,vec2 B,vec2 cA,vec2 cB,float t,float rev,float lw,float aa,float pr,float pk,inout float ln,inout float pkm){
  float s=step(0.,dot(cB-cA,vec2(1.,.31)));
  vec2 a=mix(B,A,s),b=mix(A,B,s),ca=mix(cB,cA,s),cb=mix(cA,cB,s);
  float eh=h1(ca*1.3+cb*.7+.17);
  float on=(1.-smoothstep(1.15,1.5,length(b-a)))*step(eh,EDGEP);
  float r=smoothstep(0.,1.,clamp((rev-eh*.55)/.45,0.,1.));
  float sd=sdSeg(fp,a,mix(a,b,r));
  ln=max(ln,(1.-smoothstep(lw-aa,lw+aa,sd))*on);
  float ph=fract(t*PKS*(.5+fract(eh*13.7))+eh*9.);
  float pm=1.-smoothstep(0.,pr,length(fp-mix(a,b,ph)));
  pkm=max(pkm,pm*pm*on*step(eh,PKP)*r*pk);
}
/* jittered-grid triangulated mesh: 4 axis edges per cell + one hash-chosen diagonal per 2x2 block.
   Every segment lies inside the cells that draw it, so edges are complete by construction. x=edges y=nodes z=packets */
vec3 mesh(vec2 p,float t,float S,float rev,float gl,float nrpx,float pk){
  vec2 ip=floor(p),fp=fract(p);
  float px=S*u_pix,aa=S/min(u_res.x,u_res.y);
  float lw=max(LW*px,aa*.7),pr=nrpx*1.25*px;
  vec2 P[9];float md=9.;vec2 mc=vec2(0.);
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
    vec2 g=vec2(float(i),float(j));vec2 o=g+pt(ip+g,t);P[(j+1)*3+i+1]=o;
    float d=dot(o-fp,o-fp);if(d<md){md=d;mc=g;}
  }
  float ln=0.,pkm=0.;
  seg(fp,P[4],P[5],ip,ip+vec2(1.,0.),t,rev,lw,aa,pr,pk,ln,pkm);
  seg(fp,P[4],P[3],ip,ip-vec2(1.,0.),t,rev,lw,aa,pr,pk,ln,pkm);
  seg(fp,P[4],P[7],ip,ip+vec2(0.,1.),t,rev,lw,aa,pr,pk,ln,pkm);
  seg(fp,P[4],P[1],ip,ip-vec2(0.,1.),t,rev,lw,aa,pr,pk,ln,pkm);
  for(int by=-1;by<=0;by++)for(int bx=-1;bx<=0;bx++){
    vec2 c0=ip+vec2(float(bx),float(by));
    if(h1(c0+.25)<.5)seg(fp,P[(by+1)*3+bx+1],P[(by+2)*3+bx+2],c0,c0+1.,t,rev,lw,aa,pr,pk,ln,pkm);
    else seg(fp,P[(by+1)*3+bx+2],P[(by+2)*3+bx+1],c0+vec2(1.,0.),c0+vec2(0.,1.),t,rev,lw,aa,pr,pk,ln,pkm);
  }
  vec2 ca=ip+mc;
  float nd=sqrt(md),nh=h1(ca+.5);
  float nrev=smoothstep(0.,1.,clamp((rev-nh*.5)/.4,0.,1.));
  float nr=nrpx*px*nrev*(1.+.5*gl);
  float node=1.-smoothstep(nr-aa,nr+aa,nd);
  float ring=step(.62,nh)*(1.-smoothstep(aa*.6,aa*1.9,abs(nd-nr*2.3)))*nrev;
  return vec3(ln,node+ring*.65,pkm);
}
void main(){
  vec2 uv=gl_FragCoord.xy/u_res;
  float mdim=min(u_res.x,u_res.y);
  vec2 ext=.5*u_res/mdim;           /* half-extents; short edge = 1 so portrait keeps the same scale */
  vec2 p=(uv-.5)*2.*ext;
  float t=u_t,den=u_k.y,inten=u_k.z,par=u_k.w;
  vec2 dp=p-u_ptr;float glow=exp(-dot(dp,dp)*11.)*u_glow;
  vec2 sh=u_ptr*.045*par;
  /* text safe zone */
  vec2 sv=(p-u_safe.xy+vec2(0.,u_scr*.18))/u_safe.zw;
  float damp=1.-.74*(1.-smoothstep(.72,1.5,length(sv)));
  /* warm blooms */
  vec2 bd=(p-(ext*vec2(.8,.55)+sh*3.+vec2(0.,u_scr*.7)))*vec2(.85,1.);
  float bq=dot(bd,bd),bloom=exp(-bq*3.),core=exp(-bq*10.);
  vec2 b2=p-(ext*vec2(-.9,-.9)+sh*1.5+vec2(0.,u_scr*.8));
  float bl2=exp(-dot(b2,b2)*2.5);
  vec3 col=mix(PAPER,WASH,clamp((bloom*.95+bl2*.6)*min(inten,1.2),0.,1.));
  col=mix(col,LIGHT,core*.36*inten);
  /* deep layer: drifting topographic contours */
  vec2 q=(p+sh*.6+vec2(0.,u_scr*.85))*1.5*den+vec2(0.,t*.025);
  float hf=(vn(q)*.62+vn(q*2.1+vec2(t*.015,5.3))*.28+vn(q*4.2+1.7)*.1)*CN;
#ifdef NODERIV
  float cw=CN*1.6*den/mdim;
#else
  float cw=fwidth(hf);
#endif
  float cl=1.-smoothstep(.35,1.1,abs(fract(hf)-.5)/max(cw,1e-5));
  col=mix(col,mix(WASH,LIGHT,.7),cl*.34*inten*damp);
  /* mid layer: fine cluster */
  float SF=6.4*den;
  vec2 pf=(p+sh*1.4+vec2(0.,u_scr*.6))*SF+vec2(3.7,1.3);
  vec3 mf=mesh(pf,t*.8+3.,SF,min(1.,u_in*1.3),0.,2.2,0.);
  float fa=.5*inten*damp;
  col=mix(col,LIGHT,mf.x*fa);col=mix(col,mix(LIGHT,PRIM,.5),clamp(mf.y*fa*1.6,0.,1.));
  /* near layer: primary topology, bent toward the cursor, packets in flight */
  float SN=3.1*den;
  vec2 pw=p+(u_ptr-p)*.16*glow;
  vec2 pn=(pw+sh*2.6+vec2(0.,u_scr*.3))*SN+vec2(11.2,4.8);
  vec3 mn=mesh(pn,t,SN,u_in,glow,4.,1.);
  float bo=1.+.8*glow;             /* cursor/tilt illumination is a delta on a complete image */
  col=mix(col,DEEP,clamp(mn.x*.8*inten*damp*bo,0.,1.));
  col=mix(col,PRIM,clamp(mn.y*inten*damp*bo,0.,1.));
  col=mix(col,LIGHT,mn.z*.75*damp);col=mix(col,PRIM,mn.z*mn.z*damp);
  /* settle to paper at the bottom edge, dither to kill banding */
  col=mix(col,PAPER,smoothstep(-.6*ext.y,-ext.y,p.y));
  col+=(h1(gl_FragCoord.xy)-.5)*(1.5/255.);
  gl_FragColor=vec4(col,1.);
}
`;
