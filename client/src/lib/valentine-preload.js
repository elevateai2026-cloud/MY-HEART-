// Import only presentation code. Chapter data and all private media still come
// from the authenticated route and are not cached or fetched at sign-in.
export function loadValentine() {
  return import("../pages/Valentine");
}

let warmed=false;
export function warmValentine(){
  if(warmed)return;
  warmed=true;
  void loadValentine().catch(()=>{warmed=false;});
  if(navigator.connection?.saveData)return;
  const mobile=matchMedia("(max-width:650px)").matches;
  for(const src of [
    mobile?"/moniverse/valentine/edition/conservatory-mobile.webp":"/moniverse/valentine/edition/conservatory.webp",
    mobile?"/moniverse/valentine/invitation-envelope-mobile.webp":"/moniverse/valentine/invitation-envelope.webp",
  ]){
    const visual=new Image();
    visual.fetchPriority="low";
    visual.src=src;
  }
}
