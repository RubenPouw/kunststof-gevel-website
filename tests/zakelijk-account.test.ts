import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { POST } from "../src/app/api/zakelijk/route.ts";
import { leadDeliveryError, submitZakelijkAccountLead } from "../src/lib/leads.ts";
import {
  parseZakelijkAccountBody,
  validateZakelijkAccount,
  zakelijkAccountMail,
  ZAKELIJK_ACCOUNT_SUBJECT,
  type ZakelijkAccountInput,
} from "../src/lib/zakelijk-account.ts";

const valid: ZakelijkAccountInput = {
  company: "Cavemen Bouw",
  kvk: "66527376",
  contactName: "Test Klant",
  email: "ruben@example.com",
  phone: "",
  usual: "",
  companyWebsite: "",
};

const leadEnvKeys = [
  "LEAD_EMAIL_PROVIDER",
  "LEAD_EMAIL_FROM",
  "LEAD_EMAIL_TO",
  "RESEND_API_KEY",
  "MAILERSEND_API_KEY",
  "SMTP_HOST",
  "SMTP_PORT",
  "SMTP_SECURE",
  "SMTP_USER",
  "SMTP_PASS",
  "ACTIVECAMPAIGN_API_URL",
  "ACTIVECAMPAIGN_API_KEY",
  "ACTIVECAMPAIGN_LIST_ID",
] as const;

function read(path: string) {
  return readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
}

async function withoutLeadEnv<T>(run: () => Promise<T>) {
  const saved = new Map<string, string | undefined>();
  for (const key of leadEnvKeys) {
    saved.set(key, process.env[key]);
    delete process.env[key];
  }
  try {
    return await run();
  } finally {
    for (const [key, value] of saved) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
}

test("zakelijk account requires company, kvk, contact and e-mail, and leaves phone optional", () => {
  assert.equal(validateZakelijkAccount(valid), null);
  assert.match(validateZakelijkAccount({ ...valid, company: " " }) ?? "", /bedrijfsnaam/);
  assert.match(validateZakelijkAccount({ ...valid, kvk: "1234567" }) ?? "", /8 cijfers/);
  assert.equal(validateZakelijkAccount({ ...valid, kvk: "6652 7376" }), null);
  assert.match(validateZakelijkAccount({ ...valid, contactName: "A" }) ?? "", /contactpersoon/);
  assert.match(validateZakelijkAccount({ ...valid, email: "geen-adres" }) ?? "", /e-mail/);
  assert.match(validateZakelijkAccount({ ...valid, phone: "123" }) ?? "", /telefoon/);
  assert.equal(validateZakelijkAccount({ ...valid, phone: "06 13639368", usual: "Keralit rabat" }), null);
  assert.match(validateZakelijkAccount({ ...valid, usual: "x".repeat(161) }) ?? "", /kort/);
  assert.equal(parseZakelijkAccountBody(null), null);
  assert.equal(parseZakelijkAccountBody({ company: "Pouw", kvk: 66527376 })?.kvk, "");
});

test("the business account mail uses the offerte route subject and skips shopify", () => {
  assert.equal(ZAKELIJK_ACCOUNT_SUBJECT, "Aanvraag zakelijk account");
  const text = zakelijkAccountMail(
    { ...valid, phone: "0302271397", usual: "Gevelpanelen" },
    "ZA-TEST",
  ).join("\n");
  assert.match(text, /^Aanvraag zakelijk account ZA-TEST/);
  assert.match(text, /Bedrijf: Cavemen Bouw/);
  assert.match(text, /KvK: 66527376/);
  assert.match(text, /Contact: Test Klant/);
  assert.match(text, /E-mail: ruben@example.com/);
  assert.match(text, /Telefoon: 0302271397/);
  assert.match(text, /Wat bestelt u meestal: Gevelpanelen/);
  const empty = zakelijkAccountMail(valid, "ZA-LEEG").join("\n");
  assert.match(empty, /Telefoon: -/);
  assert.match(empty, /Wat bestelt u meestal: -/);
  assert.equal(text.includes("\u2014") || text.includes("\u2013"), false);

  const route = read("src/app/api/zakelijk/route.ts");
  const form = read("src/components/zakelijk/account-form.tsx");
  const lib = read("src/lib/zakelijk-account.ts");
  const leads = read("src/lib/leads.ts");
  const page = read("src/app/zakelijk/page.tsx");
  assert.match(route, /submitZakelijkAccountLead/);
  assert.match(leads, /subject: ZAKELIJK_ACCOUNT_SUBJECT/);
  assert.match(form, /\/api\/zakelijk/);
  assert.match(form, /name="companyWebsite"/);
  assert.match(form, /Dank u\. We nemen binnen een werkdag contact met u op\./);
  assert.match(form, /Zakelijk account aanvragen/);
  assert.match(form, /Bedrijfsnaam/);
  assert.match(form, /KvK-nummer/);
  assert.match(form, /Naam contactpersoon/);
  const phoneField = form.slice(form.indexOf('name="phone"'), form.indexOf('name="usual"'));
  const usualField = form.slice(form.indexOf('name="usual"'), form.indexOf("Verzenden"));
  assert.equal(phoneField.includes("required"), false);
  assert.equal(usualField.includes("required"), false);
  assert.match(page, /<p className="kicker">Zakelijk<\/p>/);
  const visible = `${page}\n${form}\n${lib}\n${route}`;
  assert.equal(/shopify|customerCreate/i.test(visible), false);
  assert.equal(visible.includes("\u2014"), false);
  assert.equal(visible.includes("één bedrag"), false);
  assert.equal(visible.includes("hoekprofielen"), false);
  assert.equal(visible.includes("startlatten"), false);
  assert.equal(visible.includes("zaagresten"), false);
  assert.equal(/geen meerwerk/i.test(visible), false);
  assert.equal(form.includes("Geen spam"), false);
  assert.equal(page.includes("Geen spam"), false);
});

test("a honeypot business request does not need a mail provider", async () => {
  await withoutLeadEnv(async () => {
    const result = await submitZakelijkAccountLead({ ...valid, companyWebsite: "https://spam.example" });
    assert.equal(result.ok, true);
    if (!result.ok) return;
    assert.equal(result.reference, "SKIP");
  });
});

test("the zakelijk route rejects a broken body and does not send without a mailbox", async () => {
  const broken = await POST(new Request("http://kunststof-gevel.test/api/zakelijk", { method: "POST", body: "{" }));
  assert.equal(broken.status, 400);

  const honeypot = await POST(
    new Request("http://kunststof-gevel.test/api/zakelijk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...valid, companyWebsite: "https://spam.example" }),
    }),
  );
  const honeypotBody = (await honeypot.json()) as { ok?: boolean; reference?: string };
  assert.equal(honeypot.status, 200);
  assert.equal(honeypotBody.reference, "SKIP");

  await withoutLeadEnv(async () => {
    const missing = await POST(
      new Request("http://kunststof-gevel.test/api/zakelijk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(valid),
      }),
    );
    const body = (await missing.json()) as { ok?: boolean; error?: string };
    assert.equal(missing.status, 400);
    assert.equal(body.ok, false);
    assert.equal(body.error, leadDeliveryError());
  });
});
