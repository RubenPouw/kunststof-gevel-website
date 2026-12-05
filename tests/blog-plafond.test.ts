import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { generateMetadata } from "../src/app/blog/[slug]/page.tsx";
import { SeoArticle } from "../src/components/seo/article.tsx";
import { blogPosts, getBlogPost } from "../src/data/blog/posts.ts";
import { lookupRedirect, resolveNavigation } from "../src/lib/seo/redirects.ts";

const BANNED =
  /085[-\s]?4010650|06[-\s]?46011057|—|–|Eén bedrag na opname|Geen meerwerk|inclusief hoekprofielen, startlatten en afvoer van zaagresten|Cavemen|\b(Duafort|Canexel|Linerio|Wonderboard|Eko4u|Eko)\b|mailto:/;

const SLUGS = ["overkapping-plafond-kunststof", "carport-plafond-bekleden-kunststof"] as const;

test("the two plafond guides sit on the blog index with the marketing titles", () => {
  assert.equal(getBlogPost("overkapping-plafond-kunststof")?.h1, "Plafond overkapping of veranda afwerken met kunststof");
  assert.equal(
    getBlogPost("overkapping-plafond-kunststof")?.documentTitle,
    "Overkapping plafond van kunststof | Kunststof-gevel.nl",
  );
  assert.equal(
    getBlogPost("overkapping-plafond-kunststof")?.description,
    "Overkapping plafond afwerken met kunststof panelen? Materiaalkeuze, kleur, spotjes, ventilatie en montage stap voor stap uitgelegd.",
  );
  assert.equal(getBlogPost("carport-plafond-bekleden-kunststof")?.h1, "Carport plafond bekleden met kunststof: zo doe je dat");
  assert.equal(
    getBlogPost("carport-plafond-bekleden-kunststof")?.documentTitle,
    "Carport plafond bekleden met kunststof | Kunststof-gevel.nl",
  );
  const carportDescription = getBlogPost("carport-plafond-bekleden-kunststof")?.description ?? "";
  assert.ok(carportDescription.length > 0 && carportDescription.length <= 155, carportDescription);
  const index = blogPosts.map((post) => post.slug);
  assert.ok(index.indexOf("overkapping-plafond-kunststof") < index.indexOf("carport-plafond-bekleden-kunststof"));
  assert.ok(index.indexOf("carport-plafond-bekleden-kunststof") < index.indexOf("steenlook-vensterbank"));
});

test("document titles stay absolute and the article schema uses the H1", async () => {
  const overkapping = await generateMetadata({ params: Promise.resolve({ slug: "overkapping-plafond-kunststof" }) });
  const carport = await generateMetadata({ params: Promise.resolve({ slug: "carport-plafond-bekleden-kunststof" }) });
  assert.deepEqual(overkapping.title, { absolute: "Overkapping plafond van kunststof | Kunststof-gevel.nl" });
  assert.deepEqual(carport.title, { absolute: "Carport plafond bekleden met kunststof | Kunststof-gevel.nl" });
  assert.equal(overkapping.alternates && "canonical" in overkapping.alternates ? overkapping.alternates.canonical : "", "/blog/overkapping-plafond-kunststof");
  assert.equal(carport.description?.length ?? 0, getBlogPost("carport-plafond-bekleden-kunststof")?.description.length);
  const page = await import("../src/app/blog/[slug]/page.tsx");
  const html = renderToStaticMarkup(await page.default({ params: Promise.resolve({ slug: "overkapping-plafond-kunststof" }) }));
  assert.match(html, /<h1[^>]*>Plafond overkapping of veranda afwerken met kunststof<\/h1>/);
  assert.match(html, /"@type":"Article"/);
  assert.match(html, /"headline":"Plafond overkapping of veranda afwerken met kunststof"/);
  assert.match(html, /"@type":"FAQPage"/);
  assert.match(html, /\/images\/blog\/overkapping-plafond-hero\.webp/);
});

test("old WP slugs redirect to the blog in one hop", () => {
  const hops: Array<[string, string]> = [
    ["/overkapping-plafond-kunststof/", "/blog/overkapping-plafond-kunststof"],
    ["/carport-plafond-bekleden-kunststof", "/blog/carport-plafond-bekleden-kunststof"],
  ];
  for (const [from, to] of hops) {
    const row = lookupRedirect(from);
    assert.equal(row.status, "301", from);
    assert.equal(row.to, to, from);
    assert.equal(lookupRedirect(to).status, "200", to);
    const apex = resolveNavigation({ host: "kunststof-gevel.nl", pathname: from, search: "" });
    assert.equal(apex.action, "redirect", from);
    if (apex.action !== "redirect") continue;
    assert.equal(apex.pathname, to, from);
    assert.equal(apex.host, "www.kunststof-gevel.nl", from);
  }
});

test("plafond guides keep the house rules, local images and mapped links", () => {
  for (const slug of SLUGS) {
    const post = getBlogPost(slug);
    assert.ok(post, slug);
    if (!post) continue;
    const text = JSON.stringify(post);
    assert.equal(BANNED.test(text), false, slug);
    assert.equal(post.image?.src.startsWith("/images/blog/"), true, slug);
    assert.equal(existsSync(new URL(`../public${post.image?.src}`, import.meta.url)), true, post.image?.src);
    for (const section of post.sections) {
      if (!section.image) continue;
      assert.equal(section.image.src.startsWith("/images/blog/"), true, section.image.src);
      assert.equal(existsSync(new URL(`../public${section.image.src}`, import.meta.url)), true, section.image.src);
      assert.ok(section.image.alt.length > 10, section.image.alt);
    }
    assert.equal(text.includes("/product/"), false, slug);
    assert.equal(text.includes("kunststof-gevel.nl/"), false, slug);
    const html = renderToStaticMarkup(
      createElement(SeoArticle, {
        intro: post.intro,
        sections: post.sections,
        faqs: post.faqs,
        links: post.links,
        faqSchema: false,
      }),
    );
    assert.match(html, /<h2/);
    assert.match(html, /<table/);
    assert.match(html, /href="\/staalaanvraag"/);
    assert.match(html, /href="\/plafondpanelen\/overstek"/);
    assert.match(html, /href="\/producten\/florence-buitenplafond-paneel-250x16-5-mm"/);
    assert.match(html, /href="\/producten\/startprofiel-2-dl-florence-buitenplafond"/);
    assert.equal(html.includes("mailto:"), false, slug);
    assert.equal(html.includes("]("), false, slug);
  }

  const overkapping = JSON.stringify(getBlogPost("overkapping-plafond-kunststof"));
  assert.match(overkapping, /\/blog\/carport-plafond-bekleden-kunststof/);
  assert.match(overkapping, /kunststof gevelbekleding\]\(\/\)/);
  const carport = JSON.stringify(getBlogPost("carport-plafond-bekleden-kunststof"));
  assert.match(carport, /kunststof rabatdelen\]\(\/rabatdelen\)/);
  assert.match(carport, /florence-h-verbindingprofiel-16-5mm/);
  assert.match(carport, /kunststof plafondpaneel 250 mm voor buiten\]\(\/plafondpanelen\/overstek\)/);
});
