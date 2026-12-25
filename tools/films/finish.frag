#version 330
in vec2 uv;
uniform sampler2D pixels,zbuf;
uniform mat4 inv;
uniform vec3 eye;
uniform int world;
uniform float time;
out vec4 fc;
float sat(float v){return clamp(v,0.,1.);}
float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec3 p){
 vec3 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 vec2 s=i.xy+vec2(37.,53.)*i.z;
 vec2 a=vec2(0.);
 for(int j=0;j<2;j++){
   a[j]=mix(mix(hash(s),hash(s+vec2(1,0)),f.x),mix(hash(s+vec2(0,1)),hash(s+1.),f.x),f.y);
   s+=vec2(37.,53.);
 }
 return mix(a.x,a.y,f.z);
}
vec3 sky(vec3 d,vec3 hit,vec3 rgb,bool surface,float seed){
 vec3 sun=normalize(vec3(.24,.23,-1.));
 float m=sat(dot(d,sun));
 float dist=surface?length(hit-eye):610.;
 vec3 gold=vec3(1.,.51,.22),haze=vec3(.055,.105,.23)+gold*pow(m,12.)*.82;
 vec3 bg=mix(haze,vec3(.006,.026,.076),smoothstep(.0,.48,d.y));
 bg+=vec3(1.,.63,.32)*(1.5*pow(m,110.)+3.*pow(m,800.)+6.*smoothstep(.9993,.99944,m));
 bg+=vec3(.1,.085,.12)*noise(5.*d+vec3(4.,4.,5.));
 vec3 base=surface?mix(rgb,haze,1.-exp(-dist*.0075)):bg;
 // Intersect a 3D layer of clouds. March only until a solid object or the cloud floor.
 if(d.y<0. && -eye.y/d.y<dist+1.){
    vec2 g=(eye-eye.y*d/d.y).xz;
    float strips=step(.965,fract(g.x*.4))+step(.981,fract(g.y*.23));
    base=mix(vec3(.006,.022,.042)+strips*vec3(.04,.18,.27)+gold*step(.91,hash(floor(g*1.8))),vec3(.024,.051,.098),smoothstep(20.,100.,length(g)));
 }
 float b=(48.-eye.y)/d.y,a=(70.-eye.y)/d.y;
 float start=max(0.,min(a,b)),end=min(dist,max(a,b));
 if(end>start){
   vec3 tint=vec3(0);float vis=1.;
   float stride=min((end-start)/26.,4.);
   for(int i=0;i<32;i++){
     float z=start+(float(i)+seed)*stride;
     if(z>end||vis<.02)break;
     vec3 q=eye+z*d;
     vec3 p=q*.052;
     float f=.6*noise(p)+.26*noise(p*2.7)+.11*noise(p*6.2)+.055*noise(13.*p);
     float dens=sat((f-.37-.24*abs(q.y-59.)/10.)*4.);
     float alpha=1.-exp(-dens*stride*.21);
     vec3 cloud=mix(vec3(.026,.056,.129),vec3(.26,.26,.38)+gold*pow(m,8.)*.9,smoothstep(50.,69.,q.y-3.*dens));
     tint+=vis*alpha*mix(cloud,haze,1.-exp(-z*.009));
     vis*=1.-alpha;
   }
   base=base*vis+tint;
 }
 return base;
}
vec3 reconstruct(vec2 q,float z){
  vec4 p=inv*vec4(vec3(q,z)*2.-1.,1.);
  return p.xyz/p.w;
}
vec3 film(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){
 vec2 res=vec2(textureSize(pixels,0));
 vec2 px=1./res;
 float z=texture(zbuf,uv).r;
 vec3 P=reconstruct(uv,z),d=normalize(P-eye);
 vec4 data=texture(pixels,uv);
 vec3 col=data.rgb;
 float grain=hash(gl_FragCoord.xy);
 if(world==2)col=sky(d,P,col,z<.999998,grain);
 else if(data.a<.73){
    if(world==0){
      vec3 g=eye+max(0.,-eye.y/min(-.0001,d.y))*d;
      float v=smoothstep(-.21,.23,d.y);
      vec3 bg=mix(vec3(.043,.047,.061),vec3(.008,.011,.021),v);
      bg+=vec3(.21,.225,.253)*exp(-13.*abs(d.y+.066))*exp(-1.6*abs(uv.x-.65));
      float ao=exp(-pow(abs(g.x/2.09),4.)-pow(abs(g.z/1.1),4.));
      float tires=length(vec2(abs(g.x)-1.44,abs(g.z)-.93));
      bg*=max(.05,1.-.98*ao-.69*exp(-7.*tires));
      bg+=vec3(.19,.035,.01)*exp(-.9*length(g.xz-vec2(2.,0.)));
      float refl=smoothstep(0.,.42,data.a);
      col=bg+col*refl*.22*exp(-2.*abs(P.y));
    }else{
      float g=distance(vec2(.73,.82),uv);
      col=mix(vec3(1.05,.96,.78),vec3(.38,.31,.25),smoothstep(.1,1.2,g));
      col*=1.-.27*exp(-pow((uv.x-.63)*4.,2.)-pow((uv.y-.115)*32.,2.));
    }
 }else{
    // Screen-space crevice shading.
    float occ=0.;float depth=length(P-eye);
    for(int i=0;i<14;i++){
      float a=float(i)*2.39996+grain*.42;
      vec2 q=uv+vec2(cos(a),sin(a))*px*(2.+float(i)*.0015*res.y);
      vec3 p=reconstruct(q,texture(zbuf,q).r);
      float gap=depth-length(p-eye);
      occ+=smoothstep(.002,.016,gap)*(1.-smoothstep(.06,.32,gap));
    }
    col*=exp(-occ*.089);
 }
 vec3 glow=vec3(0.);
 for(int i=0;i<16;i++){
   float a=float(i)*2.39996+grain*.85;
   vec2 q=uv+vec2(cos(a),sin(a))*px*(1.+float(i)*res.y*.0011);
   glow+=max(vec3(0),texture(pixels,q).rgb-1.);
 }
 col+=glow*.022;
 col*=1.-.43*dot(uv-.5,uv-.5);
 if(world==1)col*=1.28;
 if(world==2)col=pow(max(col,vec3(0)),vec3(1.35))*1.13;
 fc=vec4(pow(film(col),vec3(1./2.2))+(grain-.5)*.014,1.);
}
