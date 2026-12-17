// Keep the curtain, petal finale, and garden handoff on the same clock.
export const sealPlaybackRate=.75;
export const sealGreetingAt=6.49;
export const sealGreetingHoldMs=3000;
export const sealGreetingLeavesAt=sealGreetingAt+sealGreetingHoldMs*sealPlaybackRate/1000;
export const sealEndsAt=Math.round((sealGreetingLeavesAt+.60)*1000/sealPlaybackRate);
export const sealGardenAt=Math.round((sealGreetingLeavesAt+.12)*1000/sealPlaybackRate);
