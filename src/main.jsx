// src/main.jsx
import React from "react";
import ReactDOM from "react-dom/client";
import ErrorBoundary from "./ErrorBoundary"; // if you don’t have it yet, I can paste it again
import App from "./App.jsx";
import "./index.css";

console.log("[main] boot OK");

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
