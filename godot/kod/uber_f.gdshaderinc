vec3 K=boya*vc.rgb; float A=op; vec2 w=uvR(UV,RO,FL); float pz=puruz,mt=metal; vec3 EM=emis; float vd=length(VERTEX);
#ifdef MAP
vec4 C=texture(tMap,w); K*=C.rgb;
#ifndef PAKET
A*=C.a;
#endif
#endif
#ifdef ALFA
A*=texture(tAlfa,w).g;
#endif
#ifdef RUZ
{ vec4 R=texture(tRuz,w); pz*=R.g; mt*=R.b; AO=R.r; pz=max(pz,0.28); }
#endif
#ifdef EMI
EM*=texture(tEm,w).rgb;
#endif
#ifdef KUMAS
float kf=smoothstep(4.5,0.9,vd); float kh=dot(texture(tKu,UV*uKt).rgb,uKc); K*=mix(1.0,uKc.z>0.5?0.80+0.38*kh:0.60+0.82*kh,kf*0.8); pz=uKc.z>0.5?clamp(pz*(1.15-0.4*kh),0.30,1.0):max(pz,0.88);
#ifdef BOYALI
if(uKk>0.5){ vec2 q=UV; if((q.y<0.425||q.x>0.755)&&!(q.y>0.349&&q.y<0.395&&q.x<0.721)){ float l=dot(K,vec3(0.25,0.45,0.30)); K=uKr*l*3.7; } }
#endif
if(!FRONT_FACING) K*=0.40;
#endif
#ifdef TEN
vec3 yf=(bp-uYc)/uYs; float on=smoothstep(-0.1,0.5,yf.z+0.4); float du=smoothstep(0.62,0.40,length(vec2(yf.x*0.92,(yf.y+1.32)*1.75)))*on; float yk=smoothstep(3.4,0.6,vd);
{ float l=dot(K,vec3(0.3,0.5,0.2)); K=mix(vec3(l),K,0.80)*vec3(0.80,0.84,0.92); K*=mix(vec3(1.0),vec3(1.14,0.80,0.80),du*0.75); float ya=smoothstep(0.52,0.20,length(vec2(abs(yf.x)-0.62,yf.y+0.62)))*on; K*=mix(vec3(1.0),vec3(1.16,0.90,0.86),ya*(0.30+0.65*uKz));
vec3 g0=pow(abs(normalize(cross(dFdx(bp),dFdy(bp)))),vec3(5.0)); g0/=g0.x+g0.y+g0.z; vec4 g=texture(gn,bp.zy*7.0)*g0.x+texture(gn,bp.xz*7.0)*g0.y+texture(gn,bp.xy*7.0)*g0.z,g2=texture(gn,bp.zy*24.0)*g0.x+texture(gn,bp.xz*24.0)*g0.y+texture(gn,bp.xy*24.0)*g0.z; K*=0.90+0.20*g.r; K*=0.95+0.10*g2.g; float yag=smoothstep(1.1,0.2,length(vec2(yf.x*1.5,max(yf.y-0.3,0.0)*0.9)))*smoothstep(-1.15,-0.5,yf.y)*on; pz=mix(0.60,0.50,yag)*(0.86+0.28*g2.r); pz=mix(pz,0.36,du*0.7); { /* ter: önce parlak bir ince kat, sonra boncuk boncuk */ float dm=smoothstep(0.60,0.72,g2.b*0.6+g2.g*0.4)*uTer*yk*(1.0-du); pz=mix(pz*(1.0-0.30*uTer),0.13,dm*0.85); } SPECULAR=0.35; tDu=du; tEar=smoothstep(1.24,1.37,abs(yf.x))*smoothstep(-1.0,-0.75,yf.y)*smoothstep(0.45,0.15,yf.y)*smoothstep(-1.2,-1.42,yf.z)*step(-2.6,yf.z); }
#endif
#ifdef GOZ
{ float y=(bp.y-uEy.x)/uEy.y; float g=smoothstep(0.66,0.05,y)*0.66+0.34; g*=smoothstep(-0.70,-0.30,y)*0.25+0.75; float l=dot(K,vec3(0.33)); float ak=smoothstep(0.10,0.34,l); vec2 c0=vec2(0.709,0.299),c1=vec2(0.291,0.709); vec2 iq=w-(distance(w,c0)<distance(w,c1)?c0:c1); float ir=length(iq)/0.1155,ia=atan(iq.y,iq.x); float fi=texture(gn,vec2(ia*0.95,ir*0.10)).r*0.6+texture(gn,vec2(ia*2.6+0.3,ir*0.22)).g*0.4; float pb=smoothstep(0.31,0.37,ir); vec3 iris=mix(vec3(0.075,0.034,0.013),vec3(0.21,0.105,0.040),smoothstep(0.72,0.36,ir)*0.55+(fi-0.4)*0.9); iris=max(iris,vec3(0.02,0.01,0.005))*pb*(1.0-0.85*smoothstep(0.80,1.0,ir)); iris*=0.75+0.9*smoothstep(0.2,-0.9,y)*pb; iris*=vec3(0.30,0.26,0.26); K=mix(iris,K*vec3(0.80,0.74,0.70)*0.62,ak)*g; pz=0.12; SPECULAR=0.30; AO=g; AO_LIGHT_AFFECT=0.5; }
#endif
#ifdef KASLI
K*=1.0;
#endif
#ifdef YAPRAK
BACKLIGHT=K*vec3(1.35,1.25,0.55)*0.55; pz=0.62;
#endif
#ifdef BEZ
BACKLIGHT=K*uTr*1.2; if(!FRONT_FACING) K*=0.9;
#endif
#ifdef KURK
{ vec3 q=bp*uKs; float n=texture(gn,q.xy*0.021+q.zz*0.013).a*0.5+texture(gn,q.zy*0.05+q.xx*0.02).a*0.5; float s=smoothstep(0.22,0.78,n); if(uL>0.0&&s<uL*0.92+0.08) discard; float g=dot(K,vec3(0.33)); K=mix(K,vec3(g)*vec3(1.55,1.16,0.78)+vec3(0.05,0.03,0.01),0.62); K*=mix(0.6,1.22,uL)*(0.8+0.4*n); }
#endif
vec3 N=NORMAL;
#ifdef NOR
{ vec2 v=uvR(UV,RN,FN); 
#ifdef DERINSU
vec3 m=(texture(tNor,v+vec2(uTime*0.010,uTime*0.006)).xyz+texture(tNor,v*1.7-vec2(uTime*0.008,-uTime*0.011)).xyz)-1.0; m.xy*=0.55;
#else
vec3 m; m.xy=texture(tNor,v).xy*2.0-1.0; m.z=sqrt(clamp(1.0-dot(m.xy,m.xy),0.04,1.0)); m.xy*=nsc;
#endif
N=normalize(egim(NORMAL,VERTEX,UV*RN.xy)*m); }
#endif
#ifdef TEN
if(yk>0.01){ vec3 q=bp*210.0; float e=0.35; 

#define GZ(p) (nsk((p)*5.4)*0.6+nsk((p)*11.0+7.0)*0.4)
float h0=GZ(q); vec3 dx=dFdx(VERTEX),dy=dFdy(VERTEX); float hx=dFdx(h0),hy=dFdy(h0); vec3 r1=cross(dy,N),r2=cross(N,dx); float dt=dot(dx,r1); vec3 gr=sign(dt)*(hx*r1+hy*r2)*0.00009*yk*(1.0-du*0.6)*smoothstep(0.10,0.45,abs(dot(N,normalize(VERTEX)))); N=normalize(abs(dt)*N-clamp(gr,-abs(dt)*0.7,abs(dt)*0.7)); }
#endif
#ifdef KUMAS
if(kf>0.01){ float e=1.0/900.0; vec2 q=UV*uKt; float hx=dot(texture(tKu,q+vec2(e,0.0)).rgb,uKc)-kh,hy=dot(texture(tKu,q+vec2(0.0,e)).rgb,uKc)-kh; mat3 t=egim(NORMAL,VERTEX,UV); N=normalize(N-(t[0]*hx+t[1]*hy)*uKs*kf*1.9); }
#endif
vec3 V=normalize(-VERTEX); float nv=abs(dot(V,N));
#ifdef SU
{ float t=uTime*0.03; vec2 q=wp.xz; float h0=texture(gn,q*0.21+vec2(t,t*0.6)).r+texture(gn,q*0.47-vec2(t*1.3,-t)).g*0.6,hx=texture(gn,(q+vec2(0.05,0.0))*0.21+vec2(t,t*0.6)).r+texture(gn,(q+vec2(0.05,0.0))*0.47-vec2(t*1.3,-t)).g*0.6,hy=texture(gn,(q+vec2(0.0,0.05))*0.21+vec2(t,t*0.6)).r+texture(gn,(q+vec2(0.0,0.05))*0.47-vec2(t*1.3,-t)).g*0.6; N=normalize((VIEW_MATRIX*vec4(normalize(vec3(-(hx-h0)*1.1,1.0,-(hy-h0)*1.1)),0.0)).xyz); K=mix(vec3(0.16,0.17,0.10),vec3(0.012,0.05,0.05),0.8)*(0.8+0.5*texture(gn,q*0.3).g); pz=0.05; SPECULAR=0.6; }
#endif
#ifdef DERINSU
{ float d=uEc.w-distance(wp,uEc.xyz); float fr=pow(1.0-nv,4.0); EM+=vec3(0.04,0.26,0.32)*(pow(max(0.0,texture(tNor,wp.xz*0.09+uTime*0.012).x+texture(tNor,wp.zx*0.13-uTime*0.015).y-0.86),2.0)*5.0+0.05+fr*0.10)+vec3(0.2,0.8,0.95)*uEk*(exp(-min(d*d*0.9,60.0))*0.9+step(0.0,d)*exp(-max(d,0.0)*0.16)*0.16); }
#endif
#ifdef MAGARA
{ float n=texture(gn,wp.xz*0.021+wp.yy*0.017).r,n2=texture(gn,wp.zy*0.060+wp.xx*0.03).g; float vein=pow(smoothstep(0.034,0.0,abs(n-0.5)),1.6)*smoothstep(0.56,0.76,n2); float d=uEc.w-distance(wp,uEc.xyz); float ring=exp(-min(d*d*0.9,60.0))*1.5+step(0.0,d)*exp(-max(d,0.0)*0.16)*0.42; float t=dot(K,vec3(0.5)); EM+=vec3(0.05,0.46,0.60)*vein*(0.62+0.3*sin(uTime*0.7+n2*30.0))+vec3(0.03,0.105,0.13)*t*(0.6+0.8*n2)+vec3(0.22,0.86,1.0)*ring*uEk*(t*1.7+vein*1.6+0.02); }
#endif
#ifdef KRISTAL
{ float d=uEc.w-distance(wp,uEc.xyz); EM*=0.55+0.25*sin(uTime*0.9+wp.x*0.7+wp.z)+uEk*step(0.0,d)*exp(-max(d,0.0)*0.12)*3.2; EM+=vc.rgb*vec3(0.3,0.8,0.9)*pow(1.0-nv,2.0)*0.7; }
#endif
#ifdef ENGEL
EM+=vec3(1.0,0.36,0.10)*(pow(1.0-nv,2.2)*1.1+0.07);
#endif
#ifdef BALINA
EM+=vec3(0.10,0.55,0.70)*(pow(1.0-nv,2.6)*0.9+pow(texture(gn,bp.zy*0.11+uTime*0.01).b,5.0)*3.0)*max(uW,0.0);
#endif
#ifdef RUH
{ float fr=pow(1.0-nv,1.7); float nz=texture(gn,bp.xy*0.7+vec2(0.0,-uTime*0.07)).r*0.6+texture(gn,bp.zy*2.1-uTime*0.05).g*0.4; float ln=0.94+0.06*sin(bp.y*46.0-uTime*2.0); if(uK<0.985&&nz>uK*1.15) discard; EM+=uC*(fr*1.5+0.16+nz*0.22)*ln*(1.0+0.8*smoothstep(1.0,2.0,uK)); K*=0.35; A=min(1.0,0.30+fr*0.9)*min(1.0,uK*1.4); }
#endif
#ifdef KUM
{ vec3 q=bp*uK; 
#define TRI(p) ((texture(gn,(p).xy).r+texture(gn,(p).yz+0.3).g+texture(gn,(p).zx+0.6).b)/3.0)
float n=TRI(q*1.3+vec3(0.0,-uTime*0.05,0.0))*0.6+TRI(q*5.0)*0.4; float th=mix(0.30,0.72,uD)-(0.5-clamp(q.y/1.8,0.0,1.0))*0.10*uD; float rim=smoothstep(th,th+0.10,n); if(uD>0.985||n<th) discard; K*=(0.55+0.9*TRI(q*9.0))*(0.75+0.35*sin(q.y*70.0+n*22.0-uTime*3.0)); EM+=vec3(1.0,0.52,0.16)*uGl*((1.0-rim)*1.5+pow(1.0-nv,2.0)*0.55+0.05); }
#endif
#ifndef DERI
if(uKar>0.0){ float kr=(INV_VIEW_MATRIX*vec4(N,0.0)).y; kr=uKar*smoothstep(0.42,0.82,kr); K=mix(K,vec3(0.80,0.85,0.93),kr*0.93); pz=mix(pz,0.92,kr); }
if(uWet>0.0&&wp.y>-2.0){ K*=mix(1.0,0.62,uWet*0.8); pz=mix(pz,pz*0.55,uWet*0.8); }
#else
pz=mix(pz,pz*0.6,uWet*0.7);
#endif
#ifdef KESIK
if(A<kes) discard;
#endif
#ifdef DUZISIK
ALBEDO=K+EM*0.0;
#else
#ifdef KUMAS
RIM=0.0;
#endif
#ifdef GOZ
{ vec3 r=reflect(-V,N); float sp=pow(max(dot(r,normalize(vec3(-0.30,0.38,0.87))),0.0),90.0); EM+=vec3(1.0,0.97,0.92)*smoothstep(0.30,0.70,sp)*0.8; }
#endif
ALBEDO=K; ROUGHNESS=clamp(pz,0.04,1.0); METALLIC=mt; EMISSION=EM; NORMAL=N;
#ifndef RUH
GI_UYGULA(wp)
#endif
#endif
#ifdef SAYDAM
ALPHA=clamp(A,0.0,1.0);
#endif
