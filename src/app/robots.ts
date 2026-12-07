import type { MetadataRoute } from "next";
import { headers } from "next/headers";

import { robotsPolicy } from "@/lib/seo/robots-policy";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const host = (await headers()).get("host") ?? "";
  return robotsPolicy(host);
}
