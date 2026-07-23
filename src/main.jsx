import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import App from "./App.jsx";
import { AuthProvider } from "./auth/AuthProvider.jsx";
import { CampaignProvider } from "./context/CampaignProvider.jsx";

import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <CampaignProvider>
          <App />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 1800,
              success: {
                duration: 1800,
              },
              error: {
                duration: 2500,
              },
              style: {
                borderRadius: "8px",
                fontWeight: "600",
              },
            }}
          />
        </CampaignProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);



