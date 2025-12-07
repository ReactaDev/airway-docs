# Supabase Setup Guide

This guide will help you set up Supabase for the Settings page.

## Step 1: Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign up/login
2. Create a new project
3. Wait for the project to finish setting up

## Step 2: Get Your Credentials

1. In your Supabase project, go to **Project Settings** (gear icon)
2. Click on **API** in the sidebar
3. Copy the following:
   - **Project URL** (under "Project URL")
   - **anon/public key** (under "Project API keys" > "anon public")

## Step 3: Create the Database Table

Run this SQL in your Supabase SQL Editor (Tools > SQL Editor):

```sql
-- Create user_settings table
-- Column names use snake_case (will be automatically converted from camelCase in the app)
CREATE TABLE IF NOT EXISTS user_settings (
  id BIGSERIAL PRIMARY KEY,
  user_id TEXT UNIQUE NOT NULL,
  airline_id TEXT,
  email TEXT,
  say_intentions_id TEXT,
  atis_enabled BOOLEAN DEFAULT false,
  discord_pings_enabled BOOLEAN DEFAULT false,
  cdplc_enabled BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index on user_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_user_settings_user_id ON user_settings(user_id);

-- Enable Row Level Security (optional but recommended)
ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;

-- Create policy to allow users to read/write their own settings
-- Adjust this based on your authentication needs
CREATE POLICY "Users can view own settings"
  ON user_settings FOR SELECT
  USING (true);

CREATE POLICY "Users can insert own settings"
  ON user_settings FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Users can update own settings"
  ON user_settings FOR UPDATE
  USING (true);
```

**Note:** The policy above allows all users to read/write all settings. For production, you should implement proper authentication and restrict access based on `user_id`.

## Step 4: Configure Your Credentials

### Option 1: Update Config File (Easiest)

Edit `src/config/supabase.config.js` and replace the placeholder values:

```javascript
export const supabaseConfig = {
  url: "https://your-project.supabase.co",
  anonKey: "your-anon-key-here",
};
```

### Option 2: Use Environment Variables

Create a `.env.local` file in the root directory:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key-here
```

### Option 3: Set via window.ENV (Client-side only)

If you need to set credentials at runtime, you can inject them via HTML:

```html
<script>
  window.ENV = {
    SUPABASE_URL: "https://your-project.supabase.co",
    SUPABASE_ANON_KEY: "your-anon-key-here",
  };
</script>
```

## Step 5: Test It Out

1. Start your Docusaurus dev server: `npm start`
2. Navigate to `/settings`
3. Fill in your settings and click "Save Settings"
4. Refresh the page - your settings should persist!

## Table Schema Reference

The `user_settings` table has the following columns (note: use snake_case for column names):

- `id` - Auto-incrementing primary key
- `user_id` - Unique identifier for each user (stored in localStorage)
- `airline_id` - User's airline ID (e.g., FFT1234) - maps from `airlineId` in settings
- `email` - User's email address
- `say_intentions_id` - SayIntentions ID - maps from `sayIntentionsId` in settings
- `atis_enabled` - Boolean toggle for ATIS - maps from `atisEnabled` in settings
- `discord_pings_enabled` - Boolean toggle for Discord pings - maps from `discordPingsEnabled` in settings
- `cdplc_enabled` - Boolean toggle for CDPLC - maps from `cdplcEnabled` in settings
- `created_at` - Timestamp when record was created
- `updated_at` - Timestamp when record was last updated

**Note:** The code automatically converts between camelCase (used in React) and snake_case (used in the database), so you can use snake_case column names in your database.

## Adding New Settings

To add a new setting:

1. Add it to `src/pages/settingsConfig.js`
2. Add the corresponding column to your Supabase table:

```sql
ALTER TABLE user_settings
ADD COLUMN your_new_setting TEXT; -- or BOOLEAN, INTEGER, etc.
```

That's it! The settings page will automatically pick up the new setting.

## Troubleshooting

### Settings not saving?

1. Check browser console for errors
2. Verify your Supabase credentials are correct
3. Check that the table exists and has the correct columns
4. Verify Row Level Security policies allow your operations

### "Supabase not configured" warning?

Make sure you've updated the credentials in `src/config/supabase.config.js` or set environment variables.

### Column name mismatch?

The code automatically converts between camelCase (React) and snake_case (database):

- `airlineId` → `airline_id`
- `atisEnabled` → `atis_enabled`
- `discordPingsEnabled` → `discord_pings_enabled`

Just make sure your database columns use snake_case and the settings IDs in `settingsConfig.js` use camelCase.
