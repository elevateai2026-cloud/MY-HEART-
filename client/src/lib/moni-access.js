import { useOutletContext } from "react-router-dom";
export const worldNames=[
  ["gallery","Gallery"],["moments","Moments Planet"],["parallel-universe","Parallel Universe"],["quiz","Birthday Quest"],
  ["future-plans","Future Orbit"],["timeline","Memory Timeline"],["letters","Letter Vault"],
];
export const useMoniAccess=()=>useOutletContext();
