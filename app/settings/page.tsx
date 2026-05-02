"use client";

import { useState, useEffect, useCallback, FormEvent } from "react";
import { UserSettings } from "@/lib/types";

export default function SettingsPage() {
  const [settings, setSettings] = useState<UserSettings>({
    displayName: "",
    bio: "",
    location: "",
    website: "",
    headerUrl: "",
    avatarUrl: "",
  });
  const [originalSettings, setOriginalSettings] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const fetchSettings = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/settings");
      if (!res.ok) throw new Error("Failed to load settings");
      const data: UserSettings = await res.json();
      setSettings(data);
      setOriginalSettings(data);
      setError("");
    } catch (err) {
      setError("Failed to load settings. Make sure the dev server is running.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const handleChange = (field: keyof UserSettings, value: string) => {
    setSettings((prev) => ({ ...prev, [field]: value }));
    setFeedback(null);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;

    setSaving(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: settings.displayName,
          bio: settings.bio,
          location: settings.location,
          website: settings.website,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to save settings");
      }

      const updated: UserSettings = await res.json();
      setSettings(updated);
      setOriginalSettings(updated);
      setFeedback({ type: "success", message: "Settings saved successfully!" });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Something went wrong",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (originalSettings) {
      setSettings({ ...originalSettings });
    }
    setFeedback(null);
  };

  if (loading) {
    return (
      <>
        <div className="sticky top-0 z-10 bg-black/80 backdrop-blur-sm border-b border-zinc-800">
          <div className="px-4 py-3">
            <h1 className="text-xl font-bold text-white">Settings</h1>
          </div>
        </div>
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <div className="sticky top-0 z-10 bg-black/80 backdrop-blur-sm border-b border-zinc-800">
          <div className="px-4 py-3">
            <h1 className="text-xl font-bold text-white">Settings</h1>
          </div>
        </div>
        <div className="flex items-center justify-center py-20">
          <p className="text-zinc-500">{error}</p>
        </div>
      </>
    );
  }

  return (
    <>
      {/* Sticky header */}
      <div className="sticky top-0 z-10 bg-black/80 backdrop-blur-sm border-b border-zinc-800">
        <div className="px-4 py-3">
          <h1 className="text-xl font-bold text-white">Settings</h1>
        </div>
      </div>

      {/* Settings form */}
      <div className="px-4 py-4">
        {/* Avatar */}
        <div className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 rounded-full bg-zinc-700 overflow-hidden">
            <img
              src={settings.avatarUrl}
              alt="Avatar"
              className="w-full h-full object-cover"
            />
          </div>
          <button
            type="button"
            className="px-4 py-1.5 border border-zinc-700 text-white text-[15px] font-bold rounded-full hover:bg-zinc-900 transition-colors"
          >
            Change photo
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          {/* Display Name */}
          <div>
            <label className="block text-[13px] font-bold text-zinc-500 mb-1.5 uppercase tracking-wide">
              Display name
            </label>
            <input
              type="text"
              value={settings.displayName}
              onChange={(e) => handleChange("displayName", e.target.value)}
              className="w-full bg-zinc-900 text-white text-[15px] px-3 py-2.5 rounded-md border border-zinc-700 outline-none focus:border-sky-500 transition-colors"
            />
          </div>

          {/* Bio */}
          <div>
            <label className="block text-[13px] font-bold text-zinc-500 mb-1.5 uppercase tracking-wide">
              Bio
            </label>
            <textarea
              value={settings.bio}
              onChange={(e) => handleChange("bio", e.target.value)}
              rows={4}
              className="w-full bg-zinc-900 text-white text-[15px] px-3 py-2.5 rounded-md border border-zinc-700 outline-none focus:border-sky-500 transition-colors resize-none"
            />
          </div>

          {/* Location */}
          <div>
            <label className="block text-[13px] font-bold text-zinc-500 mb-1.5 uppercase tracking-wide">
              Location
            </label>
            <input
              type="text"
              value={settings.location}
              onChange={(e) => handleChange("location", e.target.value)}
              className="w-full bg-zinc-900 text-white text-[15px] px-3 py-2.5 rounded-md border border-zinc-700 outline-none focus:border-sky-500 transition-colors"
            />
          </div>

          {/* Website */}
          <div>
            <label className="block text-[13px] font-bold text-zinc-500 mb-1.5 uppercase tracking-wide">
              Website
            </label>
            <input
              type="text"
              value={settings.website}
              onChange={(e) => handleChange("website", e.target.value)}
              className="w-full bg-zinc-900 text-white text-[15px] px-3 py-2.5 rounded-md border border-zinc-700 outline-none focus:border-sky-500 transition-colors"
            />
          </div>

          {/* Feedback */}
          {feedback && (
            <div
              className={`px-4 py-3 rounded-md text-[15px] ${
                feedback.type === "success"
                  ? "bg-green-900/50 text-green-400 border border-green-800"
                  : "bg-red-900/50 text-red-400 border border-red-800"
              }`}
            >
              {feedback.message}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 px-5 py-2.5 bg-sky-500 hover:bg-sky-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-[15px] rounded-full transition-colors"
            >
              {saving ? "Saving..." : "Save"}
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="px-5 py-2.5 border border-zinc-700 text-white font-bold text-[15px] rounded-full hover:bg-zinc-900 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
