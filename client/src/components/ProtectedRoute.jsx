import { useEffect, useRef, useState } from "react";
import { Navigate, Outlet, useLocation, useParams } from "react-router-dom";
import { accessApi } from "../lib/api";
import { defaultChapters, primaryChapter, worldNames } from "../lib/moni-access";

const worldSet=new Set(worldNames.map(([id])=>id));
export default function ProtectedRoute() {
  const {pathname}=useLocation();
  const {slug}=useParams();
  const token=localStorage.getItem("moniverseToken");
  const [result,setResult]=useState(null);
  const refreshSession=useRef(null);
  useEffect(()=>{
    if(!token)return;
    const controller=new AbortController();
    let pending=false;
    async function refresh(){
      if(pending||controller.signal.aborted)return;
      pending=true;
      try{
        const data=await accessApi.verify(controller.signal);
        if(controller.signal.aborted||localStorage.getItem("moniverseToken")!==token)return;
        if(!data?.valid){
          localStorage.removeItem("moniverseToken");
          localStorage.removeItem("moniverseYearSlug");
        }
        setResult({token,data});
      }catch{
        if(!controller.signal.aborted&&localStorage.getItem("moniverseToken")===token)setResult({token,error:true});
      }finally{
        pending=false;
      }
    }
    refreshSession.current=refresh;
    const timer=setInterval(refresh,30000);
    window.addEventListener("focus",refresh);
    return ()=>{
      controller.abort();
      refreshSession.current=null;
      clearInterval(timer);
      window.removeEventListener("focus",refresh);
    };
  },[token]);
  // Recheck every navigation, but don't replace the page while the current
  // token still has a verified identity. Never reuse identity across tokens.
  useEffect(()=>{void refreshSession.current?.();},[pathname,token]);
  if(!token)return <Navigate to="/" replace/>;
  if(result?.token!==token)return <main className="grid min-h-screen place-items-center bg-[#100719] text-[#ead1f6]" aria-busy="true">Checking your access…</main>;
  if(result.error)return <main className="grid min-h-screen place-items-center bg-[#100719] text-[#ead1f6]"><button onClick={()=>window.location.reload()}>Could not verify access. Try again</button></main>;
  const identity=result.data;
  if(!identity?.valid)return <Navigate to="/" replace/>;
  const base=`/year/${encodeURIComponent(identity.yearSlug)}/home`;
  const route=pathname.replace(/\/+$/,"");
  // This exhibition is an owner's preview. The birthday chapter is not released.
  if(route==="/memory-museum"&&identity.role!=="admin")return <Navigate to="/chapters" replace/>;
  if(identity.role==="member"&&route==="/valentine-2027"&&!(identity.chapters??defaultChapters).includes("valentine-2027"))return <Navigate to="/chapters" replace/>;
  if(identity.role==="member"&&route!=="/chapters"&&route!=="/valentine-2027"&&!(identity.chapters??defaultChapters).includes(primaryChapter))return <Navigate to="/chapters" replace/>;
  if(slug&&identity.yearSlug!==slug)return <Navigate to={base} replace/>;
  const page=pathname.replace(/\/+$/,"").split("/").at(-1).toLowerCase();
  if(page==="users" && (identity.role!=="admin"||!identity.rolesEnabled))return <Navigate to={base} replace/>;
  if(identity.role==="member"){
    const required=page==="final"?"quiz":page;
    if(worldSet.has(required)&&!identity.worlds.includes(required))return <Navigate to={base} replace/>;
  }
  return <Outlet context={identity}/>;
}