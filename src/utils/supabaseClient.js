import { createClient } from "@supabase/supabase-js";
import { supabaseConfig } from "@site/src/config/supabase.config";

/**
 * Supabase Client Configuration
 *
 * To configure:
 * 1. Get your Supabase URL and anon key from your project settings
 *    (Project Settings > API > Project URL and anon/public key)
 * 2. Update src/config/supabase.config.js with your credentials
 * 3. Or set environment variables: SUPABASE_URL and SUPABASE_ANON_KEY
 */

// Get credentials from config file, environment variables, or window.ENV
const SUPABASE_URL =
  typeof window !== "undefined" && window.ENV?.SUPABASE_URL
    ? window.ENV.SUPABASE_URL
    : supabaseConfig.url || process.env.SUPABASE_URL || "YOUR_SUPABASE_URL";

const SUPABASE_ANON_KEY =
  typeof window !== "undefined" && window.ENV?.SUPABASE_ANON_KEY
    ? window.ENV.SUPABASE_ANON_KEY
    : supabaseConfig.anonKey || process.env.SUPABASE_ANON_KEY || "YOUR_SUPABASE_ANON_KEY";

// Create Supabase client
let supabase = null;

if (SUPABASE_URL && SUPABASE_URL !== "YOUR_SUPABASE_URL" && SUPABASE_ANON_KEY && SUPABASE_ANON_KEY !== "YOUR_SUPABASE_ANON_KEY") {
  supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
} else {
  console.warn(
    "Supabase credentials not configured. Please set SUPABASE_URL and SUPABASE_ANON_KEY."
  );
}

/**
 * Convert camelCase to snake_case
 * Example: airlineId -> airline_id, atisEnabled -> atis_enabled
 */
function camelToSnake(str) {
  return str.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
}

/**
 * Convert snake_case to camelCase
 * Example: airline_id -> airlineId, atis_enabled -> atisEnabled
 */
function snakeToCamel(str) {
  return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
}

/**
 * Convert object keys from camelCase to snake_case
 */
function keysToSnakeCase(obj) {
  const result = {};
  for (const [key, value] of Object.entries(obj)) {
    result[camelToSnake(key)] = value;
  }
  return result;
}

/**
 * Convert object keys from snake_case to camelCase
 */
function keysToCamelCase(obj) {
  const result = {};
  for (const [key, value] of Object.entries(obj)) {
    result[snakeToCamel(key)] = value;
  }
  return result;
}

/**
 * Get or create a user identifier
 * Uses localStorage to persist user ID across sessions
 * You can replace this with your own authentication system
 */
export function getUserId() {
  if (typeof window === "undefined") return null;
  
  let userId = localStorage.getItem("settings_user_id");
  
  if (!userId) {
    // Generate a simple user ID (you can replace this with your auth system)
    userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem("settings_user_id", userId);
  }
  
  return userId;
}

/**
 * Load user settings from Supabase
 * @param {string} userId - The user's unique identifier (optional, will use getUserId if not provided)
 * @returns {Promise<Object>} User settings object
 */
export async function loadSettings(userId = null) {
  if (!supabase) {
    console.warn("Supabase not configured. Returning empty settings.");
    return {};
  }

  try {
    const user = userId || getUserId();
    if (!user) {
      console.warn("No user ID available. Returning empty settings.");
      return {};
    }

    const { data, error } = await supabase
      .from("user_settings")
      .select("*")
      .eq("user_id", user)
      .single();

    if (error) {
      // If the row doesn't exist, that's okay - return empty object
      if (error.code === "PGRST116") {
        return {};
      }
      throw error;
    }

    // Remove user_id and other metadata, return only settings
    const { user_id, id, created_at, updated_at, ...settings } = data || {};
    
    // Convert snake_case keys to camelCase for React
    return keysToCamelCase(settings || {});
  } catch (error) {
    console.error("Error loading settings:", error);
    throw error;
  }
}

/**
 * Save user settings to Supabase
 * @param {Object} settings - Settings object to save (will merge with existing)
 * @param {string} userId - The user's unique identifier (optional, will use getUserId if not provided)
 * @returns {Promise<void>}
 */
export async function saveSettings(settings, userId = null) {
  if (!supabase) {
    console.warn("Supabase not configured. Settings not saved.");
    throw new Error("Supabase not configured");
  }

  try {
    const user = userId || getUserId();
    if (!user) {
      throw new Error("No user ID available");
    }

    // Convert camelCase keys to snake_case for database
    const dbSettings = keysToSnakeCase(settings);
    
    const { error } = await supabase
      .from("user_settings")
      .upsert(
        {
          user_id: user,
          ...dbSettings,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: "user_id",
        }
      );

    if (error) throw error;
  } catch (error) {
    console.error("Error saving settings:", error);
    throw error;
  }
}

/**
 * Initialize Supabase client with custom credentials
 * Useful if you want to set credentials at runtime
 */
export function initSupabase(url, anonKey) {
  if (url && anonKey) {
    supabase = createClient(url, anonKey);
    return true;
  }
  return false;
}

export { supabase };
