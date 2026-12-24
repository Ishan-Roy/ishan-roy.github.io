import { site } from "./site";

/** Where a skill can be seen at work: an address on this page and what it is called there. No address: it is only named. */
type Proof = [name: string, href?: string];
export interface Skill {
  name: string;
  /** other words people look for it by */
  also?: string[];
  /** Only what this page itself shows. Without proof, the page offers to answer by email. */
  proof?: Proof[];
  /** said instead of proof */
  say?: string;
  /** stands in the bar before anyone searches */
  top?: true;
}

const internship: Proof = ["Internship at Topicus", "#experience"];
const thesis: Proof = ["Master's thesis", "#thesis"];
const persona: Proof = ["PersonaMap", "#msc"];
const orders: Proof = ["Late orders", "#orders"];
const zwolle: Proof = ["Zwolle business case", "#zwolle"];
const dashboard: Proof = ["BI dashboard", "#smaller"];
const lowCode: Proof = ["Low-code platform", "#smaller"];
const strategy: Proof = ["Digital strategy project", "#smaller"];
const automation: Proof = ["AI automation project", "#smaller"];
const ayna: Proof = ["AYNA", "#p2"];
const anubhav: Proof = ["Anubhav", "#p3"];
const geoPos: Proof = ["GeoPos", "#p4"];
const certificate = (from: string): Proof => [`${from} certificate`, "#certificates"];

