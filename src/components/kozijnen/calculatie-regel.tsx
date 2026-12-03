import { calculatieTekst } from "@/lib/kozijnen/calculaties";
import { cn } from "@/lib/utils";

/** Klein grijs regeltje. Onder de drempel rendert dit niets. */
export function CalculatieRegel({ count, onDark = false }: { count: number | null; onDark?: boolean }) {
  if (count == null) return null;
  const tekst = calculatieTekst(count);
  if (!tekst) return null;
  return (
    <p
      className={cn(
        "mt-1 flex items-center gap-1.5 font-sans text-[13px] leading-snug",
        onDark ? "text-kg-grind" : "text-kg-text-2",
      )}
    >
      <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" />
      {tekst}
    </p>
  );
}
