#include "res://kod/gi.gdshaderinc"
global uniform vec3 uRuz; global uniform float uTime; global uniform float uWind; global uniform float uWet; global uniform float uKar; global uniform float uUnder; global uniform vec4 uEc; global uniform float uEk; global uniform vec3 uPl; global uniform float uRat; global uniform float uTurn;
uniform vec3 boya=vec3(1.0); uniform float op=1.0; uniform vec3 emis=vec3(0.0); uniform float puruz=0.8; uniform float metal=0.0; uniform float kes=0.0; uniform vec2 nsc=vec2(1.0); uniform vec4 RO=vec4(1.0,1.0,0.0,0.0); uniform float FL=0.0; uniform vec4 RN=vec4(1.0,1.0,0.0,0.0); uniform float FN=0.0;
uniform sampler2D tMap:source_color,repeat_enable,filter_linear_mipmap_anisotropic; uniform sampler2D tNor:repeat_enable,filter_linear_mipmap_anisotropic; uniform sampler2D tRuz:repeat_enable,filter_linear_mipmap; uniform sampler2D tAlfa:repeat_enable,filter_linear_mipmap; uniform sampler2D tEm:source_color,repeat_enable,filter_linear_mipmap; uniform sampler2D gn:repeat_enable,filter_linear_mipmap;
#ifdef TEN
float hsk(vec3 p){ p=fract(p*0.3183099+0.1); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float nsk(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.0-2.0*f); return mix(mix(mix(hsk(i),hsk(i+vec3(1.0,0.0,0.0)),f.x),mix(hsk(i+vec3(0.0,1.0,0.0)),hsk(i+vec3(1.0,1.0,0.0)),f.x),f.y),mix(mix(hsk(i+vec3(0.0,0.0,1.0)),hsk(i+vec3(1.0,0.0,1.0)),f.x),mix(hsk(i+vec3(0.0,1.0,1.0)),hsk(i+vec3(1.0,1.0,1.0)),f.x),f.y),f.z); }
varying float tDu; varying float tEar;
#endif
varying vec3 wp; varying vec3 wn; varying vec3 bp; varying vec4 vc; varying vec4 ek;
vec4 oku(sampler2D t, vec2 w){ return texture(t, vec2(w.x, -w.y)); }
mat3 egim(vec3 N, vec3 p, vec2 uv){ vec3 q0=dFdx(p),q1=dFdy(p); vec2 s0=dFdx(uv),s1=dFdy(uv); vec3 a=cross(q1,N),b=cross(N,q0); vec3 T=a*s0.x+b*s1.x,B=a*s0.y+b*s1.y; float d=max(dot(T,T),dot(B,B)); float k=d>0.0?inversesqrt(d):0.0; k*=sign(dot(T,q0*s0.x+q1*s1.x)+dot(B,q0*s0.y+q1*s1.y)+1e-20); return mat3(T*k,B*k,N); }
vec2 uvR(vec2 u, vec4 r, float f){ vec2 w=u*r.xy+r.zw; return f>0.5?vec2(w.x,1.0-w.y):w; }
