#version 330
in vec3 P,N,C,M;
in vec2 uv;
uniform vec3 eye;
uniform int world;
uniform float time,mirror;
out vec4 fc;
float sat(float x){return clamp(x,0.,1.);}
float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float band(float x,float w,float s){return 1.-smoothstep(w,w+s,abs(x));}
vec3 skybox(vec3 r,float g){
  float t=atan(r.x,r.z), h=r.y;
  vec3 c=vec3(.014,.019,.027)+vec3(.24,.26,.3)*smoothstep(.0,.6,h);
  c+=vec3(.63,.67,.72)*band(h-.18,.13,.1+g);
  c+=vec3(3.5,3.8,4.2)*band(r.x+.19,.08,g*.7+.02)*smoothstep(.05,.4,h);
  c+=vec3(1.7,1.9,2.)*band(r.z-.38,.05,.01+g)*smoothstep(.33,.6,h);
  c+=vec3(4.,3.8,3.6)*band(h-.27-.14*sin(t*2.),.022,.008+g*.64)*smoothstep(.1,.45,-r.z);
  c+=vec3(2.5,2.1,1.9)*band(r.x+.79,.065,.016+g)*smoothstep(.04,.35,h);
  c+=vec3(.16,.18,.23)*pow(max(0.,-h),3.);
  if(world==1){
    c+=vec3(.54,.46,.39)*(.5+.5*r.x);
    c*=1.-.94*band(r.z+.25,.16,.03+g);
    c+=vec3(2.8,2.7,2.4)*band(r.x-.7,.04,.05+g);
  }
  return c;
}
void main(){
  vec3 n=normalize(N),e=normalize(eye*vec3(1.,mirror,1.)-P);
  if(dot(n,e)<0.)n=-n;
  int k=int(M.x+.5);
  float g=M.y,metal=M.z;
  vec3 base=pow(C,vec3(2.2));
  float grain=hash(gl_FragCoord.xy)-.5;
  float rim=pow(1.-sat(dot(n,e)),4.);
  vec3 R=reflect(-e,n),sun=normalize(vec3(-.6,.67,.41));
  float shade=.12+.34*sat(n.y)+.94*sat(dot(n,sun))+.3*sat(dot(n,vec3(.45,.32,-.83)));
  float occ=1.;
  vec3 col;
  if(world==2){
    vec3 light=normalize(vec3(.24,.23,-1.));
    float l=sat(dot(n,light));
    vec3 diffuse=vec3(.22,.31,.52)*(.4+.56*n.y)+vec3(2.,1.1,.48)*l;
    col=base*diffuse;
    if(k==8){
      vec2 z=uv*vec2(M.y,M.z);
      float id=hash(floor(z)+floor(P.xz*.08));
      float a=band(fract(z.x)-.5,.4,.06)*band(fract(z.y)-.54,.25,.08);
      float win=step(.73,id);
      col+=a*(.06*vec3(.25,.55,.88)+win*mix(vec3(1.,.4,.1),vec3(.16,.57,1.),step(.88,id))*.75);
      col+=vec3(.45,.34,.33)*pow(sat(dot(R,light)),12.);
      col+=vec3(.06,.12,.19)*sat(R.y+.2);
    }
    if(k==1)col=base*g;
    fc=vec4(col,1.);return;
  }
  if(world==0){
    occ=mix(.22,1.,smoothstep(.0,.66,P.y));
    shade*=.87;
  }else{
    shade=.17+.38*sat(n.y)+1.4*sat(dot(n,sun))+.44*sat(dot(n,vec3(.8,.3,-.47)));
  }
  if(k==4){
    vec2 cell=uv*vec2(176.,28.);
    float d=distance(fract(cell),vec2(.5));
    base*=.32+.68*smoothstep(.15,.43,d);
    g=.71;
  }
  if(k==5){
    float str=.5+.5*sin(uv.x*1935.+3.*sin(uv.y*23.));
    base*=.74+.28*str;g+=.08*str;
  }
  if(k==6){
    vec2 u=(uv-.5)*vec2(270.,225.);
    u.x+=.5*mod(floor(u.y),2.);
    float d=length(fract(u)-.5);
    float h=smoothstep(.28,.4,d);
    base*=.08+.92*h;
    occ*=.2+.8*h;
  }
  if(k==7){
    float a=sin(uv.y*452.)*sin(uv.x*368.);
    base*=.8+.15*a+.18*grain;
  }
  vec3 env=skybox(R,g);
  vec3 spec=mix(vec3(.035),base,metal);
  if(k==2)spec=vec3(.08,.095,.105);
  if(k==3)spec+=vec3(.035);
  col=base*shade*(1.-metal*.65)+env*(spec+rim*(1.-spec)*.77)*(1.-g*.84);
  col+=base*max(0.,n.y)*.14;
  if(k==3)col+=vec3(1.,.8,.7)*pow(sat(dot(R,sun)),55.)*.86;
  if(k==2)col*=.49;
  if(k==9)col=base*(.4+shade);
  if(world==1)col*=mix(1.,.51,metal);
  col*=occ;
  if(k==1)col=base*g;
  fc=vec4(col,mirror<0.?.45:1.);
}
