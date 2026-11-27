import { ClerkProvider } from "@clerk/react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!PUBLISHABLE_KEY) {
  throw new Error("Missing Publishable Key. Please check VITE_CLERK_PUBLISHABLE_KEY in .env");
}

// Synchronously sync initial theme on boot to avoid any white/dark theme flash
try {
  const storedTheme = localStorage.getItem("theme");
  const isDark =
    storedTheme === "dark" ||
    (!storedTheme && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
  if (isDark) {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }
} catch (e) {
  // Ignore in SSR/restricted environments
}

createRoot(document.getElementById("root")!).render(
  <ClerkProvider
    publishableKey={PUBLISHABLE_KEY}
    afterSignOutUrl="/"
    appearance={{
      variables: {
        colorPrimary: "hsl(221, 83%, 53%)",
        borderRadius: "0.75rem",
        fontFamily: "'Plus Jakarta Sans', sans-serif",
      },
    }}
  >
    <App />
  </ClerkProvider>
);
