const INK = "#1B2838";

export type ChoiceSketchKind =
  | "verstek"
  | "hvl"
  | "stomp"
  | "aanslag"
  | "dorpel-doorlopend"
  | "dorpel-laag"
  | "beslag-zwaar"
  | "beslag-basis"
  | "kruk"
  | "kruk-slot"
  | "kruk-wit"
  | "kruk-alu"
  | "kruk-zwart"
  | "hor-geen"
  | "hor-inzet"
  | "hor-plisse";

export function ChoiceSketch({ kind }: { kind: ChoiceSketchKind }) {
  const gradient = `sketch-glass-${kind}`;
  return (
    <svg viewBox="0 0 160 96" className="h-full w-full" data-sketch={kind} aria-hidden="true">
      <defs>
        <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F7FBFF" />
          <stop offset="1" stopColor="#C5D8EE" />
        </linearGradient>
      </defs>
      <SketchBody kind={kind} glass={`url(#${gradient})`} />
    </svg>
  );
}

function SketchBody({ kind, glass }: { kind: ChoiceSketchKind; glass: string }) {
  if (kind === "verstek" || kind === "hvl") return <CornerSketch butt={kind === "hvl"} glass={glass} />;
  if (kind === "stomp" || kind === "aanslag") return <RebateSketch lip={kind === "aanslag"} glass={glass} />;
  if (kind === "dorpel-doorlopend" || kind === "dorpel-laag") return <SillSketch low={kind === "dorpel-laag"} glass={glass} />;
  if (kind === "beslag-zwaar" || kind === "beslag-basis") return <LockSketch heavy={kind === "beslag-zwaar"} glass={glass} />;
  if (kind === "kruk" || kind === "kruk-slot") return <HandleSketch locked={kind === "kruk-slot"} fill="#FFFFFF" glass={glass} />;
  if (kind === "kruk-wit") return <HandleSketch locked={false} fill="#FFFFFF" glass={glass} />;
  if (kind === "kruk-alu") return <HandleSketch locked={false} fill="#C5CCD1" glass={glass} />;
  if (kind === "kruk-zwart") return <HandleSketch locked={false} fill="#1C1C1C" glass={glass} />;
  if (kind === "hor-geen") return <ScreenSketch mode="geen" glass={glass} />;
  if (kind === "hor-inzet") return <ScreenSketch mode="inzet" glass={glass} />;
  return <ScreenSketch mode="plisse" glass={glass} />;
}

function stroke() {
  return { stroke: INK, strokeWidth: 1.6 };
}

function CornerSketch({ butt, glass }: { butt: boolean; glass: string }) {
  return (
    <g>
      <rect x="28" y="14" width="104" height="68" fill="#FFFFFF" {...stroke()} />
      <rect x="46" y="32" width="68" height="32" fill={glass} {...stroke()} />
      {butt ? (
        <>
          <line x1="46" y1="14" x2="46" y2="32" stroke={INK} strokeWidth="1.6" />
          <line x1="114" y1="14" x2="114" y2="32" stroke={INK} strokeWidth="1.6" />
        </>
      ) : (
        <>
          <line x1="28" y1="14" x2="46" y2="32" stroke={INK} strokeWidth="1.6" />
          <line x1="132" y1="14" x2="114" y2="32" stroke={INK} strokeWidth="1.6" />
        </>
      )}
    </g>
  );
}

function RebateSketch({ lip, glass }: { lip: boolean; glass: string }) {
  return (
    <g>
      <rect x="18" y="22" width="28" height="52" fill="#F4F2ED" {...stroke()} />
      <rect x="46" y="18" width="22" height="60" fill="#FFFFFF" {...stroke()} />
      <rect x="68" y="28" width="62" height="40" fill={glass} {...stroke()} />
      {lip ? <rect x="36" y="14" width="14" height="68" fill="#FFFFFF" {...stroke()} /> : null}
    </g>
  );
}

function SillSketch({ low, glass }: { low: boolean; glass: string }) {
  const sillY = low ? 74 : 64;
  const sillH = low ? 8 : 18;
  return (
    <g>
      <rect x="36" y="12" width="88" height="52" fill="#FFFFFF" {...stroke()} />
      <rect x="50" y="24" width="60" height="28" fill={glass} {...stroke()} />
      <rect x="28" y={sillY} width="104" height={sillH} fill="#FFFFFF" {...stroke()} />
      <line x1="22" y1="90" x2="138" y2="90" stroke={INK} strokeWidth="1.6" />
    </g>
  );
}

function LockSketch({ heavy, glass }: { heavy: boolean; glass: string }) {
  const points = heavy ? [28, 48, 68] : [48];
  return (
    <g>
      <rect x="34" y="12" width="70" height="72" fill="#FFFFFF" {...stroke()} />
      <rect x="48" y="22" width="42" height="52" fill={glass} {...stroke()} />
      {points.map((y) => (
        <g key={y}>
          <circle cx="112" cy={y} r="4.5" fill="#FFFFFF" stroke={INK} strokeWidth="1.6" />
          <line x1="104" y1={y} x2="108" y2={y} stroke={INK} strokeWidth="1.6" />
        </g>
      ))}
    </g>
  );
}

function HandleSketch({ locked, fill, glass }: { locked: boolean; fill: string; glass: string }) {
  return (
    <g>
      <rect x="28" y="16" width="104" height="64" fill="#FFFFFF" {...stroke()} />
      <rect x="46" y="28" width="48" height="40" fill={glass} {...stroke()} />
      <rect x="96" y="40" width="10" height="22" fill={fill} stroke={INK} strokeWidth="1.6" />
      <rect x="90" y="36" width="22" height="8" rx="1" fill={fill} stroke={INK} strokeWidth="1.6" />
      {locked ? <circle cx="101" cy="68" r="3.2" fill="none" stroke={INK} strokeWidth="1.6" /> : null}
    </g>
  );
}

function ScreenSketch({ mode, glass }: { mode: "geen" | "inzet" | "plisse"; glass: string }) {
  const lines = mode === "plisse" ? [58, 66, 74, 82, 90, 98] : [];
  return (
    <g>
      <rect x="36" y="10" width="88" height="76" fill="#FFFFFF" {...stroke()} />
      <rect x="50" y="22" width="60" height="52" fill={glass} {...stroke()} />
      {mode === "inzet"
        ? [56, 64, 72, 80, 88, 96].map((x) => <line key={x} x1={x} y1="26" x2={x} y2="70" stroke={INK} strokeWidth="0.7" />)
        : null}
      {lines.map((x) => (
        <path key={x} d={`M ${x} 24 Q ${x + 3} 36 ${x} 48 T ${x} 72`} fill="none" stroke={INK} strokeWidth="1.1" />
      ))}
    </g>
  );
}
