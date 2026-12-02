import {
  isTheme,
  resolveTheme,
  THEME_STORAGE_KEY,
  type Theme,
} from "@paperaid/ui-tokens";
import { useCallback, useEffect, useSyncExternalStore } from "react";

function applyTheme(theme: Theme) {
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.dataset.theme = resolveTheme(theme, prefersDark);
}

function getStoredTheme(): Theme {
  const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
  return isTheme(stored) ? stored : "system";
}

function getServerTheme(): Theme {
  return "system";
}

// The "storage" event only fires in OTHER tabs, not the one that made the
// change, so setTheme() below dispatches it manually here too.
function subscribeToStoredTheme(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

// Lets a component know once it has hydrated on the client, without a
// setState call inside an effect: the lint rule flags that pattern because
// it can cause cascading renders. useSyncExternalStore's own server/client
// snapshot switch does the same job React's way.
function useHasMounted() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

export function useTheme() {
  const theme = useSyncExternalStore(
    subscribeToStoredTheme,
    getStoredTheme,
    getServerTheme,
  );
  const mounted = useHasMounted();

  // The no-flash script already applied the right theme to the DOM before
  // this runs on first render; this keeps it in sync on later changes and
  // on system-preference changes while "system" is selected.
  useEffect(() => {
    applyTheme(theme);

    if (theme !== "system") return;

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyTheme("system");
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [theme]);

  const setTheme = useCallback((next: Theme) => {
    window.localStorage.setItem(THEME_STORAGE_KEY, next);
    window.dispatchEvent(new StorageEvent("storage"));
  }, []);

  return { theme, setTheme, mounted };
}
