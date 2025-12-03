import React from "react";
import ReactDOM from "react-dom/client";
import { Providers } from "./providers";

import "@/app/styles/main.scss";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <Providers />
  </React.StrictMode>
);
