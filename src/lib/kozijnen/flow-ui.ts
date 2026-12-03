import { dimensionMessages } from "./limits/check";
import type { Layout } from "./layouts";
import { FLOW, flowForStep, type KozijnConfig, type StepId } from "./model";

export type KozijnFlowVariant = "wizard" | "accordion";

/**
 * Variant A, één stap per scherm. Zet op "accordion" voor variant B.
 * Een link met ?weergave=b toont B zonder deze constante te wijzigen.
 */
export const KOZIJN_FLOW_VARIANT: KozijnFlowVariant = "wizard";

export function resolveFlowVariant(search: string | null | undefined, fallback: KozijnFlowVariant = KOZIJN_FLOW_VARIANT): KozijnFlowVariant {
  const raw = new URLSearchParams(search ?? "").get("weergave")?.toLowerCase() ?? "";
  if (raw === "b" || raw === "accordion") return "accordion";
  if (raw === "a" || raw === "wizard") return "wizard";
  return fallback;
}

export function flowIndex(step: StepId) {
  const index = FLOW.findIndex((item) => item.steps.includes(step));
  return index < 0 ? 0 : index;
}

export function adjacentFlow(step: StepId, direction: 1 | -1) {
  return FLOW[flowIndex(step) + direction] ?? null;
}

export type LimitField = "breedte" | "hoogte" | "combinatie";

export type LimitIssue = {
  field: LimitField;
  message: string;
};

/** Maatmeldingen, gekoppeld aan het veld waar ze horen. */
export function sizeIssues(layout: Layout, width: number, height: number): LimitIssue[] {
  return dimensionMessages(layout.limits, layout.panes, width, height).map((message) => ({
    field: fieldForSizeMessage(message),
    message,
  }));
}

export function fieldForSizeMessage(message: string): "breedte" | "hoogte" {
  const height = /hoogte/i.test(message);
  const width = /breedte/i.test(message);
  if (height && !width) return "hoogte";
  return "breedte";
}

export function issuesForField(issues: LimitIssue[], field: LimitField) {
  if (field === "combinatie") return issues.filter((issue) => issue.field === "combinatie");
  return issues.filter((issue) => issue.field === field || /breedte en een hoogte/i.test(issue.message));
}

/**
 * De prijsengine weigert een samenstelling die wel binnen de maten valt.
 * Dat is geen maatfout. De klant kan die combinatie niet afrekenen.
 */
export function combinationIssue(pricesOn: boolean, inRange: boolean, priceDenied: boolean): LimitIssue | null {
  if (!pricesOn || !inRange || !priceDenied) return null;
  return {
    field: "combinatie",
    message: "Deze combinatie is niet mogelijk in de webshop. Kies een andere optie, of vraag een offerte aan.",
  };
}

/** Volgende blijft dicht zolang de maat buiten de grenzen valt. */
export function stepAllowsNext(step: StepId, layout: Layout, config: Pick<KozijnConfig, "width" | "height">) {
  const flow = flowForStep(step);
  if (flow.id === "overzicht") return false;
  return sizeIssues(layout, config.width, config.height).length === 0;
}
