/**
 * Supabase Configuration
 * 
 * Replace these values with your Supabase project credentials.
 * You can find these in your Supabase project settings:
 * Project Settings > API > Project URL and anon/public key
 * 
 * Option 1: Set values directly here (not recommended for production)
 * Option 2: Use environment variables (recommended)
 * Option 3: Set via window.ENV in your HTML (for client-side only)
 */

export const supabaseConfig = {
  url: process.env.SUPABASE_URL || "YOUR_SUPABASE_URL",
  anonKey: process.env.SUPABASE_ANON_KEY || "YOUR_SUPABASE_ANON_KEY",
};

// If you want to expose these to the client-side, you can set them in docusaurus.config.js
// under the customFields section, or use window.ENV in your HTML



