import { frameFaceMm, drawingBox, workingDrawingSvg } from "@/lib/kozijnen/drawing";
import type { Layout } from "@/lib/kozijnen/layouts";
import type { KozijnConfig } from "@/lib/kozijnen/model";

/** Beeldvlak van een typekaart. De tekening vult ongeveer twee derde van de hoogte. */
const TILE_PLANE = 4 / 3;
const TILE_HEIGHT = 0.66;
const TILE_MAX_WIDTH = 0.84;

function tileDrawingHtml(svg: string) {
  return svg
    .replace(
      `<rect width="100%" height="100%" fill="#FFFFFF"/>`,
      `<rect width="100%" height="100%" fill="none"/>`,
    )
    .replace(`style="display:block;width:100%;height:auto"`, `style="display:block;width:100%;height:100%"`);
}

function TileDrawing({
  box,
  svg,
  height,
  maxWidth,
}: {
  box: { width: number; height: number };
  svg: string;
  height: number;
  maxWidth: number;
}) {
  const ratio = box.width / box.height;
  const widthPercent = Math.min(maxWidth, (height / TILE_PLANE) * ratio) * 100;
  return (
    <figure className="relative m-0 aspect-[4/3] w-full overflow-hidden bg-transparent">
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
        style={{ width: `${widthPercent}%`, aspectRatio: `${box.width} / ${box.height}` }}
        dangerouslySetInnerHTML={{ __html: tileDrawingHtml(svg) }}
      />
    </figure>
  );
}

export function KozijnDrawing({
  layout,
  config,
  caption = true,
  prefix,
  fit = false,
  plain = false,
  tile = false,
  tileHeight = TILE_HEIGHT,
  tileMaxWidth = TILE_MAX_WIDTH,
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
  /** Vast beeldvlak. De tekening blijft binnen de kaart, gecentreerd. */
  tile?: boolean;
  /** Deel van de vlakhoogte dat de tekening vult. */
  tileHeight?: number;
  /** Grootste breedte van de tekening, als deel van het vlak. */
  tileMaxWidth?: number;
  fitHeight?: string;
}) {
  const sized = {
    ...config,
    width: config.width > 0 ? config.width : layout.defaultWidth,
    height: config.height > 0 ? config.height : layout.defaultHeight,
  };
  const bare = plain || tile;
  const box = drawingBox(sized, bare);
  const svg = workingDrawingSvg(layout, sized, prefix ?? layout.slug, bare);
  if (tile) return <TileDrawing box={box} svg={svg} height={tileHeight} maxWidth={tileMaxWidth} />;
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
