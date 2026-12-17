import {DOORS,EXHIBITS} from './museum-layout.js';

export function coverPlan(roomId,records,destination){
  const order=new Set([roomId,destination]);
  for(const d of DOORS){
    if(d.a===roomId)order.add(d.b);
    if(d.b===roomId)order.add(d.a);
  }
  if(roomId==='atrium')order.add('forever');
  if(roomId==='forever')order.add('atrium');
  const plan=[];
  for(const room of order){
    for(const e of EXHIBITS){
      const record=records[e.id];
      if(e.roomId!==room||!record)continue;
      const preview=Boolean(record.photos?.[0]?.hasPreview);
      // The server may substitute a legacy original. Only the room in view
      // has permission to spend bandwidth on those large cover files.
      if(room===roomId||preview)plan.push({id:e.id,preview,record});
    }
  }
  // The long axis reaches Forever through Timeline. On phones, defer the
  // south return walls in both side rooms until the visitor rounds the corner.
  if(roomId==='atrium'){
    const rank=item=>{
      const frame=EXHIBITS.find(e=>e.id===item.id);
      if(frame.roomId===roomId)return 0;
      if(frame.roomId===destination)return 1;
      return frame.axis==='z'&&frame.side===-1?3:2;
    };
    plan.sort((a,b)=>rank(a)-rank(b));
  }
  return plan;
}

export function coverCache(load,emit,limit=12){
  const slots=new Map();
  let disposed=false,queue=[],active=0,originals=0;
  function publish(){
    if(!disposed)emit(Object.fromEntries([...slots].filter(([,s])=>s.photo).map(([id,s])=>[id,s.photo])));
  }
  function remove(id){
    const slot=slots.get(id);
    slots.delete(id);slot.controller.abort();slot.photo?.texture.dispose();
    clearTimeout(slot.retry);
  }
  function pump(){
    while(!disposed&&active<3){
      const i=queue.findIndex(s=>s.preview||originals===0);
      if(i<0)return;
      const [slot]=queue.splice(i,1);
      const {id,preview,controller:{signal}}=slot;
      if(signal.aborted)continue;
      active++;
      if(!preview)originals++;
      load(id,signal,preview).then(photo=>{
        if(signal.aborted||slots.get(id)!==slot){photo.texture.dispose();return;}
        slot.photo=photo;publish();
      }).catch(error=>{
        if(signal.aborted)return;
        if(!slot.retry&&error.status!==401&&error.status!==403){
          slot.retry=setTimeout(()=>{queue.push(slot);pump();},1400);
        }else remove(id);
      }).finally(()=>{active--;if(!preview)originals--;pump();});
    }
  }
  return {
    update(plan){
      if(disposed)return;
      const wanted=plan.slice(0,limit);
      for(const [id,s] of slots){
        const item=wanted.find(e=>e.id===id);
        if(item?.record!==s.record&&(!s.photo||item))remove(id);
      }
      // Retain recently decoded covers across rapid backtracking.
      for(const item of wanted){
        const saved=slots.get(item.id);
        slots.delete(item.id);
        slots.set(item.id,saved||{...item,controller:new AbortController()});
      }
      while(slots.size>limit)remove(slots.keys().next().value);
      const pending=queue;
      queue=[];
      for(const item of wanted){
        const slot=slots.get(item.id);
        if(!slot.started||pending.includes(slot)){
          slot.started=true;queue.push(slot);
        }
      }
      publish();pump();
    },
    dispose(){
      disposed=true;queue=[];
      for(const id of slots.keys())remove(id);
    }
  };
}
