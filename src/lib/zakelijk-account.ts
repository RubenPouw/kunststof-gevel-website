export const ZAKELIJK_ACCOUNT_SUBJECT = "Aanvraag zakelijk account";

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type ZakelijkAccountInput = {
  company: string;
  kvk: string;
  contactName: string;
  email: string;
  phone: string;
  usual: string;
  companyWebsite: string;
};

export function parseZakelijkAccountBody(raw: unknown): ZakelijkAccountInput | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;
  const text = (key: string) => (typeof record[key] === "string" ? (record[key] as string) : "");
  return {
    company: text("company"),
    kvk: text("kvk"),
    contactName: text("contactName"),
    email: text("email"),
    phone: text("phone"),
    usual: text("usual"),
    companyWebsite: text("companyWebsite"),
  };
}

export function validateZakelijkAccount(input: ZakelijkAccountInput): string | null {
  const company = input.company.trim();
  if (company.length < 2) return "Vul de bedrijfsnaam in.";
  if (company.length > 120) return "Houd de bedrijfsnaam kort.";

  const kvk = input.kvk.replace(/\D/g, "");
  if (kvk.length !== 8) return "Vul een KvK-nummer van 8 cijfers in.";

  const contactName = input.contactName.trim();
  if (contactName.length < 2) return "Vul de naam van de contactpersoon in.";
  if (contactName.length > 80) return "Houd de naam kort.";

  const email = input.email.trim();
  if (!emailRe.test(email) || email.length > 120) return "Vul een geldig e-mailadres in.";

  if (input.phone.trim() && input.phone.replace(/\D/g, "").length < 8) {
    return "Vul een geldig telefoonnummer in.";
  }
  if (input.phone.trim().length > 30) return "Vul een geldig telefoonnummer in.";

  if (input.usual.trim().length > 160) return "Houd dit kort.";
  return null;
}

export function zakelijkAccountMail(input: ZakelijkAccountInput, reference: string) {
  return [
    `${ZAKELIJK_ACCOUNT_SUBJECT} ${reference}`,
    `Bedrijf: ${input.company.trim()}`,
    `KvK: ${input.kvk.replace(/\D/g, "")}`,
    `Contact: ${input.contactName.trim()}`,
    `E-mail: ${input.email.trim()}`,
    `Telefoon: ${input.phone.trim() || "-"}`,
    `Wat bestelt u meestal: ${input.usual.trim() || "-"}`,
  ];
}
