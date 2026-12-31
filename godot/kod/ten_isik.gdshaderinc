// derinin ışığı: gölge kenarında kızıl geçiş, iki katlı parlama, kulak arkasından süzülen güneş
float nl=dot(NORMAL,LIGHT); float n0=clamp(nl,0.0,1.0); vec3 w=vec3(0.34,0.13,0.06); vec3 wr=clamp((vec3(nl)+w)/(1.0+w),0.0,1.0); wr=wr*wr*(1.3-0.3*wr); float at=ATTENUATION; float ya=mix(LIGHT_IS_DIRECTIONAL?0.22:0.45,1.0,smoothstep(0.0,0.6,at)); 
vec3 Lc=LIGHT_COLOR/PI; DIFFUSE_LIGHT+=Lc*(vec3(n0)*at+max(wr-vec3(n0),vec3(0.0))*at*ya);
vec3 H=normalize(VIEW+LIGHT); float nh=max(dot(NORMAL,H),0.0),vh=max(dot(VIEW,H),0.0),nv=max(dot(NORMAL,VIEW),0.05); float F=0.028+0.972*pow(1.0-vh,5.0);
float a1=ROUGHNESS*ROUGHNESS; a1*=a1; float a2=a1*0.18; float D1=a1/(PI*pow(nh*nh*(a1-1.0)+1.0,2.0)),D2=a2/(PI*pow(nh*nh*(a2-1.0)+1.0,2.0)); float k=(ROUGHNESS+1.0)*(ROUGHNESS+1.0)*0.125; float G=0.25/((n0*(1.0-k)+k)*(nv*(1.0-k)+k)); SPECULAR_LIGHT+=LIGHT_COLOR*at*n0*F*G*mix(D1,D2,0.10+0.25*tDu)*SPECULAR_AMOUNT;
float ar=pow(max(dot(-VIEW,LIGHT),0.0),1.5); DIFFUSE_LIGHT+=Lc*vec3(1.7,0.36,0.14)*tEar*ar*0.8*ya;
