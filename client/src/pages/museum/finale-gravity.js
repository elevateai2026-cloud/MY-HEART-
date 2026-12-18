import * as T from "three";
import {EffectComposer} from "three/addons/postprocessing/EffectComposer.js";
import {RenderPass} from "three/addons/postprocessing/RenderPass.js";
import {UnrealBloomPass} from "three/addons/postprocessing/UnrealBloomPass.js";
import {ShaderPass} from "three/addons/postprocessing/ShaderPass.js";
import {OutputPass} from "three/addons/postprocessing/OutputPass.js";
const clamp=x=>Math.max(0,Math.min(1,x));
export const smooth=x=>{const t=clamp(x);return t*t*(3-2*t);};
const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
export const IMPLOSION_AT=11,COMPRESSION_AT=20,EXPLOSION_AT=24;
export function advanceGravity(state,focus,axis,elapsed,dt){
 if(state.consumed)return;
 const r=state.position.clone().sub(focus),distance=Math.max(.001,r.length()),radial=r.multiplyScalar(1/distance);
 const tangent=axis.clone().cross(radial).normalize();
 const progress=smooth((elapsed-IMPLOSION_AT)/10),compress=smooth((elapsed-COMPRESSION_AT)/2.8);
 const inertia=1+state.mass*.45*(1-progress),remaining=Math.max(.20,23-elapsed);
 const tangential=Math.min(12, distance*(.34+progress*.95))*(1-compress)*(state.handed??1);
 const inward=(.28+progress*.8)*(.9+distance*.18)/inertia+compress*Math.min(65,distance/remaining*1.65);
 const desired=tangent.clone().multiplyScalar(tangential).addScaledVector(radial,-inward);
 // The centripetal term keeps the rotating body from flying out of its orbit.
 const tangentVelocity=state.velocity.dot(tangent),centripetal=tangentVelocity*tangentVelocity/Math.max(.25,distance);
 const acceleration=desired.sub(state.velocity).multiplyScalar(2.4+compress*4).addScaledVector(radial,-centripetal);
 state.velocity.addScaledVector(acceleration,dt);
 const speedCap=22+compress*45;
 if(state.velocity.lengthSq()>speedCap*speedCap)state.velocity.setLength(speedCap);
 state.position.addScaledVector(state.velocity,dt);
 const after=state.position.distanceTo(focus);
 // A finite capture surface removes matter only when it reaches the anomaly.
 const horizon=.22+compress*.30+Math.min(.2,state.radius*.03);
 if(after<horizon||(distance<horizon*2&&state.position.clone().sub(focus).dot(radial)<0)){state.consumed=true;state.position.copy(focus);state.velocity.set(0,0,0);}
}
// Pre-explosion-only postprocessing. The approved fireball uses its existing composer.
export function createGravityPass(gl,scene,camera,mobile){
 const old=gl.getRenderTarget(),size=gl.getDrawingBufferSize(new T.Vector2()),scale=mobile?.58:.76;
 const rt=new T.WebGLRenderTarget(Math.max(1,Math.round(size.x*scale)),Math.max(1,Math.round(size.y*scale)),{type:T.HalfFloatType,depthBuffer:true});
 const composer=new EffectComposer(gl,rt);composer.setPixelRatio(1);composer.setSize(rt.width,rt.height);
 const bloom=new UnrealBloomPass(new T.Vector2(rt.width,rt.height),.42,.65,1.08);
 const lens=new ShaderPass({uniforms:{tDiffuse:{value:null},center:{value:new T.Vector2(.5,.5)},strength:{value:0},aspect:{value:camera.aspect}},vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 vUv;uniform sampler2D tDiffuse;uniform vec2 center;uniform float strength,aspect;
 void main(){vec2 d=vUv-center;d.x*=aspect;float r=length(d);float envelope=exp(-r*r*9.);float bend=strength*envelope/(r*r+.025);vec2 shifted=d*(1.+bend);shifted.x/=aspect;vec2 sampleUV=clamp(center+shifted,vec2(.001),vec2(.999));gl_FragColor=texture2D(tDiffuse,sampleUV);}`});
 const output=new OutputPass();
 composer.addPass(new RenderPass(scene,camera));composer.addPass(lens);composer.addPass(bloom);composer.addPass(output);gl.setRenderTarget(old);
 return {render(focus,amount,soft){const p=focus.clone().project(camera);lens.uniforms.center.value.set(p.x*.5+.5,p.y*.5+.5);lens.uniforms.strength.value=amount*(soft?.12:.5);bloom.strength=soft?.10:.34+amount*2;composer.render();},dispose(){lens.dispose();bloom.dispose();output.dispose();composer.dispose();}};
}
const pointVertex=`attribute float heat;attribute float weight;varying float vHeat,vWeight;uniform float scale;void main(){vHeat=heat;vWeight=weight;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(scale*(1.+heat*2.8)/max(.7,-p.z),1.,13.);}`;
const pointFragment=`varying float vHeat,vWeight;uniform float intensity;void main(){vec2 p=gl_PointCoord-.5;float r=length(p)*2.;float a=exp(-r*r*6.)*(1.-smoothstep(.65,1.,r));vec3 c=mix(vec3(.55,.055,.008),vec3(2.9,1.05,.17),vHeat);c=mix(c,vec3(4.,2.8,1.35),pow(vHeat,7.));gl_FragColor=vec4(c,a*vWeight*intensity);}`;
const bandVertex=`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const bandFragment=`varying vec2 vUv;uniform float time,alpha,phase,heat;
 void main(){float u=vUv.x*6.283185;float v=vUv.y*6.283185;
 float flow=sin(u*7.-time*2.1+sin(v*3.+phase)*2.4)+.65*sin(u*19.-time*3.4+v*2.);
 float fine=.5+.5*sin(u*52.-time*5.+sin(v*7.)*2.);
 float ribbons=pow(.5+.5*sin(v*5.+u*8.-time*1.4+sin(u*3.)*2.),5.);
 float density=smoothstep(-.5,1.1,flow)*(.12+.88*ribbons)*(.45+.55*fine);
 vec3 c=mix(vec3(.7,.075,.009),vec3(2.9,1.28,.27),heat);c=mix(c,vec3(4.5,3.1,1.15),ribbons*.55*heat);
 gl_FragColor=vec4(c,density*alpha);}`;
export function createAccretion({parent,focus,camera,mobile}){
 const group=new T.Group();group.position.copy(focus);parent.add(group);group.visible=false;
 const random=rng(827771),n=mobile?3800:11000,positions=new Float32Array(n*3),heat=new Float32Array(n),weights=new Float32Array(n),seeds=[];
 const geometry=new T.BufferGeometry();geometry.setAttribute("position",new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));geometry.setAttribute("heat",new T.BufferAttribute(heat,1).setUsage(T.DynamicDrawUsage));geometry.setAttribute("weight",new T.BufferAttribute(weights,1).setUsage(T.DynamicDrawUsage));
 for(let i=0;i<n;i++)seeds.push({angle:random()*Math.PI*2,r:random(),height:(random()-.5),speed:.7+random()*2.2,phase:random()*6.28,arm:i%5,heat:random()});
 const material=new T.ShaderMaterial({uniforms:{scale:{value:mobile?8:12},intensity:{value:0}},vertexShader:pointVertex,fragmentShader:pointFragment,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
 const points=new T.Points(geometry,material);points.frustumCulled=false;group.add(points);
 const disc=new T.Group();disc.quaternion.copy(camera.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(.97,-.22,.42)));group.add(disc);
 const axis=new T.Vector3(0,0,1).applyQuaternion(disc.quaternion);
 const bands=[];
 for(let i=0;i<(mobile?4:7);i++){
  const g=new T.TorusGeometry(.43+i*.13,.035+i*.008,8,mobile?76:140);
  const m=new T.ShaderMaterial({uniforms:{time:{value:0},alpha:{value:0},phase:{value:i*.83},heat:{value:1-i*.07}},vertexShader:bandVertex,fragmentShader:bandFragment,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
  const mesh=new T.Mesh(g,m);mesh.rotation.set(Math.sin(i*1.7)*.12,Math.cos(i*.9)*.13,i*.08);disc.add(mesh);bands.push(mesh);
 }
 const horizon=new T.Mesh(new T.SphereGeometry(.43,24,16),new T.MeshBasicMaterial({color:0x030207,toneMapped:false}));group.add(horizon);
 const ribbons=[];
 for(let i=0;i<(mobile?6:10);i++){
   const g=new T.BufferGeometry(),pos=[],uv=[],idx=[],steps=90;
   for(let j=0;j<=steps;j++){
     const u=j/steps,a=u*3.9+i*1.17,r=1.85*Math.exp(-u*1.45)+.07,z=.10*Math.sin(a*1.7+i)+.04*Math.sin(a*4.);
     const width=(.04+.035*Math.sin(u*Math.PI))*(1+.3*Math.sin(i*2.));
     for(const sign of [-1,1]){pos.push(Math.cos(a)*(r+sign*width),Math.sin(a)*(r+sign*width),z+sign*.009);uv.push(u,(sign+1)/2);}
     if(j<steps){const k=j*2;idx.push(k,k+1,k+2,k+1,k+3,k+2);}
   }
   g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
   const m=new T.ShaderMaterial({uniforms:{time:{value:0},alpha:{value:0},phase:{value:i*1.7}},vertexShader:bandVertex,fragmentShader:`varying vec2 vUv;uniform float time,alpha,phase;
    void main(){float x=vUv.x,y=vUv.y;float envelope=smoothstep(0.,.12,x)*(1.-smoothstep(.90,1.,x));float ridge=exp(-pow((y-.5)*4.5,2.));
    float flow=.35+.65*pow(.5+.5*sin(x*45.-time*3.+phase+sin(y*13.)*.6),2.);vec3 color=mix(vec3(1.1,.15,.012),vec3(4.3,2.6,.83),ridge);
    gl_FragColor=vec4(color,alpha*envelope*ridge*flow);}`,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
   const mesh=new T.Mesh(g,m);mesh.rotation.set(.11*Math.sin(i),.09*Math.cos(i),i*.61);disc.add(mesh);ribbons.push(mesh);
 }
 const q=disc.quaternion.clone(),scratch=new T.Vector3();
 return {axis,update(t,soft,captured=0){
  const appear=smooth((t-11)/3.0),compress=smooth((t-20)/2.7),fade=1-smooth((t-22.1)/.75),activity=appear*fade;
  group.visible=activity>.002;
  if(!group.visible)return;
  const radius=(2.6+appear*3.0)*(1-.985*compress),age=t-11;
  horizon.scale.setScalar(radius*.84);horizon.visible=t<22.25;
  for(const [i,b] of bands.entries()){b.scale.setScalar(radius);b.material.uniforms.time.value=age*(1+compress*2.7);b.material.uniforms.alpha.value=activity*(soft?.17:.32)*(1+Math.min(.3,captured*.002));b.rotation.z=i*.18+age*.12;}
  for(const [i,r] of ribbons.entries()){r.scale.setScalar(radius);r.rotation.z=i*.61+age*(.45+i*.025);r.material.uniforms.time.value=age;r.material.uniforms.alpha.value=activity*(soft?.12:.36);}
  for(let i=0;i<n;i++){
   const s=seeds[i],inflow=i%4===0,travel=(s.r+age*.13*s.speed)%1;
   const r=inflow?.39+Math.pow(1-travel,1.5)*2.1:.39+Math.pow(s.r,.72)*1.05;
   const theta=s.angle+age*s.speed/(.65+r)+compress*4.8+Math.sin(s.phase+age*.8)*.17;
   const spiral=theta+s.arm*1.256-r*3.8;
   const rad=radius*r*(1+.075*Math.sin(spiral*3+s.phase));
   scratch.set(Math.cos(spiral)*rad,Math.sin(spiral)*rad,s.height*radius*(.12+.14*r)+Math.sin(theta*2+s.phase)*radius*.043).applyQuaternion(q);
   scratch.toArray(positions,i*3);heat[i]=clamp(.9-r*.51+s.heat*.45+compress*.2);weights[i]=(.18+.82*Math.pow(.5+.5*Math.sin(spiral*2-r*9+s.phase),2))*fade*(inflow?smooth(travel/.09)*(1-smooth((travel-.9)/.1)):1);
  }
  material.uniforms.intensity.value=activity*(soft?.18:.36);for(const attr of Object.values(geometry.attributes))attr.needsUpdate=true;
 },hide(){group.visible=false;},dispose(){parent.remove(group);geometry.dispose();material.dispose();horizon.geometry.dispose();horizon.material.dispose();for(const b of [...bands,...ribbons]){b.geometry.dispose();b.material.dispose();}}};
}
