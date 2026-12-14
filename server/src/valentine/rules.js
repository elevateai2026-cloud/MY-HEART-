export const chapter = "valentine-2027";
export const memorySlots = ["noticed","missed","knew"];
export const giftDays = [7,8,9,10,11,12,13];
export const dateChoices = ["dinner","mall","paint"];
const opens = day => Date.parse(`2027-02-${String(day).padStart(2,"0")}T00:00:00+05:30`);
export const releaseTime = opens(7);
export const finaleTime = opens(14);
export const inChapter = (identity, recipient) => identity?.role==="admin" ||
  Boolean(recipient && identity?.role==="member" && identity.memberId===recipient && identity.chapters?.includes(chapter));
export const mayOpen = (now, preview=false) => preview || now>=releaseTime;
export const visibleSlot = (slot, now, preview=false) => {
  if(memorySlots.includes(slot))return mayOpen(now,preview);
  if(slot==="date")return preview || now>=finaleTime;
  return giftDays.includes(Number(slot)) && String(Number(slot))===slot && (preview || now>=opens(Number(slot)));
};
