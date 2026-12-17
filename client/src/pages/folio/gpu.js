import {print} from "./ink";

const vertex=`#version 300 es
precision highp float;
layout(location=0) in vec4 cell;
layout(location=1) in vec4 ink;
layout(location=2) in vec4 motion;
uniform vec2 view, center, pointer;
uniform float scale, count, visibleCount, time, scatter, wave, push, ripple, dpr;
out vec2 uv;
out vec4 tint;
out vec4 style;

void main(){
  float rank=motion.y;
  if(rank>=visibleCount){gl_Position=vec4(2.,2.,0.,1.);return;}
  float a=motion.z,b=motion.w;
  vec2 canvas=cell.xy;
  vec2 p=(canvas-center)*scale;
  vec2 size=cell.zw*scale;
  float intensity=0., angle=0., opacity=motion.x;
  float first=0.;
  if(time<7.5 || scatter>0.){
    float f=rank/count;
    float birth=1.28+3.65*pow(f,.25);
    float settle=smoothstep(2.8+1.6*a+f,5.25+1.35*a+.75*f,time);
    float loose=max(1.-settle,scatter);
    float theta=6.2831853*b + loose*(1.6*a+.45*sin(7.*b+loose*3.));
    float radius=sqrt(a)*.53;
    vec2 orbit=vec2(cos(theta),sin(theta))*radius*view;
    vec2 drift=vec2(sin(theta*3.+loose*4.),cos(theta*2.-loose*6.))*view.y*.09;
    p=mix(p,orbit,loose)+drift*sin(loose*3.14159265);
    angle=loose*(b-.5)*.58;
    float floating=1.+5.*a*a + 73.*exp(-rank*.0015);
    size=mix(size,vec2(floating,floating*.14),loose);
    opacity*=mix(1.,.19+.5*a,loose);
    if(time<7.5){
      opacity*=smoothstep(birth-.04,birth+.28,time);
      if(rank==0.){
        first=1.-smoothstep(1.25,2.95,time);
        p*=1.-first;
        angle*=1.-first;
        float w=min(210.,view.x*.53);
        size=mix(size,vec2(w,w*.145),first);
        opacity=mix(opacity,smoothstep(.08,.74,time),first);
      }
    }
    intensity=loose*(.28+.55*b);
  }
  if(push>.001 || ripple<1.){
    vec2 delta=p+view*.5-pointer;
    float distancePx=length(delta);
    float offset=push*6.*exp(-distancePx*distancePx/4400.);
    float ring=(distancePx-ripple*255.)*.052;
    float flow=exp(-ring*ring)*(1.-ripple);
    p+=delta/(distancePx+14.)*(offset+flow*5.);
    intensity+=flow*.55;
  }
  if(wave<1.){
    float band=(p.x/view.x+.46*p.y/view.y-(wave*2.-1.))*8.;
    intensity+=.68*exp(-band*band);
  }
  uv=vec2(gl_VertexID&1,(gl_VertexID>>1)&1);
  vec2 corner=(uv-.5)*size;
  float c=cos(angle),s=sin(angle);
  vec2 screen=p+mat2(c,s,-s,c)*corner;
  if(time>=7.5 && scatter==0. && ripple==1. && push<.001){
    vec2 edge=round((cell.xy+(uv-.5)*cell.zw)*16384.)/16384.;
    screen=(edge-center)*scale;
  }
  gl_Position=vec4(screen/view*vec2(2.,-2.),0.,1.);
  tint=ink;
  style=vec4(opacity,max(intensity,first),size.y*dpr,first);
}`;

