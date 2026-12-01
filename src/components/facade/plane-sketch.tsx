import type { PlaneShape } from "@/lib/facade/planes";

export function PlaneSketch({
  shape,
  widthLabel,
  heightLabel,
  openings,
  hex,
  title,
}: {
  shape: PlaneShape;
  widthLabel: string;
  heightLabel: string;
  openings: boolean;
  hex: string;
  title: string;
}) {
  const fill = hex || "#C9C4B8";
  const ready = Boolean(widthLabel && heightLabel);
  const wall =
    shape === "puntgevel" ? "36,156 284,156 160,28" : null;

  return (
    <figure className="border border-kg-lijn bg-white">
      <svg viewBox="0 0 320 210" role="img" aria-label={title} className="h-auto w-full">
        <rect x="0" y="0" width="320" height="210" fill="#F4F2ED" />
        {ready ? (
          <>
            {shape === "puntgevel" ? (
              <polygon points={wall ?? ""} fill={fill} stroke="#1B2838" strokeWidth="2" />
            ) : (
              <rect x="36" y="28" width="248" height="128" fill={fill} stroke="#1B2838" strokeWidth="2" />
            )}
            {openings ? (
              <rect
                x="132"
                y={shape === "puntgevel" ? "108" : "72"}
                width="56"
                height="40"
                fill="#F4F2ED"
                stroke="#1B2838"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
            ) : null}
            <text x="160" y="188" textAnchor="middle" fill="#1B2838" className="font-mono" fontSize="13">
              {widthLabel} m
            </text>
            <text x="306" y="100" textAnchor="end" fill="#1B2838" className="font-mono" fontSize="13">
              {heightLabel} m
            </text>
          </>
        ) : (
          <text x="160" y="108" textAnchor="middle" fill="#1B2838" fontSize="14">
            Vul breedte en hoogte in
          </text>
        )}
      </svg>
      <figcaption className="border-t border-kg-lijn px-3 py-2 font-mono text-[12px] text-kg-text-2">
        Schets van de buitenmaat. Ramen staan als aanduiding, niet op de echte plek.
      </figcaption>
    </figure>
  );
}
