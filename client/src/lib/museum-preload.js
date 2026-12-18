let loading;
export function loadMuseum(){
  loading??=import("../pages/museum/Museum").catch(error=>{loading=undefined;throw error;});
  return loading;
}
export function warmMuseumCode(){
  // Code only. The protected route owns all private data requests.
  void loadMuseum().catch(()=>{});
}
