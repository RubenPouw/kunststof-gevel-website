"use client";

import Link from "next/link";
import { useState, type FormEvent, type ReactNode } from "react";

import { useVatChoose } from "@/components/brand/vat-provider";
import { buttonVariants } from "@/components/ui/button";
import { ACCOUNT_KIND_STORAGE } from "@/lib/vat-mode";
import { cn } from "@/lib/utils";

const fieldClass =
  "min-h-11 w-full border border-[var(--color-border-strong)] bg-surface px-3 text-[15px] outline-none focus:border-brand focus:shadow-[inset_0_0_0_1px_var(--color-focus)]";

const confirmation = "Dank u. We nemen binnen een werkdag contact met u op.";

export function ZakelijkAccountForm() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const chooseVat = useVatChoose();

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    const value = (key: string) => String(form.get(key) ?? "");
    setError(null);
    setPending(true);
    try {
      const response = await fetch("/api/zakelijk", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          company: value("company"),
          kvk: value("kvk"),
          contactName: value("contactName"),
          email: value("email"),
          phone: value("phone"),
          usual: value("usual"),
          companyWebsite: value("companyWebsite"),
        }),
      });
      const data = (await response.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (!response.ok || !data?.ok) {
        setError(data?.error || "De aanvraag is niet aangekomen. Probeer het opnieuw.");
        return;
      }
      setSent(true);
      try {
        localStorage.setItem(ACCOUNT_KIND_STORAGE, "zakelijk");
      } catch {
        /* storage can be blocked */
      }
      chooseVat("excl");
    } catch {
      setError("De aanvraag is niet aangekomen. Probeer het opnieuw.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section
      data-zakelijk-form=""
      className="mt-10 border border-kg-lijn bg-white p-6"
      aria-labelledby="zakelijk-account"
    >
      <h2 id="zakelijk-account" className="text-[22px] font-bold tracking-[-0.03em]">
        Zakelijk account aanvragen
      </h2>
      {sent ? (
        <p className="mt-4 text-[15px] text-kg-navy" role="status">
          {confirmation}
        </p>
      ) : (
        <form onSubmit={onSubmit} autoComplete="off" className="mt-5 grid gap-4 sm:grid-cols-2">
          <p className="sr-only" aria-hidden>
            <label>
              Website
              <input name="companyWebsite" tabIndex={-1} autoComplete="off" data-1p-ignore="" />
            </label>
          </p>
          <Field label="Bedrijfsnaam" htmlFor="zakelijk-company">
            <input
              id="zakelijk-company"
              name="company"
              autoComplete="organization"
              required
              maxLength={120}
              className={fieldClass}
            />
          </Field>
          <Field label="KvK-nummer" htmlFor="zakelijk-kvk">
            <input
              id="zakelijk-kvk"
              name="kvk"
              inputMode="numeric"
              autoComplete="off"
              required
              maxLength={12}
              className={fieldClass}
            />
          </Field>
          <Field label="Naam contactpersoon" htmlFor="zakelijk-contact">
            <input
              id="zakelijk-contact"
              name="contactName"
              autoComplete="name"
              required
              maxLength={80}
              className={fieldClass}
            />
          </Field>
          <Field label="E-mail" htmlFor="zakelijk-email">
            <input
              id="zakelijk-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={120}
              className={fieldClass}
            />
          </Field>
          <Field label="Telefoon" htmlFor="zakelijk-phone" optional>
            <input
              id="zakelijk-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              maxLength={30}
              className={fieldClass}
            />
          </Field>
          <Field label="Wat bestelt u meestal?" htmlFor="zakelijk-usual" optional>
            <input
              id="zakelijk-usual"
              name="usual"
              autoComplete="off"
              maxLength={160}
              className={fieldClass}
            />
          </Field>
          {error ? (
            <p className="border border-kg-navy px-4 py-3 text-[14px] text-kg-navy sm:col-span-2" role="alert">
              {error}
            </p>
          ) : null}
          <div className="sm:col-span-2">
            <button type="submit" disabled={pending} className={cn(buttonVariants({ variant: "primary" }))}>
              {pending ? "Verzenden…" : "Zakelijk account aanvragen"}
            </button>
            <p className="text-[13px] leading-snug text-[var(--color-text-muted)]">
              Wij gebruiken uw gegevens voor deze aanvraag, zie onze <Link href="/privacy">privacyverklaring</Link>. Op
              een latere overeenkomst zijn de{" "}
              <Link href="/algemene-voorwaarden-zakelijk">algemene voorwaarden voor zakelijke klanten</Link> van
              toepassing.
            </p>
          </div>
        </form>
      )}
    </section>
  );
}

function Field({
  label,
  htmlFor,
  optional = false,
  children,
}: {
  label: string;
  htmlFor: string;
  optional?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={htmlFor} className="text-[13px] font-semibold">
        {label}
        {optional ? <span className="font-normal text-kg-text-2"> (optioneel)</span> : null}
      </label>
      {children}
    </div>
  );
}
