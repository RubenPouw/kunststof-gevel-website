export function prepareLegalHtml(html: string) {
  const withoutTitle = html.replace(/<h1(\s[^>]*)?>/gi, "<h2>").replace(/<\/h1>/gi, "</h2>");
  return withoutTitle.replace(/href="(\/[^"]*)"/g, (_match, href: string) => {
    const hashAt = href.indexOf("#");
    const path = hashAt === -1 ? href : href.slice(0, hashAt);
    const hash = hashAt === -1 ? "" : href.slice(hashAt);
    const clean = path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path;
    return `href="${clean}${hash}"`;
  });
}

export function LegalHtml({ html }: { html: string }) {
  return (
    <div
      className="legal-html [&_a]:underline [&_blockquote]:mt-4 [&_blockquote]:border [&_blockquote]:border-kg-lijn [&_blockquote]:bg-white [&_blockquote]:p-4 [&_h2]:mt-8 [&_h2]:scroll-mt-[calc(var(--kg-chrome)+16px)] [&_li]:mt-1 [&_ol]:mt-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mt-3 [&_table]:mt-4 [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-kg-lijn [&_td]:p-2 [&_td]:align-top [&_th]:border [&_th]:border-kg-lijn [&_th]:p-2 [&_th]:text-left [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5"
      dangerouslySetInnerHTML={{ __html: prepareLegalHtml(html) }}
    />
  );
}

export function PdfButton({ href, children }: { href: string; children: string }) {
  return (
    <a
      href={href}
      className="inline-flex min-h-11 items-center border border-kg-navy px-4 text-[15px] font-medium text-kg-navy no-underline hover:bg-kg-kalk"
    >
      {children}
    </a>
  );
}
