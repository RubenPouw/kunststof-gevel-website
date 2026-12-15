"use client";

import { useMemo, useState } from "react";

import { ColourName } from "@/components/catalog/colour-name";
import { ColourSwatch } from "@/components/catalog/colour-swatch";
import { colourFilterMatches } from "@/lib/catalog/colours";
import { AFWERKPROFIELEN_PATH } from "@/lib/catalog/afwerk-categories";
import {
  listingHref,
  selectedAfwerkCategories,
  selectedBrands,
  selectedColorSlugs,
  selectedEindkapSystems,
  selectedGroups,
  selectedKozijnTypes,
  selectedPlaces,
  selectedProfileTypes,
  toggleValue,
  type ListingFilterPatch,
} from "@/lib/catalog/helpers";
import { eindkapSystemLabels, kozijnTypeLabels } from "@/lib/catalog/kozijn-types";
import type { ListingFacets, ListingPresentation } from "@/lib/catalog/listing";
import {
  colorFamilies,
  colorFamilyLabels,
  labelForProductGroup,
  profileTypeLabels,
  type Brand,
  type ColorFamily,
  type ListingFilters,
} from "@/lib/catalog/types";
import { cn } from "@/lib/utils";

export function ActiveFilterChips({
  filters,
  facets,
  brands,
  basePath,
  presentation,
  onFilter,
  onClear,
}: {
  filters: ListingFilters;
  facets: ListingFacets;
  brands: Brand[];
  basePath: string;
  presentation: ListingPresentation;
  onFilter: (event: React.MouseEvent<HTMLAnchorElement>, patch: ListingFilterPatch) => void;
  onClear: (event: React.MouseEvent<HTMLAnchorElement>) => void;
}) {
  const chips: { key: string; label: string; href: string; patch: ListingFilterPatch }[] = [];
  const brandNames = new Map(brands.map((brand) => [brand.slug, brand.name]));

  for (const slug of selectedBrands(filters)) {
    chips.push({
      key: `merk-${slug}`,
      label: brandNames.get(slug) ?? slug,
      href: listingHref(basePath, filters, { brandSlugs: toggleValue(selectedBrands(filters), slug) }, presentation),
      patch: { brandSlugs: toggleValue(selectedBrands(filters), slug) },
    });
  }
  if (filters.inStockOnly) {
    chips.push({
      key: "voorraad",
      label: "Op voorraad",
      href: listingHref(basePath, filters, { inStockOnly: false }, presentation),
      patch: { inStockOnly: false },
    });
  }
  for (const slug of selectedGroups(filters)) {
    chips.push({
      key: `groep-${slug}`,
      label: labelForProductGroup(slug, basePath),
      href: listingHref(basePath, filters, { productGroups: toggleValue(selectedGroups(filters), slug) }, presentation),
      patch: { productGroups: toggleValue(selectedGroups(filters), slug) },
    });
  }
  for (const slug of selectedProfileTypes(filters)) {
    chips.push({
      key: `type-${slug}`,
      label: profileTypeLabels[slug],
      href: listingHref(basePath, filters, { profileTypes: toggleValue(selectedProfileTypes(filters), slug) }, presentation),
      patch: { profileTypes: toggleValue(selectedProfileTypes(filters), slug) },
    });
  }
  for (const slug of selectedKozijnTypes(filters)) {
    chips.push({
      key: `kozijn-${slug}`,
      label: kozijnTypeLabels[slug],
      href: listingHref(basePath, filters, { kozijnTypes: [], eindkapSystems: [] }, presentation),
      patch: { kozijnTypes: [], eindkapSystems: [] },
    });
  }
  for (const slug of selectedEindkapSystems(filters)) {
    chips.push({
      key: `systeem-${slug}`,
      label: eindkapSystemLabels[slug],
      href: listingHref(basePath, filters, { eindkapSystems: [] }, presentation),
      patch: { eindkapSystems: [] },
    });
  }
  if (filters.colorFamily) {
    chips.push({
      key: `familie-${filters.colorFamily}`,
      label: colorFamilyLabels[filters.colorFamily],
      href: listingHref(basePath, filters, { colorFamily: "" }, presentation),
      patch: { colorFamily: "" },
    });
  }
  for (const slug of selectedColorSlugs(filters)) {
    const color = facets.sheetColors.find((item) => item.slug === slug)?.name ?? slug;
    chips.push({
      key: `kleur-${slug}`,
      label: color,
      href: listingHref(basePath, filters, { colorSlugs: toggleValue(selectedColorSlugs(filters), slug) }, presentation),
      patch: { colorSlugs: toggleValue(selectedColorSlugs(filters), slug) },
    });
  }
  if (filters.ral) {
    chips.push({
      key: `ral-${filters.ral}`,
      label: `RAL ${filters.ral}`,
      href: listingHref(basePath, filters, { ral: "" }, presentation),
      patch: { ral: "" },
    });
  }
  for (const slug of selectedAfwerkCategories(filters)) {
    const label = facets.afwerkCategories.find((item) => item.slug === slug)?.label ?? slug;
    const next = toggleValue(selectedAfwerkCategories(filters), slug);
    chips.push({
      key: `categorie-${slug}`,
      label,
      href: listingHref(basePath, filters, { afwerkCategories: next }, presentation),
      patch: { afwerkCategories: next },
    });
  }
  for (const place of selectedPlaces(filters)) {
    const label = place === "binnen" ? "Binnen" : "Buiten";
    chips.push({
      key: `plek-${place}`,
      label,
      href: listingHref(basePath, filters, { ceilingPlaces: toggleValue(selectedPlaces(filters), place) }, presentation),
      patch: { ceilingPlaces: toggleValue(selectedPlaces(filters), place) },
    });
  }
  if (filters.workingWidthMm) {
    chips.push({
      key: `breedte-${filters.workingWidthMm}`,
      label: `${filters.workingWidthMm} mm`,
      href: listingHref(basePath, filters, { workingWidthMm: undefined }, presentation),
      patch: { workingWidthMm: undefined },
    });
  }

  if (!chips.length) return null;
  const clearHref = listingHref(
    basePath,
    filters,
    {
      brandSlugs: null,
      inStockOnly: false,
      productGroups: null,
      profileTypes: null,
      kozijnTypes: null,
      eindkapSystems: null,
      colorFamily: "",
      colorSlugs: null,
      ral: "",
      workingWidthMm: undefined,
      ceilingPlaces: null,
      afwerkCategories: null,
    },
    presentation,
  );

  return (
    <div className="mb-3 flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <a
          key={chip.key}
          href={chip.href}
          onClick={(event) => onFilter(event, chip.patch)}
          className="inline-flex h-9 items-center gap-2 border border-kg-navy bg-white px-2.5 font-mono text-[13px] text-kg-navy no-underline hover:no-underline"
        >
          {chip.label}
          <span aria-hidden>×</span>
          <span className="sr-only">Verwijder filter {chip.label}</span>
        </a>
      ))}
      <a
        href={clearHref}
        onClick={onClear}
        className="inline-flex h-9 items-center px-1 font-mono text-[13px] text-kg-navy underline underline-offset-4"
      >
        Wis alles
      </a>
    </div>
  );
}

