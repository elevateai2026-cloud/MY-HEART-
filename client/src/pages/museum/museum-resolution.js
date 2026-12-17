// Preserve fine edges while still; bound GPU work by actual pixel area rather
// than capping every phone, laptop and Retina screen at the same ratio.
const limits={
  cinematic:{still:2,minimum:1.5,moving:1.2,pixels:4_200_000},
  balanced:{still:1.6,minimum:1.2,moving:1,pixels:2_700_000},
  performance:{still:1.3,minimum:1,moving:.72,pixels:1_400_000},
};
export function museumDpr({quality,width,height,deviceRatio,moving=false}){
  const limit=limits[quality]??limits.balanced;
  return Math.min(Math.max(moving?1:limit.minimum,deviceRatio||1),moving?limit.moving:limit.still,Math.sqrt(limit.pixels/Math.max(1,width*height)));
}
