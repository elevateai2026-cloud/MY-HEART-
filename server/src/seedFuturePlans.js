import dotenv from "dotenv";
import mongoose from "mongoose";
import FuturePlan from "./models/FuturePlan.js";

dotenv.config();

const plans = [
  {
    title: "Malta Cafe",
    date: new Date("2026-06-27"),
    mapUrl: "https://maps.app.goo.gl/cuGTjVmV4wGPsTFfA?g_st=ac",
    image: "/future/A.png",
    missionLine: "The first launch point of our future orbit.",
  },
  {
    title: "Celavi Rooftop",
    date: new Date("2026-07-26"),
    mapUrl: "https://maps.app.goo.gl/VpDBheX4e79pnGoz5",
    image: "/future/B.png",
    missionLine: "A rooftop checkpoint above ordinary gravity.",
  },
  {
    title: "Cafe Coffee Day",
    date: new Date("2026-08-02"),
    mapUrl: "https://maps.app.goo.gl/SpkMoQ2M3ykJps7T7?g_st=aw",
    image: "/future/C.png",
    missionLine: "A small coffee stop in a very dramatic universe.",
  },
  {
    title: "Barbeque Nation",
    date: new Date("2026-08-09"),
    mapUrl: "https://maps.app.goo.gl/qLvjypkVYBm37FMc9?g_st=aw",
    image: "/future/D.png",
    missionLine: "Fuel station, but emotionally and with food.",
  },
  {
    title: "Night Market",
    date: new Date("2026-08-12"),
    mapUrl: "https://maps.app.goo.gl/7v25DaC63FHgRGmx8?g_st=ac",
    image: "/future/E.png",
    missionLine: "A recurring portal under market lights.",
    isRecurring: true,
    recurringText: "Every 2nd Wednesday of each month after July",
  },
  {
    title: "Eden Cafe - by Connoisseur",
    date: new Date("2026-08-15"),
    mapUrl: "https://maps.app.goo.gl/GM1rWjoWfRySEN5f8?g_st=aw",
    image: "/future/F.png",
    missionLine: "A garden-like pause in the timeline.",
  },
  {
    title: "Karaabi Cafe",
    date: new Date("2026-08-23"),
    mapUrl: "https://maps.app.goo.gl/3j3TJaW45RkiY6w5A?g_st=aw",
    image: "/future/G.png",
    missionLine: "Another coordinate saved for us.",
  },
  {
    title: "The Roof Park",
    date: new Date("2026-08-30"),
    mapUrl: "https://maps.app.goo.gl/Kqt7QyPxoYteooTZ8?g_st=ac",
    image: "/future/H.png",
    missionLine: "A sky-level memory waiting to happen.",
  },
  {
    title: "El Chico Restaurant",
    date: new Date("2026-09-06"),
    mapUrl: "https://maps.app.goo.gl/2EDnbYYyg5G5F3L88?g_st=ac",
    image: "/future/I.png",
    missionLine: "Final known coordinate of this orbit phase.",
  },
  {
  title: "Night Market",
  date: new Date("2026-09-09"),
  mapUrl: "https://maps.app.goo.gl/7v25DaC63FHgRGmx8?g_st=ac",
  image: "/future/E.png",
  missionLine: "The recurring starlight market returns for another adventure.",
  isRecurring: true,
  recurringText: "Every 2nd Wednesday of each month",
},
{
  title: "Night Market",
  date: new Date("2026-09-16"),
  mapUrl: "https://maps.app.goo.gl/7v25DaC63FHgRGmx8?g_st=ac",
  image: "/future/E.png",
  missionLine: "Another Wednesday, another excuse to wander beneath the lights together.",
  isRecurring: true,
  recurringText: "Every Wednesday after September",
},
{
  title: "Night Market",
  date: new Date("2026-09-23"),
  mapUrl: "https://maps.app.goo.gl/7v25DaC63FHgRGmx8?g_st=ac",
  image: "/future/E.png",
  missionLine: "Some places are worth revisiting because the company changes everything.",
  isRecurring: true,
  recurringText: "Every Wednesday after September",
},
{
  title: "Night Market",
  date: new Date("2026-09-30"),
  mapUrl: "https://maps.app.goo.gl/7v25DaC63FHgRGmx8?g_st=ac",
  image: "/future/E.png",
  missionLine: "The orbit never truly ends. It simply begins another loop.",
  isRecurring: true,
  recurringText: "Every Wednesday after September",
},
];

async function seed() {
  try {
    const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;

    if (!mongoUri) {
      throw new Error("Missing MONGO_URI or MONGODB_URI in environment");
    }

    await mongoose.connect(mongoUri);

    for (const plan of plans) {
     await FuturePlan.updateOne(
  {
    title: plan.title,
    date: plan.date,
  },
  {
    $setOnInsert: plan,
  },
  {
    upsert: true,
  }
);
    }

    console.log("✅ Future plans seeded safely");
    process.exit(0);
  } catch (err) {
    console.error("❌ Future plan seed failed:", err);
    process.exit(1);
  }
}

seed();