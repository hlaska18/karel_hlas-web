import { describe, expect, it } from "vitest";
import { pruhyProHledani } from "./BankBrowser";

const cesty = (dotaz: string) => pruhyProHledani(dotaz.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()).map((n) => n.cesta);

describe("pruhy s nástroji v hledání", () => {
  it("ALGOLAB najde názvem i tématem", () => {
    for (const d of ["algolab", "algoritmy", "algoritmus", "řazení", "Dijkstra", "sorting", "programování"]) expect(cesty(d), d).toContain("/algolab");
    expect(cesty("algolab")[0]).toBe("/algolab");
  });

  it("nepřebije ostatní nástroje", () => {
    expect(cesty("netlab")[0]).toBe("/sitova-dilna");
    expect(cesty("sql")[0]).toBe("/sql");
    expect(cesty("router")).not.toContain("/algolab");
  });
});
