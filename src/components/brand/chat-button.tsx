"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

import {
  CHAT_EDGE,
  CHAT_REST_BOTTOM,
  CHAT_SIZE_DESKTOP,
  CHAT_SIZE_MOBILE,
  chatClearance,
  type DockBox,
} from "@/lib/chat-clearance";
import { site } from "@/lib/site";

const useIsoLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;

function readDocks(): DockBox[] {
  return Array.from(document.querySelectorAll<HTMLElement>("[data-kg-dock]")).flatMap((node) => {
    const style = getComputedStyle(node);
    if (style.display === "none" || style.visibility === "hidden") return [];
    const rect = node.getBoundingClientRect();
    return [{ top: rect.top, right: rect.right, bottom: rect.bottom, left: rect.left }];
  });
}

function launcherSize() {
  return window.matchMedia("(min-width: 1024px)").matches ? CHAT_SIZE_DESKTOP : CHAT_SIZE_MOBILE;
}

export function ChatButton() {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  const [bottom, setBottom] = useState(CHAT_REST_BOTTOM);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useIsoLayout(() => {
    let frame = 0;
    const apply = () => {
      const next = chatClearance({
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
        launcherSize: launcherSize(),
        docks: readDocks(),
      });
      setBottom((current) => (current === next ? current : next));
    };
    const schedule = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        apply();
      });
    };
    apply();
    const resize = new ResizeObserver(schedule);
    const watch = () => {
      resize.disconnect();
      for (const node of document.querySelectorAll("[data-kg-dock]")) resize.observe(node);
      schedule();
    };
    watch();
    const mutations = new MutationObserver(watch);
    mutations.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("resize", schedule);
    document.addEventListener("scroll", schedule, { passive: true, capture: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      resize.disconnect();
      mutations.disconnect();
      window.removeEventListener("resize", schedule);
      document.removeEventListener("scroll", schedule, true);
    };
  }, []);

  if (pathname === "/afrekenen" || pathname.startsWith("/afrekenen/")) return null;

  return (
    <div
      data-chat-launcher=""
      className="fixed z-[80] flex flex-col items-end gap-3"
      style={{
        right: `calc(${CHAT_EDGE}px + env(safe-area-inset-right, 0px))`,
        bottom: `calc(${bottom}px + env(safe-area-inset-bottom, 0px))`,
      }}
    >
      {open ? (
        <div
          ref={panelRef}
          role="dialog"
          aria-label="Chat"
          className="w-[min(calc(100vw-2rem),20rem)] border border-kg-lijn bg-white p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="text-[22px] font-bold tracking-[-0.03em]">Hebt u een vraag?</p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="grid size-11 place-items-center text-kg-navy"
              aria-label="Chat sluiten"
            >
              ×
            </button>
          </div>
          <p className="mt-2 font-mono text-[13px] text-kg-text-2">
            Altijd binnen 24 uur bericht. Op werkdagen {site.hours}.
          </p>
          <div className="mt-4 flex flex-col gap-2 text-[15px] font-medium">
            <a href={site.whatsapp} target="_blank" rel="noreferrer">
              WhatsApp
            </a>
            <a href={site.emailHref}>{site.email}</a>
          </div>
        </div>
      ) : null}
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="kg-chat-fab grid size-[64px] place-items-center bg-kg-signal font-mono text-[15px] font-medium leading-none text-kg-navy transition-colors duration-150 lg:size-[72px] lg:text-[16px]"
        aria-expanded={open}
        aria-label={open ? "Chat sluiten" : "Chat openen"}
      >
        {open ? "×" : "Chat"}
      </button>
    </div>
  );
}
