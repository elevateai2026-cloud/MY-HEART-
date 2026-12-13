import jwt from "jsonwebtoken";
import { accessEnabled, authenticateClaims, canReadWorld } from "../access/roles.js";

export async function requireAuth(req,res,next){
  const header=req.headers.authorization;
  if(!header?.startsWith("Bearer "))return res.status(401).json({error:"No token provided"});
  let claims;
  try { claims=jwt.verify(header.slice(7),process.env.JWT_SECRET,{algorithms:["HS256"]}); }
  catch {return res.status(401).json({error:"Invalid or expired session"});}
  try{
    const identity=await authenticateClaims(claims);
    if(!identity)return res.status(401).json({error:"Session expired or access suspended"});
    req.identity=identity;
    req.yearId=identity.yearId;
    next();
  } catch {res.status(503).json({error:"Unable to verify Moni access"});}
}
export const requireAdmin=(req,res,next)=>req.identity?.role==="admin"?next():res.status(403).json({error:"Only admins can do this"});
export const requireAdminAccounts=(req,res,next)=>accessEnabled()?requireAdmin(req,res,next):res.status(404).json({error:"User management is not enabled"});
export const requireWorld=(...worlds)=>(req,res,next)=>canReadWorld(req.identity,...worlds)?next():res.status(403).json({error:"You do not have access to this world"});
