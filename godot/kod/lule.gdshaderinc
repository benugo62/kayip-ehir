#include "res://kod/gi.gdshaderinc"
// saç ve sakal telleri: ışık telin yönünde uzayan iki parıltı verir, uçlar güneşi içinden geçirir
global uniform vec3 uRuz; global uniform float uTime;
uniform vec3 uSav; uniform vec3 uKaf; uniform float uBoy=0.05; uniform float uGri=0.0;
varying vec3 tel; varying float kr; varying float sikk; varying float ya;
void vertex(){
	vec3 c0=CUSTOM0.rgb*CUSTOM0.rgb*2.0; vec3 kc=CUSTOM0.rgb; kr=kc.r; sikk=kc.g; float t=UV.x; float a=t*t*(1.6-0.6*t); float f=kr*40.0;
	float gz=length(uRuz); vec3 d=uSav*(0.75+0.5*fract(kr*7.3))*a; vec3 rn=uRuz/max(gz,0.01); float tt=sin(uTime*(5.0+gz*1.2)+f)*0.6+sin(uTime*(8.7+gz)+f*1.7)*0.4; d+=(rn*tt+vec3(tt*0.4,0.0,-tt*0.35))*min(gz,14.0)*0.00055*(uBoy/0.055)*a;
	/* telin kafanın içine girmesini önle */ vec3 dis=normalize(VERTEX-uKaf); float ic=min(dot(d,dis),0.0); d-=dis*ic*0.9; d-=dis*dot(d,d)*4.0; VERTEX+=d;
#ifdef INCE
	tel=normalize((MODELVIEW_MATRIX*vec4(NORMAL,0.0)).xyz); vec3 vp=(MODELVIEW_MATRIX*vec4(VERTEX,1.0)).xyz; float uz=length(vp); vec3 yan=normalize(cross(tel,vp/uz)); float kal=UV.y*0.001; kal=sign(kal)*max(abs(kal),uz*0.00022); vp+=yan*kal; VERTEX=(inverse(MODELVIEW_MATRIX)*vec4(vp,1.0)).xyz; NORMAL=normalize(mat3(inverse(MODELVIEW_MATRIX))*normalize(-vp/uz+yan*sign(UV.y)*0.6)); ya=UV.y;
#else
	ya=UV.y;
#endif
}
void fragment(){
	float t=UV.x; vec3 N=NORMAL; float ao; vec3 K; float kog=0.0;
#ifdef INCE
	tel; ao=mix(0.45,1.0,t); K=mix(vec3(0.016,0.0105,0.0075),vec3(0.060,0.038,0.026),t*0.7+0.3*kr); if(fract(kr*91.7)<uGri) K=vec3(0.30,0.285,0.27); ROUGHNESS=0.55;
#else
	/* iki telin burgusu */ vec3 px=dFdx(VERTEX),py=dFdy(VERTEX); vec2 tx=vec2(dFdx(UV.x),dFdy(UV.x)); vec3 T=px*tx.y-py*tx.x; T=px*tx.x+py*tx.y; T-=N*dot(N,T); tel=vec3(0.0); float l=length(T); vec3 Tn=l>1e-9?T/l:vec3(0.0,1.0,0.0);
	float yv=abs(fract(UV.y+0.0)-0.5)*2.0; float ph=t*uBoy/0.0085+UV.y; float s=fract(ph)*2.0; float q=abs(fract(s)-0.5)*2.0; kog=smoothstep(0.55,1.0,q); vec3 B=cross(N,Tn); float yon=(fract(s)-0.5)*2.0; N=normalize(N+(B*0.8+Tn*0.5)*yon*0.62);
	float lif=fract(sin(floor(fract(s)*9.0)*12.9+floor(ph*2.0)*3.1+kr*70.0)*43758.5); float tuy=fract(52.98*fract(dot(FRAGCOORD.xy+mod(floor(TIME*61.0),8.0)*5.588,vec2(0.06711,0.005837)))); float nv=abs(dot(normalize(-VERTEX),NORMAL)); if(nv<0.42*tuy+0.02) discard;
	ao=mix(0.16,1.0,smoothstep(0.0,0.75,t))*(1.0-0.55*kog); K=mix(vec3(0.0085,0.0058,0.0044),vec3(0.028,0.0185,0.0130),smoothstep(0.1,1.0,t)*0.75+0.25*lif)*(0.72+0.5*fract(kr*17.0)); K*=0.80+0.40*lif; ROUGHNESS=0.60; NORMAL=N;
#endif
	ALBEDO=K*mix(0.6,1.0,ao); AO=ao; AO_LIGHT_AFFECT=0.55; SPECULAR=0.22;  RIM=0.35; RIM_TINT=0.6; GI_UYGULA((INV_VIEW_MATRIX*vec4(VERTEX,1.0)).xyz)
}
void light(){
	float at=ATTENUATION; vec3 Lc=LIGHT_COLOR/PI; float nl=dot(NORMAL,LIGHT);
#ifdef INCE
	vec3 T=normalize(tel);
#else
	vec3 T=normalize(cross(NORMAL,cross(LIGHT+VIEW,NORMAL))+1e-5);
#endif
	float sr=clamp(nl*0.62+0.38,0.0,1.0); DIFFUSE_LIGHT+=Lc*at*sr*sr; vec3 H=normalize(LIGHT+VIEW);
#ifdef INCE
	float th=dot(T,H); float sn=sqrt(max(0.0,1.0-th*th)); float p1=pow(sn,90.0),p2=pow(sqrt(max(0.0,1.0-pow(th+0.10,2.0))),24.0); SPECULAR_LIGHT+=LIGHT_COLOR*at*sr*(p1*0.010+p2*0.008*vec3(1.0,0.62,0.40));
#else
	float nh=max(dot(NORMAL,H),0.0); SPECULAR_LIGHT+=LIGHT_COLOR*at*clamp(nl,0.0,1.0)*(pow(nh,38.0)*0.060+pow(nh,9.0)*0.014*vec3(1.0,0.66,0.45));
#endif
	float ar=pow(max(dot(-VIEW,LIGHT),0.0),3.0); DIFFUSE_LIGHT+=Lc*at*ar*vec3(2.2,1.45,0.95)*(1.0-abs(dot(NORMAL,VIEW)))*0.9;
}
