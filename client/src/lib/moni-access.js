import { useOutletContext } from "react-router-dom";
export const worldNames=[
  ["gallery","Gallery"],["moments","Moments Planet"],["parallel-universe","Parallel Universe"],["quiz","Birthday Quest"],
  ["future-plans","Future Orbit"],["timeline","Memory Timeline"],["letters","Letter Vault"],
];
export const useMoniAccess=()=>useOutletContext();

export const chapterNames=[
  ["birthday-2026","Moni’s Birthday 2026"],
  ["valentine-2027","Valentine’s Day 2027"],
  ["birthday-2027","Moni’s Birthday 2027"],
];
export const primaryChapter=chapterNames[0][0];
export const defaultChapters=chapterNames.map(([id])=>id);
