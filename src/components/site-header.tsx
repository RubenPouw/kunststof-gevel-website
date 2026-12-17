"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, useEffect, useId, useRef, useState, type AriaAttributes, type KeyboardEvent as ReactKeyboardEvent, type ReactNode, type Ref } from "react";

import { Logo } from "@/components/brand/logo";
import { VatSwitch } from "@/components/brand/vat-switch";
import { useAccount } from "@/lib/account";
import { useCart } from "@/lib/cart";
import { SAMPLE_LIMIT, useSamples } from "@/lib/samples";
import { activeNavHref, isShopNavActive, kozijnNav, productNav, shopNav, site } from "@/lib/site";
import { cn } from "@/lib/utils";

function Control({
  href,
  controlRef,
  className,
  children,
  onClick,
  onKeyDown,
  ...aria
}: {
  href?: string;
  controlRef: { current: HTMLButtonElement | HTMLAnchorElement | null };
  className: string;
  children: ReactNode;
  onClick: () => void;
  onKeyDown: (event: ReactKeyboardEvent) => void;
} & AriaAttributes) {
  if (href) {
    return (
      <Link
        href={href}
        ref={controlRef as Ref<HTMLAnchorElement>}
        className={className}
        onClick={onClick}
        onKeyDown={onKeyDown}
        {...aria}
      >
        {children}
      </Link>
    );
  }
  return (
    <button
      ref={controlRef as Ref<HTMLButtonElement>}
      type="button"
      className={className}
      onClick={onClick}
      onKeyDown={onKeyDown}
      {...aria}
    >
      {children}
    </button>
  );
}

function SubMarker() {
  return <span aria-hidden className="mr-2.5 h-3.5 w-0.5 shrink-0 bg-current" />;
}

function submenuLinkClass(nested: boolean | undefined, active: boolean, tone: "light" | "dark") {
  return cn(
    "flex min-h-11 items-center font-medium no-underline hover:bg-kg-signal hover:text-kg-navy hover:no-underline",
    tone === "light" ? "text-kg-navy" : "text-kg-kalk",
    nested ? "pl-8 pr-3 text-[13px]" : tone === "light" ? "px-3 text-[15px]" : "px-2 text-[15px]",
    active && "bg-kg-signal text-kg-navy",
  );
}

