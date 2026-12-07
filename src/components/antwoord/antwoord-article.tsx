import Link from "next/link";

import { RichText } from "@/components/seo/article";
import { JsonLd } from "@/components/seo/json-ld";
import type { AntwoordPage } from "@/data/antwoord/types";
import { breadcrumbJsonLd, faqJsonLd } from "@/lib/seo/schema";

export function AntwoordArticle({ page }: { page: AntwoordPage }) {
  return (
    <article className="container-kg max-w-3xl py-12 sm:py-16">
      <JsonLd data={faqJsonLd([...page.faqs])} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: page.title, path: `/antwoord/${page.slug}` },
        ])}
      />
      <p className="font-mono text-[13px] text-kg-text-2">
        <Link href="/" className="no-underline hover:underline">
          Home
        </Link>
      </p>
      <h1 className="mt-3">{page.title}</h1>
      <div className="mt-4 space-y-3 text-[18px] leading-[1.5]">
        {page.answer.map((sentence) => (
          <p key={sentence}>
            <RichText text={sentence} />
          </p>
        ))}
      </div>

      <h2 className="mt-10 text-[22px] font-bold tracking-[-0.03em]">{page.table.caption}</h2>
      <div className="mt-4 max-w-full overflow-x-auto border border-kg-lijn">
        <table className="w-full min-w-[24rem] border-collapse text-left text-[15px] leading-[1.45]">
          <thead>
            <tr className="bg-kg-kalk">
              {page.table.headers.map((header) => (
                <th key={header} scope="col" className="border-b border-kg-lijn px-3 py-2 font-medium">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {page.table.rows.map((row) => (
              <tr key={row.join("|")} className="border-b border-kg-lijn last:border-b-0">
                {row.map((cell, index) => (
                  <td key={`${row[0]}-${index}`} className="px-3 py-2 align-top text-kg-text-2">
                    <RichText text={cell} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {page.sections.map((section) => (
        <section key={section.heading} className="mt-10">
          <h2 className="text-[22px] font-bold tracking-[-0.03em]">{section.heading}</h2>
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph} className="mt-3 text-[16px] leading-[1.5] text-kg-text-2">
              <RichText text={paragraph} />
            </p>
          ))}
        </section>
      ))}

      {page.faqs.length > 0 ? (
        <section className="mt-10">
          <h2 className="text-[22px] font-bold tracking-[-0.03em]">Veelgestelde vragen</h2>
          <dl className="mt-4 space-y-4">
            {page.faqs.map((faq) => (
              <div key={faq.q} className="border border-kg-lijn bg-white p-4">
                <dt className="font-medium">{faq.q}</dt>
                <dd className="mt-2 text-[16px] leading-[1.5] text-kg-text-2">
                  <RichText text={faq.a} />
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}
    </article>
  );
}
