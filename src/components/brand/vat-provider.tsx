"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

import { setVatMode, type VatMode } from "@/lib/vat-mode";

type VatContextValue = {
  mode: VatMode;
  choose: (mode: VatMode) => void;
};

const VatContext = createContext<VatContextValue>({
  mode: "incl",
  choose: () => {},
});

export function VatProvider({ initial, children }: { initial: VatMode; children: ReactNode }) {
  const [mode, setMode] = useState<VatMode>(initial);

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