function NavMenu({
  label,
  items,
  pathname,
  href,
  precise = false,
}: {
  label: string;
  items: readonly { href: string; label: string; nested?: boolean }[];
  pathname: string;
  href?: string;
  precise?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const pinned = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const menuId = useId();
  const preciseHref = precise ? activeNavHref(pathname, items) : null;
  const active = precise ? preciseHref !== null : items.some((item) => isShopNavActive(pathname, item.href));

  function close() {
    pinned.current = false;
    setOpen(false);
  }

  function claim() {
    window.dispatchEvent(new CustomEvent("kg-nav", { detail: label }));
    setOpen(true);
  }

  useEffect(() => {
    function onOther(event: Event) {
      if ((event as CustomEvent<string>).detail !== label) close();
    }
    window.addEventListener("kg-nav", onOther);
    return () => window.removeEventListener("kg-nav", onOther);
  }, [label]);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        close();
        buttonRef.current?.focus();
      }
    }
    function onPointer(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) close();
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className="relative"
      onMouseEnter={() => claim()}
      onMouseLeave={() => {
        if (!pinned.current) setOpen(false);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) close();
      }}
    >
      <Control
        href={href}
        controlRef={buttonRef}
        className={cn(
          "px-1.5 py-2 text-kg-kalk no-underline transition-colors duration-150 hover:bg-kg-signal hover:text-kg-navy hover:no-underline focus-visible:outline-[var(--kg-kalk)] xl:px-2",
          (open || active || (href && isShopNavActive(pathname, href))) &&
            "bg-kg-signal text-kg-navy hover:bg-kg-signal hover:text-kg-navy",
        )}
        aria-expanded={open}
        aria-haspopup="true"
        aria-controls={menuId}
        onClick={() => {
          if (href) return;
          const next = !open;
          pinned.current = next;
          if (next) claim();
          else setOpen(false);
        }}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown") return;
          event.preventDefault();
          pinned.current = true;
          claim();
          requestAnimationFrame(() => {
            rootRef.current?.querySelector<HTMLAnchorElement>(`#${CSS.escape(menuId)} a`)?.focus();
          });
        }}
      >
        {label}
      </Control>
      {open ? (
        <ul id={menuId} aria-label={label} className="absolute left-0 top-full z-30 min-w-56 border border-kg-navy bg-white py-1">
          {items.map((item) => {
            const itemActive = precise ? item.href === preciseHref : isShopNavActive(pathname, item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={submenuLinkClass(item.nested, itemActive, "light")}
                  aria-current={itemActive ? "page" : undefined}
                  onClick={() => close()}
                >
                  {item.nested ? <SubMarker /> : null}
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 48 48" width="14" height="14" fill="none" stroke="#4A5568" strokeWidth="4" aria-hidden>
      <circle cx="21" cy="21" r="13" />
      <path d="M31 31l11 11" />
    </svg>
  );
}

function AccountIcon() {
  return (
    <svg viewBox="0 0 48 48" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden>
      <circle cx="24" cy="16" r="8" />
      <path d="M8 42c2-8 8-12 16-12s14 4 16 12" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <span className="flex w-4 flex-col gap-[5px]" aria-hidden>
      <span className="block h-0.5 bg-kg-kalk" />
      <span className="block h-0.5 bg-kg-kalk" />
    </span>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { count } = useCart();
  const { user } = useAccount();
  const accountHref = user ? "/account" : "/inloggen";
  const { items, count: sampleCount } = useSamples();
  const [menuOpen, setMenuOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [kozijnenOpen, setKozijnenOpen] = useState(false);
  const kozijnActiveHref = activeNavHref(pathname, kozijnNav);
  const [query, setQuery] = useState("");

  function onSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = query.trim();
    router.push(next ? `/zoeken?q=${encodeURIComponent(next)}` : "/zoeken");
    setMenuOpen(false);
  }

  const trayDots = Array.from({ length: SAMPLE_LIMIT }, (_, index) => items[index]?.hex ?? "#DDD9D0");
  const bare = pathname === "/afrekenen" || pathname.startsWith("/afrekenen/");

  if (bare) {
    return (
      <header className="relative z-20 border-b border-[var(--kg-line-dark)] bg-kg-navy print:hidden">
        <div className="container-kg flex min-h-[72px] items-center justify-between gap-4 py-2">
          <Logo size={20} tone="dark" lockup />
          <VatSwitch compact />
        </div>
      </header>
    );
  }

  return (
    <header className="relative z-20 border-b border-[var(--kg-line-dark)] bg-kg-navy print:hidden">
        <div className="container-kg flex min-h-[72px] min-w-0 items-center gap-2 py-2 xl:gap-4">
        <button
          type="button"
          className="grid size-11 shrink-0 place-items-center xl:hidden"
          aria-label={menuOpen ? "Menu sluiten" : "Menu openen"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((value) => !value)}
        >
          <MenuIcon />
        </button>
        <Logo size={20} tone="dark" lockup />

        <nav className="hidden shrink-0 items-center gap-0.5 whitespace-nowrap text-[15px] font-medium text-kg-kalk xl:flex xl:gap-1" aria-label="Hoofdmenu">
          <NavMenu label="Producten" items={productNav} pathname={pathname} />
          <NavMenu label="Kunststof kozijnen" href="/kunststof-kozijnen" items={kozijnNav} pathname={pathname} precise />
          {shopNav.map((item) => {
            const active = isShopNavActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "px-1.5 py-2 text-kg-kalk no-underline transition-colors duration-150 hover:bg-kg-signal hover:text-kg-navy hover:no-underline xl:px-2",
                  active && "bg-kg-signal text-kg-navy hover:bg-kg-signal hover:text-kg-navy",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <form
          action="/zoeken"
          method="get"
          onSubmit={onSearch}
          className="hidden h-10 min-w-[8.5rem] max-w-[240px] flex-1 items-center gap-2 bg-white px-3 md:flex"
        >
          <button type="submit" className="grid shrink-0 place-items-center" aria-label="Zoeken">
            <SearchIcon />
          </button>
          <input
            type="search"
            name="q"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Kleur, artikel of naam"
            className="min-w-0 flex-1 bg-transparent text-[14px] text-kg-navy outline-none placeholder:text-kg-text-2"
          />
        </form>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          <Link
            href="/staalaanvraag"
            className={cn(
              "hidden h-10 items-center gap-2.5 border border-[var(--kg-grind)] px-2 text-[14px] font-medium text-kg-kalk no-underline transition-colors duration-150 hover:bg-kg-signal hover:text-kg-navy hover:no-underline md:inline-flex xl:px-3",
              (pathname === "/staalaanvraag" || pathname.startsWith("/staalaanvraag/")) &&
                "bg-kg-signal text-kg-navy hover:bg-kg-signal hover:text-kg-navy",
            )}
            aria-label={`Gratis stalen ${sampleCount} van ${SAMPLE_LIMIT}`}
          >
            <span className="flex pl-1">
              {trayDots.map((hex, index) => (
                <span
                  key={index}
                  className="-ml-1 size-3.5 border-2 border-kg-navy first:ml-0"
                  style={{ background: hex }}
                />
              ))}
            </span>
            <span className="hidden min-[1440px]:inline">Gratis stalen {sampleCount}/4</span>
          </Link>
          <Link
            href={accountHref}
            className={cn(
              "hidden h-10 items-center gap-2 px-2 font-mono text-[13px] text-kg-grind no-underline hover:bg-kg-signal hover:text-kg-navy hover:no-underline md:inline-flex",
              (pathname === accountHref || pathname.startsWith("/account") || pathname.startsWith("/inloggen")) &&
                "bg-kg-signal text-kg-navy",
            )}
            aria-label="Account"
          >
            <AccountIcon />
            <span className="hidden xl:inline">Account</span>
          </Link>
          <Link
            href="/winkelwagen"
            className="inline-flex h-10 shrink-0 items-center gap-2 bg-kg-signal px-3 text-[14px] font-medium text-kg-navy no-underline hover:text-kg-navy hover:no-underline"
          >
            Winkelwagen <span className="font-mono text-[13px]">{count}</span>
          </Link>
          <span className="hidden xl:inline-flex">
            <VatSwitch compact />
          </span>
          <Link
            href="/zakelijk/snelbestellen"
            className="kg-vat-excl hidden text-[14px] font-medium text-kg-kalk no-underline hover:text-kg-signal xl:inline"
          >
            Snelbestellen
          </Link>
        </div>
      </div>

      {menuOpen ? (
        <div className="border-t border-[var(--kg-line-dark)] bg-kg-navy px-6 py-4 xl:hidden">
          <nav className="flex flex-col" aria-label="Hoofdmenu">
            <a href={site.mobileHref} className="flex min-h-11 items-center font-mono text-[15px] text-kg-kalk no-underline">
              {site.mobileDisplay}
            </a>
            <button
              type="button"
              className={cn(
                "flex min-h-11 w-full items-center justify-between px-2 text-left text-[15px] font-medium text-kg-kalk hover:bg-kg-signal hover:text-kg-navy",
                (productsOpen || productNav.some((item) => isShopNavActive(pathname, item.href))) &&
                  "bg-kg-signal text-kg-navy",
              )}
              aria-expanded={productsOpen}
              aria-controls="producten-mobiel"
              onClick={() => setProductsOpen((value) => !value)}
            >
              Producten
              <span aria-hidden className="font-mono text-[13px]">
                {productsOpen ? "−" : "+"}
              </span>
            </button>
            {productsOpen ? (
              <div id="producten-mobiel" className="flex flex-col pb-2 pl-3">
                {productNav.map((item) => {
                  const itemActive = isShopNavActive(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className={cn(
                        "flex min-h-11 items-center px-2 text-[15px] font-medium text-kg-kalk no-underline hover:bg-kg-signal hover:text-kg-navy hover:no-underline",
                        itemActive && "bg-kg-signal text-kg-navy",
                      )}
                      aria-current={itemActive ? "page" : undefined}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            ) : null}
            <div className="flex min-h-11 items-center justify-between gap-3">
              <Link
                href="/kunststof-kozijnen"
                onClick={() => setMenuOpen(false)}
                className={cn(
                  "flex min-h-11 flex-1 items-center px-2 text-[15px] font-medium text-kg-kalk no-underline hover:bg-kg-signal hover:text-kg-navy hover:no-underline",
                  (kozijnenOpen || kozijnNav.some((item) => isShopNavActive(pathname, item.href))) &&
                    "bg-kg-signal text-kg-navy",
                )}
              >
                Kunststof kozijnen
              </Link>
              <button
                type="button"
                className={cn(
                  "grid size-11 place-items-center font-mono text-[13px] text-kg-kalk hover:bg-kg-signal hover:text-kg-navy",
                  kozijnenOpen && "bg-kg-signal text-kg-navy",
                )}
                aria-expanded={kozijnenOpen}
                aria-controls="kozijnen-mobiel"
                aria-label={kozijnenOpen ? "Kunststof kozijnen sluiten" : "Kunststof kozijnen openen"}
                onClick={() => setKozijnenOpen((value) => !value)}
              >
                {kozijnenOpen ? "−" : "+"}
              </button>
            </div>
            {kozijnenOpen ? (
              <div id="kozijnen-mobiel" className="flex flex-col pb-2 pl-3">
                {kozijnNav.map((item) => {
                  const itemActive = item.href === kozijnActiveHref;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className={submenuLinkClass(item.nested, itemActive, "dark")}
                      aria-current={itemActive ? "page" : undefined}
                    >
                      {item.nested ? <SubMarker /> : null}
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            ) : null}
            {shopNav.map((item) => {
              const itemActive = isShopNavActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    "flex min-h-11 items-center px-2 text-[15px] font-medium text-kg-kalk no-underline hover:bg-kg-signal hover:text-kg-navy hover:no-underline",
                    itemActive && "bg-kg-signal text-kg-navy",
                  )}
                  aria-current={itemActive ? "page" : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/staalaanvraag"
              onClick={() => setMenuOpen(false)}
              className={cn(
                "flex min-h-11 items-center px-2 text-[15px] font-medium text-kg-kalk no-underline hover:bg-kg-signal hover:text-kg-navy hover:no-underline",
                (pathname === "/staalaanvraag" || pathname.startsWith("/staalaanvraag/")) && "bg-kg-signal text-kg-navy",
              )}
            >
              Gratis stalen {sampleCount}/{SAMPLE_LIMIT}
            </Link>
            <Link
              href={accountHref}
              onClick={() => setMenuOpen(false)}
              className={cn(
                "flex min-h-11 items-center px-2 text-[15px] font-medium text-kg-kalk no-underline hover:bg-kg-signal hover:text-kg-navy hover:no-underline",
                (pathname === accountHref || pathname.startsWith("/account") || pathname.startsWith("/inloggen")) &&
                  "bg-kg-signal text-kg-navy",
              )}
            >
              Account
            </Link>
            <div className="mt-3 flex flex-wrap items-center gap-3 px-2">
              <VatSwitch compact />
              <Link href="/zakelijk/snelbestellen" onClick={() => setMenuOpen(false)} className="kg-vat-excl text-[15px] font-medium text-kg-kalk no-underline">
                Snelbestellen
              </Link>
            </div>
          </nav>
        </div>
      ) : null}

      <form
        action="/zoeken"
        method="get"
        onSubmit={onSearch}
        className="flex items-center gap-2 border-t border-[var(--kg-line-dark)] bg-white px-6 py-2 text-[13px] md:hidden"
      >
        <button type="submit" className="grid shrink-0 place-items-center" aria-label="Zoeken">
          <SearchIcon />
        </button>
        <input
          type="search"
          name="q"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Kleur, artikel of naam"
          className="min-h-11 min-w-0 flex-1 bg-transparent text-kg-navy outline-none placeholder:text-kg-text-2"
        />
      </form>

    </header>
  );
}
