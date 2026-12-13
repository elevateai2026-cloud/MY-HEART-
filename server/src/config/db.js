import { db, usingSupabase } from "../supabase/config.js";
import { checkStorage } from "../supabase/storage.js";
import mongoose from "mongoose";
import { initAccounts } from "../access/roles.js";

export async function connectDB() {
  try {
    if (process.env.MONI_BACKEND && !["legacy","supabase"].includes(process.env.MONI_BACKEND)) throw new Error("Invalid MONI_BACKEND");
    if (usingSupabase()) {
      await db().query("SELECT snapshot FROM moni_app.bootstrap WHERE singleton=true").then(r=>{
        if(r.rowCount!==1) throw new Error("Moni snapshot not imported");
      });
      await checkStorage();
      await initAccounts();
      console.log("Supabase database and private Storage connected");
      return;
    }
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");
  } catch (error) {
    console.error("Database connection failed:", error.code || error.name);
    process.exit(1);
  }
}