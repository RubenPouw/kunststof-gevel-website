"use client";

import { createContext, useContext, useLayoutEffect, useState, type ReactNode } from "react";

import { resolveVatMode, setVatMode, VAT_COOKIE, VAT_STORAGE, type VatMode } from "@/lib/vat-mode";

type VatContextValue = {
  mode: VatMode;
  choose: (mode: VatMode) => void;
};

const VatContext = createContext<VatContextValue>({
  mode: "incl",
  choose: () => {},
});

function storedVatMode() {
  try {
    return globalThis.localStorage?.getItem(VAT_STORAGE) ?? null;
  } catch {
    return null;
  }
}

function cookieHasVatMode() {
  return new RegExp(`(?:^|;\\s*)${VAT_COOKIE}=(incl|excl)(?:;|$)`).test(document.cookie);
}

/** Default is particulier. The real choice is read on the client, before paint. */
export function VatProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<VatMode>("incl");

  useLayoutEffect(() => {
    const stored = storedVatMode();
    const next = resolveVatMode(document.cookie, stored);
    document.documentElement.dataset.btw = next;
    setMode(next);
    if (!cookieHasVatMode() && stored === next) setVatMode(next);
  }, []);

  function choose(next: VatMode) {
    setVatMode(next);
    setMode(next);
  }

  return <VatContext.Provider value={{ mode, choose }}>{children}</VatContext.Provider>;
}

export function useVatMode() {
  return useContext(VatContext).mode;
}

export function useVatChoose() {
  return useContext(VatContext).choose;
}
