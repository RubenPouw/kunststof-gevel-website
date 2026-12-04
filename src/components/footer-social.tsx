import { footerSocial, type FooterSocialKey } from "@/lib/site";

function SocialIcon({ name }: { name: FooterSocialKey }) {
  return (
    <svg
      viewBox="0 0 48 48"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
    >
      {name === "instagram" ? (
        <>
          <rect x="8" y="8" width="32" height="32" />
          <circle cx="24" cy="24" r="7" />
          <path d="M32 14.2h3.2v3.2H32z" fill="currentColor" stroke="none" />
        </>
      ) : (
        <>
          <rect x="8" y="8" width="32" height="32" />
          <path d="M17.2 22.2V34" />
          <path d="M15.6 15.6h3.2v3.2h-3.2z" fill="currentColor" stroke="none" />
          <path d="M24 34V22.2h9.2V34" />
        </>
      )}
    </svg>
  );
}

export function FooterSocial() {
  const items = footerSocial.filter((item) => item.href.length > 0);
  if (!items.length) return null;

  return (
    <ul className="mt-6 flex flex-wrap gap-2" aria-label="Social media">
      {items.map((item) => (
        <li key={item.key}>
          <a
            href={item.href}
            target="_blank"
            rel="noopener"
            aria-label={item.label}
            className="grid size-11 place-items-center text-kg-kalk no-underline transition-colors duration-150 hover:text-white hover:no-underline focus-visible:outline-kg-kalk"
          >
            <SocialIcon name={item.key} />
          </a>
        </li>
      ))}
    </ul>
  );
}
