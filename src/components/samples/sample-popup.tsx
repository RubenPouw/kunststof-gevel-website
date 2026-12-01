"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog } from "@base-ui/react/dialog";

import { buttonVariants } from "@/components/ui/button";
import {
  isSamplePopupExcluded,
  markSamplePopupSeen,
  normalizePath,
  planSamplePopup,
  readOrStartSessionClock,
  readSamplePopupSeen,
  type SamplePopupScroll,
} from "@/lib/sample-popup";
import { cn } from "@/lib/utils";

const TILES = [
  {
    src: "/staal/fillout/keralit-kleur-167-mm-21-wit-9016.jpg",
    label: "Wit",
    turn: "-rotate-[6deg]",
  },
  {
    src: "/staal/fillout/keralit-kleur-167-mm-17-vergrijsd-ceder.jpg",
    label: "Vergrijsd ceder",
    turn: "-rotate-[2deg] translate-y-1",
  },
  {
    src: "/staal/fillout/keralit-kleur-190-mm-11-bruin-eiken.jpg",
    label: "Bruin eiken",
    turn: "rotate-[2deg]",
  },
  {
    src: "/staal/fillout/keralit-kleur-167-mm-2-antraciet-7016.jpg",
    label: "Antraciet",
    turn: "rotate-[6deg]",
  },
] as const;

export type SamplePopupClock = {
  now: () => number;
  schedule: (callback: () => void, delayMs: number) => () => void;
};

const browserClock: SamplePopupClock = {
  now: () => Date.now(),
  schedule(callback, delayMs) {
    const id = window.setTimeout(callback, delayMs);
    return () => window.clearTimeout(id);
  },
};

function readScroll(): SamplePopupScroll {
  const root = document.documentElement;
  return {
    scrollTop: window.scrollY || root.scrollTop || 0,
    scrollHeight: Math.max(root.scrollHeight, document.body?.scrollHeight ?? 0),
    viewportHeight: window.innerHeight || root.clientHeight || 0,
  };
}

function pageIsVisible() {
  return document.visibilityState !== "hidden";
}

export function SamplePopupDialog({ onClose }: { onClose: () => void }) {
  return (
    <Dialog.Root
      open
      modal
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop data-sample-popup-backdrop="" className="fixed inset-0 z-[90] bg-kg-navy/40" />
        <Dialog.Popup
          data-sample-popup=""
          aria-modal="true"
          className="fixed z-[91] flex max-h-[min(78vh,520px)] flex-col overflow-y-auto bg-kg-navy text-white shadow-none inset-x-0 bottom-0 sm:inset-x-auto sm:bottom-auto sm:top-1/2 sm:left-1/2 sm:w-[min(480px,calc(100%-48px))] sm:max-h-[min(80vh,520px)] sm:-translate-x-1/2 sm:-translate-y-1/2"
        >
          <div className="h-1.5 shrink-0 bg-kg-signal" aria-hidden />
          <div className="relative px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6 sm:pt-5 sm:pb-6">
            <Dialog.Close
              aria-label="Sluiten"
              className="absolute top-3 right-3 grid size-11 place-items-center border border-kg-kalk bg-transparent p-0 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kg-kalk"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
                <path d="M3 3l10 10M13 3L3 13" fill="none" stroke="currentColor" strokeWidth="3" />
              </svg>
            </Dialog.Close>
            <Dialog.Title className="pr-16 text-[28px] leading-[1.02] font-bold tracking-[-0.03em] text-white sm:text-[34px]">
              Gratis
              <span className="block text-kg-signal">kleurstalen</span>
            </Dialog.Title>
            <Dialog.Description className="mt-3 max-w-[36ch] text-[15px] leading-[1.5] text-kg-kalk">
              Twijfelt u over de kleur? De stalen komen gratis bij u thuis, zonder verplichting.
            </Dialog.Description>
            <ul className="mt-5 flex items-end" aria-label="Kleurstalen">
              {TILES.map((tile, index) => (
                <li
                  key={tile.src}
                  className={cn(
                    "relative h-[92px] w-[64px] shrink-0 overflow-hidden border-[3px] border-white bg-white sm:h-[120px] sm:w-[84px]",
                    index > 0 && "-ml-3 sm:-ml-4",
                    tile.turn,
                  )}
                  style={{ zIndex: index + 1 }}
                >
                  <Image
                    src={tile.src}
                    alt={tile.label}
                    fill
                    sizes="84px"
                    className="object-cover object-[78%_46%]"
                  />
                </li>
              ))}
            </ul>
            <Link
              href="/staalaanvraag"
              className={cn(
                buttonVariants({ variant: "signal", size: "lg" }),
                "mt-6 h-14 min-h-14 w-full px-5 text-[17px] no-underline hover:text-kg-navy hover:no-underline",
              )}
            >
              Vraag gratis stalen aan
            </Link>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function SamplePopupGate({
  pathname,
  clock = browserClock,
}: {
  pathname: string;
  clock?: SamplePopupClock;
}) {
  const path = normalizePath(pathname);
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === path && !isSamplePopupExcluded(path);

  useEffect(() => {
    let startedAt: number;
    try {
      startedAt = readOrStartSessionClock(window.sessionStorage, clock.now());
    } catch {
      startedAt = clock.now();
    }

    let stopped = false;
    let cancelTimer = () => {};

    function removeScroll() {
      window.removeEventListener("scroll", onScroll);
    }

    function show() {
      if (stopped || !pageIsVisible()) return;
      try {
        markSamplePopupSeen(window.localStorage);
      } catch {
        // Privémodus: dit tabblad toont hem alsnog maar één keer.
      }
      stopped = true;
      cancelTimer();
      removeScroll();
      setOpenPath(path);
    }

    function evaluate() {
      if (stopped || !pageIsVisible()) return;
      let seen = false;
      try {
        seen = readSamplePopupSeen(window.localStorage);
      } catch {
        seen = false;
      }
      const plan = planSamplePopup({
        pathname: path,
        seen,
        now: clock.now(),
        startedAt,
        ...readScroll(),
      });
      if (plan.show) show();
    }

    function onScroll() {
      evaluate();
    }

    function onVisible() {
      if (document.visibilityState === "visible") evaluate();
    }

    let seen = false;
    try {
      seen = readSamplePopupSeen(window.localStorage);
    } catch {
      seen = false;
    }
    const initial = planSamplePopup({
      pathname: path,
      seen,
      now: clock.now(),
      startedAt,
      ...readScroll(),
    });

    if (initial.show && pageIsVisible()) {
      show();
      return () => {
        stopped = true;
      };
    }

    if (initial.waitMs != null) {
      cancelTimer = clock.schedule(evaluate, initial.waitMs);
    }
    if (initial.listenScroll) {
      window.addEventListener("scroll", onScroll, { passive: true });
    }
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      stopped = true;
      cancelTimer();
      removeScroll();
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [clock, path]);

  if (!open) return null;
  return <SamplePopupDialog onClose={() => setOpenPath(null)} />;
}

export function SamplePopup() {
  const pathname = usePathname() ?? "/";
  return <SamplePopupGate pathname={pathname} />;
}
