import React from "react";
import ReactDOM from "react-dom/client";

import App from "./App.tsx";

import "./style.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <div className="dark text-primary">
      <App />
    </div>
  </React.StrictMode>,
);
