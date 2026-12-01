import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import {
  BE_LEAD_EVENT,
  BE_LEAD_PATH,
  BE_LEAD_SOURCE,
  belgiumLeadMail,
  beLeadDataLayer,
  emptyBelgiumLead,
  formatBelgianPostcode,
  formatBelgianVat,
  rateLimitBelgiumLead,
  resetBelgiumLeadRateLimit,
  validateBelgiumLead,
  type BelgiumLeadInput,
} from "../src/lib/be-lead.ts";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

const base: BelgiumLeadInput = {
  name: "Jan Peeters",
  email: "jan@example.be",
  phone: "+32 470 12 34 56",
  postcode: "2000",
  city: "Antwerpen",
  customerType: "Zakelijk",
  vat: "BE0123456789",
  brand: "Keralit",
  areaM2: "40",
  message: "Lengtes van 6 meter, antraciet.",
  companyWebsite: "",
};

test("Belgian postcode and VAT stay in a strict shape", () => {
  assert.equal(formatBelgianPostcode("2000"), "2000");
  assert.equal(formatBelgianPostcode(" 9000 "), "9000");
  assert.equal(formatBelgianPostcode("5321 KA"), "");
  assert.equal(formatBelgianPostcode("0123"), "");
  assert.equal(formatBelgianVat("be 0123.456.789"), "BE0123456789");
  assert.equal(formatBelgianVat("0123456789"), "BE0123456789");
  assert.equal(formatBelgianVat("NL856594842B01"), "");
  assert.equal(formatBelgianVat(""), "");
});

test("the BE lead requires a Belgian address, a brand and an area or lengths", () => {
  assert.equal(validateBelgiumLead(base), null);
  assert.equal(validateBelgiumLead({ ...base, postcode: "5321 KA" }), "Vul een Belgische postcode in, vier cijfers, bijvoorbeeld 2000.");
  assert.equal(validateBelgiumLead({ ...base, customerType: "Particulier", vat: "" }), null);
  assert.equal(
    validateBelgiumLead({ ...base, vat: "geen-nummer" }),
    "Vul het Belgische btw-nummer in als BE0123456789.",
  );
  assert.equal(validateBelgiumLead({ ...base, brand: "Onbekend" }), "Kies een merk.");
  assert.equal(
    validateBelgiumLead({ ...base, areaM2: "", message: "kort" }),
    "Vul een geschat oppervlak in, of beschrijf de gewenste lengtes in de toelichting.",
  );
  assert.equal(validateBelgiumLead({ ...base, areaM2: "", message: "Zes lengtes van 6 meter." }), null);
  const cleaned = emptyBelgiumLead({ ...base, customerType: "Particulier", vat: "BE0123456789", postcode: "9000" });
  assert.equal(cleaned.vat, "");
  assert.equal(cleaned.postcode, "9000");
});

test("the shop mail is tagged as the Belgium landing page", () => {
  const lines = belgiumLeadMail(base, { reference: "BE-TEST" });
  assert.equal(lines[0], `Bron: ${BE_LEAD_SOURCE}`);
  assert.equal(BE_LEAD_SOURCE, "BE-landingspagina (/kunststof-gevelbekleding-belgie)");
  assert.match(lines.join("\n"), /BE btw-nummer: BE0123456789/);
  assert.match(lines.join("\n"), /Merk: Keralit/);
  assert.equal(lines.join("\n").includes("—"), false);
  assert.equal(lines.join("\n").includes("–"), false);
});

test("generate_lead only fires after a real send", () => {
  assert.equal(beLeadDataLayer(false), null);
  assert.deepEqual(beLeadDataLayer(true), {
    event: "generate_lead",
    lead_source: "be_landingspagina",
  });
  assert.equal(BE_LEAD_EVENT.event, "generate_lead");
  assert.equal(BE_LEAD_EVENT.lead_source, "be_landingspagina");
});

test("the Belgium rate limit stays local to this form", () => {
  resetBelgiumLeadRateLimit();
  for (let i = 0; i < 5; i += 1) assert.equal(rateLimitBelgiumLead("be-test", 1_000 + i), true);
  assert.equal(rateLimitBelgiumLead("be-test", 1_004), false);
  resetBelgiumLeadRateLimit();
});

