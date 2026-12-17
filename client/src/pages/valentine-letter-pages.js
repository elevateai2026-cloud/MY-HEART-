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

/** Paginate using the actual rendered leaf, not a character count. */
export function paginateMeasuredLetter(paragraphs, fits){
  const pages=[];
  let page=[];
  const turn=()=>{if(page.length)pages.push(page);page=[];};
  for(const value of paragraphs??[]){
    const paragraph=String(value).trim();
    if(!paragraph)continue;
    if(fits([...page,paragraph])){page.push(paragraph);continue;}
    if(page.length&&fits([paragraph])){turn();page.push(paragraph);continue;}
    const words=paragraph.split(/\s+/);
    for(let start=0;start<words.length;){
      let low=1,high=words.length-start,best=0;
      while(low<=high){
        const mid=Math.floor((low+high)/2);
        if(fits([...page,words.slice(start,start+mid).join(" ")])){best=mid;low=mid+1;}
        else high=mid-1;
      }
      if(!best&&page.length){turn();continue;}
      best=Math.max(1,best);
      page.push(words.slice(start,start+best).join(" "));
      start+=best;
      if(start<words.length)turn();
    }
  }
  turn();
  return pages.length?pages:[["The letter hasn’t been added yet."]];
}
