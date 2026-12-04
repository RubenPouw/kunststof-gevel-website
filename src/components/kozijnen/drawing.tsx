import { frameFaceMm, drawingBox, workingDrawingSvg } from "@/lib/kozijnen/drawing";
import type { Layout } from "@/lib/kozijnen/layouts";
import type { KozijnConfig } from "@/lib/kozijnen/model";

export function KozijnDrawing({
  layout,
  config,
  caption = true,
  prefix,
  fit = false,
  plain = false,
  fitHeight = "6.5rem",
}: {
  layout: Layout;
  config: KozijnConfig;
  caption?: boolean;
  prefix?: string;
  /** Vaste hoogte voor een keuzetegel. De tekening schaalt mee, zonder te croppen. */
  fit?: boolean;
  /** Keuzekaart: alleen het kozijn, zonder maatlijnen. */
  plain?: boolean;
  fitHeight?: string;
}) {
  const sized = {
    ...config,
    width: config.width > 0 ? config.width : layout.defaultWidth,
    height: config.height > 0 ? config.height : layout.defaultHeight,
  };
  const box = drawingBox(sized, plain);
  const svg = workingDrawingSvg(layout, sized, prefix ?? layout.slug, plain);
  const face = frameFaceMm(layout.slug);
  return (
    <figure className="m-0 bg-white">
      <div
        className={fit ? "mx-auto max-w-full" : "w-full"}
        style={
          fit
            ? { height: fitHeight, width: `min(100%, calc(${fitHeight} * ${box.width} / ${box.height}))` }
            : { aspectRatio: `${Math.round(box.width)} / ${Math.round(box.height)}` }
        }
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      {caption ? (
        <figcaption className="mt-3 text-[14px] leading-snug text-kg-navy">
          U configureert dit kozijn vanaf het buitenaanzicht.
          <span className="mt-1 block font-mono text-[12px] text-kg-text-2">
            {face == null ? "Maten in mm." : `Maten in mm. Het kader is ${face} mm in het aanzicht.`}
          </span>
        </figcaption>
      ) : null}
    </figure>
  );
}
