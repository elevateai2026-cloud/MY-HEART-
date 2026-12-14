/** Keep letter paragraphs intact where possible; split oversized ones at words. */
export function paginateLetter(paragraphs, capacity){
  const budget=Math.max(120,capacity);
  const pages=[];
  let page=[],total=0;
  const turn=()=>{if(page.length)pages.push(page);page=[];total=0;};
  for(const paragraph of paragraphs){
    const text=String(paragraph).trim();
    if(!text)continue;
    if(text.length>budget){
      if(page.length && total+34>=budget*.55)turn();
      let part="";
      for(const word of text.split(/\s+/)){
        const candidate=part?part+" "+word:word;
        if(part&&total+candidate.length>budget){
          page.push(part);turn();part=word;
        }else part=candidate;
      }
      if(part){page.push(part);total+=part.length+34;}
    }else{
      if(page.length&&total+text.length>budget&&total>75)turn();
      page.push(text);total+=text.length+34;
    }
  }
  turn();
  return pages.length?pages:[["The letter hasn’t been added yet."]];
}