test("the landing page stays isolated and keeps the marketing copy", () => {
  const page = read("../src/app/kunststof-gevelbekleding-belgie/page.tsx");
  const form = read("../src/components/belgie/lead-form.tsx");
  const action = read("../src/app/kunststof-gevelbekleding-belgie/actions.ts");
  const lead = read("../src/lib/be-lead.ts");
  const leads = read("../src/lib/leads.ts");
  const sitemap = read("../src/app/sitemap.ts");
  const shipping = read("../src/app/verzenden-retour/page.tsx");
  const footer = read("../src/components/site-footer.tsx");
  const header = read("../src/components/site-header.tsx");
  const site = read("../src/lib/site.ts");
  const blob = [page, form, action, lead].join("\n");

  assert.match(page, /Kunststof gevelbekleding en Keralit in België \| Kunststof-gevel\.nl/);
  assert.match(page, /<h1 className="mt-2">Kunststof gevelbekleding en Keralit bestellen in België<\/h1>/);
  assert.match(page, /canonical: BE_LEAD_PATH/);
  assert.equal(BE_LEAD_PATH, "/kunststof-gevelbekleding-belgie");
  assert.match(sitemap, /BE_LEAD_PATH/);
  assert.match(page, /href: "\/keralit-gevelbekleding"/);
  assert.match(page, /href: "\/merken\/vinyplus"/);
  assert.match(page, /href: "\/zierer-steenstrips"/);
  assert.match(page, /href="\/merken\/kerrafront"/);
  assert.match(page, /href="\/merken\/profex"/);
  assert.match(page, /href="\/staalaanvraag"/);
  assert.match(page, /21% btw/);
  assert.match(page, /0% btw/);
  assert.match(page, /Mijn VerbouwPremie/);
  assert.match(page, /vergunningsvrij/);
  assert.match(page, /6 meter/);
  assert.match(page, /binnen 24 uur/);
  assert.match(page, /U hoort binnen 24 uur van ons, met transport naar uw postcode/);
  assert.match(form, /U krijgt binnen 24 uur een vrijblijvende offerte, inclusief transport naar uw Belgische postcode/);
  assert.equal(/\b(je|jij|jouw)\b/i.test(`${page}\n${form}`), false);
  assert.equal(page.includes("scherper"), false);
  assert.match(page, /keralit-190mm-gevel-renovatie\.webp/);
  assert.match(page, /priority/);
  assert.match(page, /zierer-grof-1-antraciet\.jpg/);
  assert.match(form, /name="name"/);
  assert.match(form, /name="email"/);
  assert.match(form, /name="phone"/);
  assert.match(form, /required/);
  assert.match(form, /name="postcode"/);
  assert.match(form, /name="city"/);
  assert.match(form, /Particulier of zakelijk/);
  assert.match(form, /name="customerType"/);
  assert.match(form, /name="vat"/);
  assert.match(form, /BE_BRANDS/);
  assert.match(lead, /"Keralit"/);
  assert.match(lead, /"VinyPlus"/);
  assert.match(lead, /"Zierer"/);
  assert.match(lead, /"Kerrafront"/);
  assert.match(lead, /"Profex"/);
  assert.match(lead, /"Anders \/ weet ik nog niet"/);
  assert.match(lead, /"Particulier"/);
  assert.match(lead, /"Zakelijk"/);
  assert.match(form, /name="areaM2"/);
  assert.match(form, /name="message"/);
  assert.match(form, /beLeadDataLayer\(true\)/);
  assert.match(leads, /BE_LEAD_SOURCE/);
  assert.match(leads, /submitBelgiumLead/);

  assert.equal(blob.includes("—"), false);
  assert.equal(blob.includes("–"), false);
  assert.equal(/montage/i.test(blob), false);
  assert.equal(blob.includes("499"), false);
  assert.equal(/werkdagen/i.test(blob), false);
  assert.equal(/gratis verzending/i.test(blob), false);
  assert.equal(/\b(Duafort|Canexel|Linerio|Wonderboard|Eko)\b/.test(blob), false);
  assert.equal(blob.includes("085-4010650"), false);
  assert.equal(blob.includes("06-46011057"), false);

  assert.equal(footer.includes(BE_LEAD_PATH), false);
  assert.equal(header.includes(BE_LEAD_PATH), false);
  assert.equal(site.includes(BE_LEAD_PATH), false);
  assert.equal((shipping.match(/>Levering in België</g) ?? []).length, 1);
  assert.match(shipping, /href=\{BE_LEAD_PATH\}>Levering in België</);
});
