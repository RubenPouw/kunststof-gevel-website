"use client";

import { useActionState, useEffect, useRef, useState, type ReactNode } from "react";

import { submitQuote, type QuoteActionState } from "@/app/offerte/actions";
import { buttonVariants } from "@/components/ui/button";
import { useLeadDefaults } from "@/lib/account";
import { formatPrice } from "@/lib/format";
import { FRAME_REMOVAL_OPTIONS, MONTAGE_PARTS, type MontagePart } from "@/lib/montage-quote";
import { photoError } from "@/lib/quote-photos";
import { estimateRange, quoteProfiles } from "@/lib/quote";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

const fieldClass =
  "min-h-11 w-full border border-[var(--color-border-strong)] bg-surface px-3 text-[15px] outline-none focus:border-brand focus:shadow-[inset_0_0_0_1px_var(--color-focus)]";

const initialState: QuoteActionState = { error: null };

export function QuoteForm({
  idPrefix = "quote",
  defaultMontage = true,
  plain = false,
  initialArea = "",
  initialMessage = "",
  initialParts = [],
  indicativeNote,
  montageExtras = false,
}: {
  idPrefix?: string;
  /** Montage staat aan. De bezoeker kan het uitvinken. */
  defaultMontage?: boolean;
  /** Zonder eigen kader, als het formulier al in een kaart staat. */
  plain?: boolean;
  initialArea?: string;
  initialMessage?: string;
  initialParts?: readonly MontagePart[];
  /** Vaste indicatie uit de winkelwagen. Vervangt de bandbreedte. */
  indicativeNote?: string;
  /** Foto's en de keuze waar het om gaat. Alleen op de montage-offerte. */
  montageExtras?: boolean;
} = {}) {
  const defaults = useLeadDefaults();
  return (
    <QuoteFields
      key={`${idPrefix}-${defaults.email || "gast"}-${defaultMontage ? "montage" : "materiaal"}-${initialArea}-${initialMessage.length}-${initialParts.join(",")}`}
      defaults={defaults}
      idPrefix={idPrefix}
      defaultMontage={defaultMontage}
      plain={plain}
      initialArea={initialArea}
      initialMessage={initialMessage}
      initialParts={initialParts}
      indicativeNote={indicativeNote}
      montageExtras={montageExtras}
    />
  );
}

