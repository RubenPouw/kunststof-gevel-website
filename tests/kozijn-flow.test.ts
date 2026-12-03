import "./dom-setup.ts";

import assert from "node:assert/strict";
import test from "node:test";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";

import { KozijnConfigurator } from "../src/components/kozijnen/configurator.tsx";
import { CartProvider } from "../src/lib/cart.tsx";
import { kozijnCartDetails, kozijnProperties } from "../src/lib/kozijnen/cart-line.ts";
import {
  KOZIJN_FLOW_VARIANT,
  adjacentFlow,
  combinationIssue,
  resolveFlowVariant,
  sizeIssues,
  stepAllowsNext,
} from "../src/lib/kozijnen/flow-ui.ts";
import { getLayoutBySlug } from "../src/lib/kozijnen/layouts.ts";
import { FLOW, defaultConfig } from "../src/lib/kozijnen/model.ts";
import { summaryLines } from "../src/lib/kozijnen/text.ts";

function layout() {
  const found = getLayoutBySlug("draaikiepraam");
  assert.ok(found);
  return found;
}

async function render(node: ReturnType<typeof createElement>) {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const root = createRoot(host);
  await act(async () => {
    root.render(node);
  });
  return {
    host,
    async unmount() {
      await act(async () => root.unmount());
      host.remove();
    },
  };
}

async function settle() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 40));
  });
}

