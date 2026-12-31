varying vec3 wp; varying vec3 wn;
vec3 renk(vec4 c){ return c.rgb*c.rgb*2.0; }
global uniform float uTime; global uniform float uWind; global uniform float uWet; global uniform float uKar; global uniform float uRain; varying vec4 vc; varying vec4 ek;
vec4 oku(sampler2D t, vec2 w){ return texture(t, vec2(w.x, -w.y)); }
mat3 egim(vec3 N, vec3 p, vec2 uv){ vec3 q0=dFdx(p),q1=dFdy(p); vec2 s0=dFdx(uv),s1=dFdy(uv); vec3 a=cross(q1,N),b=cross(N,q0); vec3 T=a*s0.x+b*s1.x,B=a*s0.y+b*s1.y; float d=max(dot(T,T),dot(B,B)); float k=d>0.0?inversesqrt(d):0.0; k*=sign(dot(T,q0*s0.x+q1*s1.x)+dot(B,q0*s0.y+q1*s1.y)+1e-20); return mat3(T*k,B*k,N); }
