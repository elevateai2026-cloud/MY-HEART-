import dotenv from "dotenv";
import bcrypt from "bcrypt";
import { connectDB } from "./config/db.js";
import { BirthdayYear } from "./models/BirthdayYear.js";

dotenv.config();

async function seed() {
  await connectDB();

  const passwordHash = await bcrypt.hash(process.env.MONI_SECRET_CODE, 12);

  await BirthdayYear.findOneAndUpdate(
    { yearId: process.env.MONI_YEAR_ID },
    {
      yearId: process.env.MONI_YEAR_ID,
      yearSlug: process.env.MONI_YEAR_ID,
      year: 2026,
      title: "MoniVerse 2026",
      passwordHash,
      theme: "cosmic-pink",
      isActive: true,
    },
    { upsert: true, returnDocument: "after" }
  );

  console.log("MoniVerse year seeded");
  process.exit(0);
}

seed();