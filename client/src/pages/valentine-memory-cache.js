// Private, chapter-scoped cache. Blob URLs never go into persistent browser
// storage, and there is no background work until the chapter is authorized.
export function createMemoryPhotoCache(fetchPhoto){
  const entries=new Map(), listeners=new Map();
  function notify(slot){
    for(const update of listeners.get(slot)??[])update();
  }
  function discard(slot){
    const entry=entries.get(slot);
    if(!entry)return;
    entries.delete(slot);
    entry.controller.abort();
    if(entry.url)URL.revokeObjectURL(entry.url);
    if(entry.image)entry.image.removeAttribute("src");
    notify(slot);
  }
  function load(slot,retry=false){
    const prior=entries.get(slot);
    if(prior&&(!prior.result?.error||!retry))return;
    if(prior)discard(slot);
    const controller=new AbortController(), entry={controller,result:null};
    entries.set(slot,entry);
    fetchPhoto(slot,controller.signal).then(async blob=>{
      if(controller.signal.aborted)return;
      entry.url=URL.createObjectURL(blob);
      const image=new Image();
      entry.image=image;
      image.src=entry.url;
      await image.decode();
      if(controller.signal.aborted)return;
      entry.result={url:entry.url,width:image.naturalWidth,height:image.naturalHeight};
      notify(slot);
    }).catch(()=>{
      if(controller.signal.aborted)return;
      if(entry.url){URL.revokeObjectURL(entry.url);entry.url=null;}
      entry.image?.removeAttribute("src");
      entry.image=null;
      entry.result={error:true};
      notify(slot);
    });
  }
  return {
    get:slot=>entries.get(slot)?.result??null,
    load,
    subscribe(slot,callback){
      const group=listeners.get(slot)??new Set();
      listeners.set(slot,group);
      group.add(callback);
      return ()=>{group.delete(callback);if(!group.size)listeners.delete(slot);};
    },
    retain(slots){
      for(const slot of entries.keys())if(!slots.includes(slot))discard(slot);
    },
    clear(){for(const slot of entries.keys())discard(slot);},
  };
}
