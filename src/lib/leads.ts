import { missingActiveCampaignEnv, syncActiveCampaignContact } from "@/lib/activecampaign";
import { missingMailEnv, sendLeadEmail } from "@/lib/mail";
import { buildDealflowPayload, missingDealflowEnv, postDealflow } from "@/lib/staal/dealflow";
import { frameRemovalLabel } from "@/lib/montage-quote";
import {
  estimateRange,
  quoteDeliveryLines,
  validateQuote,
  type QuoteInput,
  type QuoteResult,
} from "@/lib/quote";
import {
  validateSampleRequest,
  type SampleRequestInput,
} from "@/lib/sample-request";
import { customerStaalText, describeStaalLine, shopStaalText } from "@/lib/staal/messages";
import { resolveStaalLine, type StaalRequest } from "@/lib/staal/validate";
import type { StaalTree } from "@/lib/staal/tree";
import type { LeadAttachment } from "@/lib/mail";
import {
  belgiumLeadMail,
  BE_LEAD_SOURCE,
  validateBelgiumLead,
  type BelgiumLeadInput,
} from "@/lib/be-lead";
import {
  projectQuoteMail,
  projectQuoteName,
  PROJECT_QUOTE_SOURCE,
  validateProjectQuote,
  type ProjectQuoteInput,
} from "@/lib/project-quote";
import { site } from "@/lib/site";
import {
  validateZakelijkAccount,
  zakelijkAccountMail,
  ZAKELIJK_ACCOUNT_SUBJECT,
  type ZakelijkAccountInput,
} from "@/lib/zakelijk-account";

export type SampleLeadResult =
  | {
      ok: true;
      reference: string;
      dryRun?: boolean;
      dealflow?: ReturnType<typeof buildDealflowPayload>;
      missing?: { mail: string[]; activecampaign: string[]; dealflow: string[] };
    }
  | { ok: false; error: string };

function splitName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return {
    firstName: parts[0] ?? "",
    lastName: parts.slice(1).join(" "),
  };
}