/** Everything this site or my CV says I can do, in one list to search. The first six stand in the bar. */
export const skills: Skill[] = [
  { name: "Enterprise architecture", also: ["enterprise architect", "EA", "target operating models", "architecture governance"], proof: [internship, thesis], top: true },
  { name: "Python", proof: [persona, orders, dashboard, certificate("Google")], top: true },
  { name: "Stakeholder analysis", also: ["stakeholder management"], proof: [internship, zwolle], top: true },
  { name: "Data modelling", also: ["data modeling", "data model", "star schema", "database"], proof: [thesis, dashboard, lowCode], top: true },
  { name: "Business cases", also: ["business case development"], proof: [zwolle, lowCode], top: true },
  { name: "HL7 FHIR", also: ["FHIR", "interoperability", "healthcare standards"], proof: [thesis], top: true },

  { name: "ArchiMate", proof: [thesis] },
  { name: "SQL", also: ["database"], proof: [orders, dashboard] },
  { name: "Requirements management", also: ["requirements engineering", "requirements analysis", "business analysis", "business analyst"], proof: [internship] },
  { name: "Domain-Driven Design", also: ["DDD", "domain driven design"], proof: [internship] },
  { name: "Tableau", also: ["business intelligence", "BI"], proof: [orders, dashboard] },
  { name: "Reference architecture", proof: [thesis] },
  { name: "openEHR", also: ["electronic health records", "healthcare standards"], proof: [thesis] },
  { name: "Workshops", also: ["facilitation", "presentations", "demos"], proof: [internship, thesis] },
  { name: "Machine learning", also: ["ML", "clustering", "K-Means", "AI", "artificial intelligence", "AWS"], proof: [persona, certificate("AWS")] },
  { name: "PostgreSQL", also: ["postgres", "database"], proof: [orders, dashboard] },
  { name: "Solution architecture", also: ["solution architect"] },
  { name: "Data analysis", also: ["data science", "analytics", "data analyst"], proof: [persona, orders] },
  { name: "Event storming", proof: [internship] },
  { name: "Agile and Scrum" },
  { name: "Digital strategy", also: ["improvement proposals"], proof: [strategy] },
  { name: "TOGAF" },
  { name: "Process analysis", also: ["business process", "process automation", "process optimisation", "process optimization", "workflow"] },
  { name: "Java", proof: [["App internship at The Sparks Foundation", "#education"], certificate("Duke University")] },
  { name: "Risk assessment", also: ["risk analysis", "risk management"], proof: [zwolle] },
  { name: "Dashboards", also: ["business intelligence", "BI", "data visualisation", "data visualization", "dashboarding", "reporting"], proof: [orders, dashboard] },
  { name: "ETL", also: ["data pipelines", "data warehouse"], proof: [dashboard] },
  { name: "Migration planning", also: ["monolith", "legacy systems", "roadmaps", "change"], proof: [internship, thesis] },
  { name: "Android apps", also: ["android development", "mobile apps"], proof: [["Five Android apps", "#work"]] },
  { name: "Enterprise integration patterns", also: ["integration", "EIP"] },
  { name: "KPIs", also: ["KPI", "KPI design", "key performance indicators", "metrics"], proof: [zwolle, strategy] },
  { name: "Low-code", also: ["low code", "no-code", "GREXX"], proof: [lowCode] },
  { name: "JavaScript", also: ["JS", "web development", "front-end"], proof: [ayna, certificate("Johns Hopkins")] },
  { name: "Natural language processing", also: ["NLP", "text mining"], proof: [persona] },
  { name: "Interviews", also: ["user research"], proof: [thesis] },
  { name: "Microsoft Azure", also: ["cloud", "AZ-900", "Azure fundamentals"], proof: [certificate("Microsoft")] },
  { name: "Jira", also: ["Atlassian"] },
  { name: "Confluence", also: ["Atlassian"] },
  { name: "GDPR", also: ["privacy", "AVG", "data protection"], proof: [lowCode] },
  { name: "Role-based access", also: ["RBAC", "role-based access control"], proof: [lowCode] },
  { name: "C4 model" },
  { name: "HTML", also: ["web development", "front-end"], proof: [ayna, certificate("Johns Hopkins")] },
  { name: "CSS", also: ["web development", "front-end"], proof: [ayna, certificate("Johns Hopkins")] },
  { name: "AI automation", also: ["AI assistant", "generative AI", "Claude", "agents"], proof: [automation] },
  { name: "Augmented reality", also: ["AR", "ARCore", "Sceneform", "3D"], proof: [anubhav] },
  { name: "Android Studio", proof: [anubhav] },
  { name: "Firebase", also: ["database", "Google Maps"], proof: [geoPos] },
  { name: "C", proof: [certificate("UC Santa Cruz")] },
  { name: "C++", also: ["cpp"] },
  { name: "GitHub", also: ["Git", "version control"], proof: [["My GitHub", site.github]] },
  { name: "Figma" },
  { name: "Google Cloud", also: ["cloud", "GCP"], proof: [certificate("Google Developer Student Clubs")] },
  { name: "Cybersecurity", also: ["security"], proof: [certificate("Cisco")] },
  { name: "English", also: ["languages"], say: "I speak it" },
  { name: "Hindi", also: ["languages"], say: "I speak it" },
  { name: "German", also: ["languages", "deutsch"], say: "Level A1" },
];
export const top = skills.filter((s) => s.top);
export const others = skills.filter((s) => !s.top);

const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9+# ]+/g, " ").replace(/\s+/g, " ").trim();
/** 0 is the very word, then what begins with it, then a word inside, then any part of it. */
function rank(text: string, q: string) {
  const t = plain(text);
  if (t === q) return 0;
  if (t.startsWith(q)) return 1;
  if (t.includes(` ${q}`)) return 2;
  return q.length > 2 && (t.includes(q) || t.replaceAll(" ", "").includes(q.replaceAll(" ", ""))) ? 3 : Infinity;
}
/** What fits, the best first. A skill's own name counts for more than the other words for it. */
export function search(query: string): Skill[] {
  const q = plain(query);
  if (!q) return [];
  return skills
    .map((s) => ({ s, r: Math.min(rank(s.name, q), ...(s.also ?? []).map((a) => rank(a, q) + 0.5)) }))
    .filter((x) => x.r < Infinity)
    .sort((a, b) => a.r - b.r)
    .map((x) => x.s);
}