function setNumber(input: HTMLInputElement, value: string) {
  const proto = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  proto?.set?.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

function buttonNamed(host: HTMLElement, name: string) {
  return [...host.querySelectorAll("button")].find((item) => item.textContent?.trim() === name);
}

function click(button: Element) {
  button.dispatchEvent(new MouseEvent("click", { bubbles: true }));
}

function resetPage() {
  window.history.replaceState(null, "", "/");
  window.localStorage.clear();
}

test("variant A is the default and the query can open B", () => {
  assert.equal(KOZIJN_FLOW_VARIANT, "wizard");
  assert.equal(resolveFlowVariant(""), "wizard");
  assert.equal(resolveFlowVariant("?weergave=b"), "accordion");
  assert.equal(resolveFlowVariant("weergave=accordion"), "accordion");
  assert.equal(resolveFlowVariant("?weergave=a"), "wizard");
});

test("next stays shut when the frame is too wide, too high or too small", () => {
  const raam = layout();
  const config = defaultConfig(raam);
  assert.equal(stepAllowsNext("maten", raam, config), true);
  assert.equal(adjacentFlow("maten", 1)?.id, "profiel");
  assert.equal(adjacentFlow("maten", -1), null);
  assert.equal(adjacentFlow("overzicht", 1), null);
  assert.equal(stepAllowsNext("profiel", raam, { width: 3000, height: 1200 }), false);
  assert.equal(stepAllowsNext("maten", raam, { width: 1000, height: 4000 }), false);
  assert.equal(stepAllowsNext("maten", raam, { width: 0, height: 1200 }), false);
  const wide = sizeIssues(raam, 3000, 1200).map((issue) => issue.message).join(" ");
  const high = sizeIssues(raam, 1000, 4000).map((issue) => issue.message).join(" ");
  const small = sizeIssues(raam, 0, 0).map((issue) => issue.message).join(" ");
  assert.match(wide, /Maximale breedte/);
  assert.equal(sizeIssues(raam, 3000, 1200).every((issue) => issue.field === "breedte"), true);
  assert.match(high, /Maximale hoogte/);
  assert.equal(sizeIssues(raam, 1000, 4000).every((issue) => issue.field === "hoogte"), true);
  assert.match(small, /Vul een breedte en een hoogte/);
  assert.equal(combinationIssue(true, true, true)?.field, "combinatie");
  assert.match(combinationIssue(true, true, true)?.message ?? "", /niet mogelijk/);
  assert.equal(combinationIssue(true, false, true), null);
  assert.equal(combinationIssue(false, true, true), null);
});

test("cart attributes list every chosen property and not a client price", () => {
  const raam = layout();
  const config = defaultConfig(raam);
  const properties = kozijnProperties(config);
  for (const line of summaryLines(config)) {
    assert.equal(
      properties.some((item) => item.name === line.label && item.value === line.value),
      true,
      line.label,
    );
  }
  assert.equal(properties.some((item) => item.name === "Levertijd" && item.value === "4 weken"), true);
  assert.equal(properties.some((item) => item.value.includes("€")), false);
  const details = kozijnCartDetails(raam.slug, "b=1000&h=1200");
  assert.equal(details.some((line) => line.label === "Indeling"), true);
  assert.equal(kozijnCartDetails("bestaat-niet", "b=1").length, 0);
});

test("wizard shows one step, blocks Volgende when too wide, then moves on", async () => {
  resetPage();
  const view = await render(
    createElement(CartProvider, null, createElement(KozijnConfigurator, { layout: layout(), pricesActive: false, checkoutActive: false })),
  );
  await settle();
  assert.equal(view.host.querySelector("[data-variant]")?.getAttribute("data-variant"), "wizard");
  assert.equal(view.host.querySelector("[data-flow]")?.getAttribute("data-flow"), "maten");
  assert.equal(view.host.querySelectorAll("[data-flow='profiel']").length, 0);
  const outside = view.host.textContent?.split("U staat buiten, met het gezicht naar de gevel").length ?? 0;
  assert.equal(outside - 1, 0);
  assert.equal((buttonNamed(view.host, "Volgende") as HTMLButtonElement).disabled, false);
  const width = view.host.querySelector("input") as HTMLInputElement;
  await act(async () => {
    setNumber(width, "3000");
  });
  const blocked = buttonNamed(view.host, "Volgende") as HTMLButtonElement;
  assert.equal(blocked.disabled, true);
  const alert = view.host.querySelector("#kozijn-breedte-fout");
  assert.ok(alert);
  assert.match(alert.textContent ?? "", /Maximale breedte/);
  assert.match(alert.className, /border-kg-navy/);
  await act(async () => {
    click(blocked);
  });
  assert.equal(view.host.querySelector("[data-flow]")?.getAttribute("data-flow"), "maten");
  await act(async () => {
    setNumber(view.host.querySelector("input") as HTMLInputElement, "1000");
  });
  const onward = buttonNamed(view.host, "Volgende") as HTMLButtonElement;
  assert.equal(onward.disabled, false);
  await act(async () => {
    click(onward);
  });
  await settle();
  assert.equal(view.host.querySelector("[data-flow]")?.getAttribute("data-flow"), "profiel");
  assert.equal(view.host.querySelector("input[inputmode='numeric']"), null);
  const back = buttonNamed(view.host, "Vorige");
  assert.ok(back);
  await act(async () => {
    click(back);
  });
  await settle();
  assert.equal(view.host.querySelector("[data-flow]")?.getAttribute("data-flow"), "maten");
  await view.unmount();
});

test("vakvulling explains the outside view once", async () => {
  resetPage();
  const view = await render(
    createElement(
      CartProvider,
      null,
      createElement(KozijnConfigurator, { layout: layout(), pricesActive: false, variant: "wizard" }),
    ),
  );
  await settle();
  for (const id of ["profiel", "vakvulling"]) {
    const next = buttonNamed(view.host, "Volgende");
    assert.ok(next);
    await act(async () => {
      click(next);
    });
    await settle();
    assert.equal(view.host.querySelector("[data-flow]")?.getAttribute("data-flow"), id);
  }
  const text = view.host.textContent ?? "";
  assert.equal(text.split("U staat buiten, met het gezicht naar de gevel").length - 1, 1);
  assert.equal(text.includes("Links is de linkerkant vanaf die plek"), false);
  await view.unmount();
});

test("accordion keeps every step name and marks the open one", async () => {
  resetPage();
  const view = await render(
    createElement(
      CartProvider,
      null,
      createElement(KozijnConfigurator, { layout: layout(), pricesActive: false, variant: "accordion" }),
    ),
  );
  await settle();
  assert.equal(view.host.querySelector("[data-variant]")?.getAttribute("data-variant"), "accordion");
  const names = FLOW.map((item) => item.label);
  for (const name of names) assert.match(view.host.textContent ?? "", new RegExp(name));
  const open = view.host.querySelector("button[aria-expanded='true']");
  assert.match(open?.textContent ?? "", /Afmetingen/);
  const eigenschappen = [...view.host.querySelectorAll("button")].find((item) => item.textContent?.includes("Eigenschappen"));
  assert.ok(eigenschappen);
  await act(async () => {
    click(eigenschappen);
  });
  await settle();
  assert.match(view.host.querySelector("button[aria-expanded='true']")?.textContent ?? "", /Eigenschappen/);
  assert.ok(view.host.querySelectorAll("[data-sketch]").length >= 12);
  await view.unmount();
});

test("a refused combination names every cause and the step it sits in", () => {
  const raam = layout();
  const base = defaultConfig(raam);
  const ral = combinationIssue(true, true, true, {
    blocks: [{ id: "kleur.ral", label: "RAL naar keuze" }],
    config: { ...base, sashIn: "ral" },
    layout: raam,
  });
  assert.match(ral?.message ?? "", /RAL naar keuze, op aanvraag \(Vleugel binnen\) in stap 5 \(Kleur\) kan niet in de webshop\./);
  assert.equal(/samen met/.test(ral?.message ?? ""), false);
  assert.match(ral?.message ?? "", /Kies een andere optie of pas stap 5 \(Kleur\) aan, of vraag een offerte aan\./);
  assert.equal(ral?.message?.includes("—"), false);
  assert.equal((ral?.message ?? "").includes("030"), false);
  assert.deepEqual(ral?.links, [{ stepId: "kleur", label: "Ga naar stap 5 (Kleur)" }]);

  const sash = combinationIssue(true, true, true, {
    blocks: [{ id: "kleur.vleugel", label: "Afwijkende vleugelkleur" }],
    config: { ...base, sashOut: "7016" },
    layout: raam,
  });
  assert.match(sash?.message ?? "", /Antraciet \(Vleugel buiten\) kan niet samen met Glad wit \(Kozijn buiten\) uit stap 5 \(Kleur\)/);

  const frame = combinationIssue(true, true, true, {
    blocks: [{ id: "kleur.ontbreekt", label: "Kleur op aanvraag" }],
    config: { ...base, frameOut: "9005" },
    layout: raam,
  });
  assert.match(frame?.message ?? "", /Zwart \(Kozijn buiten\) kan niet samen met Glad wit \(Kozijn binnen\) uit stap 5 \(Kleur\)/);

  const both = combinationIssue(true, true, true, {
    blocks: [
      { id: "kleur.ral", label: "RAL naar keuze" },
      { id: "dorpel.laag", label: "Lage dorpel" },
    ],
    config: { ...base, sashIn: "ral", sill: "laag" },
    layout: raam,
  });
  assert.match(both?.message ?? "", /RAL naar keuze, op aanvraag \(Vleugel binnen\) in stap 5 \(Kleur\)/);
  assert.match(both?.message ?? "", /Lage dorpel in stap 4 \(Eigenschappen\)/);
  assert.match(both?.message ?? "", /Pas die stappen aan, of vraag een offerte aan\./);
  assert.deepEqual(
    both?.links?.map((link) => link.label),
    ["Ga naar stap 4 (Eigenschappen)", "Ga naar stap 5 (Kleur)"],
  );
  assert.equal(both?.links?.[0]?.stepId, "hoek");

  assert.equal(combinationIssue(true, true, true)?.links, undefined);
  assert.match(combinationIssue(true, true, true)?.message ?? "", /Deze combinatie is niet mogelijk/);
});

test("an unsellable combination blocks Volgende with the yellow notice", async () => {
  resetPage();
  const previous = globalThis.fetch;
  globalThis.fetch = (async () => Response.json({ pricesActive: false })) as typeof fetch;
  try {
    const view = await render(
      createElement(CartProvider, null, createElement(KozijnConfigurator, { layout: layout(), pricesActive: true, checkoutActive: true })),
    );
    await settle();
    await settle();
    const notice = [...view.host.querySelectorAll("[role='alert']")].map((item) => item.textContent ?? "").join(" ");
    assert.match(notice, /niet mogelijk/);
    assert.equal((buttonNamed(view.host, "Volgende") as HTMLButtonElement).disabled, true);
    assert.equal((buttonNamed(view.host, "In winkelwagen") as HTMLButtonElement).disabled, true);
    await view.unmount();
  } finally {
    globalThis.fetch = previous;
  }
});

test("the notice names RAL on the inner sash and jumps to Kleur without clearing the choice", async () => {
  resetPage();
  window.history.replaceState(
    null,
    "",
    "/kunststof-kozijnen/ramen/draaikiepraam?b=1000&h=1200&stap=ventilatie&vi=ral&vb=9016&kb=9016&ki=9016",
  );
  const previous = globalThis.fetch;
  globalThis.fetch = (async () =>
    Response.json({ pricesActive: false, blocks: [{ id: "kleur.ral", label: "RAL naar keuze" }] })) as typeof fetch;
  try {
    const view = await render(
      createElement(CartProvider, null, createElement(KozijnConfigurator, { layout: layout(), pricesActive: true, checkoutActive: true })),
    );
    await settle();
    await settle();
    assert.equal(view.host.querySelector("[data-flow]")?.getAttribute("data-flow"), "ventilatie");
    const notice = view.host.querySelector("#kozijn-combinatie");
    assert.ok(notice);
    assert.match(notice.textContent ?? "", /RAL naar keuze, op aanvraag \(Vleugel binnen\)/);
    assert.match(notice.textContent ?? "", /stap 5 \(Kleur\)/);
    assert.equal(/samen met/.test(notice.textContent ?? ""), false);
    assert.equal((buttonNamed(view.host, "Volgende") as HTMLButtonElement).disabled, true);
    const jump = buttonNamed(view.host, "Ga naar stap 5 (Kleur)");
    assert.ok(jump);
    await act(async () => {
      click(jump);
    });
    await settle();
    assert.equal(view.host.querySelector("[data-flow]")?.getAttribute("data-flow"), "kleur");
    const field = (legend: string) =>
      [...view.host.querySelectorAll("fieldset")].find((item) => item.querySelector("legend")?.textContent?.trim() === legend);
    assert.equal(field("Vleugel binnen")?.querySelector("[data-color-swatch='ral']")?.getAttribute("aria-pressed"), "true");
    assert.equal(field("Vleugel buiten")?.querySelector("[data-color-swatch='9016']")?.getAttribute("aria-pressed"), "true");
    const params = new URLSearchParams(window.location.search);
    assert.equal(params.get("b"), "1000");
    assert.equal(params.get("vi"), "ral");
    assert.equal(params.get("stap"), "kleur");
    await view.unmount();
  } finally {
    globalThis.fetch = previous;
  }
});

test("colour step uses small swatches instead of large cards", async () => {
  resetPage();
  const view = await render(
    createElement(CartProvider, null, createElement(KozijnConfigurator, { layout: layout(), pricesActive: false })),
  );
  await settle();
  const order = ["profiel", "vakvulling", "eigenschappen", "kleur"];
  for (const id of order) {
    const next = buttonNamed(view.host, "Volgende") as HTMLButtonElement;
    assert.equal(next.disabled, false, id);
    await act(async () => {
      click(next);
    });
    await settle();
    assert.equal(view.host.querySelector("[data-flow]")?.getAttribute("data-flow"), id);
  }
  const swatches = view.host.querySelectorAll("[data-color-swatch]");
  assert.equal(swatches.length, 8 * 4);
  const sample = swatches[0] as HTMLElement;
  assert.match(sample.className, /size-\[26px\]/);
  assert.match(view.host.textContent ?? "", /Glad wit/);
  await view.unmount();
});
