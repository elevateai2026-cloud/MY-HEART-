import * as T from 'three';
import {PI,half,ogee} from './architecture-kit.js';
import {bench,coffer,pilaster,portraitSalon} from './exhibition.js';
import {casement} from './portico.js';
import {centerOf} from './museum-layout.js';

export const galleries={
  her:portraitSalon,origins,places,art,little,timeline,cinema,secret,forever
};

function pendant(k,x,z,top,y,r){
  k.rod('bronze',[x,y,z],[x,top,z],.02);
  k.turn('bronze',x,y,z,[[0,-.164],[r*.89,-.164],[r,-.09],[r,.07],[.11,.21],[0,.31]]);
  k.turn('light',x,y,z,[[0,-.28],[r*.54,-.244],[r*.85,-.162],[r*.85,-.14]]);
  k.turn('brass',x,y,z,[[r,-.107],[r*1.02,-.086],[r*1.02,-.048],[r,-.034]]);
}
function pedestal(k,x,z,size=.7,mat='marble'){
  k.box('black',x,.052,z,size,.104,size,1,.02);
  k.box(mat,x,.572,z,size-.108,.96,size-.108,1,.033);
  k.box('brass',x,1.039,z,size-.07,.036,size-.07);
  k.box(mat,x,1.093,z,size,.09,size,1,.016);
}
function amphora(k,x,z,material){
  k.turn(material,x,1.137,z,[[0,0],[.18,0],[.18,.043],[.126,.072],[.128,.121],[.231,.238],[.248,.369],[.208,.461],[.105,.537],[.095,.652],[.148,.674],[.148,.702],[.077,.702],[.072,.57]]);
  for(const s of [-1,1]){
    const ring=new T.TorusGeometry(.132,.019,8,24);ring.scale(.67,1,1);
    k.add('brass',ring,x+s*.181,1.633,z);
  }
}
function origins(k,r){
  // Plaster gallery with a timber lantern and arched picture niches.
  k.at(-24,0,.1,half,()=>{
    for(const x of [-5.54,-1.6,1.8,5.63])pilaster(k,x,5.72,'stone');
    for(const x of [-2.8,3.5]){
      k.arch('marble',x,3.49,.037,1.31,1.29,.134,.09);
      for(const sign of [-1,1])k.box('marble',x+sign*1.377,1.745,.074,.134,3.49,.105);
    }
    casement(k,1.93,.85,4.12);
  });
  k.at(-17,0,8,PI,()=>{
    for(const i of [-4.21,4.21])k.at(i,0,0,0,()=>casement(k,2.24,.78,3.7));
  });
  for(const z of [-5,-2.29,.45,3.19,5.93]){
    k.box('walnut',-17,6.17,z,13.8,.25,.204);
    pendant(k,-17,z,r.height,4.94,.36);
  }
  bench(k,-23.3,.1,2.8,half,'walnut');
  pedestal(k,-22.45,6.42);amphora(k,-22.45,6.42,'bronze');
}
function art(k,r){
  coffer(k,r,'walnut',5,6);
  for(const side of [-1,1]){
    k.at(side>0?24:10,0,-15,-side*half,()=>{
      for(const i of [-6.7,-1.55,1.05,6.26])pilaster(k,i,6.49,'walnut');
      for(const i of [-3.5,3])k.surround('brass',i,2.78,.017,3.59,4.94,[[0,0],[.025,.01],[.044,.006]]);
      for(const i of [-3.54,3.04,-.25])k.surround('walnut',i,5.73,.033,i===-.25?1.88:3.95,1,ogee,1.59);
      if(side<0)for(const i of [-3.5,3])k.at(i,0,0,0,()=>casement(k,2.04,.65,3.75));
    });
  }
  for(const z of [-19.6,-15.3,-10.67])pendant(k,17,z,r.height,5.42,.67);
  bench(k,23.37,-15.3,2.24,half);
  for(const [z,size] of [[-14.5,.7],[-16.1,.97]]){
    pedestal(k,11.48,z,size,'walnut');
    k.add('brass',new T.TorusKnotGeometry(size*.27,.042,84,10,2,3),11.48,1.14+size*.36,z,1,half);
  }
}
function places(k,r){
  // A blue-green loggia. Windows run along the west wall beside the door.
  for(const z of [-20.44,-9.59])k.at(-24,0,z,half,()=>casement(k,2.63,.48,4.43));
  k.at(-10,0,-15.2,-half,()=>{
    for(const z of [-6,-1.31,1.31,6])pilaster(k,z,6.42,'plaster');
    casement(k,1.31,1.03,4.21);
    for(const z of [-3.2,3.2]){
      k.surround('plaster',z,2.44,.046,3.63,4.14,ogee);
      k.surround('brass',z,2.44,.055,3.72,4.24,[[0,0],[.035,.04]]);
      for(const side of [-1,1])k.box('plaster',z+side*1.85,2.45,.105,.123,4.43,.145);
    }
  });
  const {x,z}=centerOf(r);
  for(const i of [-4.62,0,4.62]){
    k.surround('stone',x+i,r.height-.01,z,4.54,14.8,ogee.map(([d,p])=>[d*3,p*4]),1,half);
    k.panel('day',x+i,r.height-.025,z,3.87,14.05,.68,half);
    for(let j=-6;j<=6;j++)k.box('bronze',x+i,r.height-.067,z+j,3.88,.078,.045);
  }
  bench(k,-12.4,-15.24,2.88,half,'walnut');
}
function little(k,r){
  coffer(k,r,'walnut',3,4);
  for(const z of [-20.75,-15.2,-9.48])k.at(-38,0,z,half,()=>pilaster(k,0,5,'walnut'));
  for(const x of [-35.77,-31,-26.23])k.at(x,0,-7,PI,()=>casement(k,2.38,.86,3.42,'light'));
  k.at(-31,0,-23,0,()=>{
    for(const x of [-5,-2.2,0,2.2,5])k.surround('walnut',x,2.63,.023,2.09,4.43,ogee);
    k.box('brass',0,2.6,.042,13.86,.041,.067);
  });
  [-32.9,-31.5,-30.1,-28.7].forEach((x,i)=>{
    const z=-21.85,s=i%2?.96:.7;
    pedestal(k,x,z,s,'walnut');
    k.box('glass',x,1.63,z,s-.042,1,s-.042);
    for(const dx of [-1,1])for(const dz of [-1,1])k.box('brass',x+dx*(s-.05)*.5,1.621,z+dz*(s-.05)*.5,.018,1,.018);
    k.box('bronze',x,2.144,z,s,.046,s);
    k.box('light',x,2.115,z,s*.69,.014,s*.69);
    if(!i)amphora(k,x,z,'plaster');
    if(i===1)for(const sign of [-1,1])k.add('gilt',new T.TorusGeometry(.22,.029,12,36),x+.076*sign,1.37,z,1,sign*.55);
    if(i===2)for(let n=0;n<3;n++)k.add(n===1?'marble':'velvet',new T.BoxGeometry(.38,.071,.289),x,1.18+n*.082,z,1,0,0,n*.12);
    if(i===3)k.turn('marble',x,1.14,z,[[.1,0],[.16,.05],[.09,.19],[.19,.3],[.175,.42],[.062,.53],[.132,.61],[0,.634]]);
  });
}

