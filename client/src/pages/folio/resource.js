// One in-memory copy for this authorized chapter visit, never browser storage.
export function createPortraitResource(fetchPortrait){
  let active,ready;
  function load(){
    if(active)return active.promise;
    const request={controller:new AbortController()};
    active=request;
    request.promise=Promise.all([fetchPortrait(request.controller.signal),import("./ink")]).then(([bytes,{decode}])=>{
      request.controller.signal.throwIfAborted();
      ready=decode(bytes);
      return ready;
    }).catch(error=>{
      if(active===request)active=null;
      throw error;
    });
    return request.promise;
  }
  return {
    load,peek:()=>ready,
    clear(){active?.controller.abort();active=ready=null;},
  };
}