export function ListingFiltersPanel({
  facets,
  filters,
  basePath,
  presentation,
  showStockChip,
  onFilter,
}: {
  facets: ListingFacets;
  filters: ListingFilters;
  basePath: string;
  presentation: ListingPresentation;
  showStockChip: boolean;
  onFilter: (event: React.MouseEvent<HTMLAnchorElement>, patch: ListingFilterPatch) => void;
}) {
  const groups = selectedGroups(filters);
  const types = selectedProfileTypes(filters);
  const kozijnSelected = selectedKozijnTypes(filters);
  const systems = selectedEindkapSystems(filters);
  const onKozijn = basePath.split("?")[0] === "/kozijnafwerking";
  const colorSlugs = selectedColorSlugs(filters);
  const places = selectedPlaces(filters);
  const showGroups = facets.groups.length > 1;
  const profileChoices = facets.profileTypes.filter((item) => item.slug !== "overig");
  const showPlaces = basePath.split("?")[0] === "/plafondpanelen" && facets.places.some((item) => item.count > 0);
  const categories = selectedAfwerkCategories(filters);
  const showCategories = basePath.split("?")[0] === AFWERKPROFIELEN_PATH && facets.afwerkCategories.length > 1;

  return (
    <div className="mt-2">
      {showCategories ? (
        <FilterSection title="Categorie">
          <a
            href={listingHref(basePath, filters, { afwerkCategories: null }, presentation)}
            onClick={(event) => onFilter(event, { afwerkCategories: null })}
            aria-current={categories.length === 0 ? "true" : undefined}
            className={cn(
              "mb-2 flex min-h-11 items-center text-[15px] text-kg-navy no-underline hover:no-underline",
              categories.length === 0 && "font-medium underline underline-offset-4",
            )}
          >
            Alles tonen
          </a>
          {facets.afwerkCategories.map((item) => {
            const active = categories.includes(item.slug);
            const next = toggleValue(categories, item.slug);
            return (
              <FilterCheck
                key={item.slug}
                href={listingHref(basePath, filters, { afwerkCategories: next }, presentation)}
                active={active}
                label={item.label}
                count={item.count}
                onClick={(event) => onFilter(event, { afwerkCategories: next })}
              />
            );
          })}
        </FilterSection>
      ) : null}
      {showPlaces ? (
        <FilterSection title="Toepassing">
          {facets.places.map((item) => {
            const active = places.includes(item.slug);
            const next = toggleValue(places, item.slug);
            const label = item.slug === "binnen" ? "Binnen" : "Buiten";
            return (
              <FilterCheck
                key={item.slug}
                href={listingHref(basePath, filters, { ceilingPlaces: next }, presentation)}
                active={active}
                label={label}
                count={item.count}
                onClick={(event) => onFilter(event, { ceilingPlaces: next })}
              />
            );
          })}
        </FilterSection>
      ) : null}
      {showStockChip ? (
        <FilterSection title="Voorraad">
          <FilterCheck
            href={listingHref(basePath, filters, { inStockOnly: !filters.inStockOnly }, presentation)}
            active={Boolean(filters.inStockOnly)}
            label="Op voorraad"
            onClick={(event) => onFilter(event, { inStockOnly: !filters.inStockOnly })}
          />
        </FilterSection>
      ) : null}
      {onKozijn && facets.kozijnTypes.length > 1 ? (
        <FilterSection title="Producttype">
          {facets.kozijnTypes.map((item) => {
            const active = kozijnSelected[0] === item.slug;
            const next = active ? [] : [item.slug];
            return (
              <FilterCheck
                key={item.slug}
                href={listingHref(
                  basePath,
                  filters,
                  { kozijnTypes: next, eindkapSystems: item.slug === "eindkap" && !active ? systems : [] },
                  presentation,
                )}
                active={active}
                label={kozijnTypeLabels[item.slug]}
                count={item.count}
                onClick={(event) =>
                  onFilter(event, {
                    kozijnTypes: next,
                    eindkapSystems: item.slug === "eindkap" && !active ? systems : [],
                  })
                }
              />
            );
          })}
        </FilterSection>
      ) : null}
      {onKozijn && (kozijnSelected.length === 0 || kozijnSelected[0] === "eindkap") && facets.eindkapSystems.length > 1 ? (
        <FilterSection title="Systeem">
          {facets.eindkapSystems.map((item) => {
            const active = systems[0] === item.slug;
            const next = active ? [] : [item.slug];
            return (
              <FilterCheck
                key={item.slug}
                href={listingHref(
                  basePath,
                  filters,
                  { kozijnTypes: ["eindkap"], eindkapSystems: next },
                  presentation,
                )}
                active={active}
                label={eindkapSystemLabels[item.slug]}
                count={item.count}
                onClick={(event) => onFilter(event, { kozijnTypes: ["eindkap"], eindkapSystems: next })}
              />
            );
          })}
        </FilterSection>
      ) : null}
      {!onKozijn && showGroups ? (
        <FilterSection title="Producttype">
          {facets.groups.map((item) => {
            const active = groups.includes(item.slug);
            const next = toggleValue(groups, item.slug);
            return (
              <FilterCheck
                key={item.slug}
                href={listingHref(basePath, filters, { productGroups: next }, presentation)}
                active={active}
                label={labelForProductGroup(item.slug, basePath)}
                count={item.count}
                onClick={(event) => onFilter(event, { productGroups: next })}
              />
            );
          })}
        </FilterSection>
      ) : !onKozijn && profileChoices.length > 1 ? (
        <FilterSection title="Producttype">
          {profileChoices.map((item) => {
            const active = types.includes(item.slug);
            const next = toggleValue(types, item.slug);
            return (
              <FilterCheck
                key={item.slug}
                href={listingHref(basePath, filters, { profileTypes: next }, presentation)}
                active={active}
                label={profileTypeLabels[item.slug]}
                count={item.count}
                onClick={(event) => onFilter(event, { profileTypes: next })}
              />
            );
          })}
        </FilterSection>
      ) : null}
      {facets.sheetColors.length > 1 ? (
        <ColourFilter
          facets={facets}
          filters={filters}
          basePath={basePath}
          presentation={presentation}
          selected={colorSlugs}
          onFilter={onFilter}
        />
      ) : null}
      {facets.rals.length > 1 ? (
        <FilterSection title="RAL">
          <div className="flex max-h-64 flex-wrap gap-2 overflow-auto">
            {facets.rals.map((item) => {
              const active = filters.ral === item.code;
              return (
                <a
                  key={item.code}
                  href={listingHref(basePath, filters, { ral: active ? "" : item.code }, presentation)}
                  onClick={(event) => onFilter(event, { ral: active ? "" : item.code })}
                  className={cn(
                    "inline-flex h-10 min-h-10 items-center border px-3 font-mono text-[13px] no-underline hover:no-underline",
                    active ? "border-kg-navy bg-kg-navy text-kg-kalk" : "border-kg-lijn bg-white text-kg-navy hover:bg-kg-kalk",
                  )}
                >
                  RAL {item.code}
                </a>
              );
            })}
          </div>
        </FilterSection>
      ) : null}
      {facets.widths.length > 1 ? (
        <FilterSection title="Werkende breedte">
          <div className="flex flex-wrap gap-2">
            {facets.widths.map((item) => {
              const active = filters.workingWidthMm === item.mm;
              return (
                <a
                  key={item.mm}
                  href={listingHref(basePath, filters, { workingWidthMm: active ? undefined : item.mm }, presentation)}
                  onClick={(event) => onFilter(event, { workingWidthMm: active ? undefined : item.mm })}
                  className={cn(
                    "inline-flex h-10 min-h-10 items-center border px-3 font-mono text-[13px] no-underline hover:no-underline",
                    active ? "border-kg-navy bg-white text-kg-navy" : "border-kg-lijn bg-white text-kg-navy hover:bg-kg-kalk",
                  )}
                >
                  {item.mm} mm
                </a>
              );
            })}
          </div>
        </FilterSection>
      ) : null}
    </div>
  );
}

