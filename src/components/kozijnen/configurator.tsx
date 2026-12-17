"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { CalculatieRegel } from "@/components/kozijnen/calculatie-regel";
import { ChoiceSketch, type ChoiceSketchKind } from "@/components/kozijnen/choice-sketches";
import { DetailPhotoCard } from "@/components/kozijnen/detail-photo";
import { KozijnDrawing } from "@/components/kozijnen/drawing";
import { LimitAlert } from "@/components/kozijnen/limit-alert";
import { InfoTip, TipHeading, TipLegend } from "@/components/kozijnen/info-tip";
import { KozijnOrderSummary } from "@/components/kozijnen/order-summary";
import { DETAIL_PHOTOS } from "@/lib/kozijnen/detail-photos";
import { MaterialRequestNotice } from "@/components/legal/notices";
import { buttonVariants } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import { kozijnCartLine, kozijnConfigQuery } from "@/lib/kozijnen/cart-line";
import { FRAME_COLORS, LAMINATED, LOW_GLASS, PROFILE, colorById, publicProfileName } from "@/lib/kozijnen/config";
import {
  KOZIJN_FLOW_VARIANT,
  adjacentFlow,
  combinationIssue,
  flowIndex,
  issuesForField,
  resolveFlowVariant,
  sizeIssues,
  stepAllowsNext,
  type KozijnFlowVariant,
  type LimitIssue,
  type SaleBlock,
} from "@/lib/kozijnen/flow-ui";
import { limitIntro } from "@/lib/kozijnen/limits/check";
import { commitMmInput, mmFieldText } from "@/lib/kozijnen/mm-input";
import { layoutPath, layoutsIn, type Layout } from "@/lib/kozijnen/layouts";
import { VatPrice } from "@/components/brand/vat-price";
import { addBasketItem, readBasket, writeBasket } from "@/lib/kozijnen/basket";
import {
  FLOW,
  KOZIJN_STORAGE_KEY,
  STEPS,
  applyLaminatedDefault,
  colorLabel,
  defaultConfig,
  activeRalPlaces,
  flowForStep,
  type RalPlace,
  hasConfigParams,
  missingRalPlaces,
  parseConfig,
  RAL_CODE_MAX,
  ralTextOf,
  resumeVisible,
  serializeConfig,
  sizeInRange,
  type KozijnConfig,
  type StepId,
} from "@/lib/kozijnen/model";
import { RAL_REQUEST_NOTE, outerSizeLabel, summaryLines } from "@/lib/kozijnen/text";
import { site } from "@/lib/site";
import { browserConsent, trackBrowserEvent } from "@/lib/tracking/browser";
import { cn } from "@/lib/utils";

type PriceResponse =
  | { pricesActive: false; blocks?: SaleBlock[] }
  | { pricesActive: true; lines: { id: string; label: string; amountExcl: number }[]; totalExcl: number; totalIncl: number };

function readBlocks(value: unknown): SaleBlock[] {
  if (!Array.isArray(value)) return [];
  const blocks: SaleBlock[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const row = item as { id?: unknown; label?: unknown };
    if (typeof row.id !== "string" || !row.id || row.id === "kleur.ral") continue;
    blocks.push({ id: row.id, label: typeof row.label === "string" ? row.label.slice(0, 80) : "" });
  }
  return blocks;
}

const choiceGrid = "grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4";