function QuoteFields({
  defaults,
  idPrefix,
  defaultMontage,
  plain,
  initialArea,
  initialMessage,
  initialParts,
  indicativeNote,
  montageExtras,
}: {
  defaults: { name: string; email: string; phone: string };
  idPrefix: string;
  defaultMontage: boolean;
  plain: boolean;
  initialArea: string;
  initialMessage: string;
  initialParts: readonly MontagePart[];
  indicativeNote?: string;
  montageExtras: boolean;
}) {
  const [state, action, pending] = useActionState(submitQuote, initialState);
  const [name, setName] = useState(defaults.name);
  const [email, setEmail] = useState(defaults.email);
  const [phone, setPhone] = useState(defaults.phone);
  const [areaM2, setAreaM2] = useState(initialArea);
  const [message, setMessage] = useState(initialMessage);
  const [montage, setMontage] = useState(defaultMontage);
  const [parts, setParts] = useState<MontagePart[]>([...initialParts]);
  const [colour, setColour] = useState("");
  const [frameCount, setFrameCount] = useState("");
  const [removal, setRemoval] = useState("zelf");
  const [photos, setPhotos] = useState<File[]>([]);
  const [photoMessage, setPhotoMessage] = useState<string | null>(null);
  const [fieldMessage, setFieldMessage] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const photoInput = useRef<HTMLInputElement>(null);
  const fieldId = (name: string) => `${idPrefix}-${name}`;

  const area = Number(areaM2.replace(",", "."));
  const liveEstimate = Number.isFinite(area) && area >= 1 ? estimateRange(area, montage) : null;
  const kozijnenOn = parts.includes("Kozijnen");
  const montageHint = montageExtras
    ? "Geldt voor gevel en kozijnen, en voor de dakrand als die chip aan staat. Uitvinken als u alleen materiaal wilt."
    : indicativeNote
      ? "Uitvinken als u alleen materiaal wilt."
      : "Uitvinken als u alleen materiaal wilt. De bandbreedte past mee.";

  function writeInputFiles(next: File[]) {
    const input = photoInput.current;
    if (!input) return;
    const list = new DataTransfer();
    for (const file of next) list.items.add(file);
    input.files = list.files;
  }

  function syncPhotos(next: File[]) {
    setPhotos(next);
    writeInputFiles(next);
  }

  function addPhotos(incoming: File[]) {
    if (!incoming.length) return;
    const next = [...photos, ...incoming];
    const problem = photoError(next.map((file) => ({ name: file.name, type: file.type, size: file.size })));
    if (problem) {
      setPhotoMessage(problem);
      writeInputFiles(photos);
      return;
    }
    setPhotoMessage(null);
    syncPhotos(next);
  }

  return (
    <form
      action={action}
      autoComplete="off"
      className={plain ? "" : "border border-[var(--color-border)] bg-surface p-6 sm:p-8"}
      onSubmit={(event) => {
        writeInputFiles(photos);
        if (montageExtras && parts.length === 0) {
          event.preventDefault();
          setFieldMessage("Kies waar het om gaat.");
          return;
        }
        if (montageExtras && kozijnenOn) {
          const count = Number(frameCount.replace(",", "."));
          if (!Number.isInteger(count) || count < 1) {
            event.preventDefault();
            setFieldMessage("Vul het aantal kozijnen in.");
            return;
          }
        }
        setFieldMessage(null);
      }}
    >
      {montageExtras ? <input type="hidden" name="montageExtras" value="1" /> : null}
      {parts.map((part) => (
        <input key={part} type="hidden" name="parts" value={part} />
      ))}
      <p className="sr-only" aria-hidden>
        <label>
          Website
          <input name="companyWebsite" tabIndex={-1} autoComplete="off" />
        </label>
      </p>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Naam" htmlFor={fieldId("name")}>
          <input
            id={fieldId("name")}
            name="name"
            autoComplete="name"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={fieldClass}
          />
        </Field>
        <Field label="E-mail" htmlFor={fieldId("email")}>
          <input
            id={fieldId("email")}
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={fieldClass}
          />
        </Field>
        <Field label="Telefoon" htmlFor={fieldId("phone")}>
          <input
            id={fieldId("phone")}
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            className={fieldClass}
          />
        </Field>
        <Field label="Plaats" htmlFor={fieldId("city")}>
          <input
            id={fieldId("city")}
            name="city"
            autoComplete="address-level2"
            required
            className={fieldClass}
          />
        </Field>
        <Field label={montageExtras ? "Geveloppervlak (m²)" : "Oppervlak (m²)"} htmlFor={fieldId("area")}>
          <input
            id={fieldId("area")}
            name="areaM2"
            inputMode="decimal"
            required
            placeholder="bijv. 80"
            className={fieldClass}
            value={areaM2}
            onChange={(event) => setAreaM2(event.target.value)}
          />
        </Field>
        {montageExtras ? (
          <div className="sm:col-span-2">
            <fieldset>
              <legend className="text-[13px] font-semibold">Waar gaat het om?</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {MONTAGE_PARTS.map((part) => {
                  const on = parts.includes(part);
                  return (
                    <button
                      key={part}
                      type="button"
                      aria-pressed={on}
                      onClick={() =>
                        setParts((current) =>
                          current.includes(part) ? current.filter((item) => item !== part) : [...current, part],
                        )
                      }
                      className={cn(
                        "min-h-11 border px-3 text-[14px]",
                        on ? "border-kg-navy bg-kg-navy text-kg-kalk" : "border-kg-lijn bg-white text-kg-navy",
                      )}
                    >
                      {part}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>
        ) : null}
        {montageExtras ? <MontageCheck id={fieldId("montage")} montage={montage} onChange={setMontage} hint={montageHint} label="Montage door Cavemen" /> : null}
        <Field label="Profiel" htmlFor={fieldId("profile")}>
          <select id={fieldId("profile")} name="profile" defaultValue="Nog niet zeker" className={fieldClass}>
            {quoteProfiles.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </Field>
        {montageExtras ? (
          <>
            <div className={kozijnenOn ? "grid gap-5 sm:col-span-2 sm:grid-cols-2" : "sm:col-span-2"}>
            <Field label="Kleur (optioneel)" htmlFor={fieldId("colour")}>
              <input
                id={fieldId("colour")}
                name="colour"
                value={colour}
                onChange={(event) => setColour(event.target.value)}
                placeholder="Antraciet gevel, kozijn nog niet zeker"
                maxLength={160}
                className={fieldClass}
              />
            </Field>
            {kozijnenOn ? (
              <Field label="Aantal kozijnen" htmlFor={fieldId("frames")}>
                <input
                  id={fieldId("frames")}
                  name="frameCount"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={200}
                  required
                  value={frameCount}
                  onChange={(event) => setFrameCount(event.target.value)}
                  className={fieldClass}
                />
              </Field>
            ) : null}
            </div>
            {kozijnenOn ? (
              <div className="sm:col-span-2">
                <Field label="Afvoer oud kozijn" htmlFor={fieldId("removal")}>
                  <select
                    id={fieldId("removal")}
                    name="removal"
                    value={removal}
                    onChange={(event) => setRemoval(event.target.value)}
                    className={fieldClass}
                  >
                    {FRAME_REMOVAL_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </Field>
                <p className="mt-2 text-[13px] text-[var(--color-text-muted)]">
                  U meet zelf met de meetinstructie. Inmeten ter plaatse is geen belofte. Afvoer van het oude kozijn is een vraag op de offerte, geen standaard.
                </p>
              </div>
            ) : null}
          </>
        ) : (
          <MontageCheck id={fieldId("montage")} montage={montage} onChange={setMontage} hint={montageHint} label="Inclusief montage in de offerte" />
        )}
        <div className="sm:col-span-2">
          <Field label={montageExtras ? "Notities" : "Toelichting (optioneel)"} htmlFor={fieldId("message")}>
            <textarea
              id={fieldId("message")}
              name="message"
              rows={message.includes("\n") ? 10 : 4}
              placeholder="Foto's, bestaande gevel, gewenste kleur…"
              className={cn(fieldClass, "h-auto min-h-24 py-2")}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
            />
          </Field>
        </div>
        {montageExtras ? (
          <div className="sm:col-span-2">
            <label htmlFor={fieldId("photos")} className="text-[13px] font-semibold">
              Foto&apos;s toevoegen (optioneel)
            </label>
            <div
              data-upload="dropzone"
              className={cn(
                "mt-2 border border-kg-navy px-4 py-3",
                dragOver ? "bg-kg-signal" : "bg-kg-kalk",
              )}
              onDragEnter={(event) => {
                event.preventDefault();
                setDragOver(true);
              }}
              onDragOver={(event) => {
                event.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragOver(false);
              }}
              onDrop={(event) => {
                event.preventDefault();
                setDragOver(false);
                addPhotos([...event.dataTransfer.files]);
              }}
            >
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  className={cn(buttonVariants({ variant: "secondary", size: "sm" }))}
                  onClick={() => photoInput.current?.click()}
                >
                  Foto&apos;s kiezen
                </button>
                <span className="text-[14px] text-kg-text-2">of sleep ze hierheen</span>
              </div>
              <p className="mt-2 text-[13px] text-[var(--color-text-muted)]">
                Jpg, png, heic of webp. Hooguit 5 foto&apos;s, 10 MB per stuk.
              </p>
            </div>
            <input
              ref={photoInput}
              id={fieldId("photos")}
              name="photos"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.jpg,.jpeg,.png,.webp,.heic,.heif"
              multiple
              className="sr-only"
              onChange={(event) => {
                const incoming = event.target.files ? [...event.target.files] : [];
                event.target.value = "";
                queueMicrotask(() => addPhotos(incoming));
              }}
            />
            {photoMessage ? (
              <p
                id={fieldId("photo-error")}
                className="mt-3 border border-kg-orange-hover bg-kg-orange-300 px-4 py-3 text-[14px] text-kg-navy"
                role="alert"
              >
                {photoMessage}
              </p>
            ) : null}
            {photos.length ? (
              <ul data-upload="files" className="mt-3 grid gap-2">
                {photos.map((file, index) => (
                  <li
                    key={`${file.name}-${file.size}-${file.lastModified}-${index}`}
                    className="flex items-center justify-between gap-3 border border-kg-lijn bg-white px-3 py-2 text-[14px]"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <PhotoThumb file={file} />
                      <span className="min-w-0">
                        <span className="block truncate">{file.name}</span>
                        <span className="font-mono text-[12px] text-kg-text-2">{formatFileSize(file.size)}</span>
                      </span>
                    </span>
                    <button
                      type="button"
                      className="shrink-0 border border-kg-navy px-2 py-1 font-mono text-[12px]"
                      onClick={() => syncPhotos(photos.filter((item) => item !== file))}
                    >
                      Verwijderen
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
      </div>

      {indicativeNote ? (
        <p className="mt-5 bg-kg-kalk px-4 py-3 text-[14px] text-kg-navy">{indicativeNote}</p>
      ) : liveEstimate ? (
        <p className="mt-5 bg-kg-offwhite px-4 py-3 text-[14px]">
          Indicatie {liveEstimate.montage ? "inclusief montage" : "materiaal"}:{" "}
          <strong className="font-heading text-[22px] font-bold">
            {formatPrice(liveEstimate.low)} tot {formatPrice(liveEstimate.high)}
          </strong>
        </p>
      ) : null}

      {fieldMessage ? (
        <p className="mt-4 border border-kg-ink px-4 py-3 text-[14px] text-kg-ink" role="alert">
          {fieldMessage}
        </p>
      ) : null}

      {state.error ? (
        <p className="mt-4 border border-kg-ink px-4 py-3 text-[14px] text-kg-ink" role="alert">
          {state.error}
        </p>
      ) : null}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <button type="submit" disabled={pending} className={cn(buttonVariants({ variant: "primary", size: "lg" }))}>
          {pending ? "Verzenden…" : "Aanvraag versturen"}
        </button>
        <p className="text-[13px] text-[var(--color-text-muted)]">
          Geen spam. We gebruiken uw gegevens alleen voor deze aanvraag.
          {montageExtras ? (
            <>
              {" "}
              Liever bellen? <a href={site.phoneHref}>{site.phone}</a>.
            </>
          ) : null}
        </p>
      </div>
    </form>
  );
}

function MontageCheck({
  id,
  montage,
  onChange,
  hint,
  label,
}: {
  id: string;
  montage: boolean;
  onChange: (value: boolean) => void;
  hint: string;
  label: string;
}) {
  return (
    <div className="sm:col-span-2">
      <label className="flex items-start gap-3 text-[15px]" htmlFor={id}>
        <input
          id={id}
          type="checkbox"
          name="wantsMontage"
          value="ja"
          checked={montage}
          onChange={(event) => onChange(event.target.checked)}
          className="mt-1 size-4 accent-[var(--kg-navy)]"
        />
        <span>
          {label}
          <span className="mt-1 block text-[13px] text-[var(--color-text-muted)]">{hint}</span>
        </span>
      </label>
    </div>
  );
}

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} kB`;
  return `${(bytes / (1024 * 1024)).toLocaleString("nl-NL", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} MB`;
}

function PhotoThumb({ file }: { file: File }) {
  const [url, setUrl] = useState("");
  const heic = /heic|heif/i.test(file.type) || /\.heic$|\.heif$/i.test(file.name);
  useEffect(() => {
    if (!file.type.startsWith("image/") || heic) return;
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file, heic]);
  if (!url) {
    return (
      <span className="grid size-12 shrink-0 place-items-center bg-kg-kalk font-mono text-[11px] text-kg-navy">
        {heic ? "HEIC" : "FILE"}
      </span>
    );
  }
  return <img src={url} alt="" className="size-12 shrink-0 object-cover" />;
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={htmlFor} className="text-[13px] font-semibold">
        {label}
      </label>
      {children}
    </div>
  );
}
