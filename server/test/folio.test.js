import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {gzipSync} from "node:zlib";
import {once} from "node:events";
import {randomBytes,randomUUID} from "node:crypto";
import {PGlite} from "@electric-sql/pglite";
import pg from "pg";
import express from "express";
import jwt from "jsonwebtoken";
import {adminStamp,initAccounts} from "../src/access/roles.js";
import valentine from "../src/routes/valentine.routes.js";
import {finaleTime} from "../src/valentine/rules.js";

test("private folio through the production router, session verification and SQL",async t=>{
  const pool=new PGlite();
  const env={...process.env};
  const yearId="sample", member=randomUUID();
  const mockHash="$2b$12$3niHbdMZ41OzhjUWOa.IL.G7Yr6r71l9NxX7fTbqPeYVCJAXYjWc2";
  const config={
    MONI_BACKEND:"supabase",MONI_ADMIN_PASSWORD_HASH:mockHash,JWT_SECRET:randomBytes(32).toString("hex"),
    MONI_DATABASE_URL:"postgres://db.test.supabase.co/test",MONI_SUPABASE_URL:"https://test.supabase.co",
    MONI_DATABASE_CA_BASE64:Buffer.from("BEGIN CERTIFICATE").toString("base64")
  };
  Object.assign(process.env,config);
  t.after(async()=>{
    for(const key of Object.keys(config)){
      if(env[key]===undefined)delete process.env[key];else process.env[key]=env[key];
    }
    await pool.close();
  });
  t.mock.method(pg.Pool.prototype,"query",(sql,params)=>pool.query(sql,params));
  await pool.exec("CREATE ROLE anon;CREATE ROLE authenticated;CREATE ROLE service_role;CREATE SCHEMA moni_app;");
  await initAccounts(pool);
  for(const migration of ["20261214093000_valentine","20261217080000_folio"])
    await pool.exec(await readFile(new URL("../supabase/migrations/"+migration+".sql",import.meta.url),"utf8"));
  await pool.query("INSERT INTO moni_app.member_accounts(id,year_id,username,display_name,password_hash) VALUES($1,$2,'test','Sample',$3)",[member,yearId,mockHash]);
  await pool.query("INSERT INTO moni_app.valentine_chapters(year_id,recipient) VALUES($1,$2)",[yearId,member]);
  const copy={label:"demo",title:"test",kicker:"",note:"",instruction:"",countLabel:"",ending:"",phrase:"unit test",dedication:""};
  await pool.query("INSERT INTO moni_app.valentine_folios(year_id,copy,ink) VALUES($1,$2,$3)",[yearId,JSON.stringify(copy),gzipSync("test data")]);
  const app=express();
  app.use("/api/valentine",valentine);
  const server=app.listen(0,"127.0.0.1");
  t.after(()=>server.close());
  await once(server,"listening");
  const base="http://127.0.0.1:"+server.address().port+"/api/valentine";
  const sign=claims=>jwt.sign({yearId,...claims},process.env.JWT_SECRET);
  const token=sign({role:"member",sub:member,version:0});
  const admin=sign({role:"admin",adminStamp:adminStamp()});
  let clock=Date.parse("2027-02-13T14:00:00+05:30");
  t.mock.method(Date,"now",()=>clock);
  const get=(path,user=token)=>fetch(base+path,{headers:user?{Authorization:"Bearer "+user}:{}});
  await t.test("private schema, no client grants, incomplete imports invisible",async()=>{
    const {rows:[row]}=await pool.query("SELECT relrowsecurity,has_table_privilege('anon',oid,'SELECT') AS anon,has_table_privilege('authenticated',oid,'SELECT') AS member,has_table_privilege('service_role',oid,'SELECT') AS service FROM pg_class WHERE relname='valentine_folios'");
    assert.deepEqual(row,{relrowsecurity:true,anon:false,member:false,service:false});
    assert.equal((await get("/folio",admin)).status,404);
    await pool.exec("UPDATE moni_app.valentine_folios SET published=true");
  });
  await t.test("no session, invalid token and stale admin session are rejected",async()=>{
    for(const user of [null,"invalid",sign({role:"admin",adminStamp:"stale"})])
      assert.equal((await get("/folio",user)).status,401);
  });
  await t.test("owner preview is available before release",async()=>{
    assert.deepEqual((await (await get("",admin)).json()).folio,copy);
    assert.equal(await (await get("/folio",admin)).text(),"test data");
  });
  await t.test("Feb 13 and last millisecond, forged URL flags, legacy photo URLs",async()=>{
    assert.equal(new Date(finaleTime).toISOString(),"2027-02-13T18:30:00.000Z");
    for(const time of [clock,finaleTime-1]){
      clock=time;
      const info=await (await get("")).json();
      assert.ok(!("folio" in info));
      assert.equal(info.finale,false);
      for(const url of ["/folio","/folio?preview=true&role=admin&now=9999999999999","/photos/folio"])
        assert.equal((await get(url)).status,404);
    }
  });
  await t.test("exact midnight, February 15 and later stay accessible",async()=>{
    for(const time of [finaleTime,finaleTime+86400000,finaleTime+365*86400000]){
      clock=time;
      assert.deepEqual((await (await get("")).json()).folio,copy);
      const res=await get("/folio");
      assert.equal(res.headers.get("cache-control"),"private, no-store");
      assert.equal(await res.text(),"test data");
    }
  });
  await t.test("chapter revoked, unassigned or suspended",async()=>{
    await pool.exec("UPDATE moni_app.member_accounts SET chapters='{}'");
    assert.equal((await get("/folio")).status,404);
    await pool.exec("UPDATE moni_app.member_accounts SET chapters='{valentine-2027}';UPDATE moni_app.valentine_chapters SET recipient=NULL");
    assert.equal((await get("/folio")).status,404);
    await pool.exec("UPDATE moni_app.member_accounts SET suspended=true");
    assert.equal((await get("/folio")).status,401);
  });
});
