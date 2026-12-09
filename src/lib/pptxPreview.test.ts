// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { rozbalSkupiny } from "./pptxPreview";

const A = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"';
const P = 'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';

function snimek(telo: string): Document {
  return new DOMParser().parseFromString(
    `<p:sld ${A} ${P}><p:cSld><p:spTree>${telo}</p:spTree></p:cSld></p:sld>`,
    "application/xml",
  );
}

const tvar = (x: number, y: number, cx: number, cy: number) =>
  `<p:sp><p:spPr><a:xfrm><a:off x="${x}" y="${y}"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm></p:spPr></p:sp>`;

const skupina = (xfrm: string, obsah: string) =>
  `<p:grpSp><p:nvGrpSpPr/><p:grpSpPr><a:xfrm${xfrm}</a:xfrm></p:grpSpPr>${obsah}</p:grpSp>`;

describe("rozbalSkupiny", () => {
  it("přepočte tvary ze skupiny (čára z IaB 2, snímek 2) a skupinu odstraní", () => {
    const doc = snimek(
      skupina(
        ' rot="0"><a:off x="1905000" y="3800475"/><a:ext cx="6953250" cy="123825"/><a:chOff x="0" y="0"/><a:chExt cx="9271000" cy="165100"/>',
        tvar(0, -38100, 9271000, 203200),
      ),
    );
    expect(rozbalSkupiny(doc)).toBe(true);
    expect(doc.getElementsByTagName("p:grpSp").length).toBe(0);
    const off = doc.getElementsByTagName("a:off")[0];
    const ext = doc.getElementsByTagName("a:ext")[0];
    expect([off.getAttribute("x"), off.getAttribute("y")]).toEqual(["1905000", String(3800475 - 28575)]);
    expect([ext.getAttribute("cx"), ext.getAttribute("cy")]).toEqual(["6953250", "152400"]);
  });

  it("rozbalí i vnořené skupiny a počítá s chOff", () => {
    const vnitrni = skupina(
      '><a:off x="100" y="100"/><a:ext cx="200" cy="200"/><a:chOff x="100" y="100"/><a:chExt cx="100" cy="100"/>',
      tvar(150, 150, 50, 50),
    );
    const doc = snimek(
      skupina('><a:off x="1000" y="0"/><a:ext cx="500" cy="500"/><a:chOff x="0" y="0"/><a:chExt cx="1000" cy="1000"/>', vnitrni),
    );
    rozbalSkupiny(doc);
    const off = doc.getElementsByTagName("a:off")[0];
    const ext = doc.getElementsByTagName("a:ext")[0];
    // vnitřní: 100 + (150-100)*2 = 200, velikost 100; vnější: 1000 + 200*0,5 = 1100, velikost 50
    expect([off.getAttribute("x"), off.getAttribute("y")]).toEqual(["1100", "100"]);
    expect([ext.getAttribute("cx"), ext.getAttribute("cy")]).toEqual(["50", "50"]);
  });

  it("otočenou skupinu nechá být", () => {
    const doc = snimek(
      skupina(' rot="5400000"><a:off x="0" y="0"/><a:ext cx="10" cy="10"/><a:chOff x="0" y="0"/><a:chExt cx="10" cy="10"/>', tvar(0, 0, 10, 10)),
    );
    expect(rozbalSkupiny(doc)).toBe(false);
    expect(doc.getElementsByTagName("p:grpSp").length).toBe(1);
  });
});
