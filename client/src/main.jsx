import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";

import "./index.css";
import { router } from "./router/router";
import GlobalMusicPlayer from "./components/GlobalMusicPlayer";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <GlobalMusicPlayer />
    <RouterProvider router={router} />
  </StrictMode>
);