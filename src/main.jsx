import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { DevnetWalletContext } from "./WalletConnector";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <DevnetWalletContext>
      <App />
    </DevnetWalletContext>
  </React.StrictMode>
);
