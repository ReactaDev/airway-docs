import React, { useState, useEffect } from "react";
import Layout from "@theme/Layout";
import Heading from "@theme/Heading";
import styles from "./settings.module.css";
import { settingsConfig } from "./settingsConfig";
import { loadSettings, saveSettings } from "@site/src/utils/supabaseClient";

// Reusable Text Input Component
function TextInput({
  id,
  label,
  value,
  onChange,
  placeholder,
  required = false,
}) {
  return (
    <div className={styles.inputGroup}>
      <label htmlFor={id} className={styles.label}>
        {label}
        {required && <span className={styles.required}>*</span>}
      </label>
      <input
        type="text"
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={styles.textInput}
        required={required}
      />
    </div>
  );
}

// Reusable Toggle Component
function Toggle({ id, label, value, onChange, description }) {
  return (
    <div className={styles.toggleGroup}>
      <div className={styles.toggleHeader}>
        <label htmlFor={id} className={styles.toggleLabel}>
          {label}
        </label>
        <div className={styles.toggleSwitch}>
          <input
            type="checkbox"
            id={id}
            checked={value}
            onChange={(e) => onChange(e.target.checked)}
            className={styles.toggleInput}
          />
          <span className={styles.toggleSlider}></span>
        </div>
      </div>
      {description && <p className={styles.toggleDescription}>{description}</p>}
    </div>
  );
}

export default function Settings() {
  // Initialize state from config
  const [settings, setSettings] = useState(() => {
    const initialState = {};
    settingsConfig.forEach((setting) => {
      // Preserve boolean values (false) for toggles, use empty string for text inputs
      if (setting.type === "toggle") {
        initialState[setting.id] = setting.defaultValue ?? false;
      } else {
        initialState[setting.id] = setting.defaultValue ?? "";
      }
    });
    return initialState;
  });

  const [isLoading, setIsLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);

  // Load settings from Supabase on mount
  useEffect(() => {
    loadSettingsFromDB();
  }, []);

  const loadSettingsFromDB = async () => {
    try {
      setIsLoading(true);
      const savedSettings = await loadSettings();

      if (savedSettings && Object.keys(savedSettings).length > 0) {
        // Merge saved settings with defaults
        const mergedSettings = {};
        settingsConfig.forEach((setting) => {
          if (setting.type === "toggle") {
            mergedSettings[setting.id] =
              savedSettings[setting.id] ?? setting.defaultValue ?? false;
          } else {
            mergedSettings[setting.id] =
              savedSettings[setting.id] ?? setting.defaultValue ?? "";
          }
        });
        setSettings(mergedSettings);
      }
    } catch (error) {
      console.error("Error loading settings:", error);
      // Don't show error to user on initial load - just use defaults
    } finally {
      setIsLoading(false);
    }
  };

  const handleSettingChange = (id, value) => {
    setSettings((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  const handleSave = async () => {
    try {
      setIsLoading(true);
      setSaveStatus(null);

      await saveSettings(settings);

      setSaveStatus({
        type: "success",
        message: "Settings saved successfully!",
      });
      setTimeout(() => setSaveStatus(null), 3000);
    } catch (error) {
      console.error("Error saving settings:", error);
      setSaveStatus({
        type: "error",
        message: error.message || "Failed to save settings. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Group settings by category
  const textInputs = settingsConfig.filter((s) => s.type === "text");
  const toggles = settingsConfig.filter((s) => s.type === "toggle");

  return (
    <Layout title="Settings" description="Manage your preferences and settings">
      <div className={styles.settingsContainer}>
        <div className={styles.settingsContent}>
          <Heading as="h1" className={styles.title}>
            Settings
          </Heading>
          <p className={styles.subtitle}>
            Manage your preferences and account settings
          </p>

          {isLoading && !settings && (
            <div className={styles.loading}>Loading settings...</div>
          )}

          <div className={styles.settingsForm}>
            {/* Text Inputs Section */}
            {textInputs.length > 0 && (
              <section className={styles.settingsSection}>
                <Heading as="h2" className={styles.sectionTitle}>
                  Account Information
                </Heading>
                <div className={styles.inputsContainer}>
                  {textInputs.map((setting) => (
                    <TextInput
                      key={setting.id}
                      id={setting.id}
                      label={setting.label}
                      value={settings[setting.id] || ""}
                      onChange={(value) =>
                        handleSettingChange(setting.id, value)
                      }
                      placeholder={setting.placeholder}
                      required={setting.required}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Toggles Section */}
            {toggles.length > 0 && (
              <section className={styles.settingsSection}>
                <Heading as="h2" className={styles.sectionTitle}>
                  Preferences
                </Heading>
                <div className={styles.togglesContainer}>
                  {toggles.map((setting) => (
                    <Toggle
                      key={setting.id}
                      id={setting.id}
                      label={setting.label}
                      value={settings[setting.id] ?? false}
                      onChange={(value) =>
                        handleSettingChange(setting.id, value)
                      }
                      description={setting.description}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Save Button */}
            <div className={styles.actions}>
              <button
                onClick={handleSave}
                disabled={isLoading}
                className={styles.saveButton}
              >
                {isLoading ? "Saving..." : "Save Settings"}
              </button>
              {saveStatus && (
                <div
                  className={`${styles.statusMessage} ${
                    saveStatus.type === "success"
                      ? styles.statusSuccess
                      : styles.statusError
                  }`}
                >
                  {saveStatus.message}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
