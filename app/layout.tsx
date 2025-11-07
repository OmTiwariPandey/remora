import "./globals.css";

export const metadata = {
  title: "Remora Web",
  description: "Personal story Q&A",
  manifest: "/manifest.webmanifest",
};

import { SettingsProvider } from "./state/SettingsContext";
import { FeatureFlagsProvider } from "./state/FeatureFlagsContext";
import { OfflineBanner } from "./components/OfflineBanner";
import { ContextProvider } from "./state/ContextContext";
import { ReminderDaemon } from "./components/ReminderDaemon";
import { WarmupDaemon } from "./components/WarmupDaemon";
import { PerfMetrics } from "./components/PerfMetrics";
import { WakeWord } from "./components/WakeWord";
import { BackgroundSync } from "./components/BackgroundSync";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "ui-sans-serif, system-ui, -apple-system" }}>
        <FeatureFlagsProvider>
        <SettingsProvider>
        <ContextProvider>
        <div style={{ maxWidth: 900, margin: "0 auto", padding: 16 }}>
          <nav style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16 }}>
            <a href="/" style={{ fontWeight: 700 }}>Remora Web</a>
            <a href="/ingest">Ingest Story</a>
            <a href="/camera">Camera</a>
            <a href="/voice">Voice</a>
            <a href="/settings">Settings</a>
            <a href="/tasks">Tasks</a>
            <a href="/search">Search</a>
            <a href="/debug">Debug</a>
            <a href="/logs">Logs</a>
            <a href="/timeline">Timeline</a>
            <a href="/models">Models</a>
            <a href="/caregiver">Caregiver</a>
            <a href="/fixtures">Fixtures</a>
            <a href="/people">People</a>
            <a href="/slm">SLM</a>
          </nav>
          {children}
        </div>
        {/* Global overlays */}
        <div id="portal-overlays" />
        <OfflineBanner />
        <ReminderDaemon />
        <WarmupDaemon />
        <PerfMetrics />
        <WakeWord />
        <BackgroundSync />
        </ContextProvider>
        </SettingsProvider>
        </FeatureFlagsProvider>
      </body>
    </html>
  );
}


