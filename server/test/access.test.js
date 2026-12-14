import test from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { adminStamp, authenticateClaims, canReadWorld, initAccounts, normalizeAccess, normalizeChapters, CHAPTERS, PRIMARY_CHAPTER, validPassword } from "../src/access/roles.js";
import { requireAdmin, requireWorld } from "../src/middleware/auth.js";

const memberId="c2137567-e38b-4aef-b54b-75de334e5644";
const mockHash="$2b$12$3niHbdMZ41OzhjUWOa.IL.G7Yr6r71l9NxX7fTbqPeYVCJAXYjWc2";

test("access entries are exact, deduplicated, and exclude admin-only pages",()=>{
  assert.deepEqual(normalizeAccess(["letters","quiz","letters"]),["quiz","letters"]);
  assert.throws(()=>normalizeAccess(["users"]),/valid/);
  assert.throws(()=>normalizeAccess(["*"]),/valid/);
  assert.deepEqual(normalizeChapters(["birthday-2027",PRIMARY_CHAPTER,PRIMARY_CHAPTER]),[PRIMARY_CHAPTER,"birthday-2027"]);
  assert.deepEqual(normalizeChapters([]),[]);
  assert.throws(()=>normalizeChapters(["users"]),/valid/);
  assert.equal(validPassword("a".repeat(11)),false);
  assert.equal(validPassword("🍒".repeat(19)),false);
});

test("member identity is scoped to its universe; suspension and password resets revoke sessions",async()=>{
  const db=new PGlite();
  const env={...process.env};
  process.env.MONI_BACKEND="supabase";
  process.env.MONI_ADMIN_PASSWORD_HASH=mockHash;
  process.env.JWT_SECRET="fixture_long_secret_for_access_unit_test";
  try{
    await db.exec("create schema moni_app;create role anon;create role authenticated;create role service_role;");
    await initAccounts(db);
    await db.query("INSERT INTO moni_app.member_accounts(id,year_id,username,display_name,password_hash,worlds) VALUES($1,$2,$3,$4,$5,$6)",[memberId,"sample","testmember","Test Member",mockHash,["moments"]]);
    const q=db.query.bind(db);
    const claims={role:"member",sub:memberId,version:0,yearId:"sample",worlds:["letters","users"]};
    const identity=await authenticateClaims(claims,q);
    assert.deepEqual(identity.worlds,["moments"]);
    assert.deepEqual(identity.chapters,CHAPTERS);
    await q("UPDATE moni_app.member_accounts SET chapters=$1 WHERE id=$2",[["valentine-2027"],memberId]);
    const hidden=await authenticateClaims(claims,q);
    assert.deepEqual(hidden.worlds,["moments"]);
    assert.deepEqual(hidden.chapters,["valentine-2027"]);
    assert.equal(canReadWorld(hidden,"moments"),false);
    await initAccounts(db);
    assert.deepEqual((await authenticateClaims(claims,q)).chapters,["valentine-2027"]);
    await q("UPDATE moni_app.member_accounts SET chapters=$1 WHERE id=$2",[[PRIMARY_CHAPTER],memberId]);
    assert.ok(canReadWorld(identity,"moments"));
    assert.equal(canReadWorld(identity,"letters"),false);
    assert.equal(await authenticateClaims({...claims,yearId:"another"},q),null);
    assert.equal(await authenticateClaims({yearId:"sample"},q),null);
    assert.equal(await authenticateClaims({yearId:"sample",role:"admin",adminStamp:"old"},q),null);
    assert.equal((await authenticateClaims({yearId:"sample",role:"admin",adminStamp:adminStamp()},q)).role,"admin");
    await db.query("UPDATE moni_app.member_accounts SET worlds=$1 WHERE id=$2",[["gallery"],memberId]);
    assert.equal(canReadWorld(await authenticateClaims(claims,q),"moments"),false);
    await db.query("UPDATE moni_app.member_accounts SET suspended=true,session_version=session_version+1 WHERE id=$1",[memberId]);
    assert.equal(await authenticateClaims(claims,q),null);
    assert.equal(await authenticateClaims({...claims,version:1},q),null);
    await db.query("UPDATE moni_app.member_accounts SET suspended=false,session_version=session_version+1 WHERE id=$1",[memberId]);
    assert.equal(await authenticateClaims({...claims,version:1},q),null);
    assert.equal((await authenticateClaims({...claims,version:2},q)).role,"member");
    const permission=await q("SELECT has_table_privilege('anon','moni_app.member_accounts','SELECT') as allowed");
    assert.equal(permission.rows[0].allowed,false);
  } finally {
    for(const k of ["MONI_BACKEND","MONI_ADMIN_PASSWORD_HASH","JWT_SECRET"]){if(env[k]===undefined)delete process.env[k];else process.env[k]=env[k];}
    await db.close();
  }
});

test("a member may upload in Moments but cannot perform admin writes",()=>{
  const identity={role:"member",worlds:["moments"],chapters:[PRIMARY_CHAPTER]};
  function status(mw){let result=200; const res={status(n){result=n;return this},json(){}};mw({identity},res,()=>{});return result;}
  assert.equal(status(requireAdmin),403);
  assert.equal(status(requireWorld("moments")),200);
  assert.equal(status(requireWorld("future-plans")),403);
});

test("existing owner hash is opt-in, validates identity, and invalidates legacy sessions",async()=>{
  const db=new PGlite();
  const keys=["MONI_BACKEND","MONI_ADMIN_PASSWORD_HASH","MONI_KEEP_EXISTING_ADMIN_PASSWORD","JWT_SECRET"];
  const env={...process.env};
  try {
    process.env.MONI_BACKEND="supabase";
    delete process.env.MONI_ADMIN_PASSWORD_HASH;
    process.env.MONI_KEEP_EXISTING_ADMIN_PASSWORD="true";
    process.env.JWT_SECRET="fixture_long_secret_for_access_unit_test";
    await db.exec("create schema moni_app;create role anon;create role authenticated;create role service_role;create table moni_app.documents(collection text,doc jsonb);");
    await assert.rejects(initAccounts(db),/safely reuse/);
    await db.query("insert into moni_app.documents values('birthdayyears',$1)",[JSON.stringify({yearId:"sample",passwordHash:mockHash,isActive:true})]);
    await initAccounts(db);
    const query=db.query.bind(db);
    assert.equal(await authenticateClaims({yearId:"sample",role:"admin"},query),null);
    assert.equal((await authenticateClaims({yearId:"sample",role:"admin",adminStamp:adminStamp(mockHash)},query)).role,"admin");
    assert.equal(await authenticateClaims({yearId:"wrong",role:"admin",adminStamp:adminStamp(mockHash)},query),null);
    await db.query("insert into moni_app.documents values('birthdayyears',$1)",[JSON.stringify({yearId:"second",passwordHash:mockHash,isActive:true})]);
    await assert.rejects(initAccounts(db),/safely reuse/);
  } finally {
    for(const k of keys){if(env[k]===undefined)delete process.env[k];else process.env[k]=env[k];}
    await db.close();
  }
});
