export const FULL_TOUR=Object.freeze([
  "atrium","origins","places","little","secret","her","art","cinema","timeline","forever",
]);
export const GALLERY_DWELL_MS=6500;

export function beginFullTour(){
  return {title:"Full museum tour",stops:FULL_TOUR,step:0,automatic:true,paused:false};
}

export function nextTourStop(tour){
  const step=tour.step+1;
  return step<tour.stops.length?{...tour,step}:null;
}
