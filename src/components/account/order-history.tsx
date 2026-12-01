"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { buttonVariants } from "@/components/ui/button";
import { useCart, type CartLine } from "@/lib/cart";
import { cn } from "@/lib/utils";

type AccountOrder = {
  id: string;
  name: string;
  processedAt: string | null;
  lines: CartLine[];
};

const fieldClass =
  "min-h-11 w-full border border-[var(--color-border-strong)] bg-surface px-3 text-[15px] font-normal outline-none focus:border-kg-navy";

function formatWhen(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" });
}

export function OrderHistory({ email }: { email: string }) {
  const { add } = useCart();
  const router = useRouter();
  const [orders, setOrders] = useState<AccountOrder[] | null>(null);
  const [signedIn, setSignedIn] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/account/bestellingen")
      .then((response) => response.json())
      .then((body: { signedIn?: boolean; orders?: AccountOrder[]; error?: string }) => {
        if (!active) return;
        setSignedIn(Boolean(body.signedIn));
        setOrders(Array.isArray(body.orders) ? body.orders : []);
        if (body.error) setError(body.error);
      })
      .catch(() => {
        if (!active) return;
        setOrders([]);
        setError("De bestellingen zijn niet opgehaald. Er is niets gewijzigd.");
      });
    return () => {
      active = false;
    };
  }, []);

  async function onFetch(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/account/bestellingen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const body = (await response.json()) as { signedIn?: boolean; orders?: AccountOrder[]; error?: string };
      setPassword("");
      setSignedIn(Boolean(body.signedIn));
      setOrders(Array.isArray(body.orders) ? body.orders : []);
      if (!response.ok || body.error) setError(body.error || "De bestellingen zijn niet opgehaald.");
    } catch {
      setError("De bestellingen zijn niet opgehaald. Er is niets gewijzigd.");
    } finally {
      setPending(false);
    }
  }

  function reorder(order: AccountOrder) {
    for (const line of order.lines) add(line);
    router.push("/winkelwagen");
  }

  return (
    <section className="mt-10">
      <h2 className="text-[22px] font-bold tracking-[-0.03em]">Bestellingen</h2>
      <p className="mt-2 max-w-xl text-[15px] text-kg-text-2">
        Opnieuw bestellen zet de regels van een eerdere Shopify-bestelling in uw winkelwagen. U betaalt nog niets.
      </p>
      {orders === null ? <p className="mt-4 text-[15px] text-kg-text-2">Bestellingen laden.</p> : null}
      {orders !== null && !signedIn ? (
        <form onSubmit={onFetch} className="mt-4 grid gap-4 border border-kg-lijn bg-white p-6">
          <p className="text-[14px] text-kg-text-2">
            Haal uw bestellingen op met het e-mailadres en wachtwoord van uw Shopify-account.
          </p>
          <label className="grid gap-1.5 text-[13px] font-medium">
            E-mail
            <input value={email} readOnly className={cn(fieldClass, "text-kg-text-2")} />
          </label>
          <label className="grid gap-1.5 text-[13px] font-medium">
            Wachtwoord
            <input
              type="password"
              value={password}
              autoComplete="current-password"
              onChange={(event) => setPassword(event.target.value)}
              className={fieldClass}
            />
          </label>
          <button type="submit" disabled={pending} className={cn(buttonVariants({ variant: "primary", size: "sm" }), "justify-self-start")}>
            {pending ? "Ophalen…" : "Bestellingen ophalen"}
          </button>
        </form>
      ) : null}
      {error ? (
        <p className="mt-4 border border-kg-navy px-3 py-2 text-[14px] text-kg-navy" role="alert">
          {error}
        </p>
      ) : null}
      {signedIn && orders && orders.length === 0 ? (
        <p className="mt-4 text-[15px] text-kg-text-2">Geen bestellingen op dit Shopify-account.</p>
      ) : null}
      {signedIn && orders && orders.length > 0 ? (
        <ul className="mt-4 divide-y divide-kg-lijn border-y border-kg-lijn">
          {orders.map((order) => (
            <li key={order.id} className="flex flex-wrap items-start justify-between gap-3 py-4">
              <div>
                <p className="font-medium">
                  {order.name}
                  {formatWhen(order.processedAt) ? ` · ${formatWhen(order.processedAt)}` : ""}
                </p>
                <ul className="mt-1 text-[14px] text-kg-text-2">
                  {order.lines.map((line) => (
                    <li key={`${order.id}-${line.variantSku}`}>
                      {line.qty} × {line.name}
                    </li>
                  ))}
                </ul>
                {order.lines.length === 0 ? (
                  <p className="mt-1 text-[14px] text-kg-text-2">
                    Deze bestelling heeft geen artikelen die terug in de winkelwagen kunnen.
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                disabled={order.lines.length === 0}
                onClick={() => reorder(order)}
                className={cn(buttonVariants({ variant: "primary", size: "sm" }))}
              >
                Opnieuw bestellen
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
