import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { smtpPayload } from "../src/lib/mail.ts";
import { photoError } from "../src/lib/quote-photos.ts";

test("foto's blijven binnen aantal, type en grootte", () => {
  assert.equal(photoError([{ name: "gevel.jpg", type: "image/jpeg", size: 1000 }]), null);
  assert.match(photoError([{ name: "plan.pdf", type: "application/pdf", size: 1000 }]) ?? "", /jpg/);
  assert.match(photoError([{ name: "groot.jpg", type: "image/jpeg", size: 11 * 1024 * 1024 }]) ?? "", /10 MB/);
  assert.match(
    photoError(Array.from({ length: 6 }, (_, index) => ({ name: `${index}.jpg`, type: "image/jpeg", size: 10 }))) ?? "",
    /5/,
  );
});

test("heic zonder mime-type en image/heif blijven geldig", () => {
  assert.equal(photoError([{ name: "situatie.heic", type: "", size: 400 }]), null);
  assert.equal(photoError([{ name: "situatie.heic", type: "image/heif", size: 400 }]), null);
  assert.match(photoError([{ name: "plan.pdf", type: "application/pdf", size: 20 }]) ?? "", /jpg, png, heic of webp/);
});

test("de montage-upload is een dropzone en de proxy laat 5 x 10 MB door", () => {
  const form = readFileSync(new URL("../src/components/quote-form.tsx", import.meta.url), "utf8");
  const config = readFileSync(new URL("../next.config.ts", import.meta.url), "utf8");
  const page = readFileSync(new URL("../src/app/projecten/page.tsx", import.meta.url), "utf8");
  assert.match(form, /data-upload="dropzone"/);
  assert.equal(form.includes("Geen spam"), false);
  assert.match(form, /MaterialRequestNotice/);
  assert.match(form, /MontageRequestNotice/);
  assert.match(form, /Foto&apos;s kiezen/);
  assert.match(form, /of sleep ze hierheen/);
  assert.match(form, /className="sr-only"/);
  assert.match(form, /Verwijderen/);
  assert.match(form, /bg-kg-orange-300/);
  assert.equal(form.includes("\u2014") || form.includes("\u2013"), false);
  assert.match(config, /proxyClientMaxBodySize:\s*"60mb"/);
  assert.match(config, /bodySizeLimit:\s*"60mb"/);
  assert.match(page, /ProjectThumbGrid/);
  assert.match(page, /lg:grid-rows-\[auto_minmax\(168px,1fr\)_auto\]/);
  assert.equal(page.includes("\u2014") || page.includes("\u2013"), false);
});

test("de smtp-mail hangt de foto aan de tekst", () => {
  const payload = smtpPayload(
    {
      subject: "Offerte TEST",
      text: "Naam: TEST Webshop\nWaar gaat het om: Gevel\nBericht: Keralit, 35 stuks",
      attachments: [{ filename: "test.png", contentType: "image/png", content: Buffer.from("png") }],
    },
    "info@kunststof-gevel.nl",
    "info@kunststof-gevel.nl",
  );
  assert.match(payload, /multipart\/mixed/);
  assert.match(payload, /TEST Webshop/);
  assert.match(payload, /Waar gaat het om: Gevel/);
  assert.match(payload, /filename="test\.png"/);
  assert.match(payload, /Content-Transfer-Encoding: base64/);
});
