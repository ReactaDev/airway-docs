/**
 * Settings Configuration
 *
 * This file defines all settings in a modular way.
 * To add a new setting, simply add a new object to the array below.
 *
 * Setting types:
 * - 'text': Text input field
 * - 'toggle': Boolean toggle switch
 */

export const settingsConfig = [
  // Text Input Settings
  {
    id: "airlineId",
    type: "text",
    label: "Airline ID",
    placeholder: "e.g., FFT1234",
    required: true,
    defaultValue: "",
  },
  {
    id: "email",
    type: "text",
    label: "Email",
    placeholder: "your.email@example.com",
    required: true,
    defaultValue: "",
  },
  {
    id: "sayIntentionsId",
    type: "text",
    label: "SayIntentions ID",
    placeholder: "Enter your SayIntentions ID",
    required: false,
    defaultValue: "",
  },

  // Toggle Settings
  {
    id: "atisEnabled",
    type: "toggle",
    label: "ATIS",
    description: "Enable or disable ATIS notifications",
    defaultValue: false,
  },
  {
    id: "discordPingsEnabled",
    type: "toggle",
    label: "Discord Pings",
    description: "Enable or disable Discord ping notifications",
    defaultValue: false,
  },
  {
    id: "cdplcEnabled",
    type: "toggle",
    label: "CDPLC",
    description: "Enable or disable CDPLC functionality",
    defaultValue: false,
  },
];
