import { lazy,Suspense } from "react";
import { createBrowserRouter } from "react-router-dom";
import { loadValentine } from "../lib/valentine-preload";
import ChapterPicker from "../pages/ChapterPicker";
import ProtectedRoute from "../components/ProtectedRoute";
import { yearLoginRoute } from "./YearLogin/router";
import { landingPageRoute } from "./LandingPage/router";
import { universeHomeRoute } from "./UniverseHome/router";

const worldLoading = <main className="grid min-h-screen place-items-center bg-[#100719] text-[#ffe2ba]" aria-busy="true" aria-live="polite">
    <span className="rounded-full border border-[#a16a5a] bg-[#24102e] px-5 py-2.5 text-sm tracking-wide">Opening your world…</span>
  </main>;

// Render lazily inside ProtectedRoute, so other worlds' code/media is not
// loaded on the sign-in screen or by navigating to a restricted world.
function world(path,load){
  const Page=lazy(load);
  return {path:`/year/:slug/${path}`,element:<Suspense fallback={worldLoading}><Page/></Suspense>};
}

function adminUsers(){
  const Page=lazy(()=>import("../pages/AdminUsers"));
  return <Suspense fallback={worldLoading}><Page/></Suspense>;
}

function valentine(){
  const Page=lazy(loadValentine);
  return <Suspense fallback={worldLoading}><Page/></Suspense>;
}

function museum(){
  const Page=lazy(()=>import("../pages/museum/Museum"));
  return <Suspense fallback={worldLoading}><Page/></Suspense>;
}

export const router=createBrowserRouter([
  yearLoginRoute,
  {
    element:<ProtectedRoute/>,
    children:[
      {path:"/chapters",element:<ChapterPicker/>},
      {path:"/valentine-2027",element:valentine()},
      {path:"/memory-museum",element:museum()},
      landingPageRoute,
      universeHomeRoute,
      {path:"/year/:slug/users",element:adminUsers()},
      world("gallery",()=>import("../pages/ConstellationGallery")),
      world("timeline",()=>import("../pages/MemoryTimeline")),
      world("quiz",()=>import("../pages/BirthdayQuest")),
      world("letters",()=>import("../pages/LetterVault")),
      world("moments",()=>import("../pages/MomentsPlanet")),
      world("final",()=>import("../pages/FinalSurprise")),
      world("parallel-universe",()=>import("../pages/ParallelUniverse")),
      world("future-plans",()=>import("../pages/FutureOrbit")),
    ],
  },
]);
