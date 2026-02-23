/**
 * This file initializes the profit scheduler when the application starts
 * Call this in your server entry point or root layout
 */

import { initializeProfitScheduler } from "@/lib/profitScheduler";

// Flag to track if already initialized
let initialized = false;

export function initializeSchedulers() {
  if (initialized) {
    console.log("⚠️ Schedulers already initialized");
    return;
  }

  try {
    console.log("🚀 Initializing application schedulers...");
    
    // Initialize profit scheduler
    initializeProfitScheduler();
    
    initialized = true;
    console.log("✅ All schedulers initialized successfully");
  } catch (error) {
    console.error("❌ Failed to initialize schedulers:", error);
  }
}

// Auto-initialize on module load (optional)
// Uncomment if you want automatic initialization
// initializeSchedulers();
