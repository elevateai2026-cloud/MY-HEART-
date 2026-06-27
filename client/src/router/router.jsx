import { createBrowserRouter } from "react-router-dom";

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
      landingPageRoute,
      universeHomeRoute,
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