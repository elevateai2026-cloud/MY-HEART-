const keyOf=({frameId,photoId})=>frameId+":"+photoId;

// Private compressed blobs live only in the mounted visit. They never go into
// Cache Storage, IndexedDB or a shared URL. GPU textures still load by room.
export function createPreviewWarmup(fetchPreview,{workers=2,byteLimit=24*1024*1024,itemLimit=180}={}){
  const stored=new Map(),pending=new Map(),controller=new AbortController();
  let bytes=0,closed=false,active=0,queue=[];
  function start(piece){
    const key=keyOf(piece);
    if(closed)return Promise.reject(controller.signal.reason);
    if(stored.has(key)){
      const blob=stored.get(key);
      stored.delete(key);stored.set(key,blob);
      return Promise.resolve(blob);
    }
    if(pending.has(key))return pending.get(key);
    const result=Promise.resolve().then(()=>fetchPreview(piece,controller.signal)).then(blob=>{
      if(!closed&&blob.size>0&&blob.size<=byteLimit){
        bytes+=blob.size;stored.set(key,blob);
        while(bytes>byteLimit||stored.size>itemLimit){
          const oldest=stored.keys().next().value;
          bytes-=stored.get(oldest).size;stored.delete(oldest);
        }
      }
      return blob;
    }).finally(()=>pending.delete(key));
    pending.set(key,result);
    return result;
  }
  function pump(){
    while(!closed&&active<workers&&queue.length){
      const piece=queue.shift(),id=keyOf(piece);
      if(stored.has(id)||pending.has(id))continue;
      active++;
      start(piece).catch(()=>{/* individual failures can retry when requested */}).finally(()=>{active--;pump();});
    }
  }
  return {
    warm(pieces){
      if(closed)return;
      queue=[...new Map(pieces.filter(p=>p.hasPreview).map(p=>[keyOf(p),p])).values()];
      pump();
    },
    read(piece){return start(piece);},
    dispose(){closed=true;controller.abort();queue=[];stored.clear();bytes=0;},
  };
}
