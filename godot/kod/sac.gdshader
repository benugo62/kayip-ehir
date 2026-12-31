shader_type spatial;
global uniform float uTime;
uniform sampler2D c:source_color,filter_linear_mipmap_anisotropic,repeat_enable; uniform float uSc=13.0; uniform float uSk=0.96; uniform float uKr=0.0; varying vec3 bp; varying float dn0; varying vec3 bn;
vec3 kiv(vec3 p,vec3 n){ vec3 w=pow(abs(n),vec3(7.0)); w/=w.x+w.y+w.z; return texture(c,p.zy).rgb*w.x+texture(c,p.xz).rgb*w.y+texture(c,p.xy).rgb*w.z; }
void vertex(){ bp=CUSTOM1.xyz; dn0=UV.y; }
void fragment(){ vec3 nn=normalize(cross(dFdx(bp),dFdy(bp))),q=bp*uSc; float k=UV.x,d=dn0; vec3 a=kiv(q,nn),b=kiv(q*2.3+0.37,nn),e0=kiv(q*0.31+0.11,nn),b2=kiv(q*5.3+0.71,nn); float h=(a.r*0.74+b.r*0.42)*(0.72+0.55*e0.r),dn=d+(e0.r-0.35)*0.45+(b.b-0.5)*0.30; h*=smoothstep(0.10,0.95,dn); float sey=smoothstep(0.02,0.80,d);
/* kıl kıl seyrelen kenar: her karede kayan ince eleme, kenar yumuşatma bunu tüy gibi birleştirir */
float ig=fract(52.9829189*fract(dot(FRAGCOORD.xy+mod(floor(TIME*61.0),8.0)*5.588,vec2(0.06711056,0.00583715)))); float kn=smoothstep(0.03,uKr>0.1?1.0:0.62,d+(b2.g-0.5)*0.40+(b.r-0.4)*0.30); if(ig>kn*1.08) discard;
if(b2.r>sey*1.25+0.10) discard; if(k<0.004){ if(dn<0.22+0.50*a.b*ig) discard; } else if(h<k*uSk) discard;
float ao=mix(0.30,1.0,smoothstep(0.0,1.0,k))*(0.55+0.6*a.r); vec3 r=mix(vec3(0.022,0.015,0.011),vec3(0.110,0.074,0.052),clamp(k*0.8+0.25,0.0,1.0)*(0.35+0.65*a.g)); r=mix(r,vec3(0.42,0.40,0.38),step(1.0-uKr,b.b)*step(0.25,k)*0.8); if(k<0.004) r=vec3(0.040,0.026,0.018); r*=0.45+0.9*ao; if(uKr>0.10) r=mix(vec3(dot(r,vec3(0.33))),r,0.7)*1.05;
vec3 N=NORMAL,dx=dFdx(VERTEX),dy=dFdy(VERTEX); float hh=h+b2.r*0.35; float hx=dFdx(hh),hy=dFdy(hh); vec3 r1=cross(dy,N),r2=cross(N,dx); float dt=dot(dx,r1); vec3 g=sign(dt)*(hx*r1+hy*r2)*0.0045; NORMAL=normalize(abs(dt)*N-clamp(g,-abs(dt)*1.6,abs(dt)*1.6));
ALBEDO=mix(vec3(dot(r,vec3(0.33))),r,0.7)*(uKr>0.1?0.95:0.60); ROUGHNESS=0.52; SPECULAR=0.28; AO=ao; AO_LIGHT_AFFECT=0.35; RIM=0.15; RIM_TINT=0.5; }
