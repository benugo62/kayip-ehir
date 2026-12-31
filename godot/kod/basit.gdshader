shader_type spatial; render_mode cull_disabled;
#include "ortak.gdshaderinc"
#include "gi.gdshaderinc"
uniform sampler2D c:source_color,filter_linear_mipmap_anisotropic,repeat_enable; uniform sampler2D y:filter_linear_mipmap_anisotropic,repeat_enable; uniform sampler2D gn:filter_linear_mipmap,repeat_enable; uniform vec2 olcu=vec2(1.0); uniform vec3 boya=vec3(1.0); uniform float puruz=0.85; uniform float ns=1.0; uniform bool paket=true;
void vertex(){ vc=CUSTOM0; ek=CUSTOM1;  wp=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz; }
void fragment(){ vec2 w=UV*olcu; vec4 C=oku(c,w),Y=oku(y,w); ALBEDO=C.rgb*boya*renk(vc)*(0.8+0.4*texture(gn,UV*0.17).g); ROUGHNESS=puruz; SPECULAR=0.35; if(paket){ ALBEDO*=mix(1.0,Y.a,0.85)*(0.86+0.2*Y.b); ROUGHNESS=clamp(puruz*(0.55+0.5*C.a),0.2,1.0); } vec2 m=Y.xy*2.0-1.0; NORMAL=normalize(egim(NORMAL,VERTEX,w)*vec3(m*ns,sqrt(clamp(1.0-dot(m,m),0.04,1.0))));  GI_UYGULA(wp)
}
