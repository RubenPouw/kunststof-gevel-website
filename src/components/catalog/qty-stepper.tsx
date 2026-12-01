export function QtyStepper({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange: (next: number) => void;
  label: string;
}) {
  return (
    <div className="flex h-10 w-[120px] items-stretch border border-kg-lijn bg-white">
      <button
        type="button"
        className="grid w-9 place-items-center"
        onClick={() => onChange(Math.max(1, value - 1))}
        aria-label={`Minder ${label}`}
      >
        −
      </button>
      <input
        value={value}
        onChange={(event) => onChange(Math.max(1, Number(event.target.value) || 1))}
        inputMode="numeric"
        className="min-w-0 flex-1 border-x border-kg-lijn bg-kg-kalk text-center font-mono text-[14px]"
        aria-label={`Aantal ${label}`}
      />
      <button
        type="button"
        className="grid w-9 place-items-center"
        onClick={() => onChange(value + 1)}
        aria-label={`Meer ${label}`}
      >
        +
      </button>
    </div>
  );
}
