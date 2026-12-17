import {useCallback,useEffect,useState} from "react";
import {EXHIBITS} from "./museum-layout";
import {framedTexture,listExhibits} from "./museum-media";

const EMPTY_TEXTURES=Object.freeze({});
export default function useMuseumExhibits(roomId,settled){
  const [records,setRecords]=useState(null),[cache,setCache]=useState(null);
  useEffect(()=>{
    if(!settled)return;
    const ctrl=new AbortController();
    listExhibits(ctrl.signal).then(v=>{if(!ctrl.signal.aborted)setRecords(v);}).catch(()=>{});
    return ()=>ctrl.abort();
  },[settled]);
  const save=useCallback((id,value)=>setRecords(prior=>({...prior,[id]:value})),[]);
  useEffect(()=>{
    if(!records||!settled)return;
    const want=EXHIBITS.filter(e=>e.roomId===roomId&&records[e.id]);
    if(!want.length)return;
    const ctrl=new AbortController();
    const textures={};
    // Permit only one full original in flight; retain only this gallery's
    // 640px GPU derivatives and dispose them when the visitor leaves it.
    async function load(){
      for(const exhibit of want){
        if(ctrl.signal.aborted)return;
        try{
          const entry=await framedTexture(exhibit.id,ctrl.signal);
          if(ctrl.signal.aborted){entry.texture.dispose();return;}
          textures[exhibit.id]=entry;
          setCache({roomId,records,visible:{...textures}});
        }catch{/* A private original can still be opened in the exhibit reader. */}
      }
    }
    void load();
    return ()=>{ctrl.abort();for(const {texture} of Object.values(textures))texture.dispose();};
  },[records,roomId,settled]);
  const textures=cache?.roomId===roomId&&cache.records===records?cache.visible:EMPTY_TEXTURES;
  return {records,textures,save};
}
