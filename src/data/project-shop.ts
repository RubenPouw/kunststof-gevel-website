import type { Project } from "@/data/projects";

export const projectStyles = [
  { id: "houtlook", label: "Houtlook" },
  { id: "eiken", label: "Eiken" },
] as const;

export const projectUses = [
  { id: "uitbouw", label: "Uitbouw" },
  { id: "dakkapel", label: "Dakkapel" },
  { id: "dakrand", label: "Dakrand" },
  { id: "chalet", label: "Chalet en schuur" },
  { id: "gevel", label: "Gevel" },
  { id: "overstek", label: "Overstek" },
  { id: "overkapping", label: "Overkapping" },
] as const;

export type ProjectStyle = (typeof projectStyles)[number]["id"];
export type ProjectUse = (typeof projectUses)[number]["id"];

export type ProjectShop = {
  stijl: ProjectStyle;
  toepassing: ProjectUse;
  /**
   * Exact catalog colour name. Null until that name exists on the product.
   * Do not map a project word such as Houtlook or Turner eiken onto another colour.
   */
  colorName: string | null;
  colourTodo: string;
};

export const projectShop: Record<string, ProjectShop> = {
  "vinyplus-quattro-uitbouw": {
    stijl: "houtlook",
    toepassing: "uitbouw",
    colorName: null,
    colourTodo: "TODO: project noemt Houtlook. Geen variant met die naam. Niet gokken.",
  },
  "keralit-190mm-plafond-overkapping": {
    stijl: "houtlook",
    toepassing: "overkapping",
    colorName: null,
    colourTodo: "TODO: project noemt Houtlook. Geen variant met die naam. Niet gokken.",
  },
  "kerrafront-chalet": {
    stijl: "houtlook",
    toepassing: "chalet",
    colorName: null,
    colourTodo: "TODO: project noemt Houtlook en geen profielmaat. Paneel en kleur niet gokken.",
  },
  "vinyplus-quattro-turner-eiken": {
    stijl: "houtlook",
    toepassing: "gevel",
    colorName: null,
    colourTodo: "TODO: project noemt Turner eiken. Die naam staat niet als variant. Niet gokken.",
  },
  "vinyplus-turners-eiken-antraciet": {
    stijl: "eiken",
    toepassing: "gevel",
    colorName: null,
    colourTodo: "TODO: project noemt Turners eiken en antraciet kader, zonder profiel. Niet gokken.",
  },
  "keralit-190mm-gevel-renovatie": {
    stijl: "houtlook",
    toepassing: "gevel",
    colorName: null,
    colourTodo: "TODO: project noemt Houtlook. Geen variant met die naam. Niet gokken.",
  },
  "vinyplus-rondkant-overstek-entree": {
    stijl: "eiken",
    toepassing: "overstek",
    colorName: null,
    colourTodo: "TODO: project noemt Turners eiken shadow. Die naam staat niet als variant. Niet gokken.",
  },
};

export function shopForProject(project: Pick<Project, "slug">): ProjectShop | undefined {
  return projectShop[project.slug];
}

export function styleLabel(id: ProjectStyle) {
  return projectStyles.find((item) => item.id === id)?.label ?? id;
}

export function labelForUse(id: ProjectUse) {
  return projectUses.find((item) => item.id === id)?.label ?? id;
}
