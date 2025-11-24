import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";
import { setToken } from './api';

// set token from localStorage on startup if present
const existing = localStorage.getItem('dt_token');
if (existing) setToken(existing);

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
