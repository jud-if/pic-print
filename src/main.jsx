import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Capacitor } from "@capacitor/core";
import { registerSW } from "virtual:pwa-register";
import App from "./App.jsx";
import "./index.css";

// En el APK los archivos ya son locales: el service worker solo se usa en la web.
if (!Capacitor.isNativePlatform()) registerSW({ immediate: true });

createRoot(document.getElementById("root")).render(<StrictMode><App /></StrictMode>);