function timeline(k,r){
  for(const z of [-21.38,-16.09,-12.83,-8.45]){
    k.arch('stone',0,3.52,z,6.9,2.41,.21,.25);
    k.arch('brass',0,3.52,z+.09,6.84,2.34,.069,.081);
    for(const sign of [-1,1])k.at(7*sign,0,z+.11,-sign*half,()=>pilaster(k,0,3.91,'stone'));
    pendant(k,0,z,r.height,4.48,.375);
  }
  for(const x of [-2,2])k.box('bronze',x,.006,-15,.084,.01,16);
  k.at(-7,0,-14.57,half,()=>{
    k.add('black',new T.CircleGeometry(.967,64),0,2.42,.067);
    for(const r of [.72,.922,.96])k.add('brass',new T.TorusGeometry(r,.029,8,64),0,2.42,.104);
    for(let i=0;i<60;i++){
      const angle=PI*i/30;
      k.add('gilt',new T.BoxGeometry(.026,i%5?.044:.145,.025),.813*Math.sin(angle),2.42+.813*Math.cos(angle),.091,1,0,-angle);
    }
    k.rod('gilt',[0,2.42,.139],[.59,2.83,.139],.018);
    k.rod('gilt',[0,2.42,.141],[-.393,2.72,.141],.027);
    k.add('brass',new T.SphereGeometry(.063,16,8),0,2.42,.143);
  });
}
function cinema(k){
  for(const side of [-1,1]){
    for(let i=0;i<16;i++){
      const z=-39.4+i*1.044;
      k.box('velvet',17+6.887*side,3.23,z,.162,5.84,.93,.48+.12*(i%2),.058);
      k.box('light',17+6.78*side,.33,z,.052,.039,.32,.54);
    }
    for(let i=0;i<15;i++){
      const x=17+side*(3.52+i*.218);
      k.rod('velvet',[x,.1,-39.79],[x,6.46,-39.79],.128,.72,14);
    }
    for(const z of [-34.8,-31.55]){
      for(const n of [-1,0,1]){
        const x=17+side*4.34+n*.818;
        k.box('bronze',x,.19,z,.41,.38,.48);
        k.box('velvet',x,.462,z,.72,.218,.674,.86,.078);
        k.add('velvet',new T.CapsuleGeometry(.328,.304,5,14).scale(1.141,1,.34),x,.776,z+.28,.91,-.137);
        for(const s of [-1,1])k.box('rosewood',x+.37*s,.613,z,.079,.166,.682,1,.032);
      }
    }
    for(const z of [-34.8,-31.55,-28.3])k.box('light',17+side*2.72,.007,z,.04,.009,1,.7);
  }
  k.box('black',17,.19,-38.4,9,.38,2.5,1,.063);
  k.box('brass',17,.32,-37.143,8.92,.033,.02);
  for(let i=0;i<12;i++)k.box('rosewood',17,7.01,-39+i*1.37,13.8,.56,.2);
}
function secret(k,r){
  for(const x of [-24,-10])k.at(x,0,-31.5,x===-24?half:-half,()=>{
    for(let i=-3;i<=3;i++){
      k.surround('rosewood',i*2.28,2.77,.028,2.21,4.95,ogee,1.32);
      k.surround('brass',i*2.28,2.77,.026,1.82,4.62,[[0,0],[.017,.013]]);
    }
  });
  k.at(-17,0,-40,0,()=>{
    for(const x of [-4.42,-1.8,1.8,4.42])pilaster(k,x,5.5);
    k.arch('brass',0,3.59,.12,1.49,1.49,.064,.075);
  });
  for(const z of [-36,-32,-28])pendant(k,-17,z,r.height,3.84,.53);
  bench(k,-11.25,-35.8,3,half);
  pedestal(k,-22.72,-36.34,.96,'black');amphora(k,-22.72,-36.34,'brass');
}
function forever(k,r){
  k.at(0,0,-42,0,()=>{
    for(const x of [-5.8,-2.68,2.68,5.8])pilaster(k,x,7.92,'marble');
    for(const x of [-4.28,4.28])k.at(x,0,0,0,()=>casement(k,2.12,.59,5.8));
    for(const s of [-1,1])k.box('marble',s*2.35,2.17,.088,.48,4.34,.175,1,.025);
    for(let i=0;i<4;i++)k.arch('marble',0,4.33,.038*i,2.11+i*.131,2.31+i*.205,.121,.12);
  });
  for(const s of [-1,1]){
    bench(k,5.14*s,-38.3,3.09,half,'walnut');
    for(const z of [-38.98,-34.66,-30.34,-26.02])k.at(7*s,0,z,-s*half,()=>casement(k,2.14,1.2,5.63));
  }
  const {z}=centerOf(r);
  k.add('day',new T.CircleGeometry(4.52,96),0,r.height-.029,z,.91,half);
  for(const radius of [4.57,4.82,5.12])k.add('marble',new T.TorusGeometry(radius,.146,12,88),0,r.height-.13,z,1,half);
  for(const radius of [2.84,2.96,3.1])k.add('brass',new T.RingGeometry(radius,radius+.036,100),0,.007,z,1,half);
}