function ColourFilter({
  facets,
  filters,
  basePath,
  presentation,
  selected,
  onFilter,
}: {
  facets: ListingFacets;
  filters: ListingFilters;
  basePath: string;
  presentation: ListingPresentation;
  selected: string[];
  onFilter: (event: React.MouseEvent<HTMLAnchorElement>, patch: ListingFilterPatch) => void;
}) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const grouped = useMemo(() => {
    const buckets = new Map<ColorFamily, ListingFacets["sheetColors"]>();
    for (const family of colorFamilies) buckets.set(family, []);
    for (const color of facets.sheetColors) {
      if (needle && !colourFilterMatches(color.name, color.slug, needle)) continue;
      buckets.get(color.family)?.push(color);
    }
    return colorFamilies
      .map((family) => ({ family, colors: buckets.get(family) ?? [] }))
      .filter((group) => group.colors.length > 0);
  }, [facets.sheetColors, needle]);

  return (
    <FilterSection title="Kleur">
      <label className="mb-3 block">
        <span className="sr-only">Zoek een kleur</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Naam of code, bijvoorbeeld antraciet of A24"
          autoComplete="off"
          className="h-11 w-full border border-kg-navy bg-white px-3 text-[15px] text-kg-navy outline-none placeholder:text-kg-text-2"
        />
      </label>
      <div className="max-h-80 overflow-auto pr-1">
        {grouped.length === 0 ? (
          <p className="py-2 text-[14px] text-kg-text-2">Geen kleur met die naam.</p>
        ) : (
          grouped.map((group) => (
            <div key={group.family} className="mb-4 last:mb-0">
              <p className="font-mono text-[12px] text-kg-text-2">{colorFamilyLabels[group.family]}</p>
              <div className="mt-1">
                {group.colors.map((item) => {
                  const active = selected.includes(item.slug);
                  const next = toggleValue(selected, item.slug);
                  return (
                    <a
                      key={item.slug}
                      href={listingHref(basePath, filters, { colorSlugs: next }, presentation)}
                      onClick={(event) => onFilter(event, { colorSlugs: next })}
                      className="flex min-h-11 items-center gap-3 text-[15px] text-kg-navy no-underline hover:no-underline"
                    >
                      <ColourSwatch name={item.name} hex={item.hex} family={item.family} active={active} />
                      <ColourName value={item.name} className="min-w-0 flex-1" />
                      <span className="font-mono text-[12px] text-kg-text-2">{item.count}</span>
                    </a>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </FilterSection>
  );
}

function FilterCheck({
  href,
  active,
  label,
  count,
  onClick,
}: {
  href: string;
  active: boolean;
  label: string;
  count?: number;
  onClick: (event: React.MouseEvent<HTMLAnchorElement>) => void;
}) {
  return (
    <label className="flex min-h-11 items-center gap-3">
      <a
        href={href}
        onClick={onClick}
        className={cn(
          "grid size-4 place-items-center border border-kg-navy text-[10px] text-white no-underline hover:no-underline",
          active && "bg-kg-navy",
        )}
      >
        {active ? "✓" : ""}
      </a>
      <a
        href={href}
        onClick={onClick}
        className="flex flex-1 items-baseline justify-between gap-2 text-[15px] text-kg-navy no-underline hover:no-underline"
      >
        {label}
        {typeof count === "number" ? <span className="font-mono text-[12px] text-kg-text-2">{count}</span> : null}
      </a>
    </label>
  );
}

function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-6 last:mb-0">
      <p className="border-b border-kg-lijn pb-2 font-mono text-[13px] text-kg-navy">{title}</p>
      <div className="mt-3">{children}</div>
    </section>
  );
}

/** One scrolling row on a narrow screen. The desktop list stays in the sidebar. */
export function AfwerkCategoryBar({
  facets,
  filters,
  basePath,
  presentation,
  onFilter,
}: {
  facets: ListingFacets;
  filters: ListingFilters;
  basePath: string;
  presentation: ListingPresentation;
  onFilter: (event: React.MouseEvent<HTMLAnchorElement>, patch: ListingFilterPatch) => void;
}) {
  if (basePath.split("?")[0] !== AFWERKPROFIELEN_PATH || facets.afwerkCategories.length < 2) return null;
  const selected = selectedAfwerkCategories(filters);
  return (
    <div className="mb-3 lg:hidden">
      <div className="flex items-center gap-2">
        <span className="shrink-0 font-mono text-[13px] text-kg-navy">Filter</span>
        <div className="flex min-w-0 gap-2 overflow-x-auto pb-1">
          <a
            href={listingHref(basePath, filters, { afwerkCategories: null }, presentation)}
            onClick={(event) => onFilter(event, { afwerkCategories: null })}
            aria-current={selected.length === 0 ? "true" : undefined}
            className={cn(
              "inline-flex h-11 shrink-0 items-center border px-3 text-[14px] no-underline hover:no-underline",
              selected.length === 0 ? "border-kg-navy bg-kg-navy text-kg-kalk" : "border-kg-lijn bg-white text-kg-navy",
            )}
          >
            Alles tonen
          </a>
          {facets.afwerkCategories.map((item) => {
            const active = selected.includes(item.slug);
            const next = toggleValue(selected, item.slug);
            return (
              <a
                key={item.slug}
                href={listingHref(basePath, filters, { afwerkCategories: next }, presentation)}
                onClick={(event) => onFilter(event, { afwerkCategories: next })}
                aria-current={active ? "true" : undefined}
                className={cn(
                  "inline-flex h-11 shrink-0 items-center gap-2 border px-3 text-[14px] whitespace-nowrap no-underline hover:no-underline",
                  active ? "border-kg-navy bg-kg-navy text-kg-kalk" : "border-kg-lijn bg-white text-kg-navy",
                )}
              >
                {item.label}
                <span className={cn("font-mono text-[12px]", active ? "text-kg-kalk" : "text-kg-text-2")}>{item.count}</span>
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}
