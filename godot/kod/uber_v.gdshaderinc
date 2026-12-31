vc=vec4(CUSTOM0.rgb*CUSTOM0.rgb*2.0,CUSTOM0.a); 
#ifndef RENKLI
vc=vec4(1.0);
#endif
#ifdef ORNEK
vc.rgb*=COLOR.rgb;
#endif
ek=CUSTOM1; bp=VERTEX;
#ifdef DERI
bp=CUSTOM1.xyz;
#ifdef IT
bp=CUSTOM2.xyz;
#endif
#ifdef HALKA
bp=vec3(0.0,CUSTOM2.z,CUSTOM2.w);
#endif
#endif
#ifdef KEMIK
{ vec3 c=MODEL_MATRIX[3].xyz; vec2 f=normalize(MODEL_MATRIX[2].xz+vec2(1e-4)),d=normalize(uPl.xz-c.xz+vec2(1e-4)); float up=abs(normalize(MODEL_MATRIX[1].xyz).y); float a=clamp(atan(d.x*f.y-d.y*f.x,dot(d,f)),-1.1,1.1)*uTurn*step(0.7,up)*smoothstep(9.0,3.0,distance(uPl,c)); float h=fract(sin(dot(c.xz,vec2(12.98,78.2))+c.y*3.0)*43758.5); a+=sin(uTime*(38.0+h*20.0)+h*60.0)*uRat*0.16; float k=cos(a),q=sin(a); mat2 R=mat2(vec2(k,-q),vec2(q,k)); NORMAL.xz=R*NORMAL.xz; VERTEX.xz=R*VERTEX.xz; VERTEX.y+=abs(sin(uTime*(30.0+h*14.0)+h*50.0))*uRat*0.022; }
#endif
#ifdef BEZ
{ vec3 q=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz; float k=uHang>0.5?1.0-UV.y:sin(UV.x*3.1416)*sin(UV.y*3.1416); float w=sin(uTime*2.1+q.x*1.7+q.z*1.3+q.y)*0.6+sin(uTime*3.7+q.x*2.9-q.z*2.1)*0.4; VERTEX+=NORMAL*w*uAmp*k*uWind; }
#endif
#ifdef YAPRAK
{ vec3 q=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz;
#ifdef OT
float k=(1.0-0.0)*CUSTOM0.a*0.12;
#else
float k=0.05*smoothstep(3.0,8.0,q.y);
#endif
VERTEX.x+=(sin(uTime*1.3+q.x*0.7+q.z*0.4)*0.7+sin(uTime*2.6+q.z*1.3)*0.35)*k*uWind; VERTEX.z+=sin(uTime*1.7+q.x*0.9)*0.5*k*uWind; }
#endif
#ifdef KURK
{ float l=uL; VERTEX+=NORMAL*l*3.0*uOlc+vec3(0.0,-l*l*1.3,-l*l*0.0)*uOlc; }
#endif
#ifdef IT
if(itK>0.5){ vec4 at=CUSTOM1; if(at.z>0.002){ vec3 yd=normalize(TANGENT); float it=0.0; for(int i=0;i<4;i++){ vec3 A=itA[i].xyz,ax=itE[i].xyz-A; float L=length(ax); ax/=L; vec3 ap=VERTEX-A; float h=dot(ap,ax),r=mix(itA[i].w,itE[i].w,clamp(h/L,0.0,1.0)); vec3 q=ap-ax*h,n=yd-ax*dot(yd,ax); float nl=length(n); if(nl<0.2) continue; n/=nl; float b=dot(q,n),d=length(q-n*b); it=max(it,(sqrt(max(r*r-d*d,0.0))-b)*(1.0-smoothstep(r*0.7,r*1.9,d))*smoothstep(-0.12,0.02,h/L)*(1.0-smoothstep(1.0,1.15,h/L))*smoothstep(0.35,0.80,dot(ax,itY))/max(nl,0.4)); } it=max(it-at.w,0.0); it=itM*(1.0-exp(-it/max(itM,1e-4)))*at.z; VERTEX+=yd*it; } }
#endif
#ifdef HALKA
if(itK>0.5&&CUSTOM1.z>0.002){ vec4 aI=CUSTOM1; vec2 aU=CUSTOM2.xy; vec3 pos=vec3(0.0,CUSTOM2.z,CUSTOM2.w); mat3 R=mat3(haM[0].xyz,haM[1].xyz,haM[2].xyz); vec3 T=haM[3].xyz; vec3 zf=vec3(-9.0),zb=vec3(9.0); float dik=1.0; for(int s=0;s<2;s++){ vec3 K=(itA[s+2].xyz-T)*R,H=(itA[s].xyz-T)*R,B=(itE[s+2].xyz-T)*R; dik=min(dik,normalize(H-K).y); float y=pos.y; vec3 c; float r,on=-9.0; if(y>K.y){ float t=clamp((H.y-y)/max(H.y-K.y,0.01),0.0,1.0); c=mix(H,K,t); r=mix(itA[s].w,itE[s].w,t); } else { float t=clamp((K.y-y)/max(K.y-B.y,0.01),0.0,1.0); c=mix(K,B,t); r=mix(itA[s+2].w,itE[s+2].w,t); on=K.z-0.03*t; } r+=0.022; on=max(on,c.z)+r; if(on>zf.x) zf=vec3(on,c.x,0.0); if(c.z-r<zb.x) zb=vec3(c.z-r,c.x,0.0); }
float k=aI.z*smoothstep(0.55,0.76,dik); if(k>0.002){ float b0=aU.x,z0=aU.y,m=aI.w,a0=sqrt(max(2.0*m*m-b0*b0,1e-4)); float h1=clamp(0.5+0.5*(z0+b0-zf.x)/0.05,0.0,1.0),f=mix(zf.x,z0+b0,h1)+0.05*h1*(1.0-h1); float h2=clamp(0.5+0.5*(b0-z0+zb.x)/0.05,0.0,1.0),g=-(mix(-zb.x,b0-z0,h2)+0.05*h2*(1.0-h2)); float b=max((f-g)*0.5,b0),zc=(f+g)*0.5,ey=clamp((b-b0)/0.12,0.0,1.0),ro=mix(aI.y,max(aI.y,1.0),ey*0.8); float a=sqrt(max(2.0*m*m-b*b,a0*a0*0.30)); float q=(a*a-b*b)/(4.0*(a*a+b*b)),fi=aI.x-q*sin(2.0*aI.x); float sf=sin(fi),cf=cos(fi); sf=mix(sf,sign(sf)*pow(abs(sf)+1e-5,0.66),ey); vec3 P=vec3(a*sf*ro,pos.y,zc+b*cf*ro); P.x+=(zf.y-zb.y)/max(zf.x-zb.x,0.12)*(P.z-zc)*0.75*ey; float dz=P.z-pos.z,bo=max(haY-pos.y,0.12); P.y+=min(0.5*dz*dz/bo,0.10); VERTEX=mix(VERTEX,R*P+T,k); vec3 nn=normalize(vec3(sf/a,0.0,cf/b)); NORMAL=normalize(mix(NORMAL,R*nn,k*0.6)); } }
#endif
#ifdef KUMAS
/* rüzgâr ve hareket: etek ucu gecikir, kumaşın yüzünde dalga gezer. uEt = üst y, alt y, savrulma, dalga */
if(uEt.x>0.0){ float gz=length(uRuz); vec3 rn=uRuz/max(gz,0.05); float w=smoothstep(uEt.x,uEt.y,bp.y);
#ifdef BOYALI
w*=(UV.y<0.425||UV.x>0.755)?1.0:0.0;
#endif
w*=w; vec3 d=uSavG*w*uEt.z; vec3 n=normalize(NORMAL); d-=n*min(dot(d,n),0.0)*0.85; float f1=dot(VERTEX,rn)*17.0+VERTEX.y*7.0,f2=dot(VERTEX,vec3(rn.z,0.6,-rn.x))*23.0; float dl=sin(f1-uTime*(5.0+gz*1.1))*0.6+sin(f2-uTime*(7.3+gz*1.4))*0.4; float g=min(gz,12.0); VERTEX+=d+n*(dl*0.5+0.5)*(0.0006*g*w*uEt.z+0.00016*g)*uEt.w; NORMAL=normalize(n-rn*cos(f1-uTime*(5.0+gz*1.1))*0.030*min(g,5.0)*(0.25+w)*uEt.w*0.6); }
#endif
wp=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz; wn=normalize(mat3(MODEL_MATRIX)*NORMAL);
