"use client";
import React from "react";

export function OfflineBanner() {
  const [online, setOnline] = React.useState<boolean>(true);
  React.useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  if (online) return null;
  return (
    <div style={{ position: "fixed", top: 0, left: 0, right: 0, background: "#f59e0b", color: "#111", padding: "8px 12px", textAlign: "center", zIndex: 50 }}>
      Offline: some features may be unavailable.
    </div>
  );
}


