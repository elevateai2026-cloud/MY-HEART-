import * as T from 'three';
import {half,ogee} from './architecture-kit.js';
import {casement} from './portico.js';
import {centerOf} from './museum-layout.js';

export function printLayout(piece,aspect=1){
  const {width:w,height:h}=piece;
  const y=Math.max(1.8,h*.5+.61);
  const width=Math.min(w-.45,(h-.45)*aspect);
  return {w,h,y,width,height:width/aspect,label:y-h*.5-.2};
}

export function mount(k,piece){
  const {w,h,y,label}=printLayout(piece);
  const wood=['her','art','secret','little'].includes(piece.roomId);
  const metal=piece.roomId==='her'?'gilt':'brass';
  k.surround(wood?'rosewood':'bronze',0,y,.043,w,h,
    [[0,0],[0,.099],[.018,.121],[.055,.121],[.074,.099],[.102,.071],[.133,.068],[.147,.083],[.155,.086],[.161,.072],[.161,0]],1.46);
  k.surround(metal,0,y,.158,w-.037,h-.037,[[0,0],[.006,.019],[.021,.021],[.029,.01]],1.38);
  k.surround(metal,0,y,.116,w-.268,h-.268,[[0,0],[.009,.016],[.024,.016],[.036,-.014]]);
  k.panel('white',0,y,.096,w-.305,h-.305,(x,b)=>new T.Color('#ede2cb').multiplyScalar(.98-.27*Math.exp(-Math.max(0,Math.min(w/2-Math.abs(x),h/2-Math.abs(b))-.153)*32)),0,.087);
  k.box('bronze',0,label,.066,1.18,.208,.043,1,.016);
  // Projecting shade with a recessed, warm strip aimed at the print.
  for(const s of [-.29,.29])k.rod('bronze',[s,y+h/2+.19,0],[s,y+h/2+.28,.43],.022);
  k.rod(metal,[-w*.29,y+h/2+.28,.43],[w*.29,y+h/2+.28,.43],.061,1,20);
  k.box('light',0,y+h/2+.225,.43,w*.535,.02,.048);
}

export function bench(k,x,z,length,angle=0,mat='velvet'){
  k.at(x,0,z,angle,()=>{
    const w=length-.26;
    for(const side of [-1,1]){
      for(const sign of [-1,1]){
        const a=side*w*.46,b=sign*.166;
        k.turn('rosewood',a,0,b,[[.042,.033],[.043,.12],[.056,.21],[.061,.224],[.052,.237],[.065,.294]],1,14);
        k.turn('brass',a,0,b,[[.049,0],[.05,.047],[.039,.055]],1,14);
      }
      k.box('rosewood',0,.287,side*.17,w,.095,.084,1,.014);
      k.box('brass',0,.275,side*.215,w,.019,.011);
    }
    const cushion=length/3;
    for(let i=-1;i<=1;i++){
      k.box(mat,cushion*i,.424,0,cushion-.005,.218,.536,1,.075);
      k.box(mat,cushion*i,.436,0,cushion,.021,.543,1.26,.01);
      for(const d of [-.13,.13])k.turn(mat,cushion*i,.531,d,[[.022,0],[.017,.009],[0,.01]],.73,12);
    }
  });
}

export function pilaster(k,x,h,wood='rosewood'){
  k.box(wood,x,h/2,.073,.47,h,.141);
  k.surround(wood,x,h/2,.141,.39,h-1.3,ogee,1.26);
  for(const y of [.25,h-.63]){
    k.box(wood,x,y,.11,.585,.46,.195);
    k.box('brass',x,y+.22,.12,.63,.038,.214);
    k.box(wood,x,y+.166,.12,.605,.071,.222);
  }
  for(const sign of [-1,1])k.box('brass',x+sign*.184,h/2,.154,.012,h-1.2,.014);
}

export function coffer(k,r,material,n=4,m=5){
  const {x,z}=centerOf(r),w=(r.x1-r.x0)/n,d=(r.z1-r.z0)/m;
  const poses=[];
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)poses.push([x+(i-(n-1)/2)*w,r.height-.01,z+(j-(m-1)/2)*d,0]);
  k.repeat(piece=>{
    piece.surround(material,0,0,0,w,d,[[0,.21],[.121,.21],[.13,.17],[.163,.17],[.19,.115],[.256,.094],[.27,.032],[.33,0]],1,half);
    piece.surround('brass',0,0,0,w-.28,d-.28,[[0,.174],[.027,.174]],1,half);
    piece.turn('bronze',0,-.073,0,[[0,0],[.135,0],[.14,.016],[.108,.07]],1,16);
    piece.turn('light',0,-.078,0,[[0,0],[.09,0],[.09,.01]],1,16);
  },poses);
}

export function portraitSalon(k,r){
  coffer(k,r,'plaster');
  k.at(24,0,-.3,-half,()=>{
    casement(k,1.77,.73,4.03);
    for(const i of [-4.91,-1.5,1.5,4.91])pilaster(k,i,5.98);
    for(const i of [-3.2,3.2]){
      k.surround('brass',i,2.58,.012,2.954,4.62,[[0,0],[.01,.02],[.028,.021],[.03,0]],.82);
      k.surround('rosewood',i,4.2,.02,2.61,1.02,ogee,1.18);
    }
  });
  k.at(17,0,8,Math.PI,()=>{
    for(const i of [-5.3,-2.1,2.1,5.3])pilaster(k,i,5.98);
    for(const i of [-3.72,3.72])k.at(i,0,0,0,()=>casement(k,1.81,.75,4.02));
    k.surround('brass',0,2.57,.017,3.51,4.52,[[0,0],[.035,.01]]);
  });
  for(const x of [11.36,13.16,20.89,22.68])k.at(x,0,-7,0,()=>pilaster(k,0,5.98));
  for(const z of [-5.3,-3.53,3.68,6.58])k.at(10,0,z,half,()=>pilaster(k,0,5.98));
  for(const z of [-5.8,6.6])bench(k,20.6,z,3.1);
}