function reference(prefix: "KG" | "ST") {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}`;
}

export function leadDeliveryError() {
  const missing = [...missingMailEnv(), ...missingActiveCampaignEnv()];
  const reach = `Bel ${site.phone} of WhatsApp ${site.mobileDisplay}, dan nemen we hem zelf op.`;
  if (!missing.length) return `De aanvraag is niet aangekomen. ${reach}`;
  return `De aanvraag is niet aangekomen. Ontbrekend: ${missing.join(", ")}. ${reach}`;
}

export async function submitStaalAanvraag(
  input: StaalRequest,
  tree: StaalTree,
  options?: { dryRun?: boolean },
): Promise<SampleLeadResult> {
  const described = input.lines.map((line) => {
    const resolved = resolveStaalLine(tree, line);
    if ("error" in resolved) return line.path.join(" / ");
    return describeStaalLine(resolved.node, resolved.colorIds);
  });
  const ref = reference("ST");
  const tags = staalAcTags(described);
  const { firstName, lastName } = splitName(input.name);
  const note = `Staalaanvraag ${ref}. ${described.join("; ")}. ${input.postcode.trim()} ${input.houseNumber.trim()}. Prijsindicatie ${input.wantsQuote ? "ja" : "nee"}.`;
  console.info("[staalaanvraag]", { reference: ref, count: described.length });

  const dealflow = buildDealflowPayload({
    reference: ref,
    name: input.name,
    email: input.email,
    phone: input.phone,
    postcode: input.postcode,
    houseNumber: input.houseNumber,
    wantsQuote: input.wantsQuote,
    dimensions: input.dimensions,
    lines: described,
  });
  if (options?.dryRun) {
    return {
      ok: true,
      reference: ref,
      dryRun: true,
      dealflow,
      missing: {
        mail: missingMailEnv(),
        activecampaign: missingActiveCampaignEnv(),
        dealflow: missingDealflowEnv(),
      },
    };
  }

  const shopText = shopStaalText({
    reference: ref,
    lines: described,
    name: input.name,
    email: input.email,
    phone: input.phone,
    postcode: input.postcode,
    houseNumber: input.houseNumber,
    wantsQuote: input.wantsQuote,
    dimensions: input.dimensions,
    photoName: input.photoName,
  });
  const customerText = customerStaalText({
    reference: ref,
    lines: described,
    name: input.name,
    phone: input.phone,
    postcode: input.postcode,
    houseNumber: input.houseNumber,
    wantsQuote: input.wantsQuote,
    dimensions: input.dimensions,
  });

  const [email, customer, ac] = await Promise.all([
    sendLeadEmail({
      subject: `Staalaanvraag ${ref}`,
      text: shopText,
      replyTo: input.email.trim(),
    }),
    sendLeadEmail({
      to: input.email.trim(),
      replyTo: site.email,
      subject: `Bevestiging staalaanvraag ${ref}`,
      text: customerText,
    }),
    syncActiveCampaignContact({
      email: input.email.trim(),
      firstName,
      lastName,
      phone: input.phone.trim(),
      note,
      tags,
    }),
  ]);

  if (!email.ok) console.error("[smtp]", email.error);
  else if (email.skipped) console.error("[smtp] winkelmail overgeslagen");
  if (!customer.ok) console.error("[smtp]", customer.error);
  else if (customer.skipped) console.error("[smtp] bevestiging overgeslagen");

  if (!ac.ok) console.warn("[activecampaign] failed", ac.error);
  else if (ac.skipped) console.warn("[activecampaign] skipped");

  const dealMissing = missingDealflowEnv();
  if (dealMissing.length) {
    console.warn(`[dealflow] skipped. Ontbrekend: ${dealMissing.join(", ")}.`);
  } else {
    await postDealflow(dealflow);
  }

  const mailOk = email.ok && !email.skipped && customer.ok && !customer.skipped;
  if (!mailOk) return { ok: false, error: staalMailError() };
  return { ok: true, reference: ref };
}

/**
 * Always staalaanvraag (starts the follow-up). One type tag per chosen panel:
 * staal-vinyplus, staal-keralit, or staal-overig. Several type tags can apply.
 */
export function staalAcTags(lines: string[]) {
  const tags = ["staalaanvraag"];
  let vinyplus = false;
  let keralit = false;
  let overig = false;
  for (const line of lines) {
    if (/viny\s?plus/i.test(line)) vinyplus = true;
    else if (/keralit/i.test(line)) keralit = true;
    else overig = true;
  }
  if (vinyplus) tags.push("staal-vinyplus");
  if (keralit) tags.push("staal-keralit");
  if (overig) tags.push("staal-overig");
  return tags;
}

function staalMailError() {
  const missing = missingMailEnv();
  const reach = `Bel ${site.phone} of WhatsApp ${site.mobileDisplay}, dan nemen we hem zelf op.`;
  if (!missing.length) return `De aanvraag is niet aangekomen. ${reach}`;
  return `De aanvraag is niet aangekomen. Ontbrekend: ${missing.join(", ")}. ${reach}`;
}

async function deliverLead(input: {
  email: string;
  name: string;
  phone: string;
  subject: string;
  text: string;
  note: string;
  attachments?: LeadAttachment[];
}) {
  const { firstName, lastName } = splitName(input.name);
  const [email, ac] = await Promise.all([
    sendLeadEmail({
      subject: input.subject,
      text: input.text,
      replyTo: input.email.trim(),
      attachments: input.attachments,
    }),
    syncActiveCampaignContact({
      email: input.email.trim(),
      firstName,
      lastName,
      phone: input.phone.trim(),
      note: input.note,
    }),
  ]);

  const emailOk = email.ok && !email.skipped;
  const acOk = ac.ok && !ac.skipped;
  if (!email.ok) console.error("[leads] e-mail", email.error);
  if (!ac.ok) console.error("[leads] ActiveCampaign", ac.error);
  if (email.ok && email.skipped) console.info("[leads] e-mail overgeslagen (geen provider)");
  if (ac.ok && ac.skipped) console.info("[leads] ActiveCampaign overgeslagen (geen sleutels)");
  if (emailOk || acOk) return null;
  return leadDeliveryError();
}

export async function submitQuoteLead(
  input: QuoteInput,
  attachments: LeadAttachment[] = [],
): Promise<QuoteResult> {
  if (input.companyWebsite.trim()) {
    return { ok: true, reference: "SKIP", estimate: estimateRange(1, true) };
  }

  const error = validateQuote(input);
  if (error) return { ok: false, error };

  const area = Number(input.areaM2.replace(",", "."));
  const estimate = estimateRange(area, input.wantsMontage);
  const ref = reference("KG");

  const parts = (input.parts ?? []).filter(Boolean);
  const kozijnen = parts.includes("Kozijnen");
  const colourNote = input.montageForm ? ` Kleur: ${input.colour?.trim() || "-"}.` : "";
  const frameNote = input.montageForm ? ` Aantal kozijnen: ${kozijnen ? input.frameCount?.trim() || "-" : "-"}.` : "";
  const surveyNote = input.montageForm && kozijnen ? " Inmeten: klant meet zelf." : "";
  const removalNote =
    input.montageForm && kozijnen ? ` Afvoer oud kozijn: ${frameRemovalLabel(input.removal) || "-"}.` : "";
  const place = [
    input.city.trim(),
    input.postcode?.trim() ?? "",
    input.address?.trim() ?? "",
  ]
    .filter(Boolean)
    .join(", ");
  const note = `Offerte ${ref}. ${area} m², ${input.profile}, montage ${input.wantsMontage ? "ja" : "nee"}, ${place}.${parts.length ? ` Waar: ${parts.join(", ")}.` : ""}${colourNote}${frameNote}${surveyNote}${removalNote} ${input.message.trim()}`;
  console.info("[offerte]", {
    reference: ref,
    city: input.city.trim(),
    areaM2: area,
    parts,
    photos: attachments.map((file) => ({ name: file.filename, bytes: file.content.length, type: file.contentType })),
    notes: input.message.trim(),
  });

  const deliveryError = await deliverLead({
    email: input.email,
    name: input.name,
    phone: input.phone,
    subject: `Offerte ${ref}`,
    text: quoteDeliveryLines(input, {
      area,
      reference: ref,
      photoNames: attachments.map((file) => file.filename),
    }).join("\n"),
    note,
    attachments,
  });
  if (deliveryError) return { ok: false, error: deliveryError };

  return { ok: true, reference: ref, estimate };
}

export async function submitSampleLead(input: SampleRequestInput): Promise<SampleLeadResult> {
  if (input.companyWebsite.trim()) {
    return { ok: true, reference: "SKIP" };
  }

  const error = validateSampleRequest(input);
  if (error) return { ok: false, error };

  const samples = input.samples.split("|").map((item) => item.trim()).filter(Boolean);
  const ref = reference("ST");

  const note = `Kleurstalen ${ref}. ${samples.join(", ")}. ${input.address.trim()}, ${input.postcode.trim()} ${input.city.trim()}.`;
  console.info("[stalen]", { reference: ref, count: samples.length });

  const deliveryError = await deliverLead({
    email: input.email,
    name: input.name,
    phone: input.phone,
    subject: `Kleurstalen ${ref}`,
    text: [
      `Nieuwe staalaanvraag ${ref}`,
      `Naam: ${input.name.trim()}`,
      `E-mail: ${input.email.trim()}`,
      `Telefoon: ${input.phone.trim()}`,
      `Adres: ${input.address.trim()}`,
      `Postcode: ${input.postcode.trim()}`,
      `Plaats: ${input.city.trim()}`,
      `Stalen: ${samples.join(", ")}`,
    ].join("\n"),
    note,
  });
  if (deliveryError) return { ok: false, error: deliveryError };

  return { ok: true, reference: ref };
}

export type WithdrawalInput = {
  name: string;
  email: string;
  phone: string;
  address: string;
  postcode: string;
  city: string;
  orderReference: string;
  orderedOn: string;
  receivedOn: string;
  goods: string;
  iban: string;
  companyWebsite: string;
};

export async function submitWithdrawalLead(
  input: WithdrawalInput,
): Promise<{ ok: true; reference: string } | { ok: false; error: string }> {
  if (input.companyWebsite.trim()) return { ok: true, reference: "SKIP" };
  if (input.name.trim().length < 2) return { ok: false, error: "Vul uw naam in." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    return { ok: false, error: "Vul een geldig e-mailadres in." };
  }
  if (input.goods.trim().length < 3) return { ok: false, error: "Vul in welke goederen u herroept." };

  const ref = reference("KG");
  const error = await deliverLead({
    email: input.email,
    name: input.name,
    phone: input.phone || site.phone,
    subject: `Herroeping ${ref}`,
    text: [
      `Herroeping ${ref}`,
      `Naam: ${input.name.trim()}`,
      `E-mail: ${input.email.trim()}`,
      `Telefoon: ${input.phone.trim() || "-"}`,
      `Adres: ${input.address.trim()}`,
      `Postcode: ${input.postcode.trim()}`,
      `Plaats: ${input.city.trim()}`,
      `Bestelnummer: ${input.orderReference.trim() || "-"}`,
      `Besteld op: ${input.orderedOn.trim() || "-"}`,
      `Ontvangen op: ${input.receivedOn.trim() || "-"}`,
      `Goederen: ${input.goods.trim()}`,
      `IBAN: ${input.iban.trim() || "-"}`,
    ].join("\n"),
    note: `Herroeping ${ref}. ${input.goods.trim()}`,
  });
  if (error) return { ok: false, error };
  return { ok: true, reference: ref };
}

export async function submitProjectQuoteLead(
  input: ProjectQuoteInput,
  attachments: LeadAttachment[] = [],
): Promise<{ ok: true; reference: string; quiet: boolean } | { ok: false; error: string }> {
  if (input.companyWebsite.trim()) {
    return { ok: true, reference: "SKIP", quiet: true };
  }

  const error = validateProjectQuote(input);
  if (error) return { ok: false, error };

  const ref = `OF-${Date.now().toString(36).toUpperCase()}`;
  const photoNames = attachments.map((file) => file.filename);
  const name = projectQuoteName(input);
  console.info("[projecten-offerte]", {
    reference: ref,
    photos: photoNames.length,
    gclid: Boolean(input.attribution.gclid),
  });

  const deliveryError = await deliverLead({
    email: input.email,
    name,
    phone: input.telefoon,
    subject: `${PROJECT_QUOTE_SOURCE} ${ref}`,
    text: projectQuoteMail(input, { reference: ref, photoNames }).join("\n"),
    note: `Bron: ${PROJECT_QUOTE_SOURCE}. ${ref}. ${name}. Postcode: ${input.postcode.trim() || "-"}. Huisnummer: ${input.huisnummer.trim() || "-"}.`,
    attachments,
  });
  if (deliveryError) return { ok: false, error: deliveryError };
  return { ok: true, reference: ref, quiet: false };
}

export async function submitBelgiumLead(
  input: BelgiumLeadInput,
): Promise<{ ok: true; reference: string; quiet: boolean } | { ok: false; error: string }> {
  if (input.companyWebsite.trim()) {
    return { ok: true, reference: "SKIP", quiet: true };
  }

  const error = validateBelgiumLead(input);
  if (error) return { ok: false, error };

  const ref = `BE-${Date.now().toString(36).toUpperCase()}`;
  console.info("[be-landingspagina]", {
    reference: ref,
    postcode: input.postcode.trim(),
    brand: input.brand.trim(),
    customerType: input.customerType.trim(),
  });

  const deliveryError = await deliverLead({
    email: input.email,
    name: input.name,
    phone: input.phone,
    subject: `${BE_LEAD_SOURCE} ${ref}`,
    text: belgiumLeadMail(input, { reference: ref }).join("\n"),
    note: `Bron: ${BE_LEAD_SOURCE}. ${ref}. ${input.name.trim()}. ${input.postcode.trim()} ${input.city.trim()}. ${input.brand.trim()}. ${input.customerType.trim()}.`,
  });
  if (deliveryError) return { ok: false, error: deliveryError };
  return { ok: true, reference: ref, quiet: false };
}

export async function submitZakelijkAccountLead(
  input: ZakelijkAccountInput,
): Promise<{ ok: true; reference: string } | { ok: false; error: string }> {
  if (input.companyWebsite.trim()) return { ok: true, reference: "SKIP" };

  const error = validateZakelijkAccount(input);
  if (error) return { ok: false, error };

  const ref = `ZA-${Date.now().toString(36).toUpperCase()}`;
  console.info("[zakelijk]", { reference: ref, company: input.company.trim() });
  const deliveryError = await deliverLead({
    email: input.email,
    name: input.contactName,
    phone: input.phone.trim(),
    subject: ZAKELIJK_ACCOUNT_SUBJECT,
    text: zakelijkAccountMail(input, ref).join("\n"),
    note: `${ZAKELIJK_ACCOUNT_SUBJECT} ${ref}. ${input.company.trim()}. KvK ${input.kvk.replace(/\D/g, "")}.`,
  });
  if (deliveryError) return { ok: false, error: deliveryError };
  return { ok: true, reference: ref };
}
