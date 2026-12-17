import * as T from 'three';


export function pointOn(axis,at,along,y=0) {
  return axis==='x'?[at,y,along]:[along,y,at];
}

export function planArchitecture(rooms,walls,doors,exterior) {
  const batches=new Map();
  let zone="arrival";
  const add=(kind,mat,x,y,z,sx=1,sy=1,sz=1,ry=0,rx=0,rz=0)=>{
    const key=kind+':'+mat;
    if(!batches.has(key))batches.set(key,{kind,mat,poses:[]});
    batches.get(key).poses.push([x,y,z,sx,sy,sz,rx,ry,rz,zone]);
  };
  const box=(m,x,y,z,sx,sy,sz,ry=0)=>add('box',m,x,y,z,sx,sy,sz,ry);
  const along=(m,axis,at,o,y,span,height,depth,shift=0)=>{
    const [x,,z]=pointOn(axis,at+shift,o);
    if(axis==='x')box(m,x,y,z,depth,height,span);
    else box(m,x,y,z,span,height,depth);
  };
  const pillar=(x,z,height,diameter=.80,mat='limestone')=>{
    const width=diameter*1.35;
    box('black',x,.08,z,width,.16,width);
    box('ivory',x,.21,z,width*.98,.15,width*.98);
    add('cylinder','ivory',x,.35,z,diameter*1.16,.15,diameter*1.16);
    add('column',mat,x,height*.50,z,diameter,height*.84,diameter);
    add('cylinder','ivory',x,height*.93,z,diameter*1.14,.15,diameter*1.14);
    add('cylinder','ivory',x,height*.949,z,diameter*1.12,.08,diameter*1.12);
    box('ivory',x,height*.975,z,width,.24,width);
  };

  function roomFloor(r) {
    const id=r.id, cy=(r.x0+r.x1)/2,cz=(r.z0+r.z1)/2,wx=r.x1-r.x0,wz=r.z1-r.z0;
    box(id+':floor',cy,-.109,cz,wx,.18,wz);
    const inset=id==='atrium'?.53:.43;
    for(const x of [r.x0+inset,r.x1-inset]){
      box('black',x,-.012,cz,.10,.025,wz-inset*2);
      box('bronze',x+(x<cy?.10:-.10),.004,cz,.028,.015,wz-inset*2);
    }
    for(const z of [r.z0+inset,r.z1-inset]){
      box('black',cy,-.012,z,wx-inset*2,.025,.10);
      box('bronze',cy,.004,z+(z<cz?.10:-.10),wx-inset*2,.013,.029);
    }
    if(id==='atrium'){
      for(let nx=0;nx<8;nx++)for(let nz=0;nz<8;nz++){
        const x=cy+(nx-3.5)*1.61,z=cz+(nz-3.5)*1.61;
        box((nx+nz)%2===0?'ivory':'sand',x,-.012,z,1.59,.024,1.59);
        if((nx%3===0||nx%3===1)&&(nz%3===0||nz%3===1))box('black',x+.794,.004,z+.794,.134,.012,.134,Math.PI/4);
      }
      for(const x of [-7.7,7.7])for(const z of [-4.5,-.4,4.1,8.4]){
        pillar(x,z,r.height*.62,.77);
        box('ivory',x,r.height*.67,z,1.42,.25,1.40);
      }
      for(const s of [-1,1]){
        box('ivory',s*7.85,r.height*.69,cz,1.55,.68,wz-.58);
        box('black',s*7.85,r.height*.647,cz,1.62,.10,wz-.57);
        box('limestone',s*8.18,r.height*.67,cz,.08,.17,wz-.20);
      }
      return;
    }
    if(id==='timeline'){
      box('jade',cy,.026,cz,3.15,.045,wz-2.6);
      for(let z=r.z0+2.20;z<r.z1-1.4;z+=2.32){box('gold',cy,.055,z,.12,.012,1.45);box('black',cy,.053,z-1.13,.52,.012,.52,Math.PI/4);}
      for(const x of [cy-1.42,cy+1.42])box('bronze',x,.052,cz,.045,.009,wz-2.7);
    }else if(id==='her'||id==='secret'||id==='forever'||id==='cinema'){
      const carpet={her:'velvet',secret:'jade',forever:'burgundy',cinema:'ink'}[id];
      const w=Math.min(7.7,wx*.66), d=wz*.67;
      box(carpet,cy,.026,cz,w,.04,d);
      for(const x of [cy-w/2+.17,cy+w/2-.17])box('line',x,.055,cz,.055,.008,d-.3);
      for(const z of [cz-d/2+.15,cz+d/2-.15])box('line',cy,.052,z,w-.3,.009,.05);
    }else{
      for(const s of [-1,1])box('line',cy+s*1.76,.006,cz,.045,.015,wz-1.9);
      for(let iz=r.z0+2;iz<r.z1-.6;iz+=2.04)for(const s of [-1,1])box('black',cy+s*1.76,.009,iz,.18,.011,.18,Math.PI/4);
    }

    box(id+':accent',cy,r.height,cz,wx,.26,wz);
    const nx=Math.max(2,Math.floor(wx/4)), nz=Math.max(2,Math.floor(wz/4));
    // The portrait gallery has a pale plaster compartment ceiling rather
    // than the dark coffer grid used in the smaller cabinets.
    if(id==='her'){
      for(let n=1;n<5;n++){
        const z=r.z0+wz*n/5;
        box('walnut',cy,r.height-.31,z,wx-.25,.23,.28);
        for(const side of [-1,1])box('woodTrim',cy,r.height-.45,z+side*.112,wx-.28,.037,.040);
      }
      for(const side of [-1,1]){
        box('ivory',cy+side*2.9,r.height-.226,cz,.035,.035,wz-.52);
        box('line',cy+side*3.21,r.height-.241,cz,.033,.030,wz-.53);
      }
      for(const z of [cz-3.1,cz+3.1]){
        add('cylinder','ivory',cy,r.height-.22,z,1.49,.12,1.49);
        add('cylinder','darkBronze',cy,r.height-.34,z,.43,.16,.43);
        add('cylinder','ivoryLight',cy,r.height-.447,z,.28,.066,.28);
      }
      return;
    }
    for(let a=0;a<nx;a++)for(let b=0;b<nz;b++){
      const xx=r.x0+wx*(a+.5)/nx,zz=r.z0+wz*(b+.5)/nz;
      const sw=wx/nx-.20,sd=wz/nz-.20;
      box('walnut',xx,r.height-.16,zz,sw,.10,sd);
      box('woodTrim',xx,r.height-.219,zz,sw-.16,.04,sd-.18);
      box(id+':accent',xx,r.height-.246,zz,sw-.30,.037,sd-.30);
      if((a+b)%2===0){
        add('cylinder','darkBronze',xx,r.height-.35,zz,.46,.24,.46);
        add('cylinder','ivoryLight',xx,r.height-.48,zz,.34,.12,.34);
      }
    }
  }

  rooms.forEach(r=>{zone=r.id;roomFloor(r);});
  const roomById=Object.fromEntries(rooms.map(r=>[r.id,r]));
  for(const wall of walls){
    const {axis,at,from,to,roomId}=wall, r=roomById[roomId];if(!r)continue;
    const h=wall.height??r.height,len=to-from,o=(from+to)/2;
    if(len<.045)continue;
    zone=roomId;
    const interior=axis==='x'?(Math.abs(at-r.x0)<.01?1:-1):(Math.abs(at-r.z0)<.01?1:-1);
    // Skin sits to the appropriate side of a shared partition.
    along(roomId+':wall',axis,at,o,h/2,len,h,.16,interior*.051);
    along('black',axis,at,o,.17,len,.28,.21,interior*.117);
    along('ivory',axis,at,o,.335,len,.06,.19,interior*.121);
    along(roomId==='atrium'?'limestone':'walnut',axis,at,o,.65,len,.61,.09,interior*.133);
    along('gold',axis,at,o,.967,len,.041,.083,interior*.165);
    along(roomId==='atrium'?'ivory':'woodTrim',axis,at,o,h-.39,len,.29,.21,interior*.16);
    along('line',axis,at,o,h-.57,len,.046,.225,interior*.155);
    for(let k=1;k<Math.floor(len/3.85)+1;k++){
      const p=from+len*k/(Math.floor(len/3.85)+1);
      along(roomId==='atrium'?'limestone':'woodTrim',axis,at,p,h*.75,.15,h*.31,.09,interior*.145);
      along('gold',axis,at,p,h*.595,.23,.09,.10,interior*.155);
    }
    if(len>1.48&&roomId!=='atrium'){
      const count=Math.max(1,Math.round(len/3.6));const pitch=len/count;
      const bot=1.063,top=Math.max(2.86,h-.77),py=(top+bot)*.5;
      for(let i=0;i<count;i++){
        const px=from+pitch*(i+.5),span=pitch-.28;
        // Thin walnut or brass profiles retain the gallery's dark wall field.
        const trim=roomId==='secret'||roomId==='cinema'?'woodTrim':'line';
        for(const q of [-1,1])along(trim,axis,at,px+q*span*.50,py,.035,top-bot,.029,interior*.159);
        for(const y of [bot,top])along(trim,axis,at,px,y,span,.036,.029,interior*.159);
        for(const q of [-1,1])along(roomId+':accent',axis,at,px+q*(span*.50-.067),py,.020,top-bot-.072,.036,interior*.161);
        for(const y of [bot+.063,top-.063])along(roomId+':accent',axis,at,px,y,span-.112,.020,.035,interior*.16);
      }
    }
    if(len>2.75){
      const sconceY=roomId==='atrium'?3.48:2.65;
      for(const p of len>8?[from+len*.22,from+len*.78]:[o]){
        along('darkBronze',axis,at,p,sconceY,.28,.62,.12,interior*.23);
        const [x,y,z]=pointOn(axis,at+interior*.39,p,sconceY);
        add('cylinder','gold',x,y-.12,z,.27,.14,.27);
        add('cylinder','honey',x,y+.04,z,.139,.43,.139);
        if(len>3){
          const [lx,ly,lz]=pointOn(axis,at+interior*.202,p,sconceY-.36);
          add('wallPlane','sconcePool',lx,ly,lz,Math.min(3.20,len*.43),2.78,1,
            axis==='x'?interior*Math.PI/2:interior===1?0:Math.PI);
        }
        add('cylinder','darkBronze',x,y+.265,z,.19,.052,.19);
      }
    }
  }
  for(const d of doors){
    const {axis,at,from,to}=d,o=(from+to)*.5, width=to-from;
    const r=roomById[d.a]??roomById[d.b];
    if(!r)continue;
    zone=r.id;
    const spring=d.a==='arrival'||d.b==='arrival'?3.5:2.52;
    const height=Math.min(r.height,Math.max(spring+width/2+.18,3.75));
    if(r.height>height)along('limestone',axis,at,o,(r.height+height)/2,width+.06,r.height-height,.46);
    for(const [p,s] of [[from-.205,-1],[to+.205,1]]){
      const [x,,z]=pointOn(axis,at,p);
      const w=axis==='x'?.63:.37,dc=axis==='x'?.37:.63;
      box('ivory',x,spring/2,z,w,spring,dc);
      box('darkBronze',x,.116,z,w+.12,.21,dc+.12);
      box('ivory',x,spring-.05,z,w+.15,.17,dc+.15);
      const [x2,y2,z2]=pointOn(axis,at,o+s*width*.42,0.018);
      box('gold',x2,y2,z2,axis==='x'?.61:.12,.015,axis==='x'?.12:.61);
    }
  }

  // Broad landscaped forecourt, fixed axis reflecting pools and lanterns.
  zone="arrival";
  const e=exterior;
  const cx=(e.x0+e.x1)*.5, cz=(e.z0+e.z1)*.5;
  box('slate',cx,-.24,cz,48,.4,56);
  box('exterior',cx,-.028,cz,10.10,.07,e.z1-e.z0);
  const start=e.z0+.45;
  for(let z=start;z<e.z1;z+=.87){
    box('line',cx,.010,z,9.91,.010,.019);
    for(const s of [-1,1])box('line',cx+s*4.82,.025,z+.43,.039,.02,.85);
  }
  for(const s of [-1,1]){
    const xp=cx+s*6.2;
    box('black',xp,.015,cz+1,2.98,.13,13.80);
    box('pool',xp,.087,cz+1,2.70,.033,13.51);
    for(let n=0;n<6;n++){
      const z=e.z0+1.6+n*3.03;
      box('exterior',cx+s*4.40,.055,z,.35,.11,.35);
      add('cylinder','darkBronze',cx+s*4.40,.59,z,.12,.83,.12);
      box('darkBronze',cx+s*4.40,1.02,z,.25,.12,.25,Math.PI/4);
      add('cylinder','honey',cx+s*4.40,1.11,z,.105,.13,.105);
      box('darkBronze',cx+s*4.40,1.20,z,.21,.07,.21,Math.PI/4);
    }
    for(let n=0;n<6;n++){
      const x=cx+s*(9.18+n%2*.43), z=e.z0+2.5+n*2.78;
      box('ivory',x,.25,z,1.28,.50,1.28);
      box('limestone',x,.51,z,1.43,.09,1.43);
      add('cylinder','bark',x,.70,z,.13,.41,.13);
      add('icosahedron','moss',x,1.58,z,1.18,1.78,1.05);
      for(let k=0;k<12;k++){
        const a=k*2.39996+n*.73,shell=.21+.25*((k*11)%13)/13;
        const crown=1.03+k*.109;
        const scale=.45+(k*23%17)*.014;
        add('icosahedron',k%4===0?'young':'moss',x+Math.cos(a)*shell,crown,z+Math.sin(a)*shell,scale,.69,scale*.91,a);
      }
    }
  }

  const entranceZ=e.z0;
  // Low dressed-stone treads follow the existing level walkable approach.
  for(const [n,w,depth,h] of [[0,19.8,2.15,.036],[1,19.2,1.54,.064],[2,18.9,1.03,.087]]){
    box('limestone',0,h/2,entranceZ+depth/2,w,h,depth);
    box('ivory',0,h+.003,entranceZ+depth,w,.011,.075);
    for(let k=-4;k<=4;k++)box('line',k*1.82+(n%2)*.42,h+.007,entranceZ+depth*.76,.012,.008,depth*.47);
  }
  for(const x of [-7.75,-5.42,-3.44,3.44,5.42,7.75]){
    pillar(x,entranceZ+.56,6.3,x===-3.44||x===3.44?.64:.88,'exterior');
    box('black',x,.06,entranceZ+.53,1.26,.14,1.23);
  }
  box('exterior',0,6.52,entranceZ+.55,19.6,.77,1.11);
  box('ivory',0,6.20,entranceZ+.65,20.03,.17,1.50);
  box('ivory',0,7.02,entranceZ+.42,20.38,.24,1.45);
  box('line',0,6.97,entranceZ+1.18,19.76,.055,.065);
  for(let i=-15;i<=15;i++){
    box('exterior',i*.61,6.92,entranceZ+1.168,.191,.11,.182);
    box('ivory',i*.61,6.98,entranceZ+1.213,.214,.029,.092);
  }
  for(const x of [-6.7,6.7]){
    box('exterior',x,3.14,entranceZ-.08,6.56,6.24,.39);
    // Recessed ashlar joints: alternate bond; never draw courses across the glazing.
    for(let row=0;row<9;row++){
      const y=.34+row*.69;
      const spans=y>1.45&&y<4.92?[[-3.26,-1.28],[1.28,3.26]]:[[-3.26,3.26]];
      for(const [from,to] of spans){
        const n=Math.ceil((to-from)/1.30),shift=row%2?.45:0;
        const cuts=[from,...Array.from({length:n},(_,i)=>from+(i+shift)*(to-from)/n).filter(v=>v>from+.27&&v<to-.26),to];
        for(let i=0;i<cuts.length-1;i++){
          const w=cuts[i+1]-cuts[i];
          box((row+i)%7===0?'limestone':'exterior',x+(cuts[i]+cuts[i+1])/2,y,entranceZ+.128+((i+row)%3)*.006,w-.028,.660,.071);
        }
      }
    }
    box('ivory',x,1.58,entranceZ+.24,2.83,.125,.19);
    box('limestone',x,4.86,entranceZ+.23,2.83,.112,.17);
    box('darkBronze',x,3.24,entranceZ+.131,2.52,3.2,.05);
    box('black',x,3.24,entranceZ+.166,2.22,2.95,.05);
    for(const s of [-1,1]){
      box('ivoryLight',x+s*.63,3.24,entranceZ+.2,.62,2.64,.025);
      box('darkBronze',x+s*.63,3.24,entranceZ+.225,.046,2.65,.033);
    }
    box('darkBronze',x,3.22,entranceZ+.25,2.12,.049,.02);
  }
  // Pediment and east/west silhouettes make the actual galleries visible
  // as part of the same continuous building.
  for(const s of [-1,1]){
    for(let k=0;k<14;k++){
      const x=s*(10.7+k*2.47), height=5.75+(k%4===0?.42:0);
      box('slate',x,height*.49,e.z0-.9,2.47,height,2.23);
      box('exterior',x,height,e.z0-.55,2.55,.23,2.5);
      box('bronze',x,3.02,e.z0+.245,1.39,2.65,.05);
      box('black',x,3.02,e.z0+.285,1.24,2.51,.035);
      box(k%3===0?'ivoryLight':'ink',x,3.03,e.z0+.31,1.06,2.31,.023);
      box('darkBronze',x,3.03,e.z0+.13,.058,2.32,.04);
    }
  }
  return Array.from(batches.values());
}

export function archShape(radius,spring,thickness) {
  const s=new T.Shape();
  const R=radius+thickness;
  s.moveTo(radius,spring);
  s.absarc(0,spring,radius,0,Math.PI,false);
  s.lineTo(-R,spring);
  s.absarc(0,spring,R,Math.PI,0,true);
  s.lineTo(radius,spring);
  return s;
}
