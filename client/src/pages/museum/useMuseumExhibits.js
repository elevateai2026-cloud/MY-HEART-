import {useCallback,useEffect,useMemo,useRef,useState} from "react";
import {listExhibits,exhibitPhotoFor} from "./museum-media";
import {coverCache} from "./museum-cache";
import {wallCollection} from "./wall-collection";
import {createPreviewWarmup} from "./museum-preview-warmup";
import {EXHIBITS} from "./museum-layout";
import {FULL_TOUR} from "./museum-tour";
import {loadWallPrint} from "./wall-print-material";

export default function useMuseumExhibits(roomId,settled,destination,graphics,photosOpen=false,tour=null,warmAll=false,layoutReady=true){
  const [records,setRecords]=useState(null),[textures,setTextures]=useState({});
  const [attempt,setAttempt]=useState(0),[failed,setFailed]=useState(false);
  const cache=useRef(null),previewCache=useRef(null);
  const needsCatalogue=settled||photosOpen;
  const prints=useMemo(()=>layoutReady?wallCollection(records):[],[records,layoutReady]);
  const [refresh,retryPrints]=useState(0);
  const current=tour?.wallStops?.[tour.step];
  const upcoming=tour?.wallStops?.[tour.step+1];
  const byId=useMemo(()=>new Map(prints.map(p=>[p.id,p])),[prints]);
  useEffect(()=>{
    const connection=navigator.connection;
    const store=createPreviewWarmup((item,signal)=>exhibitPhotoFor(item.frameId,item.photoId,false,signal),{
      workers:connection?.saveData||/^(slow-)?2g$/.test(connection?.effectiveType??"")?1:2,
    });
    previewCache.current=store;
    return ()=>{store.dispose();previewCache.current=null;};
  },[]);
  useEffect(()=>{
    if(!warmAll||!records)return;
    const order=FULL_TOUR.flatMap(room=>EXHIBITS.filter(frame=>frame.roomId===room));
    previewCache.current?.warm(order.flatMap(frame=>(records[frame.id]?.photos??[]).filter(p=>p.hasPreview).map(p=>({
      frameId:frame.id,photoId:p.id,hasPreview:true,
    }))));
  },[records,warmAll]);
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
    const store=coverCache((id,signal)=>loadWallPrint(byId.get(id),signal,previewCache.current),setTextures,38);
    cache.current=store;
    return ()=>{store.dispose();cache.current=null;};
  },[graphics,settled,byId]);
  useEffect(()=>{
    if(!records||!graphics||!settled)return;
    const inRoom=prints.filter(p=>p.roomId===roomId);
    const next=destination&&destination!==roomId?prints.filter(p=>p.roomId===destination&&p.hasPreview).slice(0,7):[];
    const priority=[...(current?.prints??[]),...(upcoming?.prints??[]).filter(p=>p.hasPreview)]
      .map(p=>byId.get(p.id)).filter(Boolean);
    const plan=[...new Set([...priority,...inRoom,...next])].map(print=>({
      id:print.id,record:print,preview:print.hasPreview,
    }));
    cache.current?.update(plan);
  },[roomId,destination,records,graphics,settled,prints,byId,current,upcoming,refresh]);
  return {records,prints,textures,save,failed,retryPrints:()=>retryPrints(i=>i+1),retry:()=>setAttempt(i=>i+1)};
}
