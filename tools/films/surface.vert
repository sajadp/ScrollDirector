#version 330
uniform mat4 vp;
uniform float time,explode,mirror;
in vec3 vert,normal,tint,mat,travel;
in vec2 coord;
out vec3 P,N,C,M;
out vec2 uv;
void main(){
  P=vert+travel*explode;
  N=normal; C=tint; M=mat; uv=coord;
  gl_Position=vp*vec4(P.x,P.y*mirror,P.z,1);
}
