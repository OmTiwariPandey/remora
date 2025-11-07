"use client";
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

type Settings = {
  highContrast: boolean;
  largeText: boolean;
  caregiver: boolean;
  privacyBlurFaces: boolean;
  recordingConsent: boolean;
  setHighContrast(v: boolean): void;
  setLargeText(v: boolean): void;
  setCaregiver(v: boolean): void;
  setPrivacyBlurFaces(v: boolean): void;
  setRecordingConsent(v: boolean): void;
};

const Ctx = createContext<Settings | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [highContrast, setHighContrast] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem("settings.highContrast") === "1";
  });
  const [largeText, setLargeText] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem("settings.largeText") === "1";
  });
  const [caregiver, setCaregiver] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem("settings.caregiver") === "1";
  });
  const [privacyBlurFaces, setPrivacyBlurFaces] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem("settings.privacyBlurFaces") === "1";
  });
  const [recordingConsent, setRecordingConsent] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem("settings.recordingConsent") === "1";
  });

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.dataset.hc = highContrast ? "1" : "0";
      document.documentElement.dataset.lg = largeText ? "1" : "0";
    }
    if (typeof window !== "undefined") localStorage.setItem("settings.highContrast", highContrast ? "1" : "0");
  }, [highContrast]);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.dataset.lg = largeText ? "1" : "0";
    }
    if (typeof window !== "undefined") localStorage.setItem("settings.largeText", largeText ? "1" : "0");
  }, [largeText]);

  useEffect(() => {
    if (typeof window !== "undefined") localStorage.setItem("settings.caregiver", caregiver ? "1" : "0");
  }, [caregiver]);

  useEffect(() => {
    if (typeof window !== "undefined") localStorage.setItem("settings.privacyBlurFaces", privacyBlurFaces ? "1" : "0");
  }, [privacyBlurFaces]);
  useEffect(() => {
    if (typeof window !== "undefined") localStorage.setItem("settings.recordingConsent", recordingConsent ? "1" : "0");
  }, [recordingConsent]);

  const value = useMemo<Settings>(() => ({ highContrast, largeText, caregiver, privacyBlurFaces, recordingConsent, setHighContrast, setLargeText, setCaregiver, setPrivacyBlurFaces, setRecordingConsent }), [highContrast, largeText, caregiver, privacyBlurFaces, recordingConsent]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSettings() {
  const v = useContext(Ctx);
  if (!v) throw new Error("SettingsProvider missing");
  return v;
}


