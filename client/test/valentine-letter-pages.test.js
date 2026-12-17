import test from "node:test";
import assert from "node:assert/strict";
import {paginateMeasuredLetter} from "../src/pages/valentine-letter-pages.js";

const flatten=pages=>pages.flat().join(" ");
const measure=(limit)=>paragraphs=>paragraphs.join("\n\n").length<=limit;
test("reflows an uninterrupted letter without omitting or duplicating words",()=>{
  const paragraphs=["Dear Moni,","Everything started with a conversation. Some days I still catch myself smiling about that first message. I am grateful for every evening we spent together.","Always."];
  for(const size of [28,40,72,180]){
    const fits=measure(size);
    const pages=paginateMeasuredLetter(paragraphs,fits);
    assert.equal(flatten(pages),paragraphs.join(" "));
    assert.ok(pages.every(fits));
  }
});
test("does not split a paragraph that fits intact on the next page",()=>{
  assert.deepEqual(paginateMeasuredLetter(["First short one.","A slightly longer paragraph."],measure(34)),[["First short one."],["A slightly longer paragraph."]]);
});
test("handles an empty letter or an unbreakable word without looping",()=>{
  assert.deepEqual(paginateMeasuredLetter([],measure(40)),[["The letter hasn’t been added yet."]]);
  assert.equal(flatten(paginateMeasuredLetter(["Looooooooong next"],measure(6))),"Looooooooong next");
});
