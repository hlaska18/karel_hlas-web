import { getBankItems, polozkyProJazyk } from "@/lib/materials";
import type { Lang } from "@/lib/content";

/**
 * Položky banky jako statický JSON (`/banka/cs`, `/banka/en`). Úvodní stránka
 * je už nenese v HTML – byly z něj největší kus. Sestaví se při buildu, za
 * běhu se nic nepočítá (public/materialy v serverových funkcích nejsou).
 */
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ lang: "cs" }, { lang: "en" }];
}

export async function GET(_req: Request, { params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const items = polozkyProJazyk(getBankItems(), lang as Lang);
  return Response.json(items, {
    headers: { "X-Robots-Tag": "noindex" },
  });
}
