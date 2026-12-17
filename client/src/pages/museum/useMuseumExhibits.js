import {useCallback,useEffect,useRef,useState} from "react";
import {framedTexture,listExhibits} from "./museum-media";
import {coverCache,coverPlan} from "./museum-cache";

export default function useMuseumExhibits(roomId,settled,destination,graphics,photosOpen=false){
  const [records,setRecords]=useState(null),[textures,setTextures]=useState({});
  const [attempt,setAttempt]=useState(0),[failed,setFailed]=useState(false);
  const cache=useRef(null);
  const needsCatalogue=settled||photosOpen;
  useEffect(()=>{
    if(!needsCatalogue)return;
    const ctrl=new AbortController();
    listExhibits(ctrl.signal).then(v=>{
      if(!ctrl.signal.aborted){setRecords(v);setFailed(false);}
    }).catch(()=>{if(!ctrl.signal.aborted)setFailed(true);});
    return ()=>ctrl.abort();
  },[needsCatalogue,attempt]);
  const save=useCallback((id,value)=>setRecords(prior=>({...prior,[id]:value})),[]);
  useEffect(()=>{
    if(!graphics||!settled)return;
    const store=coverCache(framedTexture,setTextures,matchMedia("(pointer:coarse)").matches?10:12);
    cache.current=store;
    return ()=>{store.dispose();cache.current=null;};
  },[graphics,settled]);
  useEffect(()=>{
    if(records&&graphics)cache.current?.update(coverPlan(roomId,records,destination));
  },[roomId,destination,records,graphics]);
  return {records,textures,save,failed,retry:()=>setAttempt(i=>i+1)};
}
