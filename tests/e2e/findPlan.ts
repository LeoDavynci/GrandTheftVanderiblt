// Looks up a plan interior by slug, or loads one from a file that exports it.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { InteriorPlan } from "../../shared/interiorPlan";
import { INTERIOR_PLANS } from "../../shared/interiors";

const isPlan = (v: unknown): v is InteriorPlan => typeof v === "object" && v !== null && "slug" in v && "floors" in v;

export async function findPlan(arg: string | undefined): Promise<{ plan: InteriorPlan; file?: string }> {
  if (!arg) throw new Error("give a plan slug or a plan file");
  if (!arg.endsWith(".ts")) {
    const plan = INTERIOR_PLANS.find((p) => p.slug === arg);
    if (!plan) throw new Error(`no plan "${arg}" in shared/interiors (have: ${INTERIOR_PLANS.map((p) => p.slug).join(", ") || "none"})`);
    return { plan };
  }
  const file = resolve(arg);
  const plan = Object.values((await import(pathToFileURL(file).href)) as Record<string, unknown>).find(isPlan);
  if (!plan) throw new Error(`${arg} exports no interior plan`);
  return { plan, file };
}