export function KozijnConfigurator({
  layout,
  pricesActive,
  checkoutActive = false,
  calculaties = 0,
  variant: variantProp,
}: {
  layout: Layout;
  pricesActive: boolean;
  checkoutActive?: boolean;
  calculaties?: number;
  /** Leeg: constante, tenzij de link ?weergave=b of ?weergave=a heeft. */
  variant?: KozijnFlowVariant;
}) {
  const init = useRef<string | null>(null);
  const focusRef = useRef<HTMLDivElement>(null);
  const [config, setConfig] = useState<KozijnConfig>(() => defaultConfig(layout));
  const [ready, setReady] = useState(false);
  const [askResume, setAskResume] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const [price, setPrice] = useState<PriceResponse | null>(null);
  const [priceFor, setPriceFor] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const [cartNote, setCartNote] = useState<string | null>(null);
  const [cartNoteFor, setCartNoteFor] = useState<string | null>(null);
  const cart = useCart();
  const [sent, setSent] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [basketNote, setBasketNote] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [variant, setVariant] = useState<KozijnFlowVariant>(variantProp ?? KOZIJN_FLOW_VARIANT);
  const [comboDenied, setComboDenied] = useState(false);
  const [blocks, setBlocks] = useState<SaleBlock[]>([]);

  useEffect(() => {
    if (init.current === layout.slug) return;
    init.current = layout.slug;
    const query = new URLSearchParams(window.location.search);
    queueMicrotask(() => {
      if (hasConfigParams(query)) {
        setConfig(parseConfig(query, layout));
        setAskResume(false);
        setReady(true);
        return;
      }
      try {
        const raw = window.localStorage.getItem(KOZIJN_STORAGE_KEY);
        if (raw) {
          const stored = JSON.parse(raw) as { layout?: string; query?: string };
          if (stored.layout === layout.slug && stored.query) {
            setPending(stored.query);
            setAskResume(true);
          }
        }
      } catch {
        window.localStorage.removeItem(KOZIJN_STORAGE_KEY);
      }
      setReady(true);
    });
  }, [layout]);

  useEffect(() => {
    if (variantProp) return;
    const next = resolveFlowVariant(window.location.search);
    queueMicrotask(() => setVariant(next));
  }, [variantProp]);

  useEffect(() => {
    if (!ready || askResume) return;
    const query = serializeConfig(config);
    window.localStorage.setItem(KOZIJN_STORAGE_KEY, JSON.stringify({ layout: layout.slug, query }));
    const params = new URLSearchParams(query);
    const weergave = new URLSearchParams(window.location.search).get("weergave");
    if (weergave) params.set("weergave", weergave);
    const next = `${layoutPath(layout)}?${params.toString()}`;
    if (`${window.location.pathname}${window.location.search}` !== next) {
      window.history.replaceState(null, "", next);
    }
  }, [askResume, config, layout, ready]);

  useEffect(() => {
    if (!pricesActive) return;
    const query = serializeConfig(config);
    if (!sizeInRange(layout, config.width, config.height)) {
      queueMicrotask(() => {
        setPrice({ pricesActive: false });
        setPriceFor(query);
        setComboDenied(false);
        setBlocks([]);
      });
      return;
    }
    const controller = new AbortController();
    void fetch("/api/kozijnen/prijs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ layout: layout.slug, query }),
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) return { body: { pricesActive: false } as PriceResponse, denied: false, blocks: [] as SaleBlock[] };
        const body = (await response.json()) as PriceResponse;
        const blocks = body.pricesActive ? [] : readBlocks(body.blocks);
        return { body, denied: blocks.length > 0, blocks };
      })
      .then((result) => {
        if (controller.signal.aborted) return;
        setPrice(result.body);
        setPriceFor(query);
        setComboDenied(result.denied);
        setBlocks(result.blocks);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted || (error instanceof Error && error.name === "AbortError")) return;
        setPrice({ pricesActive: false });
        setPriceFor(query);
        setComboDenied(false);
        setBlocks([]);
      });
    return () => controller.abort();
  }, [config, layout, pricesActive]);

  useEffect(() => {
    if (!ready) return;
    function once(key: string) {
      try {
        if (window.sessionStorage.getItem(key)) return false;
        window.sessionStorage.setItem(key, "1");
        return true;
      } catch {
        return true;
      }
    }
    function sendStart() {
      if (browserConsent() !== "granted" || !once(`kg-track-start:${layout.slug}`)) return;
      trackBrowserEvent("configurator_gestart", { type: layout.slug });
    }
    function sendDone() {
      if (config.step !== "overzicht" || browserConsent() !== "granted") return;
      if (pricesActive && price === null) return;
      if (!once(`kg-track-done:${layout.slug}`)) return;
      const waarde = price && "totalExcl" in price ? price.totalExcl : undefined;
      trackBrowserEvent("configurator_afgerond", {
        type: layout.slug,
        ...(waarde == null ? {} : { waarde_excl: waarde }),
      });
    }
    sendStart();
    sendDone();
    window.addEventListener("kg-consent", sendStart);
    window.addEventListener("kg-consent", sendDone);
    return () => {
      window.removeEventListener("kg-consent", sendStart);
      window.removeEventListener("kg-consent", sendDone);
    };
  }, [config.step, layout.slug, price, pricesActive, ready]);

  const flow = flowForStep(config.step);
  const inRange = sizeInRange(layout, config.width, config.height);
  const maatIssues = sizeIssues(layout, config.width, config.height);
  const combo = combinationIssue(pricesActive, inRange, comboDenied, { blocks, config, layout });
  const ralMissing = missingRalPlaces(layout, config);
  const sizeOk = stepAllowsNext(config.step, layout, config);
  const canNext = sizeOk && !combo && ralMissing.length === 0;
  const lines = useMemo(() => summaryLines(config), [config]);
  const pdfHref = `/api/kozijnen/pdf?layout=${encodeURIComponent(layout.slug)}&${serializeConfig(config)}`;
  const share = `${site.origin}${layoutPath(layout)}?${serializeConfig(config)}`;
  const shownPrice = pricesActive ? price : { pricesActive: false as const };
  const priceQuery = serializeConfig(config);
  const priceReady = Boolean(checkoutActive && inRange && price && "totalExcl" in price && priceFor === priceQuery);
  const quoteInstead = Boolean(checkoutActive && inRange && priceFor === priceQuery && price && !("totalExcl" in price));
  const configKey = kozijnConfigQuery(config);
  const shownAdded = added && cartNoteFor === configKey;
  const shownCartNote = cartNoteFor === configKey ? cartNote : null;

  function addToCart() {
    if (!priceReady || !price || !("totalExcl" in price)) return;
    cart.add(kozijnCartLine(config, price.totalExcl));
    setCartNoteFor(configKey);
    setAdded(true);
    setCartNote("Toegevoegd aan de winkelwagen.");
    window.setTimeout(() => setAdded(false), 1600);
  }

  function openQuote() {
    go("overzicht");
    window.setTimeout(() => document.getElementById("kozijn-offerte")?.scrollIntoView({ block: "start" }), 50);
  }

  function patch(partial: Partial<KozijnConfig>) {
    setConfig((current) => applyLaminatedDefault({ ...current, ...partial }, layout));
  }

  function go(next: StepId, force = false) {
    const forward = flowIndex(next) > flowIndex(config.step);
    if (!force && forward && !stepAllowsNext(config.step, layout, config)) return;
    if (!force && forward && combo && next !== "overzicht") return;
    if (!force && forward && ralMissing.length > 0 && next !== "overzicht") return;
    if (next !== FLOW[0].steps[0]) setAskResume(false);
    patch({ step: next });
    queueMicrotask(() => focusRef.current?.scrollIntoView({ block: "start" }));
  }

  function checkoutNow() {
    addToCart();
    window.location.assign("/afrekenen");
  }

  function resume(continueDraft: boolean) {
    if (continueDraft && pending) setConfig(parseConfig(new URLSearchParams(pending), layout));
    else {
      window.localStorage.removeItem(KOZIJN_STORAGE_KEY);
      setConfig(defaultConfig(layout));
    }
    setAskResume(false);
  }

  async function onQuote(form: FormData) {
    setFormError(null);
    setSending(true);
    try {
      const response = await fetch("/api/kozijnen/offerte", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          layout: layout.slug,
          query: serializeConfig(config),
          name: String(form.get("name") ?? ""),
          email: String(form.get("email") ?? ""),
          phone: String(form.get("phone") ?? ""),
          postcode: String(form.get("postcode") ?? ""),
          note: String(form.get("note") ?? ""),
          companyWebsite: String(form.get("companyWebsite") ?? ""),
        }),
      });
      const body = (await response.json()) as { ok?: boolean; reference?: string; error?: string };
      if (!response.ok || !body.ok || !body.reference) {
        setFormError(body.error || "De aanvraag is niet verstuurd.");
        return;
      }
      setSent(body.reference);
    } catch {
      setFormError("De aanvraag is niet verstuurd. Probeer het opnieuw.");
    } finally {
      setSending(false);
    }
  }

  function StepIntro({ stepId }: { stepId: StepId }) {
    const stepMeta = STEPS.find((step) => step.id === stepId);
    if (!stepMeta) return null;
    return (
      <p className="mt-3 max-w-2xl text-[15px] leading-normal text-kg-navy">
        {stepMeta.hint}{" "}
        <Link href={`/kunststof-kozijnen/kennisbank/${stepMeta.article}`}>Uitleg</Link>
      </p>
    );
  }

  function jump(next: StepId) {
    go(next, true);
  }

  function StepNav() {
    const prev = adjacentFlow(config.step, -1);
    const next = adjacentFlow(config.step, 1);
    if (!prev && !next) return null;
    return (
      <>
        {next && ralMissing.length > 0 && flow.id !== "kleur" ? (
          <p className="mt-6 text-[15px] text-kg-navy">
            Vul een RAL-code in.{" "}
            <button type="button" className="font-bold underline underline-offset-[3px]" onClick={() => jump("kleur")}>
              Ga naar stap 5 (Kleur)
            </button>
          </p>
        ) : null}
        {next ? <ComboNotice issue={combo} id="kozijn-combinatie" onJump={jump} /> : null}
        <div className="mt-8 flex flex-wrap gap-3">
        {prev ? (
          <button type="button" className={buttonVariants({ variant: "secondary" })} onClick={() => go(prev.steps[0])}>
            Vorige
          </button>
        ) : null}
        {next ? (
          <button type="button" className={buttonVariants()} disabled={!canNext} onClick={() => go(next.steps[0])}>
            Volgende
          </button>
        ) : null}
        </div>
      </>
    );
  }

  function stepFields(id: string) {
    const next = adjacentFlow(config.step, 1);
    if (id === "maten") {
      return <SizeStep layout={layout} config={config} issues={maatIssues} onChange={patch} />;
    }
    if (id === "profiel") {
      return (
        <ProfileStep
          layout={layout}
          pricesActive={pricesActive}
          price={price}
          onPick={() => {
            if (next) go(next.steps[0]);
          }}
        />
      );
    }
    if (id === "vakvulling") return <TypeStep layout={layout} config={config} onChange={patch} />;
    if (id === "eigenschappen") {
      return (
        <div className="space-y-8">
          <CornerStep config={config} onChange={patch} />
          <SillStep config={config} onChange={patch} />
          <HardwareStep config={config} onChange={patch} />
          <ExtraStep layout={layout} config={config} onChange={patch} />
        </div>
      );
    }
    if (id === "kleur") return <ColorStep layout={layout} config={config} onChange={patch} />;
    if (id === "glas") return <GlassStep config={config} onChange={patch} />;
    if (id === "ventilatie") {
      return (
        <VentStep
          config={config}
          onChange={(partial) => {
            patch(partial);
            if (next) go(next.steps[0]);
          }}
        />
      );
    }
    if (id === "overzicht") {
      return (
        <Overview
          lines={lines}
          pdfHref={pdfHref}
          share={share}
          price={shownPrice}
          sent={sent}
          error={formError}
          sending={sending}
          priceReady={priceReady}
          added={shownAdded}
          cartNote={shownCartNote}
          combo={combo}
          onJump={jump}
          onQuote={onQuote}
          onAdd={addToCart}
          onCheckout={checkoutNow}
          onBasket={() => {
            const basket = addBasketItem(readBasket(), {
              layout: layout.slug,
              query: serializeConfig(config),
              title: `${layout.title} ${outerSizeLabel(config.width, config.height)}`,
            });
            writeBasket(basket);
            setBasketNote(`${basket.length} ${basket.length === 1 ? "kozijn" : "kozijnen"} in de offertemand.`);
          }}
        />
      );
    }
    return null;
  }

  return (
    <div className="bg-kg-kalk">
    <div className={cn("container-kg py-10 lg:pb-16", checkoutActive ? "pb-44" : "pb-28")}>
      {resumeVisible(config.step, askResume) ? (
        <div className="mb-8 border border-kg-navy bg-white p-5">
          <div className="flex items-start justify-between gap-4">
            <p className="font-medium">Je was al bezig met een kozijn. Verder gaan of opnieuw beginnen?</p>
            <button type="button" className="grid size-11 shrink-0 place-items-center" onClick={() => setAskResume(false)} aria-label="Melding sluiten">
              ×
            </button>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" className={buttonVariants({ size: "sm" })} onClick={() => resume(true)}>
              Verder gaan
            </button>
            <button type="button" className={buttonVariants({ variant: "secondary", size: "sm" })} onClick={() => resume(false)}>
              Opnieuw beginnen
            </button>
          </div>
        </div>
      ) : null}

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(300px,400px)] lg:gap-12">
        <div ref={focusRef} id="kozijn-stap" className="min-w-0 scroll-mt-[calc(var(--kg-chrome)+16px)]">
          {variant === "accordion" ? (
            <ol data-variant="accordion" data-flow={flow.id} aria-label="Stappen" className="border-2 border-kg-navy bg-white">
              {FLOW.map((item, index) => {
                const open = item.id === flow.id;
                return (
                  <li key={item.id} className={cn("border-b-2 border-kg-navy last:border-b-0", open && "border-l-8 border-l-kg-signal")}>
                    <button
                      type="button"
                      aria-expanded={open}
                      aria-current={open ? "step" : undefined}
                      aria-controls={`kozijn-paneel-${item.id}`}
                      onClick={() => go(item.steps[0])}
                      className={cn("flex w-full items-center gap-4 px-4 py-4 text-left", open ? "bg-kg-navy text-kg-kalk" : "bg-white text-kg-navy")}
                    >
                      <span className={cn("grid size-9 shrink-0 place-items-center font-mono text-[15px]", open ? "bg-kg-signal text-kg-navy" : "border-2 border-kg-navy")}>
                        {index + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[18px] font-bold">{item.label}</span>
                        {open ? null : <span className="mt-1 block truncate text-[14px]">{flowSummary(item.id, layout, config)}</span>}
                      </span>
                      <span className={cn("shrink-0 font-mono text-[12px]", open ? "text-kg-signal" : "text-kg-navy")}>{open ? "Bezig" : "Wijzig"}</span>
                    </button>
                    {open ? (
                      <div id={`kozijn-paneel-${item.id}`} className="bg-white px-4 pt-5 pb-6">
                        {StepIntro({ stepId: item.steps[0] })}
                        <div className="mt-6">{stepFields(item.id)}</div>
                        {StepNav()}
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ol>
          ) : (
            <div data-variant="wizard" data-flow={flow.id}>
              <ol aria-label="Stappen" className="flex gap-1 overflow-x-auto border-2 border-kg-navy bg-white p-2">
                {FLOW.map((item, index) => {
                  const current = item.id === flow.id;
                  const done = index < flowIndex(config.step);
                  return (
                    <li key={item.id} className="min-w-[4.5rem] flex-1">
                      <button
                        type="button"
                        aria-current={current ? "step" : undefined}
                        onClick={() => go(item.steps[0])}
                        className={cn("flex w-full flex-col gap-1 border-b-4 px-1 pt-1 pb-2 text-left", current ? "border-kg-signal" : done ? "border-kg-navy" : "border-transparent")}
                      >
                        <span className={cn("grid size-7 place-items-center font-mono text-[13px]", current || done ? "bg-kg-navy text-kg-signal" : "border-2 border-kg-navy text-kg-navy")}>
                          {index + 1}
                        </span>
                        <span className="truncate text-[12px] font-bold text-kg-navy">{item.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
              <div className="mt-4 border-2 border-kg-navy bg-white px-4 py-6 sm:px-6">
                <p className="font-mono text-[13px] text-kg-navy">
                  Stap {flowIndex(config.step) + 1} van {FLOW.length}
                </p>
                <h2 className="mt-1 text-[28px] leading-none font-bold tracking-[-0.03em] text-kg-navy">{flow.label}</h2>
                {StepIntro({ stepId: flow.steps[0] })}
                <div className="mt-6">{stepFields(flow.id)}</div>
                {StepNav()}
              </div>
            </div>
          )}
          <p className="mt-4 text-[13px] text-kg-navy">Je stappen blijven in de link op dit apparaat.</p>
        </div>

        <aside className="kg-soft-card hidden p-6 lg:sticky lg:top-[calc(var(--kg-chrome)+12px)] lg:block lg:max-h-[calc(100vh-var(--kg-chrome)-1.5rem)] lg:overflow-y-auto">
          <Preview
            layout={layout}
            config={config}
            pricesActive={pricesActive}
            price={price}
            basketNote={basketNote}
            prefix={`${layout.slug}-paneel`}
            checkoutActive={checkoutActive}
            priceReady={priceReady}
            added={shownAdded}
            cartNote={shownCartNote}
            onAdd={addToCart}
            onCheckout={checkoutNow}
            onQuote={openQuote}
            combo={combo}
            onJump={jump}
            quoteInstead={quoteInstead}
            calculaties={calculaties}
          />
        </aside>
      </div>

      <div data-kg-dock="" className="fixed inset-x-0 bottom-0 z-40 border-t-4 border-kg-signal bg-kg-navy text-kg-kalk print:hidden lg:hidden">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-16 shrink-0 bg-white p-1">
            <KozijnDrawing layout={layout} config={config} caption={false} prefix={`${layout.slug}-strip`} fit fitHeight="3.25rem" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[12px]">
              {outerSizeLabel(config.width, config.height)}
              {checkoutActive ? ` · ${PROFILE.leadTimeWeeks} weken` : ""}
            </p>
            <p className="font-mono text-[15px]">
              <PriceLine pricesActive={pricesActive} price={shownPrice} />
            </p>
            <RalRequestNote layout={layout} config={config} light />
            {checkoutActive && quoteInstead ? (
              <div className="mt-1">
                <button type="button" onClick={openQuote} className="text-[13px] font-bold text-kg-signal underline underline-offset-[3px]">
                  Offerte aanvragen
                </button>
              </div>
            ) : null}
            {checkoutActive && !quoteInstead ? (
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <button type="button" disabled={!priceReady} onClick={addToCart} className={buttonVariants({ variant: "signal", size: "sm" })}>
                  {shownAdded ? "Toegevoegd" : "In winkelwagen"}
                </button>
                <button type="button" disabled={!priceReady} onClick={checkoutNow} className="text-[13px] text-kg-signal underline underline-offset-[3px] disabled:opacity-45">
                  Afrekenen
                </button>
              </div>
            ) : null}
          </div>
          <button
            type="button"
            className="shrink-0 text-[13px] text-kg-signal underline underline-offset-[3px]"
            aria-expanded={sheetOpen}
            aria-controls="kozijn-tekening"
            onClick={() => setSheetOpen((open) => !open)}
          >
            {sheetOpen ? "Sluiten" : "Details"}
          </button>
        </div>
        {sheetOpen ? (
          <div id="kozijn-tekening" className="max-h-[70vh] overflow-y-auto border-t border-kg-lijn bg-kg-kalk px-5 py-5 text-kg-navy">
            <Preview
              layout={layout}
              config={config}
              pricesActive={pricesActive}
              price={price}
              basketNote={basketNote}
              prefix={`${layout.slug}-mobiel`}
              calculaties={calculaties}
            />
          </div>
        ) : null}
      </div>
    </div>
    </div>
  );
}

function ComboNotice({
  issue,
  id,
  onJump,
}: {
  issue: LimitIssue | null;
  id?: string;
  onJump?: (step: StepId) => void;
}) {
  if (!issue) return null;
  return (
    <LimitAlert
      id={id}
      messages={[issue.message]}
      actions={(issue.links ?? []).map((link) => ({
        label: link.label,
        onClick: () => onJump?.(link.stepId),
      }))}
    />
  );
}

function Preview({
  layout,
  config,
  pricesActive,
  price,
  basketNote,
  prefix,
  checkoutActive = false,
  priceReady = false,
  added = false,
  cartNote = null,
  onAdd,
  onCheckout,
  onQuote,
  combo = null,
  onJump,
  quoteInstead = false,
  calculaties = 0,
}: {
  layout: Layout;
  config: KozijnConfig;
  pricesActive: boolean;
  price: PriceResponse | null;
  basketNote: string | null;
  prefix: string;
  checkoutActive?: boolean;
  priceReady?: boolean;
  added?: boolean;
  cartNote?: string | null;
  onAdd?: () => void;
  onCheckout?: () => void;
  onQuote?: () => void;
  combo?: LimitIssue | null;
  onJump?: (step: StepId) => void;
  quoteInstead?: boolean;
  calculaties?: number;
}) {
  const quoteOnly = checkoutActive && price && !("totalExcl" in price);
  return (
    <div>
      <p className="font-mono text-[12px] text-kg-navy">Buitenaanzicht</p>
      <div className="mt-3">
        <KozijnDrawing layout={layout} config={config} prefix={prefix} />
      </div>
      <div className="mt-5 border-t-4 border-kg-signal pt-3 font-mono text-[18px] text-kg-navy">
        <PriceLine pricesActive={pricesActive} price={price} />
      </div>
      <RalRequestNote layout={layout} config={config} />
      <CalculatieRegel count={calculaties} />
      <ComboNotice issue={combo} onJump={onJump} />
      {checkoutActive ? <p className="mt-2 font-mono text-[13px] text-kg-navy">Levertijd {PROFILE.leadTimeWeeks} weken</p> : null}
      {checkoutActive ? (
        <div className="mt-4 grid gap-2">
          {quoteInstead ? (
            <button type="button" onClick={onQuote} className={buttonVariants({ variant: "primary", block: true })}>
              Offerte aanvragen
            </button>
          ) : (
            <>
              <button type="button" disabled={!priceReady} onClick={onAdd} className={buttonVariants({ variant: "primary", block: true })}>
                {added ? "Toegevoegd" : "In winkelwagen"}
              </button>
              <button type="button" disabled={!priceReady} onClick={onCheckout} className={buttonVariants({ variant: "signal", block: true })}>
                Afrekenen
              </button>
              <button type="button" onClick={onQuote} className={buttonVariants({ variant: "secondary", block: true })}>
                Vrijblijvende offerte
              </button>
            </>
          )}
          {cartNote ? (
            <p className="text-[14px]">
              {cartNote}{" "}
              <Link href="/winkelwagen" className="underline underline-offset-[3px]">
                Naar winkelwagen
              </Link>
            </p>
          ) : null}
          {quoteOnly ? <p className="text-[13px] text-kg-navy">Deze samenstelling gaat via de offerte.</p> : null}
        </div>
      ) : null}
      {basketNote ? <p className="mt-3 text-[14px]">{basketNote}</p> : null}
      <KozijnOrderSummary config={config} />
    </div>
  );
}

function profileCardName(layout: Layout) {
  if (layout.group === "schuifpuien") return publicProfileName(layout.slug);
  return PROFILE.systemName;
}

function RalRequestNote({ layout, config, light = false }: { layout: Layout; config: KozijnConfig; light?: boolean }) {
  if (!activeRalPlaces(layout, config).length) return null;
  return <p className={cn("mt-2 text-[14px] leading-snug", light ? "text-kg-kalk" : "text-kg-navy")}>{RAL_REQUEST_NOTE}</p>;
}

function PriceLine({ pricesActive, price }: { pricesActive: boolean; price: PriceResponse | null }) {
  if (pricesActive && price && "totalIncl" in price) {
    return <VatPrice incl={price.totalIncl} excl={price.totalExcl} />;
  }
  if (pricesActive && price === null) return <span className="text-[14px]">Prijs laden</span>;
  return <span className="text-[14px] font-sans">Prijs in de offerte</span>;
}

function ProfileStep({
  layout,
  pricesActive,
  price,
  onPick,
}: {
  layout: Layout;
  pricesActive: boolean;
  price: PriceResponse | null;
  onPick: () => void;
}) {
  const name = profileCardName(layout);
  return (
    <div>
    <TipHeading tip="profiel" className="mb-4">
      Profiel
    </TipHeading>
    <button
      type="button"
      aria-pressed="true"
      onClick={onPick}
      className="block w-full max-w-sm border-2 border-kg-navy bg-white text-left text-kg-navy"
    >
      <span className="grid h-24 place-items-center border-b-2 border-kg-navy bg-white px-4">
        <img src="/kozijnen/doorsnede.webp" alt="Doorsnede van het kunststof kader" width={800} height={800} className="max-h-20 w-auto object-contain" />
      </span>
      <span className="block px-4 pt-4 text-[16px] leading-snug font-medium">{name}</span>
      <span className="block px-4 pt-1 font-mono text-[13px]">Levertijd {PROFILE.leadTimeWeeks} weken</span>
      <span className="block px-4 py-4 font-mono text-[16px]">
        <PriceLine pricesActive={pricesActive} price={price} />
      </span>
    </button>
    </div>
  );
}

function flowSummary(id: string, layout: Layout, config: KozijnConfig) {
  if (id === "profiel") return `${profileCardName(layout)} · ${PROFILE.leadTimeWeeks} weken`;
  if (id === "vakvulling" || id === "type") {
    const bits = [layout.title];
    if (layout.chooseSide) bits.push(config.side === "links" ? "scharnier links" : "scharnier rechts");
    if (layout.chooseDirection) bits.push(config.direction === "binnen" ? "naar binnen" : "naar buiten");
    if (layout.chooseActive) {
      bits.push(
        layout.group === "schuifpuien"
          ? config.active === "links"
            ? "schuift links"
            : "schuift rechts"
          : config.active === "links"
            ? "loopdeur links"
            : "loopdeur rechts",
      );
    }
    if (layout.fillings.length) bits.push(config.filling === "paneel" ? "paneel" : config.filling === "half" ? "half glas" : "vol glas");
    return bits.join(" · ");
  }
  if (id === "maten") return outerSizeLabel(config.width, config.height);
  if (id === "eigenschappen") {
    const corner = config.corner === "hvl" ? "HVL" : "Verstek";
    const rebate = config.rebate === "aanslag" ? "met aanslag" : "stomp";
    const sill = config.sill === "laag" ? "lage dorpel" : "doorlopende dorpel";
    const hardware = config.hardware === "zwaar" ? "zwaarder beslag" : "basisbeslag";
    return `${corner} · ${rebate} · ${sill} · ${hardware}`;
  }
  if (id === "kleur") return colorSummary(layout, config);
  if (id === "glas") {
    const glass = config.glass === "triple" ? "Triple" : "HR++";
    const spacer = config.spacer === "zwart" ? "zwarte afstandhouder" : "standaard afstandhouder";
    return `${glass} · ${spacer}`;
  }
  if (id === "beslag") {
    const hardware = config.hardware === "zwaar" ? "zwaarder beslag" : "basisbeslag";
    const handle = config.handle === "afsluitbaar" ? "afsluitbare kruk" : "standaard kruk";
    const color = config.handleColor === "aluminium" ? "aluminium" : config.handleColor;
    const screen = config.screen === "geen" ? "geen hor" : config.screen === "inzet" ? "inzethor" : "plisséhor";
    return `${hardware} · ${handle} ${color} · ${screen}`;
  }
  if (id === "ventilatie") {
    if (config.vent === "rooster") return "Ventilatierooster";
    if (config.vent === "duco") return "Duco-klep";
    return "Geen rooster";
  }
  return "Offerte";
}

function colorSummary(layout: Layout, config: KozijnConfig) {
  const places = activeRalPlaces(layout, config);
  if (places.length) {
    return places
      .map((place) => {
        const code = config.ralCodes[place.key].trim();
        return code ? `${place.label}: ${code}` : place.label;
      })
      .join(", ");
  }
  const sash = layout.panes.some((pane) => pane.kind !== "vast");
  const ids = [config.frameOut, config.frameIn, ...(sash ? [config.sashOut, config.sashIn] : [])];
  const names = [...new Set(ids.map((id) => colorLabel(id)))];
  if (names.length === 1) return names[0] ?? "";
  return `${colorLabel(config.frameOut)} buiten, ${colorLabel(config.frameIn)} binnen`;
}

function ChoiceTile({
  label,
  note,
  active,
  onPick,
  art,
}: {
  label: string;
  note: string;
  active: boolean;
  onPick: () => void;
  art?: ChoiceSketchKind;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onPick}
      className={cn("flex h-full flex-col border-2 border-kg-navy text-left text-kg-navy", active ? "bg-kg-signal" : "bg-white")}
    >
      {art ? (
        <span className="grid h-24 place-items-center border-b-2 border-kg-navy bg-white px-2">
          <ChoiceSketch kind={art} />
        </span>
      ) : null}
      <span className="px-3 pt-3 text-[15px] leading-snug font-bold">{label}</span>
      <span className="px-3 pt-1 text-[13px] leading-snug">{note}</span>
      <span className="mt-auto px-3 pt-3 pb-3 font-mono text-[12px] font-medium">{active ? "Gekozen" : "Kies"}</span>
    </button>
  );
}

function SizeStep({
  layout,
  config,
  issues,
  onChange,
}: {
  layout: Layout;
  config: KozijnConfig;
  issues: { field: "breedte" | "hoogte" | "combinatie"; message: string }[];
  onChange: (partial: Partial<KozijnConfig>) => void;
}) {
  const box = layout.limits;
  const widthMessages = issuesForField(issues, "breedte").map((issue) => issue.message);
  const heightMessages = issuesForField(issues, "hoogte").map((issue) => issue.message);
  return (
    <div>
      <TipHeading tip="maat">Buitenwerkse maat</TipHeading>
      <p className="mt-2 max-w-2xl text-[16px] leading-normal text-kg-navy">{limitIntro(box, layout.panes, layout.title)}</p>
      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <div>
          <Field
            label="Breedte (mm)"
            value={config.width}
            invalid={widthMessages.length > 0}
            describedBy={widthMessages.length ? "kozijn-breedte-fout" : undefined}
            onChange={(width) => onChange({ width })}
          />
          <LimitAlert id="kozijn-breedte-fout" messages={widthMessages} />
        </div>
        <div>
          <Field
            label="Hoogte (mm)"
            value={config.height}
            invalid={heightMessages.length > 0}
            describedBy={heightMessages.length ? "kozijn-hoogte-fout" : undefined}
            onChange={(height) => onChange({ height })}
          />
          <LimitAlert id="kozijn-hoogte-fout" messages={heightMessages} />
        </div>
      </div>
      <p className="mt-6 text-[16px]">
        <Link href="/kunststof-kozijnen/kennisbank/hoe-moet-je-meten">Zo meet u de buitenwerkse maat</Link>
      </p>
    </div>
  );
}

function Field({
  label,
  value,
  invalid = false,
  describedBy,
  onChange,
}: {
  label: string;
  value: number;
  invalid?: boolean;
  describedBy?: string;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block text-[15px]">
      {label}
      <input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        spellCheck={false}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        className={cn(
          "mt-2 h-14 w-full border bg-white px-4 font-mono text-[20px]",
          invalid ? "border-kg-navy bg-kg-signal" : "border-kg-navy",
        )}
        value={mmFieldText(value)}
        onChange={(event) => {
          const next = commitMmInput(event.target.value);
          onChange(next.value ?? 0);
        }}
      />
    </label>
  );
}

function TypeStep({
  layout,
  config,
  onChange,
}: {
  layout: Layout;
  config: KozijnConfig;
  onChange: (partial: Partial<KozijnConfig>) => void;
}) {
  const siblings = layoutsIn(layout.group);
  const opens = layout.panes.some((pane) => pane.kind !== "vast" && pane.kind !== "schuif");
  const quiet = !layout.chooseSide && !layout.chooseDirection && !layout.chooseActive && layout.fillings.length === 0 && !opens;
  return (
    <div className="space-y-8" data-indeling-stap="">
      <TipHeading tip="indeling">Indeling</TipHeading>
      <p className="max-w-2xl text-[16px] leading-normal text-kg-navy">{publicProfileName(layout.slug)}.</p>
      <div className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4" data-indeling-kaarten="">
        {siblings.map((item) => {
          const selected = item.slug === layout.slug;
          return (
            <Link
              key={item.slug}
              href={layoutPath(item)}
              aria-current={selected ? "page" : undefined}
              className={cn(
                "flex h-full min-w-0 flex-col border-2 border-kg-navy no-underline hover:no-underline",
                selected ? "bg-kg-signal text-kg-navy" : "bg-white text-kg-navy",
              )}
            >
              <span className="block px-3 pt-3">
                <KozijnDrawing
                  layout={item}
                  config={defaultConfig(item)}
                  caption={false}
                  prefix={`${item.slug}-type`}
                  tile
                  plain
                  tileHeight={0.84}
                  tileMaxWidth={0.9}
                />
              </span>
              <span className="px-4 pt-3 text-[16px] leading-snug font-medium text-kg-navy">{item.title}</span>
              <span className="px-4 pt-1 text-[14px] leading-snug text-kg-navy">{item.summary}</span>
              <span className="mt-auto px-4 pt-4 pb-4">
                <span className={buttonVariants({ size: "sm", className: "w-fit" })}>{selected ? "Gekozen" : "Kies"}</span>
              </span>
            </Link>
          );
        })}
      </div>
      {layout.slug === "schuifpui-2-delig" ? (
        <div className="max-w-md">
          <DetailPhotoCard photo={DETAIL_PHOTOS.smartSlide} note="Het schuifprofiel van dit type." />
        </div>
      ) : null}
      {quiet ? <p className="max-w-2xl text-[16px] leading-normal text-kg-navy">Dit vak draait niet. Er is geen scharnierzijde. Glas en kleur kiest u in de volgende stappen.</p> : null}
      {layout.group === "ramen" && opens ? <p className="text-[16px] leading-normal text-kg-navy">Dit raam draait naar binnen.</p> : null}
      {layout.chooseSide ? (
        <fieldset>
          <TipLegend tip="scharnier" className="text-[17px] font-medium">
            Scharnierzijde, van buiten
          </TipLegend>
          <p className="mt-2 max-w-2xl text-[15px] leading-normal text-kg-navy">De scharnieren zitten aan de kant die u kiest.</p>
          <div className={cn(choiceGrid, "mt-4")}>
            <ChoiceTile label="Links" note="Scharnieren aan de linkerkant, van buiten gezien." active={config.side === "links"} onPick={() => onChange({ side: "links" })} />
            <ChoiceTile label="Rechts" note="Scharnieren aan de rechterkant, van buiten gezien." active={config.side === "rechts"} onPick={() => onChange({ side: "rechts" })} />
          </div>
        </fieldset>
      ) : null}
      {layout.chooseDirection ? (
        <fieldset>
          <TipLegend tip="draairichting" className="text-[17px] font-medium">
            Draairichting, van buiten gezien
          </TipLegend>
          <p className="mt-2 max-w-2xl text-[15px] leading-normal text-kg-navy">Bij een deur kiest u of de vleugel naar binnen of naar buiten draait.</p>
          <div className={cn(choiceGrid, "mt-4")}>
            <ChoiceTile label="Naar binnen" note="De vleugel draait naar de kamer." active={config.direction === "binnen"} onPick={() => onChange({ direction: "binnen" })} />
            <ChoiceTile label="Naar buiten" note="De vleugel draait naar de gevel." active={config.direction === "buiten"} onPick={() => onChange({ direction: "buiten" })} />
          </div>
        </fieldset>
      ) : null}
      {layout.chooseActive ? (
        <fieldset>
          {layout.group === "schuifpuien" ? (
            <TipLegend tip="schuifdeel" className="text-[17px] font-medium">
              Schuivend deel
            </TipLegend>
          ) : (
            <TipLegend tip="loopdeur" className="text-[17px] font-medium">
              Loopdeur
            </TipLegend>
          )}
          <div className={cn(choiceGrid, "mt-4")}>
            <ChoiceTile
              label="Links"
              note={layout.group === "schuifpuien" ? "Het schuivende deel zit links, van buiten gezien." : "De loopdeur zit links, van buiten gezien."}
              active={config.active === "links"}
              onPick={() => onChange({ active: "links" })}
            />
            <ChoiceTile
              label="Rechts"
              note={layout.group === "schuifpuien" ? "Het schuivende deel zit rechts, van buiten gezien." : "De loopdeur zit rechts, van buiten gezien."}
              active={config.active === "rechts"}
              onPick={() => onChange({ active: "rechts" })}
            />
          </div>
        </fieldset>
      ) : null}
      {layout.fillings.length ? (
        <fieldset>
          <TipLegend tip="vulling" className="text-[17px] font-medium">
            Vulling
          </TipLegend>
          <div className={cn(choiceGrid, "mt-4")}>
            {layout.fillings.map((id) => (
              <ChoiceTile
                key={id}
                label={id === "paneel" ? "Paneel" : id === "half" ? "Half glas" : "Vol glas"}
                note={id === "paneel" ? "Dit deel is dicht." : id === "half" ? "Glas boven, paneel onder." : "Glas over de volle hoogte."}
                active={config.filling === id}
                onPick={() => onChange({ filling: id })}
              />
            ))}
          </div>
        </fieldset>
      ) : null}
    </div>
  );
}

function CornerStep({ config, onChange }: { config: KozijnConfig; onChange: (partial: Partial<KozijnConfig>) => void }) {
  return (
    <fieldset>
      <TipLegend tip="hoek" className="text-[17px] font-bold">
        Hoekuitvoering
      </TipLegend>
      <div className={cn(choiceGrid, "mt-3")}>
        <ChoiceTile label="Verstek" note="De naad loopt schuin over de hoek." art="verstek" active={config.corner === "verstek"} onPick={() => onChange({ corner: "verstek" })} />
        <ChoiceTile label="HVL" note="De profielen komen haaks samen. De naad staat recht." art="hvl" active={config.corner === "hvl"} onPick={() => onChange({ corner: "hvl" })} />
      </div>
    </fieldset>
  );
}

function ColorStep({
  layout,
  config,
  onChange,
}: {
  layout: Layout;
  config: KozijnConfig;
  onChange: (partial: Partial<KozijnConfig>) => void;
}) {
  const sash = layout.panes.some((pane) => pane.kind !== "vast");
  return (
    <div className="space-y-6">
      <div className="flex items-start gap-2">
        <InfoTip tip="kleur" className="mt-0.5" />
        <p className="max-w-2xl text-[16px] leading-normal text-kg-navy">Kies je kleur. Dit zijn de snelle keuzes. De folie bevestigen we op de offerte.</p>
      </div>
      <ColorSwatches
        label="Kozijn buiten"
        place="kb"
        value={config.frameOut}
        code={config.ralCodes.kb}
        onPick={(frameOut) => onChange({ frameOut: frameOut as KozijnConfig["frameOut"] })}
        onCode={(kb) => onChange({ ralCodes: { ...config.ralCodes, kb } })}
      />
      <ColorSwatches
        label="Kozijn binnen"
        place="ki"
        value={config.frameIn}
        code={config.ralCodes.ki}
        onPick={(frameIn) => onChange({ frameIn: frameIn as KozijnConfig["frameIn"] })}
        onCode={(ki) => onChange({ ralCodes: { ...config.ralCodes, ki } })}
      />
      {sash ? (
        <>
          <ColorSwatches
            label="Vleugel buiten"
            place="vb"
            value={config.sashOut}
            code={config.ralCodes.vb}
            onPick={(sashOut) => onChange({ sashOut: sashOut as KozijnConfig["sashOut"] })}
            onCode={(vb) => onChange({ ralCodes: { ...config.ralCodes, vb } })}
          />
          <ColorSwatches
            label="Vleugel binnen"
            place="vi"
            value={config.sashIn}
            code={config.ralCodes.vi}
            onPick={(sashIn) => onChange({ sashIn: sashIn as KozijnConfig["sashIn"] })}
            onCode={(vi) => onChange({ ralCodes: { ...config.ralCodes, vi } })}
          />
        </>
      ) : null}
    </div>
  );
}

function ColorSwatches({
  label,
  place,
  value,
  code,
  onPick,
  onCode,
}: {
  label: string;
  place: RalPlace;
  value: string;
  code: string;
  onPick: (id: string) => void;
  onCode: (value: string) => void;
}) {
  const current = colorById(value);
  const ral = current.id === "ral";
  const missing = ral && !code.trim();
  const fieldId = `kozijn-ral-veld-${place}`;
  const hintId = `kozijn-ral-${place}`;
  const entered = code.trim();
  return (
    <fieldset className="border-2 border-kg-navy bg-white px-3 py-3">
      <legend className="px-1 text-[15px] font-bold">{label}</legend>
      <div className="mt-2 flex flex-wrap items-center gap-2" role="list">
        {FRAME_COLORS.map((color) => {
          const active = color.id === value;
          const grain = color.id.endsWith("nerf");
          const caption = color.id === "ral" ? color.name : `${color.name}, ${color.code}`;
          return (
            <button
              key={color.id}
              type="button"
              role="listitem"
              data-color-swatch={color.id}
              title={caption}
              aria-label={caption}
              aria-pressed={active}
              onClick={() => onPick(color.id)}
              className={cn("relative size-[26px] shrink-0 border-2", active ? "border-kg-navy ring-2 ring-kg-signal ring-offset-2" : "border-kg-navy")}
              style={{
                background: color.id === "ral" ? "conic-gradient(#ffd400, #1b2838, #f4f2ed, #ffd400)" : color.hex,
              }}
            >
              {grain ? <span className="absolute inset-0 opacity-50" style={{ background: "repeating-linear-gradient(45deg, transparent, transparent 2px, #1b2838 2px, #1b2838 3px)" }} /> : null}
              <span className="sr-only">{color.name}</span>
            </button>
          );
        })}
      </div>
      {ral ? (
        <div className="mt-3 max-w-xs text-[15px]">
          <span className="flex items-center gap-1.5">
            <label htmlFor={fieldId}>RAL-code</label>
            <InfoTip tip="ral" />
          </span>
          <input
            id={fieldId}
            value={code}
            maxLength={RAL_CODE_MAX}
            autoComplete="off"
            placeholder="bijv. RAL 7016"
            aria-invalid={missing}
            aria-describedby={missing ? hintId : undefined}
            className={cn("mt-2 h-12 w-full border bg-white px-4 font-mono text-[18px]", missing ? "border-kg-navy bg-kg-signal" : "border-kg-navy")}
            onChange={(event) => onCode(ralTextOf(event.target.value))}
          />
          {missing ? (
            <span id={hintId} className="mt-2 block text-[14px] leading-snug text-kg-navy">
              Vul een RAL-code in.
            </span>
          ) : null}
        </div>
      ) : null}
      <p className="mt-2 text-[14px] font-medium text-kg-navy">
        {current.name}
        {ral ? (entered ? <span className="ml-2 font-mono text-[12px]">{entered}</span> : null) : <span className="ml-2 font-mono text-[12px]">{current.code}</span>}
      </p>
    </fieldset>
  );
}

function GlassStep({ config, onChange }: { config: KozijnConfig; onChange: (partial: Partial<KozijnConfig>) => void }) {
  return (
    <div className="space-y-12">
      <fieldset>
        <TipLegend tip="glas" className="text-[17px] font-medium">
          Isolatie
        </TipLegend>
        <div className={cn(choiceGrid, "mt-4")}>
          <DetailPhotoCard photo={DETAIL_PHOTOS.hrpp} label="HR++" note="Dubbel isolatieglas." active={config.glass === "hrpp"} onPick={() => onChange({ glass: "hrpp" })} />
          <DetailPhotoCard
            photo={DETAIL_PHOTOS.triple}
            label="Triple"
            note="Drie ruiten. Het profiel neemt glas tot 52 mm."
            active={config.glass === "triple"}
            onPick={() => onChange({ glass: "triple" })}
          />
        </div>
      </fieldset>
      <fieldset>
        <TipLegend tip="afstandhouder" className="text-[17px] font-medium">
          Afstandhouder
        </TipLegend>
        <div className={cn(choiceGrid, "mt-4")}>
          <ChoiceTile label="Standaard" note="Aluminium of grijs, de gewone afstandhouder." active={config.spacer === "standaard"} onPick={() => onChange({ spacer: "standaard" })} />
          <DetailPhotoCard
            photo={DETAIL_PHOTOS.spacerZwart}
            note="Zwarte warm edge in het glas."
            active={config.spacer === "zwart"}
            onPick={() => onChange({ spacer: "zwart" })}
          />
        </div>
      </fieldset>
      <fieldset>
        <TipLegend tip="laag-glas" className="text-[17px] font-medium">
          Onderkant van het glas
        </TipLegend>
        <div className={cn(choiceGrid, "mt-4")}>
          {LOW_GLASS.map((item) => (
            <ChoiceTile
              key={item.id}
              label={item.label}
              note={item.id === "ja" ? "Lager dan 85 cm. We zetten gelaagd glas klaar." : item.id === "nee" ? "Hoger dan 85 cm." : "We beoordelen dit bij de offerte."}
              active={config.lowGlass === item.id}
              onPick={() => onChange({ lowGlass: item.id })}
            />
          ))}
        </div>
      </fieldset>
      <fieldset>
        <TipLegend tip="gelaagd" className="text-[17px] font-medium">
          Gelaagd
        </TipLegend>
        <div className={cn(choiceGrid, "mt-4")}>
          {LAMINATED.map((item) => (
            <ChoiceTile
              key={item.id}
              label={item.label}
              note={item.id === "geen" ? "Geen gelaagde ruit." : item.id === "binnen" ? "De binnenruit is gelaagd." : "Binnen- en buitenruit zijn gelaagd."}
              active={config.laminated === item.id}
              onPick={() => onChange({ laminated: item.id, laminatedTouched: true })}
            />
          ))}
        </div>
      </fieldset>
      <p className="max-w-2xl text-[15px] leading-normal text-kg-navy">
        Onder 85 cm, en bij deuren en schuifpuien, zetten we gelaagd glas klaar. U kunt dat wijzigen. De uitleg staat bij het glasartikel.
      </p>
    </div>
  );
}

function VentStep({ config, onChange }: { config: KozijnConfig; onChange: (partial: Partial<KozijnConfig>) => void }) {
  return (
    <fieldset>
      <TipLegend tip="ventilatie" className="mb-3 text-[17px] font-medium">
        Ventilatie
      </TipLegend>
      <div className={choiceGrid}>
        <ChoiceTile label="Geen rooster" note="Het kader blijft dicht aan de bovenkant." active={config.vent === "geen"} onPick={() => onChange({ vent: "geen" })} />
        <DetailPhotoCard
          photo={DETAIL_PHOTOS.rooster}
          label="Ventilatierooster"
          note="Een rooster in het kader."
          active={config.vent === "rooster"}
          onPick={() => onChange({ vent: "rooster" })}
        />
        <DetailPhotoCard photo={DETAIL_PHOTOS.duco} note="Een klep voor het kozijn." active={config.vent === "duco"} onPick={() => onChange({ vent: "duco" })} />
      </div>
    </fieldset>
  );
}

function SillStep({ config, onChange }: { config: KozijnConfig; onChange: (partial: Partial<KozijnConfig>) => void }) {
  return (
    <div className="space-y-8">
      <fieldset>
        <TipLegend tip="aansluiting" className="text-[17px] font-bold">
          Aansluiting
        </TipLegend>
        <div className={cn(choiceGrid, "mt-3")}>
          <ChoiceTile label="Stomp" note="Het kader sluit zonder aanslag." art="stomp" active={config.rebate === "stomp"} onPick={() => onChange({ rebate: "stomp" })} />
          <ChoiceTile label="Met aanslag" note="Het kader heeft een aanslag." art="aanslag" active={config.rebate === "aanslag"} onPick={() => onChange({ rebate: "aanslag" })} />
        </div>
      </fieldset>
      <fieldset>
        <TipLegend tip="dorpel" className="text-[17px] font-bold">
          Onderdorpel
        </TipLegend>
        <div className={cn(choiceGrid, "mt-3")}>
          <ChoiceTile label="Doorlopend kunststof" note="Onderdorpel in hetzelfde profiel." art="dorpel-doorlopend" active={config.sill === "doorlopend"} onPick={() => onChange({ sill: "doorlopend" })} />
          <ChoiceTile label="Lage dorpel" note="Een lagere dorpel. De uitvoering volgt in de offerte." art="dorpel-laag" active={config.sill === "laag"} onPick={() => onChange({ sill: "laag" })} />
        </div>
      </fieldset>
    </div>
  );
}

function HardwareStep({ config, onChange }: { config: KozijnConfig; onChange: (partial: Partial<KozijnConfig>) => void }) {
  return (
    <div className="space-y-8">
      <fieldset>
        <TipLegend tip="beslag" className="text-[17px] font-bold">
          Hang- en sluitwerk
        </TipLegend>
        <div className={cn(choiceGrid, "mt-3")}>
          <ChoiceTile label="Zwaarder beslag" note="Dit vragen we standaard aan." art="beslag-zwaar" active={config.hardware === "zwaar"} onPick={() => onChange({ hardware: "zwaar" })} />
          <ChoiceTile label="Basis" note="Het lichtere hang- en sluitwerk." art="beslag-basis" active={config.hardware === "basis"} onPick={() => onChange({ hardware: "basis" })} />
        </div>
      </fieldset>
      <p className="max-w-2xl text-[15px] leading-normal text-kg-navy">
        We vragen het zwaardere beslag aan. Een keurmerk zetten we er pas bij als de leverancier dat voor dit profiel bevestigt.
      </p>
      <fieldset>
        <TipLegend tip="kruk" className="text-[17px] font-bold">
          Kruk
        </TipLegend>
        <div className={cn(choiceGrid, "mt-3")}>
          <ChoiceTile label="Standaard" note="De gewone kruk, zonder slot." art="kruk" active={config.handle === "standaard"} onPick={() => onChange({ handle: "standaard" })} />
          <ChoiceTile label="Afsluitbaar" note="De kruk kan op slot." art="kruk-slot" active={config.handle === "afsluitbaar"} onPick={() => onChange({ handle: "afsluitbaar" })} />
        </div>
      </fieldset>
      <fieldset>
        <legend className="text-[17px] font-bold">Kleur van de kruk</legend>
        <div className={cn(choiceGrid, "mt-3")}>
          <ChoiceTile label="Wit" note="De witte kruk." art="kruk-wit" active={config.handleColor === "wit"} onPick={() => onChange({ handleColor: "wit" })} />
          <ChoiceTile label="Aluminium" note="Een aluminium kruk." art="kruk-alu" active={config.handleColor === "aluminium"} onPick={() => onChange({ handleColor: "aluminium" })} />
          <ChoiceTile label="Zwart" note="Een zwarte kruk." art="kruk-zwart" active={config.handleColor === "zwart"} onPick={() => onChange({ handleColor: "zwart" })} />
        </div>
      </fieldset>
    </div>
  );
}

function ExtraStep({
  layout,
  config,
  onChange,
}: {
  layout: Layout;
  config: KozijnConfig;
  onChange: (partial: Partial<KozijnConfig>) => void;
}) {
  const door = layout.group !== "ramen";
  const extra = STEPS.find((step) => step.id === "extra");
  return (
    <div className="space-y-4">
      <fieldset>
        <TipLegend tip="hor" className="text-[17px] font-bold">
          Hor
        </TipLegend>
        <div className={cn(choiceGrid, "mt-3")}>
          <ChoiceTile label="Geen hor" note="Geen hor bij dit kozijn." art="hor-geen" active={config.screen === "geen"} onPick={() => onChange({ screen: "geen" })} />
          <ChoiceTile label="Inzethor" note="Vraagt u mee in de offerte." art="hor-inzet" active={config.screen === "inzet"} onPick={() => onChange({ screen: "inzet" })} />
          {door ? <ChoiceTile label="Plisséhor" note="Voor een deur of schuifpui. Vraagt u mee in de offerte." art="hor-plisse" active={config.screen === "plisse"} onPick={() => onChange({ screen: "plisse" })} /> : null}
        </div>
      </fieldset>
      <p className="max-w-2xl text-[15px] leading-normal text-kg-navy">
        Wij leveren het kozijn. U meet zelf. Zelf plaatsen blijft mogelijk. Montage door ons kan, alleen of samen met de gevel, via de offerte. Horren vraagt u in de offerte, niet als bedrag in deze stap.{" "}
        {extra ? <Link href={`/kunststof-kozijnen/kennisbank/${extra.article}`}>Uitleg over plaatsen</Link> : null}
      </p>
    </div>
  );
}

function Overview({
  lines,
  pdfHref,
  share,
  price,
  sent,
  error,
  sending,
  priceReady,
  added,
  cartNote,
  combo,
  onJump,
  onQuote,
  onAdd,
  onCheckout,
  onBasket,
}: {
  lines: { label: string; value: string }[];
  pdfHref: string;
  share: string;
  price: PriceResponse | null;
  sent: string | null;
  error: string | null;
  sending: boolean;
  priceReady: boolean;
  added: boolean;
  cartNote: string | null;
  combo: LimitIssue | null;
  onJump: (step: StepId) => void;
  onQuote: (form: FormData) => void;
  onAdd: () => void;
  onCheckout: () => void;
  onBasket: () => void;
}) {
  const wa = `${site.whatsapp}?text=${encodeURIComponent(`Kozijn samengesteld: ${share}`)}`;
  return (
    <div className="space-y-8">
      <dl className="divide-y divide-kg-navy border-y-2 border-kg-navy">
        {lines.map((line) => (
          <div key={line.label} className="grid gap-1 py-3 sm:grid-cols-[11rem_1fr] sm:gap-6">
            <dt className="font-mono text-[13px] text-kg-navy">{line.label}</dt>
            <dd className="text-[16px] leading-snug">{line.value}</dd>
          </div>
        ))}
      </dl>
      {price?.pricesActive ? (
        <p className="font-mono text-[18px]">
          <VatPrice incl={price.totalIncl} excl={price.totalExcl} />
        </p>
      ) : (
        <div className="space-y-2">
          <p className="text-[16px] leading-normal">Vrijblijvende offerte aanvragen. Er staat geen bedrag op deze samenstelling.</p>
          {lines.some((line) => line.label === "RAL kleur") ? <p className="text-[15px] leading-normal">{RAL_REQUEST_NOTE}</p> : null}
        </div>
      )}
      <ComboNotice issue={combo} onJump={onJump} />
      {price?.pricesActive ? (
        <div className="flex flex-wrap gap-3">
          <button type="button" className={buttonVariants()} disabled={!priceReady} onClick={onAdd}>
            {added ? "Toegevoegd" : "In winkelwagen"}
          </button>
          <button type="button" className={buttonVariants({ variant: "signal" })} disabled={!priceReady} onClick={onCheckout}>
            Afrekenen
          </button>
          {cartNote ? (
            <p className="self-center text-[14px]">
              {cartNote}{" "}
              <Link href="/winkelwagen" className="underline underline-offset-[3px]">
                Naar winkelwagen
              </Link>
            </p>
          ) : null}
        </div>
      ) : null}
      <div className="flex flex-wrap gap-3">
        <button type="button" className={buttonVariants({ variant: "secondary", size: "sm" })} onClick={onBasket}>
          Zet in de offertemand
        </button>
        <Link href="/kunststof-kozijnen/offertemand" className={buttonVariants({ variant: "secondary", size: "sm" })}>
          Offertemand
        </Link>
        <a className={buttonVariants({ variant: "secondary", size: "sm" })} href={pdfHref}>
          Aanvraag als PDF
        </a>
        <a className={buttonVariants({ variant: "secondary", size: "sm" })} href={wa}>
          WhatsApp deze link
        </a>
        <button type="button" className={buttonVariants({ variant: "secondary", size: "sm" })} onClick={() => void navigator.clipboard.writeText(share)}>
          Kopieer de link
        </button>
      </div>
      {sent ? (
        <p className="border border-kg-navy bg-white p-5">Aanvraag {sent} is verstuurd. U hoort op een werkdag van ons.</p>
      ) : (
        <form
          id="kozijn-offerte"
          className="grid scroll-mt-28 gap-5 sm:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            onQuote(new FormData(event.currentTarget));
          }}
        >
          <label className="text-[15px] sm:col-span-2">
            Naam
            <input name="name" required autoComplete="name" className="mt-2 h-12 w-full border-2 border-kg-navy bg-white px-3" />
          </label>
          <label className="text-[15px]">
            E-mail
            <input name="email" type="email" required autoComplete="email" className="mt-2 h-12 w-full border-2 border-kg-navy bg-white px-3" />
          </label>
          <label className="text-[15px]">
            Telefoon
            <input name="phone" required autoComplete="tel" className="mt-2 h-12 w-full border-2 border-kg-navy bg-white px-3" />
          </label>
          <label className="text-[15px]">
            Postcode
            <input name="postcode" required autoComplete="postal-code" className="mt-2 h-12 w-full border-2 border-kg-navy bg-white px-3" />
          </label>
          <label className="text-[15px] sm:col-span-2">
            Opmerking
            <textarea name="note" rows={3} className="mt-2 w-full border-2 border-kg-navy bg-white px-3 py-2" />
          </label>
          <label className="hidden">
            Website
            <input name="companyWebsite" tabIndex={-1} autoComplete="off" />
          </label>
          {error ? <p className="border border-kg-navy px-3 py-2 text-[14px] text-kg-navy sm:col-span-2">{error}</p> : null}
          <button type="submit" className={cn(buttonVariants(), "sm:col-span-2")} disabled={sending}>
            {sending ? "Versturen" : "Vrijblijvende offerte aanvragen"}
          </button>
          <div className="sm:col-span-2">
            <MaterialRequestNotice />
          </div>
        </form>
      )}
    </div>
  );
}
