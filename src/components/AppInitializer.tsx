"use client";

import { useEffect } from "react";

/**
 * Initialize app - calls /api/init to set up schedulers.
 * Safe when server returns 503/HTML (e.g. DB down) - no uncaught JSON parse errors.
 */
export default function AppInitializer() {
  useEffect(() => {
    const initializeApp = async () => {
      try {
        const res = await fetch("/api/init");
        const text = await res.text();
        if (!res.ok) {
          console.warn("[APP INIT] Init returned", res.status, "- app will still work; schedulers may run on first use.");
          return;
        }
        try {
          const data = JSON.parse(text);
          console.log("[APP INIT] ✅ App initialized:", data?.status ?? data);
        } catch {
          // Server returned HTML (e.g. 503 error page) - don't break the app
          console.warn("[APP INIT] Server returned non-JSON (e.g. temporary error). App will continue.");
        }
      } catch (err) {
        console.warn("[APP INIT] Could not reach init endpoint. App will continue.");
      }
    };

    initializeApp();
  }, []);

  return null;
}
