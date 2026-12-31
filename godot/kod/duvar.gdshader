shader_type spatial;
#include "ortak.gdshaderinc"
#include "gi.gdshaderinc"
uniform sampler2D ca:source_color,filter_linear_mipmap_anisotropic,repeat_enable; uniform sampler2D ya:filter_linear_mipmap_anisotropic,repeat_enable; uniform sampler2D cb:source_color,filter_linear_mipmap_anisotropic,repeat_enable; uniform sampler2D yb:filter_linear_mipmap_anisotropic,repeat_enable; uniform sampler2D gn:filter_linear_mipmap,repeat_enable;
uniform float peel=0.45; uniform float sa=0.4; uniform float sb=0.4; uniform float tozlu=1.0; uniform float ns=1.1; uniform vec3 toz:source_color=vec3(0.725,0.541,0.361); uniform int adim=12;
void vertex(){ vc=CUSTOM0; ek=CUSTOM1;  wp=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz; wn=normalize(mat3(MODEL_MATRIX)*NORMAL); }
void fragment(){
 vec2 w=UV; vec4 n1=texture(gn,w*0.031+0.13),n2=texture(gn,w*0.13+0.4),n3=texture(gn,w*0.61); float m0=n1.r*0.62+n2.g*0.30+n3.b*0.16; float hb=exp(-max(wp.y,0.0)*1.1)*0.13; float th=peel-hb,gE=smoothstep(th+0.012,th-0.012,m0); float vd=length(VERTEX); mat3 tbn=egim(NORMAL,VERTEX,UV); vec2 gx=dFdx(w),gy=dFdy(w);
 if(vd<14.0){ vec3 v=normalize(-VERTEX)*tbn; float D=mix(0.022,0.062,gE)*smoothstep(14.0,7.0,vd); float dl=1.0/float(adim); vec2 st=-v.xy/max(v.z,0.24)*D*dl,p=w; bool ic=gE>0.5; float sc=ic?sb:sa,lh=1.0,hh=0.0,ph=0.0; for(int i=0;i<=adim;i++){ vec2 u=vec2(p.x,-p.y)*sc; hh=ic?textureGrad(yb,u,gx*sc,gy*sc).b:textureGrad(ya,u,gx*sc,gy*sc).b; if(hh>=lh)break; ph=hh; p+=st; lh-=dl; } float a1=hh-lh,b1=lh+dl-ph; w=p-st*clamp(a1/max(a1+b1,1e-3),0.0,1.0); }
 vec2 f=vec2(1.0,-1.0); vec4 CA=textureGrad(ca,w*f*sa,gx*f*sa,gy*f*sa),YA=textureGrad(ya,w*f*sa,gx*f*sa,gy*f*sa),CB=textureGrad(cb,w*f*sb,gx*f*sb,gy*f*sb),YB=textureGrad(yb,w*f*sb,gx*f*sb,gy*f*sb);
 vec2 m=mix(YA.xy,YB.xy,gE)*2.0-1.0; vec3 A=CA.rgb*(0.86+0.28*n2.r)*mix(1.0,YA.a,0.7),B=CB.rgb*(0.84+0.3*n1.g)*mix(1.0,YB.a*YB.a,0.85)*(0.80+0.28*YB.b); float ln=1.0-smoothstep(0.0,0.045,abs(m0-th)); vec3 K=mix(A,B*0.86,gE); K*=1.0-ln*(gE>0.5?0.42:0.10);
 K*=1.0-0.34*smoothstep(0.52,0.86,texture(gn,vec2(w.x*0.41,w.y*0.021)).b)*(1.0-gE*0.5); float s=smoothstep(0.62,-0.05,wp.y+(n2.g-0.5)*0.9)*tozlu; K=mix(K,toz*(0.42+0.3*n3.r),s*0.75); float u2=smoothstep(0.55,0.95,wn.y)*tozlu; K=mix(K,toz*(0.55+0.35*n3.r),u2*0.55*smoothstep(0.35,0.62,n2.b+0.12));
 float R=clamp(mix(CA.a,CB.a,gE)*1.02,0.35,1.0); if(uWet>0.0){ float dr=smoothstep(0.30,0.72,texture(gn,vec2(w.x*0.23,w.y*0.035)).g+0.15*wn.y); K*=mix(1.0,0.62,uWet*(0.55+0.45*dr)); R=mix(R,mix(0.60,0.34,dr),uWet*0.85); } K*=renk(vc); if(uKar>0.0){ float kr=uKar*smoothstep(0.42,0.82,wn.y); K=mix(K,vec3(0.80,0.85,0.93),kr*0.93); R=mix(R,0.92,kr); } ALBEDO=K; ROUGHNESS=R; SPECULAR=0.4; AO=mix(YA.a,YB.a,gE); AO_LIGHT_AFFECT=0.2; NORMAL=normalize(tbn*vec3(m*ns,sqrt(clamp(1.0-dot(m,m),0.04,1.0))));
 GI_UYGULA(wp)
}
