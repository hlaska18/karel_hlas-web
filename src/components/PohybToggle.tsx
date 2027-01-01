"use client";

import { Pause, Play } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { nastavPohyb, usePohybVypnuty } from "@/lib/pohyb";
import { ICON_BUTTON } from "@/lib/styles";

/**
 * Vypínač animací v hlavičce vedle motivu (Karel 1. 1. 2027). Výchozí stav
 * je „běží“, i když systém hlásí omezený pohyb – viz src/lib/pohyb.ts.
 * Ikona i název říkají, co klik udělá.
 */
export function PohybToggle() {
  const { tr } = useLang();
  const vypnuty = usePohybVypnuty();
  const popis = vypnuty ? tr.ui.animaceZapnout : tr.ui.animaceVypnout;
  const Ikona = vypnuty ? Play : Pause;

  return (
    <button
      type="button"
      aria-label={popis}
      title={popis}
      onClick={() => nastavPohyb(!vypnuty)}
      className={ICON_BUTTON}
    >
      <Ikona className="h-[18px] w-[18px]" />
    </button>
  );
}
