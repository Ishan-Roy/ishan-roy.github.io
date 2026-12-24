import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { apps, sides } from "./site";
import { others, search, skills, top } from "./skills";

const names = (q: string) => search(q).map((s) => s.name);

describe("the skills that can be searched", () => {
  const listed = [sides.forBusiness, sides.forIt].flatMap((s) => [...s.skills, ...s.tools]).flatMap((s) => s.split(/, | and /));
  it.each(listed)("have %s, which the section below lists", (name) => expect(search(name)).not.toHaveLength(0));
  // The core competencies in public/Ishan-Roy-CV.pdf, in their order. Whoever has just read them must not hear that one is not on the list.
  it.each([
    "stakeholder management", "workshops", "requirements engineering", "process analysis", "business case development", "improvement proposals", "presentations", "demos", "agile", "scrum",
    "low-code", "workflow", "process automation", "process optimisation", "role-based access control", "integration patterns", "C4", "ArchiMate",
    "reference architecture", "TOGAF", "domain driven design", "roadmaps", "target operating models", "architecture governance", "Archi",
    "Python", "SQL", "machine learning", "BI", "dashboarding", "KPI design", "ETL", "generative AI", "Java", "Git", "GitHub", "Figma", "Azure fundamentals",
  ])("have %s, which the CV lists", (name) => expect(search(name)).not.toHaveLength(0));
  it("name nothing twice", () => expect(new Set(skills.map((s) => s.name.toLowerCase())).size).toBe(skills.length));
  it("put six in the bar and leave the rest in the tube", () => {
    expect(top).toHaveLength(6);
    expect(top.length + others.length).toBe(skills.length);
  });
  it("lead only to places that exist", () => {
    const dir = new URL("../sections/", import.meta.url);
    const page = readdirSync(dir).map((f) => readFileSync(new URL(f, dir), "utf8")).join("");
    const ids = new Set([...page.matchAll(/\b(?:id=|also=\{\[)"([\w-]+)"/g)].map((m) => m[1]).concat(apps.list.map((a) => a.id)));
    for (const s of skills) for (const [, href] of s.proof ?? []) if (href?.startsWith("#")) expect(ids, `${s.name}: ${href}`).toContain(href.slice(1));
  });
});

describe("the search", () => {
  it.each([
    ["postgres", "PostgreSQL"], ["ddd", "Domain-Driven Design"], ["domain driven", "Domain-Driven Design"], ["fhir", "HL7 FHIR"], ["JS", "JavaScript"],
    ["c", "C"], ["c++", "C++"], ["data modeling", "Data modelling"], ["nlp", "Natural language processing"], ["  Python ", "Python"], ["lowcode", "Low-code"], ["azure", "Microsoft Azure"], ["ar", "Augmented reality"],
  ])("%s finds %s first", (q, first) => expect(names(q)[0]).toBe(first));
  it("finds nothing for nothing, and nothing for what is not there", () => {
    for (const q of ["", "  ", "-", "cobol", "dutch"]) expect(names(q)).toEqual([]);
  });
});