const fragment=`#version 300 es
precision highp float;
uniform sampler2D regularInk, boldInk;
in vec2 uv;
in vec4 tint;
in vec4 style;
out vec4 result;
void main(){
  float x=clamp(uv.x*3.-.5,0.,2.);
  float t=mix(mix(tint.x,tint.y,min(x,1.)),tint.z,max(x-1.,0.));
  vec3 wine=vec3(.245,.091,.139), rose=vec3(.86,.42,.449);
  vec3 light=vec3(1.,.874,.705);
  vec3 col=mix(wine,rose,min(t*2.,1.));
  col=mix(col,light,clamp(t*2.3-1.,0.,1.));
  col=mix(col,vec3(1.,.975,.9),smoothstep(.80,1.,t));
  col=mix(col,vec3(.97,.19,.35)*(.4+.83*t),tint.w*.86);
  float weight=smoothstep(.075,.68,t);
  float alpha=mix(texture(regularInk,uv).a,texture(boldInk,uv).a,weight);
  // Compensate for the blank space in subpixel lines. Never paint a non-ink pixel.
  float close=smoothstep(1.5,14.,style.z);
  col=mix(col,max(col,vec3(.79,.41,.48)),close*.84);
  col=mix(col,vec3(1.,.80,.57),min(1.,style.y));
  col=mix(col,vec3(1.,.94,.83),style.w);
  alpha=clamp(alpha*mix(3.95,1.,smoothstep(1.05,6.,style.z)),0.,1.);
  result=vec4(col,alpha*style.x);
}`;

export function gpu(gl,data,phrase){
  const program=gl.createProgram();
  function compile(type, source){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  compile(gl.VERTEX_SHADER,vertex);
  compile(gl.FRAGMENT_SHADER,fragment);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
    const reason=gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(reason);
  }
  gl.useProgram(program);
  const buffer=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  // Some software drivers emulate every instance as a separate draw. In
  // that case batch indexed quads instead. The shader and exact data stay identical.
  const debug=gl.getExtension("WEBGL_debug_renderer_info");
  const software=debug && /swiftshader|llvmpipe|software/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL));
  let quads;
  if(software){
    const expanded=new Float32Array(data.count*48);
    const indices=new Uint32Array(data.count*12);
    for(let i=0;i<data.count;i++){
      const line=data.records.subarray(i*12,i*12+12);
      for(let k=0;k<4;k++)expanded.set(line,i*48+k*12);
      const j=4*i,quad=[j,j+1,j+2,j+2,j+1,j+3];
      indices.set(quad,6*i);
      indices.set(quad,6*(data.count+line[9]));
    }
    gl.bufferData(gl.ARRAY_BUFFER,expanded,gl.STATIC_DRAW);
    quads=gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,quads);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
  }else gl.bufferData(gl.ARRAY_BUFFER,data.records,gl.STATIC_DRAW);
  for(let i=0;i<3;i++){
    gl.enableVertexAttribArray(i);
    if(software)gl.vertexAttribPointer(i,4,gl.FLOAT,false,48,i*16);
    else gl.vertexAttribDivisor(i,1);
  }
  const loc=Object.fromEntries("view center pointer scale count visibleCount time scatter wave push ripple dpr regularInk boldInk"
    .split(" ").map(k=>[k,gl.getUniformLocation(program,k)]));
  const textures=["regularInk","boldInk"].map((name,i)=>{
    const tex=gl.createTexture();
    gl.activeTexture(gl.TEXTURE0+i);
    gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,print(phrase,i?700:400));
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.uniform1i(loc[name],i);
    return tex;
  });
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  gl.uniform1f(loc.count,data.count);
  return {
    draw(s){
      gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(loc.view,s.w,s.h);
      gl.uniform2f(loc.center,s.x,s.y);
      gl.uniform2f(loc.pointer,s.px,s.py);
      for(const key of ["scale","visibleCount","time","scatter","wave","push","ripple","dpr"])
        gl.uniform1f(loc[key],s[key]);
      if(software){
        const growing=s.visibleCount<data.count;
        const first=growing?data.count:s.start;
        const length=growing?s.visibleCount:s.end-s.start;
        if(length>0)gl.drawElements(gl.TRIANGLES,length*6,gl.UNSIGNED_INT,first*24);
        return;
      }
      for(let i=0;i<3;i++) gl.vertexAttribPointer(i,4,gl.FLOAT,false,48,s.start*48+16*i);
      if(s.end>s.start) gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,s.end-s.start);
    },
    dispose(){
      textures.forEach(t=>gl.deleteTexture(t));
      if(quads)gl.deleteBuffer(quads);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    }
  };
}
