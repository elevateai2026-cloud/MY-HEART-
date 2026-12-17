import {useCallback,useEffect,useMemo,useRef,useState} from "react";
import {listExhibits} from "./museum-media";
import {coverCache} from "./museum-cache";
import {wallCollection} from "./wall-collection";
import {loadWallPrint} from "./wall-print-material";

export default function useMuseumExhibits(roomId,settled,destination,graphics,photosOpen=false,focus=null){
  const [records,setRecords]=useState(null),[textures,setTextures]=useState({});
  const [attempt,setAttempt]=useState(0),[failed,setFailed]=useState(false);
  const cache=useRef(null);
  const needsCatalogue=settled||photosOpen;
  const prints=useMemo(()=>wallCollection(records),[records]);
  const byId=useMemo(()=>new Map(prints.map(p=>[p.id,p])),[prints]);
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
    const store=coverCache((id,signal)=>loadWallPrint(byId.get(id),signal),setTextures,38);
    cache.current=store;
    return ()=>{store.dispose();cache.current=null;};
  },[graphics,settled,byId]);
  useEffect(()=>{
    if(!records||!graphics||!settled)return;
    const inRoom=prints.filter(p=>p.roomId===roomId);
    const next=destination&&destination!==roomId?prints.filter(p=>p.roomId===destination&&p.hasPreview).slice(0,7):[];
    const target=byId.get(focus);
    const plan=[...new Set([...(target?[target]:[]),...inRoom,...next])].map(print=>({
      id:print.id,record:print,preview:print.hasPreview,
    }));
    cache.current?.update(plan);
  },[roomId,destination,records,graphics,settled,prints,byId,focus]);
  return {records,prints,textures,save,failed,retry:()=>setAttempt(i=>i+1)};
}
