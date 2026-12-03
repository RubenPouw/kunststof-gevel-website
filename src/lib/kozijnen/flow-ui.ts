import { colorById, LAMINATED } from "./config";
import { dimensionMessages } from "./limits/check";
import type { Layout } from "./layouts";
import { FLOW, flowForStep, panesFor, type KozijnConfig, type StepId } from "./model";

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

export type CombinationLink = {
  stepId: StepId;
  label: string;
};

export type LimitIssue = {
  field: LimitField;
  message: string;
  links?: CombinationLink[];
};

/** Reden uit de prijs-API. Alleen een id en een korte naam, geen bedrag. */
export type SaleBlock = {
  id: string;
  label: string;
};

const GENERIC_COMBINATION = "Deze combinatie is niet mogelijk in de webshop. Kies een andere optie, of vraag een offerte aan.";

type CombinationPart = {
  choice: string;
  place: string;
  stepNumber: number;
  stepTitle: string;
  stepId: StepId | null;
};

type CombinationConflict = {
  parts: CombinationPart[];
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
 * Dat is geen maatfout. De melding noemt de keuzes en de stap waar ze staan.
 * Zonder redenen blijft de algemene zin staan.
 */
export function combinationIssue(
  pricesOn: boolean,
  inRange: boolean,
  priceDenied: boolean,
  detail?: { blocks: SaleBlock[]; config: KozijnConfig; layout: Layout },
): LimitIssue | null {
  if (!pricesOn || !inRange || !priceDenied) return null;
  if (!detail || detail.blocks.length === 0) {
    return { field: "combinatie", message: GENERIC_COMBINATION };
  }
  const described = describeCombination(conflictsFromBlocks(detail.blocks, detail.config, detail.layout));
  if (!described.message) return { field: "combinatie", message: GENERIC_COMBINATION };
  return { field: "combinatie", message: described.message, links: described.links };
}

function conflictsFromBlocks(blocks: SaleBlock[], config: KozijnConfig, layout: Layout) {
  return blocks.flatMap((block) => conflictsForBlock(block, config, layout));
}

function conflictsForBlock(block: SaleBlock, config: KozijnConfig, layout: Layout): CombinationConflict[] {
  switch (block.id) {
    case "kleur.ral":
      return [ralConflict(config, layout)];
    case "kleur.vleugel":
      return sashConflicts(config, layout);
    case "kleur.ontbreekt":
      return [frameConflict(config)];
    case "glas.gelaagd.extra":
      return [{ parts: [flowPart("glas", LAMINATED.find((item) => item.id === "beide")?.label ?? "Gelaagd aan beide kanten")] }];
    case "dorpel.laag":
      return [{ parts: [flowPart("eigenschappen", "Lage dorpel")] }];
    case "aanslag":
      return [{ parts: [flowPart("eigenschappen", "Met aanslag")] }];
    case "hor.inzet":
      return [{ parts: [flowPart("eigenschappen", "Inzethor")] }];
    case "hor.plisse":
      return [{ parts: [flowPart("eigenschappen", "Plisséhor")] }];
    case "indeling":
      return [{ parts: [flowPart("vakvulling", layout.title)] }];
    default:
      return [{ parts: [{ choice: block.label.trim() || "Deze keuze", place: "", stepNumber: 0, stepTitle: "", stepId: null }] }];
  }
}

function ralConflict(config: KozijnConfig, layout: Layout): CombinationConflict {
  const hits = colorSurfaces(config, layout).filter((row) => row.id === "ral");
  return { parts: [flowPart("kleur", colorById("ral").name, joinPlaces(hits.map((row) => row.place)))] };
}

function sashConflicts(config: KozijnConfig, layout: Layout): CombinationConflict[] {
  if (!hasSash(layout, config)) return [{ parts: [flowPart("kleur", "Afwijkende vleugelkleur")] }];
  const conflicts: CombinationConflict[] = [];
  if (config.sashOut !== config.frameOut) {
    conflicts.push({
      parts: [
        flowPart("kleur", colorById(config.sashOut).name, "Vleugel buiten"),
        flowPart("kleur", colorById(config.frameOut).name, "Kozijn buiten"),
      ],
    });
  }
  if (config.sashIn !== config.frameIn) {
    conflicts.push({
      parts: [
        flowPart("kleur", colorById(config.sashIn).name, "Vleugel binnen"),
        flowPart("kleur", colorById(config.frameIn).name, "Kozijn binnen"),
      ],
    });
  }
  if (!conflicts.length) return [{ parts: [flowPart("kleur", "Afwijkende vleugelkleur")] }];
  return conflicts;
}

function frameConflict(config: KozijnConfig): CombinationConflict {
  const outside = colorById(config.frameOut).name;
  const inside = colorById(config.frameIn).name;
  if (config.frameOut === config.frameIn) {
    return { parts: [flowPart("kleur", outside, "Kozijn buiten en Kozijn binnen")] };
  }
  return {
    parts: [flowPart("kleur", outside, "Kozijn buiten"), flowPart("kleur", inside, "Kozijn binnen")],
  };
}

function colorSurfaces(config: KozijnConfig, layout: Layout) {
  const rows: { id: string; place: string }[] = [
    { id: config.frameOut, place: "Kozijn buiten" },
    { id: config.frameIn, place: "Kozijn binnen" },
  ];
  if (hasSash(layout, config)) {
    rows.push({ id: config.sashOut, place: "Vleugel buiten" }, { id: config.sashIn, place: "Vleugel binnen" });
  }
  return rows;
}

function hasSash(layout: Layout, config: KozijnConfig) {
  return panesFor(layout, config).some((pane) => pane.kind !== "vast");
}

function flowPart(flowId: string, choice: string, place = ""): CombinationPart {
  const index = FLOW.findIndex((item) => item.id === flowId);
  const item = FLOW[index] ?? FLOW[0];
  return {
    choice,
    place,
    stepNumber: index + 1,
    stepTitle: item.label,
    stepId: item.steps[0],
  };
}

function joinPlaces(places: string[]) {
  if (places.length <= 1) return places[0] ?? "";
  if (places.length === 2) return `${places[0]} en ${places[1]}`;
  return `${places.slice(0, -1).join(", ")} en ${places[places.length - 1]}`;
}

function choicePhrase(part: CombinationPart) {
  return part.place ? `${part.choice} (${part.place})` : part.choice;
}

function stepPhrase(part: CombinationPart) {
  return `stap ${part.stepNumber} (${part.stepTitle})`;
}

function conflictSentence(conflict: CombinationConflict) {
  const parts = conflict.parts.filter((part) => part.choice);
  const first = parts[0];
  if (!first) return "";
  if (parts.length === 1) {
    const where = first.stepNumber > 0 ? ` in ${stepPhrase(first)}` : "";
    return `${choicePhrase(first)}${where} kan niet in de webshop.`;
  }
  const rest = parts.slice(1);
  const sameStep = first.stepNumber > 0 && rest.every((part) => part.stepNumber === first.stepNumber && part.stepTitle === first.stepTitle);
  if (sameStep) {
    return `${choicePhrase(first)} kan niet samen met ${rest.map(choicePhrase).join(" en ")} uit ${stepPhrase(first)}.`;
  }
  const others = rest
    .map((part) => (part.stepNumber > 0 ? `${choicePhrase(part)} uit ${stepPhrase(part)}` : choicePhrase(part)))
    .join(" en ");
  const lead = first.stepNumber > 0 ? `${choicePhrase(first)} in ${stepPhrase(first)}` : choicePhrase(first);
  return `${lead} kan niet samen met ${others}.`;
}

function describeCombination(conflicts: CombinationConflict[]) {
  const sentences = conflicts.map(conflictSentence).filter(Boolean);
  const steps = new Map<StepId, CombinationPart>();
  for (const part of conflicts.flatMap((conflict) => conflict.parts)) {
    if (!part.stepId || part.stepNumber <= 0 || steps.has(part.stepId)) continue;
    steps.set(part.stepId, part);
  }
  const ordered = [...steps.values()].sort((a, b) => a.stepNumber - b.stepNumber);
  const close =
    ordered.length === 0
      ? "Kies een andere optie, of vraag een offerte aan."
      : ordered.length === 1
        ? `Kies een andere optie of pas ${stepPhrase(ordered[0])} aan, of vraag een offerte aan.`
        : "Pas die stappen aan, of vraag een offerte aan.";
  return {
    message: [...sentences, close].join(" "),
    links: ordered.map((part) => ({ stepId: part.stepId as StepId, label: `Ga naar ${stepPhrase(part)}` })),
  };
}

/** Volgende blijft dicht zolang de maat buiten de grenzen valt. */
export function stepAllowsNext(step: StepId, layout: Layout, config: Pick<KozijnConfig, "width" | "height">) {
  const flow = flowForStep(step);
  if (flow.id === "overzicht") return false;
  return sizeIssues(layout, config.width, config.height).length === 0;
}
