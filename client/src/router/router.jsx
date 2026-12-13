import { createBrowserRouter } from "react-router-dom";

import ChapterPicker from "../pages/ChapterPicker";
import AdminUsers from "../pages/AdminUsers";
import ProtectedRoute from "../components/ProtectedRoute";

import { yearLoginRoute } from "./YearLogin/router";
import { landingPageRoute } from "./LandingPage/router";
import { universeHomeRoute } from "./UniverseHome/router";
import { constellationGalleryRoute } from "./ConstellationGallery/router";
import { memoryTimelineRoute } from "./MemoryTimeline/router";
import { birthdayQuestRoute } from "./BirthdayQuest/router";
import { letterVaultRoute } from "./LetterVault/router";
import { momentsPlanetRoute } from "./MomentsPlanet/router";
import { finalSurpriseRoute } from "./FinalSurprise/router";
import { parallelUniverseRoute } from "./ParallelUniverse/router";
import { futureOrbitRoute } from "./FutureOrbit/router";

export const router = createBrowserRouter([
  yearLoginRoute,

  {
    element: <ProtectedRoute />,
    children: [
      {path:"/chapters",element:<ChapterPicker/>},
      landingPageRoute,
      universeHomeRoute,
      { path:"/year/:slug/users", element:<AdminUsers/> },
      constellationGalleryRoute,
      memoryTimelineRoute,
      birthdayQuestRoute,
      letterVaultRoute,
      momentsPlanetRoute,
      finalSurpriseRoute,
      parallelUniverseRoute,
      futureOrbitRoute,
    ],
  },
]);