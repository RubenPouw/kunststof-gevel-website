"use server";

import { headers } from "next/headers";

import { submitBelgiumLead } from "@/lib/leads";
import { emptyBelgiumLead, rateLimitBelgiumLead, validateBelgiumLead } from "@/lib/be-lead";

export type BelgiumLeadState = {
  error: string | null;
  reference: string | null;
  quiet: boolean;
};

const initialQuiet = { error: null, reference: null, quiet: true } as const;

function textField(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

async function clientIp() {
  const headerList = await headers();
  const forwarded = headerList.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "onbekend";
  return headerList.get("x-real-ip")?.trim() || "onbekend";
}

export async function submitBelgiumQuote(
  _prev: BelgiumLeadState,
  formData: FormData,
): Promise<BelgiumLeadState> {
  if (textField(formData, "companyWebsite").trim()) return initialQuiet;

  const input = emptyBelgiumLead({
    name: textField(formData, "name"),
    email: textField(formData, "email"),
    phone: textField(formData, "phone"),
    postcode: textField(formData, "postcode"),
    city: textField(formData, "city"),
    customerType: textField(formData, "customerType"),
    vat: textField(formData, "vat"),
    brand: textField(formData, "brand"),
    areaM2: textField(formData, "areaM2"),
    message: textField(formData, "message"),
    companyWebsite: textField(formData, "companyWebsite"),
  });

  const invalid = validateBelgiumLead(input);
  if (invalid) return { error: invalid, reference: null, quiet: false };

  if (!rateLimitBelgiumLead(await clientIp())) {
    return {
      error: "Te veel aanvragen. Probeer het over een paar minuten opnieuw.",
      reference: null,
      quiet: false,
    };
  }

  const result = await submitBelgiumLead(input);
  if (!result.ok) return { error: result.error, reference: null, quiet: false };
  if (result.quiet) return initialQuiet;
  return { error: null, reference: result.reference, quiet: false };
}
