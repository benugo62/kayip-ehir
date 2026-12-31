shader_type spatial;
render_mode cull_disabled,diffuse_burley;
// kırmızı dokuma atkı: ip ip örgü, uçlarda hardal çizgi ve püskül, güneş içinden süzülür
#include "gi.gdshaderinc"
uniform float uSac=1.0; uniform sampler2D gn:repeat_enable,filter_linear_mipmap;
void fragment(){
	vec2 q=UV; float son=q.y*uSac; vec2 o=uSac>0.5?vec2(q.x*62.0,q.y*270.0):vec2(q.y*56.0,q.x*66.0); vec2 f=fract(o)-0.5,id=floor(o); float ust=mod(id.x+id.y,2.0); float uz=length(VERTEX); float net=smoothstep(3.2,0.5,uz);
	float ip=ust>0.5?1.0-4.0*f.x*f.x*0.8:1.0-4.0*f.y*f.y*0.8; float lif=texture(gn,o*vec2(0.021,0.17)).r; vec3 K=mix(vec3(0.115,0.0075,0.0070),vec3(0.235,0.0165,0.0125),texture(gn,UV*vec2(1.3,0.9)).g); K*=0.80+0.35*lif;
	if(uSac>0.5){ float c=son>0.835&&son<0.852||son>0.866&&son<0.892||son>0.906&&son<0.923?1.0:0.0; float z=step(abs(fract(q.x*14.0)-0.5),0.5-abs(son-0.879)*36.0)*step(0.866,son)*step(son,0.892); K=mix(K,vec3(0.42,0.20,0.030)*(0.8+0.3*lif),c*(1.0-z)); K=mix(K,vec3(0.030,0.012,0.012),z);
		if(son>0.945){ float t=q.x*34.0+sin(son*60.0+floor(q.x*34.0)*2.0)*0.10; float u=(son-0.945)/0.055; if(abs(fract(t)-0.5)>0.36*(1.0-u*0.35)||u>0.72+0.28*fract(sin(floor(t)*91.7)*431.0)) discard; } if((q.x<0.012||q.x>0.988)&&lif>0.6) discard; }
	K*=mix(1.0,0.62+0.45*ip,net); vec3 N=NORMAL; vec3 dx=dFdx(VERTEX),dy=dFdy(VERTEX); float h=ip+lif*0.5; float hx=clamp(dFdx(h),-1.0,1.0),hy=clamp(dFdy(h),-1.0,1.0); vec3 r1=cross(dy,N),r2=cross(N,dx); float dt=dot(dx,r1); vec3 g=sign(dt)*(hx*r1+hy*r2)*0.00045*net; NORMAL=normalize(abs(dt)*N-clamp(g,-abs(dt)*0.8,abs(dt)*0.8));
	ALBEDO=K; ROUGHNESS=0.86; SPECULAR=0.25; BACKLIGHT=vec3(0.24,0.020,0.012)*(uSac>0.5?0.75:0.15); RIM=0.0; AO=mix(1.0,0.55+0.45*ip,net); GI_UYGULA((INV_VIEW_MATRIX*vec4(VERTEX,1.0)).xyz)
}
void light(){ float nl=dot(NORMAL,LIGHT),nv=max(dot(NORMAL,VIEW),0.0); vec3 L=LIGHT_COLOR/PI*ATTENUATION; float d=clamp(nl*0.80+0.20,0.0,1.0); DIFFUSE_LIGHT+=L*d*d+L*BACKLIGHT/max(ALBEDO,vec3(0.02))*clamp(-nl,0.0,1.0)*0.5; vec3 H=normalize(LIGHT+VIEW); float nh=clamp(dot(NORMAL,H),0.0,1.0); float s=sqrt(1.0-nh*nh); SPECULAR_LIGHT+=LIGHT_COLOR*ATTENUATION*clamp(nl,0.0,1.0)*pow(s,3.2)*(0.02+0.10*pow(1.0-nv,2.0))*vec3(1.0,0.45,0.35); }
