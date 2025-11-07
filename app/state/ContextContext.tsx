"use client";
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

export type TemporalContext = { timeOfDay: "morning" | "afternoon" | "evening" | "night"; dayOfWeek: number };
export type LocationContext = { lat?: number; lon?: number; acc?: number };
export type DeviceContext = { online: boolean; battery?: { level: number; charging: boolean } | null; mem?: number; cores?: number };

type AppContext = { temporal: TemporalContext; location: LocationContext; device: DeviceContext };

const Ctx = createContext<AppContext | null>(null);

export function ContextProvider({ children }: { children: React.ReactNode }) {
  const [temporal, setTemporal] = useState<TemporalContext>(() => ({ timeOfDay: "morning", dayOfWeek: new Date().getDay() }));
  const [location, setLocation] = useState<LocationContext>({});
  const [device, setDevice] = useState<DeviceContext>({ online: true });

  useEffect(() => {
    const tick = () => {
      const h = new Date().getHours();
      let tod: TemporalContext["timeOfDay"] = "morning";
      if (h >= 18) tod = "evening"; else if (h >= 12) tod = "afternoon"; else if (h < 6) tod = "night";
      setTemporal({ timeOfDay: tod, dayOfWeek: new Date().getDay() });
    };
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (navigator.geolocation) {
      const watch = navigator.geolocation.watchPosition((p) => {
        setLocation({ lat: p.coords.latitude, lon: p.coords.longitude, acc: p.coords.accuracy });
      }, () => {}, { enableHighAccuracy: false, maximumAge: 60000, timeout: 5000 });
      return () => navigator.geolocation.clearWatch(watch);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    const updateOnline = () => setDevice((d) => ({ ...d, online: navigator.onLine }));
    updateOnline();
    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOnline);
    (navigator as any).getBattery?.().then((b: any) => {
      if (!mounted || !b) return;
      const update = () => setDevice((d) => ({ ...d, battery: { level: b.level, charging: b.charging } }));
      update();
      b.addEventListener("levelchange", update);
      b.addEventListener("chargingchange", update);
    }).catch(() => {});
    setDevice((d) => ({ ...d, mem: (navigator as any).deviceMemory, cores: navigator.hardwareConcurrency }));
    return () => { mounted = false; window.removeEventListener("online", updateOnline); window.removeEventListener("offline", updateOnline); };
  }, []);

  const value = useMemo(() => ({ temporal, location, device }), [temporal, location, device]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppContext() {
  const v = useContext(Ctx);
  if (!v) throw new Error("ContextProvider missing");
  return v;
}


