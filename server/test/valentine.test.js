import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {PGlite} from "@electric-sql/pglite";
import {releaseTime,finaleTime,giftDays,inChapter,mayOpen,visibleSlot} from "../src/valentine/rules.js";

test("daily roses unlock at India midnight, independently; no missing photo blocks the finale",()=>{
  assert.equal(new Date(releaseTime).toISOString(),"2027-02-06T18:30:00.000Z");
  assert.equal(mayOpen(releaseTime-1),false);
  assert.equal(mayOpen(releaseTime),true);
  assert.equal(mayOpen(releaseTime-1,true),true);
  giftDays.forEach(day=>{
    const when=releaseTime+(day-7)*86400000;
    assert.equal(visibleSlot(String(day),when-1),false);
    assert.equal(visibleSlot(String(day),when),true);
  });
  assert.equal(visibleSlot("date",finaleTime-1),false);
  assert.equal(visibleSlot("date",finaleTime),true);
  assert.equal(visibleSlot("07",finaleTime,true),false);
  assert.equal(visibleSlot("knew",releaseTime-1),false);
});
test("a chapter-wide permission alone does not share the private Valentine",()=>{
  const member={role:"member",memberId:"moni",chapters:["valentine-2027"]};
  assert.equal(inChapter(member,"moni"),true);
  assert.equal(inChapter({...member,chapters:["birthday-2026"]},"moni"),false);
  assert.equal(inChapter(member,"someone-else"),false);
  assert.equal(inChapter(member,null),false);
  assert.equal(inChapter(null,"moni"),false);
  assert.equal(inChapter({role:"admin"},null),true);
});
test("migration keeps content and photos private and prevents duplicate slots and invalid dates",async()=>{
  const pool=new PGlite();
  try{
    await pool.exec("CREATE ROLE anon;CREATE ROLE authenticated;CREATE ROLE service_role;CREATE SCHEMA moni_app; CREATE TABLE moni_app.member_accounts(id uuid PRIMARY KEY);");
    const sql=await readFile(new URL("../supabase/migrations/20261214093000_valentine.sql",import.meta.url),"utf8");
    await pool.exec(sql);
    await pool.exec("INSERT INTO moni_app.valentine_chapters(year_id) VALUES('demo')");
    await pool.exec("INSERT INTO moni_app.valentine_photos(year_id,slot,mime,image) VALUES('demo','noticed','image/png',decode('1234','hex'))");
    await assert.rejects(pool.exec("INSERT INTO moni_app.valentine_photos(year_id,slot,mime,image) VALUES('demo','noticed','image/png',decode('1234','hex'))"));
    await assert.rejects(pool.exec("UPDATE moni_app.valentine_chapters SET chosen_date='invalid'"));
    const {rows}=await pool.query("SELECT relrowsecurity FROM pg_class WHERE relname IN ('valentine_chapters','valentine_photos')");
    assert.deepEqual(rows,[{relrowsecurity:true},{relrowsecurity:true}]);
    const {rows: grants}=await pool.query("SELECT has_table_privilege('anon','moni_app.valentine_photos','SELECT') AS anon,has_table_privilege('authenticated','moni_app.valentine_chapters','SELECT') AS member");
    assert.deepEqual(grants,[{anon:false,member:false}]);
  }finally{await pool.close();}
});
