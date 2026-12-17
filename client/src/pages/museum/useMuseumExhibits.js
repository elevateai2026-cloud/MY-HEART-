import {useCallback,useEffect,useRef,useState} from "react";
import {wantedCovers} from "./museum-photo-window";
import {framedTexture,listExhibits} from "./museum-media";

const EMPTY_TEXTURES=Object.freeze({});
function createWindow(){
  return {enabled:false,token:null,target:new Set(),textures:new Map(),pending:new Map(),failed:new Set()};
}
function disposeWindow(state){
  state.enabled=false;
  for(const ctrl of state.pending.values())ctrl.abort();
  for(const entry of state.textures.values())entry.texture.dispose();
  state.target.clear();state.textures.clear();state.pending.clear();state.failed.clear();
}
export default function useMuseumExhibits(roomId,settled){
  const [catalog,setCatalog]=useState(null),[snapshot,setSnapshot]=useState(null);
  const state=useRef(null);
  if(state.current==null)state.current=createWindow();
  const token=settled?localStorage.getItem("moniverseToken"):null;
  const records=catalog?.token===token?catalog.records:null;
  useEffect(()=>{
    if(!settled||!token)return;
    const ctrl=new AbortController();
    listExhibits(ctrl.signal).then(v=>{if(!ctrl.signal.aborted)setCatalog({token,records:v});}).catch(()=>{});
    return ()=>ctrl.abort();
  },[settled,token]);
  const save=useCallback((id,value)=>setCatalog(prior=>prior?.token===token?
    {token,records:{...prior.records,[id]:value}}:prior),[token]);
  useEffect(()=>{
    const window=state.current;
    return ()=>disposeWindow(window);
  },[]);
  useEffect(()=>{
    const window=state.current;
    if(window.token!==token)disposeWindow(window);
    window.token=token;
    if(!settled||!token||!records)return;
    window.enabled=true;
    window.target=new Set(wantedCovers(roomId,records));
    for(const [id,entry] of window.textures){
      if(!window.target.has(id)){entry.texture.dispose();window.textures.delete(id);}
    }
    for(const [id,ctrl] of window.pending){
      if(!window.target.has(id)){ctrl.abort();window.pending.delete(id);}
    }
    for(const id of window.failed)if(!window.target.has(id))window.failed.delete(id);
    function publish(){
      if(window.enabled&&window.token===token)setSnapshot({token,visible:Object.fromEntries(window.textures)});
    }
    function pump(){
      if(!window.enabled||window.token!==token)return;
      while(window.pending.size<2){
        const id=[...window.target].find(key=>!window.textures.has(key)&&!window.pending.has(key)&&!window.failed.has(key));
        if(!id)break;
        const ctrl=new AbortController();
        window.pending.set(id,ctrl);
        framedTexture(id,ctrl.signal).then(entry=>{
          if(ctrl.signal.aborted||!window.enabled||window.token!==token||!window.target.has(id))entry.texture.dispose();
          else{window.textures.set(id,entry);publish();}
        }).catch(()=>{if(!ctrl.signal.aborted&&window.target.has(id)&&window.token===token)window.failed.add(id);})
          .finally(()=>{if(window.pending.get(id)===ctrl)window.pending.delete(id);pump();});
      }
    }
    queueMicrotask(()=>{publish();pump();});
  },[records,roomId,settled,token]);
  const textures=snapshot?.token===token?snapshot.visible:EMPTY_TEXTURES;
  return {records,textures,save};
}
