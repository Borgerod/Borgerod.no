"use client";

import {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
} from "react";
import { usePathname } from "next/navigation";
import modes from "@/data/modes.json";

type Device = "mobile" | "tablet" | "desktop";
const DeviceContext = createContext<Device>("desktop");

function getDevice(): Device {
  if (typeof window === "undefined") return "desktop";
  const ua = navigator.userAgent;
  if (/tablet|ipad|playbook|silk/i.test(ua)) return "tablet";
  if (/mobile|android|iphone|ipod|blackberry|iemobile|opera mini/i.test(ua))
    return "mobile";
  return "desktop";
}

function DeviceProvider({ children }: { children: React.ReactNode }) {
  return (
    <DeviceContext.Provider value={getDevice()}>
      {children}
    </DeviceContext.Provider>
  );
}

export const useDevice = () => useContext(DeviceContext);

function BackgroundProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    document.body.setAttribute(
      "data-page",
      pathname === "/" ? "home" : "other",
    );
  }, [pathname]);

  return <>{children}</>;
}

/*
  Modes: a mode is a full look (profile image now, colours and background later), listed in src/data/modes.json.
    - the website always shows the "active" mode from that file
    - in development the ModeSwitch button can pick another one, remembered in localStorage
    - the picked mode is set on <body data-mode="...">, so globals.css can style each mode
*/
const MODE_KEY = "mode";
const MODE_EVENT = "mode-change";
const isDev = process.env.NODE_ENV === "development";

function subscribeMode(onChange: () => void) {
  window.addEventListener(MODE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(MODE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

const readMode = () =>
  (isDev && localStorage.getItem(MODE_KEY)) || modes.active;

export function setMode(id: string) {
  localStorage.setItem(MODE_KEY, id);
  window.dispatchEvent(new Event(MODE_EVENT));
}

export function useMode() {
  const id = useSyncExternalStore(subscribeMode, readMode, () => modes.active);
  return modes.modes.find((mode) => mode.id === id) ?? modes.modes[0];
}

function ModeProvider({ children }: { children: React.ReactNode }) {
  const mode = useMode();

  useEffect(() => {
    document.body.setAttribute("data-mode", mode.id);
  }, [mode.id]);

  return <>{children}</>;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <DeviceProvider>
      <BackgroundProvider>
        <ModeProvider>{children}</ModeProvider>
      </BackgroundProvider>
    </DeviceProvider>
  );
}
