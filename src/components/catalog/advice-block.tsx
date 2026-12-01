import { site } from "@/lib/site";

export function adviceWhatsappText() {
  return `WhatsApp ${site.whatsapp.replace("https://wa.me/", "+")}`;
}

export function AdviceBlock() {
  return (
    <aside className="border border-kg-lijn bg-kg-kalk p-4">
      <h2 className="text-[17px] font-medium">Advies nodig?</h2>
      <p className="mt-2 text-[15px] leading-[1.5] text-kg-text-2">
        Twijfelt u over kleur, profiel of het aantal? Bel ons, dan rekenen we met u mee.
      </p>
      <p className="mt-3 font-mono text-[15px]">
        <a href={site.phoneHref}>{site.phone}</a>
        {" · "}
        <a href={site.mobileHref}>{site.mobileDisplay}</a>
      </p>
      <p className="mt-2 text-[15px]">
        <a href={site.whatsapp}>{adviceWhatsappText()}</a>
      </p>
      <p className="mt-2 text-[13px] leading-snug text-kg-text-2">
        U krijgt binnen 24 uur bericht. Montage door Cavemen kan via een offerte.
      </p>
    </aside>
  );
}
