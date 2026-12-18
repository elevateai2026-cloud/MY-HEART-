import * as T from "three";
import {EffectComposer} from "three/addons/postprocessing/EffectComposer.js";
import {RenderPass} from "three/addons/postprocessing/RenderPass.js";
import {UnrealBloomPass} from "three/addons/postprocessing/UnrealBloomPass.js";
import {OutputPass} from "three/addons/postprocessing/OutputPass.js";

const vertex = `varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const fragment = `
varying vec3 w;
uniform vec3 center;
uniform float radius,age,opacity,kind;
float hash(vec3 p){p=fract(p*.3183099+vec3(.13,.71,.37));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float n=noise(p)*.55; p=p*2.03+4.1;n+=noise(p)*.28;p=p*2.17-2.7;n+=noise(p)*.12;return n;}
void main(){
 vec3 rd=normalize(w-cameraPosition),ro=(cameraPosition-center)/radius;
 float b=dot(ro,rd),disc=b*b-dot(ro,ro)+1.;
 if(disc<=0.)discard;
 float a=max(0.,-b-sqrt(disc)),z=-b+sqrt(disc);
 if(z<=a)discard;
 float stepLen=(z-a)/float(STEPS);
 vec4 accum=vec4(0.);
 for(int i=0;i<STEPS;i++){
  vec3 p=ro+rd*(a+(float(i)+.5)*stepLen);
  float r=length(p);vec3 n=p*4.4+vec3(age*.38,-age*.52,age*.23);
  float f=fbm(n+vec3(noise(n*.8))*1.65);
  float fine=noise(n*3.5+age*.4);
  float fold=smoothstep(.33,.67,f+.12*(fine-.5));
  float billow=1.-smoothstep(.44,.99,r+(f-.49)*.87);
  float density=max(0.,billow*(f-.29)*2.8);
  float heat=clamp((1.-r)*.9+fold*.55-age*.105,0.,1.);
  vec3 cold=mix(vec3(.023,.013,.022),vec3(.28,.058,.022),fold);
  vec3 fire=mix(vec3(.72,.033,.012),vec3(2.2,.58,.075),smoothstep(.15,.67,heat));
  fire=mix(fire,vec3(3.6,2.25,.82),smoothstep(.78,.99,heat));
  fire*=.55+.7*fold;
  vec3 col=mix(cold,fire,smoothstep(.18,.64,heat));
  if(kind>0.5){density*=.6;col=mix(vec3(.14,.105,.09),vec3(.34,.24,.15),f);}
  float alpha=1.-exp(-density*stepLen*3.6*opacity);
  accum.rgb+=(1.-accum.a)*alpha*col;accum.a+=(1.-accum.a)*alpha;
  if(accum.a>.97)break;
 }
 if(accum.a<.002)discard;
 gl_FragColor=vec4(accum.rgb/max(.001,accum.a),accum.a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
export function createVolume({steps=28,dust=false}={}){
 const uniforms={center:{value:new T.Vector3()},radius:{value:1},age:{value:0},opacity:{value:0},kind:{value:dust?1:0}};
 const geometry=new T.SphereGeometry(1,24,16);
 const material=new T.ShaderMaterial({uniforms,defines:{STEPS:steps},vertexShader:vertex,fragmentShader:fragment,transparent:true,depthWrite:false,side:T.BackSide});
 const mesh=new T.Mesh(geometry,material);mesh.visible=false;mesh.frustumCulled=false;
 return {mesh,update(position,r,age,opacity){mesh.visible=opacity>.005;mesh.position.copy(position);mesh.scale.setScalar(r);uniforms.center.value.copy(position);uniforms.radius.value=r;uniforms.age.value=age;uniforms.opacity.value=opacity;},dispose(){geometry.dispose();material.dispose();}};
}
export function createCinemaPass(gl,scene,camera,mobile){
 const oldTarget=gl.getRenderTarget(),size=gl.getDrawingBufferSize(new T.Vector2());
 const target=new T.WebGLRenderTarget(Math.max(1,Math.round(size.x*.78)),Math.max(1,Math.round(size.y*.78)),{type:T.HalfFloatType,depthBuffer:true});
 const composer=new EffectComposer(gl,target);composer.setPixelRatio(1);composer.setSize(target.width,target.height);
 const scenePass=new RenderPass(scene,camera),bloom=new UnrealBloomPass(new T.Vector2(target.width,target.height),.48,.7,1.15),output=new OutputPass();
 composer.addPass(scenePass);composer.addPass(bloom);composer.addPass(output);gl.setRenderTarget(oldTarget);
 return {render(strength){bloom.strength=strength;composer.render();},dispose(){bloom.dispose();output.dispose();composer.dispose();},mobile};
}
