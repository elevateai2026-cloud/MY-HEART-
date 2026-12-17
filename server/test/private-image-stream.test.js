import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import express from "express";
import { sendPrivateImage } from "../src/supabase/private-image-stream.js";

test("early and partial timeouts affect only their request; a disconnect cancels storage",async()=>{
  const timeout=()=>new DOMException("Synthetic timeout","TimeoutError");
  let cancelOnDisconnect;
  const disconnected=new Promise(resolve=>{cancelOnDisconnect=resolve;});
  const app=express();
  app.get("/image/:scenario",async(req,res)=>{
    const scenario=req.params.scenario;
    res.type("image/webp");
    await sendPrivateImage(res,async(_ref,signal)=>{
      if(scenario==="ok")return new Response("photo", {headers:{"content-length":"5"}});
      return new Response(new ReadableStream({
        start(controller){
          if(scenario==="early"){controller.error(timeout());return;}
          const timer=scenario==="partial"?setTimeout(()=>controller.error(timeout()),45):null;
          if(scenario==="disconnect")signal.addEventListener("abort",()=>{
            cancelOnDisconnect();
            controller.error(signal.reason);
          },{once:true});
          if(timer)signal.addEventListener("abort",()=>clearTimeout(timer),{once:true});
          controller.enqueue(new TextEncoder().encode("part"));
        },
      }),{headers:{"content-length":"10"}});
    },"synthetic");
  });
  app.use((error,_req,res,_next)=>res.status(503).json({type:error.name}));
  const server=app.listen(0,"127.0.0.1");
  await once(server,"listening");
  const base="http://127.0.0.1:"+server.address().port+"/image/";
  try{
    const early=await fetch(base+"early");
    assert.equal(early.status,503);
    assert.deepEqual(await early.json(),{type:"TimeoutError"});
    await assert.rejects(async()=>{const partial=await fetch(base+"partial");await partial.text();});
    const abort=new AbortController();
    const interrupted=await fetch(base+"disconnect",{signal:abort.signal});
    assert.equal((await interrupted.body.getReader().read()).value.byteLength,4);
    abort.abort();
    await Promise.race([disconnected,new Promise((_,reject)=>{
      setTimeout(()=>reject(new Error("Storage did not cancel")),1000).unref();
    })]);
    const ok=await fetch(base+"ok");
    assert.equal(ok.status,200);
    assert.equal(await ok.text(),"photo");
  }finally{server.closeAllConnections();server.close();}
});
