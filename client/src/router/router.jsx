import { createBrowserRouter } from "react-router-dom";

import { yearLoginRoute } from "./YearLogin/router";
import { landingPageRoute } from "./LandingPage/router";
import { universeHomeRoute } from "./UniverseHome/router";

export const router = createBrowserRouter([
  yearLoginRoute,
  landingPageRoute,
  universeHomeRoute,
]);