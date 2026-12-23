import type { Both } from "./types";

export const site = {
  name: "Ishan Roy",
  email: "ishanroy99@yahoo.com",
  linkedin: "https://www.linkedin.com/in/roy-ishan/",
  github: "https://github.com/Ishan-Roy",
  source: "https://github.com/Ishan-Roy/ishan-roy.github.io",
  /** The file is in public/. Set to null to hide the buttons. */
  cv: "/Ishan-Roy-CV.pdf" as string | null,
};

export const opening: { headline: Both; line: Both; proof: [Both, Both] } = {
  headline: {
    business: "I help business and IT understand each other",
    it: "I turn business needs into systems IT can build",
  },
  line: {
    business: "I listen to what people need, design how their systems share data, and still build apps.",
    it: "I do enterprise architecture, domain-driven design and data models, and still build apps.",
  },
  proof: [
    { business: "MSc Business IT, University of Twente", it: "MSc Business IT, University of Twente" },
    { business: "Two healthcare IT roles at Topicus", it: "Architecture and openEHR at Topicus" },
  ],
};

/** The menu: where each entry goes, and the parts of the page that light it up. */
export const menu = [
  { id: "about", label: "About", chapters: ["quick", "words"] },
  { id: "experience", label: "Experience", chapters: ["topicus", "thesis"] },
  { id: "msc", label: "Projects", chapters: ["persona", "orders", "zwolle"] },
  { id: "work", label: "Apps", chapters: ["apps"] },
  { id: "build", label: "Skills", chapters: ["sides", "path", "study"] },
  { id: "contact", label: "Contact", chapters: ["contact"] },
] as const;

export const quick = {
  title: { business: "Me in 30 seconds", it: "My CV in 30 seconds" },
  line: {
    business: "I like the part of software where business and tech have to agree: what people need, and what the old system will let you change.",
    it: "I like the part of software where requirements meet the system that is already there: what people need, and what the old code will let you change.",
  },
  facts: [
    { term: "Work", rows: [["Graduate researcher", "Topicus, Sep 2025 to Mar 2026"], ["Enterprise Architect Intern", "Topicus, Feb to Jun 2025"]] },
    { term: "Degrees", rows: [["MSc Business Information Technology", "University of Twente, 2024 to 2026"], ["B.Tech Computer Science and Engineering", "VIT Bhopal, 2019 to 2023"]] },
    { term: "Languages", rows: [["English and Hindi, plus A1 German", ""]] },
    { term: "Based in", rows: [["Enschede, Netherlands", ""]] },
  ],
  numbers: [
    { n: "8.0", href: "#thesis", what: { business: "out of 10 for my thesis on sharing patient records", it: "out of 10 for my thesis, an openEHR and FHIR architecture" } },
    { n: "12", href: "#thesis", what: { business: "experts reviewed my thesis design", it: "experts reviewed the architecture" } },
    { n: "700,000", href: "#experience", what: { business: "lines of code in the healthcare system I planned to divide", it: "lines of code in the monolith I planned to split" } },
  ],
};

/** The same questions and the same things, in the words of each side. */
export const words = {
  title: { business: "Business asks\u00a0why. IT\u00a0asks\u00a0how.", it: "IT asks\u00a0how. Business\u00a0asks\u00a0why." },
  line: {
    business: "It is the same wall. I answer the question on both sides of it.",
    it: "It is the same wall. I answer the question on both sides of it.",
  },
  walk: "Walk round to the other side",
  heads: { business: "Business says", it: "IT says" },
  pairs: [
    { it: "Monolith", business: "One big system where everything is connected" },
    { it: "Domain", business: "A part of the work with one clear owner" },
    { it: "Event storming", business: "Everyone in one room, mapping what happens on sticky notes" },
    { it: "HL7 FHIR", business: "An agreed way for care systems to exchange patient data" },
    { it: "Reference architecture", business: "A blueprint that many systems can follow" },
  ],
};

export const topicus: { role: string; title: Both; line: Both; steps: Both[]; domains: Both[] } = {
  role: "Enterprise Architect Intern at Topicus, February to June 2025",
  title: {
    business: "How to divide one huge healthcare system into seven clear parts",
    it: "How to divide a 700,000-line monolith into seven domains",
  },
  line: {
    business: "I worked out where to divide it, checked that with the people who plan and build it, and laid out the move in small steps.",
    it: "I set the boundaries with domain-driven design, checked them against the code and in an event-storming workshop, and planned a phased migration.",
  },
  steps: [
    { business: "The start: one system, everything connected", it: "The start: one codebase, everything coupled" },
    { business: "First step: daily care and back office", it: "Phase one: two macro-domains" },
    { business: "Then: seven parts, each with a clear owner", it: "Then: seven domains with clear owners" },
  ],
  domains: [
    { business: "Patients and records", it: "Patient & Dossier" },
    { business: "Appointments", it: "Appointments & Scheduling" },
    { business: "Registrations and lab", it: "Registrations & Lab Handling" },
    { business: "Tasks", it: "Tasks & Workflow" },
    { business: "Finance", it: "Finance" },
    { business: "Reports", it: "Reporting" },
    { business: "Administration and links", it: "Administration & Integrations" },
  ],
};

export const thesis = {
  role: "Graduate researcher at Topicus, Deventer, September 2025 to March 2026",
  title: {
    business: "One shared patient record instead of a web of connections",
    it: "A reference architecture for clinical records",
  },
  line: {
    business: "Healthcare products each keep the same patient information in their own way, so every connection needs its own translation. I designed one shared record they can all use. Products move over one at a time.",
    it: "Each product stores the same clinical data in its own format, so every interface needs its own mapping. My design stores it once in openEHR and exchanges it with HL7 FHIR. Products migrate one at a time.",
  },
  proof: {
    business: "12 experts reviewed it. Their highest score, 4.1 out of 5, was for growing better than connecting products in pairs. The thesis was graded 8.0 out of 10.",
    it: "12 experts reviewed it. Their highest score, 4.1 out of 5, was for scaling better than point-to-point integration. The thesis was graded 8.0 out of 10.",
  },
  steps: [
    { business: "translations, if every pair of products is connected", it: "mappings, point to point" },
    { business: "translations, if each connects once to the shared record", it: "mappings, each product to the shared record" },
  ],
  note: "Simplified sketch",
};

export const persona = {
  role: "PersonaMap, team project in my Master's, 2025",
  title: {
    business: "Finding who belongs together in 21 million records",
    it: "Clustering personas in a 21-million-record dataset",
  },
  line: {
    business: "Our team wrote a program in Python that reads the text in the data and puts personas that are alike together.",
    it: "Our team built an NLP pipeline in Python and grouped the personas with K-Means and hierarchical Ward clustering.",
  },
  steps: [
    { business: "Before: everyone mixed together", it: "Before: raw records, no structure" },
    { business: "After: those who are alike stand together", it: "After: clustered by similarity" },
  ],
  hint: { business: "Point at a colour to gather its group", it: "Point at a colour to gather its cluster" },
  groups: ["Dark coffee", "Light coffee", "Green", "Light blue", "Dark blue"],
  note: "Sample data: here, blocks are alike when their colours are",
};

export const orders = {
  role: "Logistics analysis, coursework for Data Science in my Master's, 2024",
  title: { business: "248 of 303 orders arrived on time", it: "82% on time across 303 orders" },
  line: {
    business: "To get the other 55 there on time too, the advice was to spend no more than four days preparing an order.",
    it: "Analysed with Python, PostgreSQL and Tableau. The advice: cap order preparation at four days to reduce delays.",
  },
  steps: [
    { business: "Every block is one order", it: "One block per order" },
    { business: "Sorted: the late ones stand apart", it: "Sorted by delivery status" },
  ],
  fine: "248 on time",
  late: "55 late",
  sort: "Sort the orders",
  mix: "Mix them again",
};

export const zwolle = {
  role: "Coursework for Business Case Development for IT Projects in my Master's, 2024. A study case, not a commission from the city.",
  title: {
    business: "A \u20ac40.4 million plan, and everyone it has to work for",
    it: "Business case for a \u20ac40.4 million plan in Zwolle",
  },
  line: {
    business: "Our team of five wrote the business case for a mobility hub in Zwolle and a digital twin, which is a digital copy you can try ideas on first.",
    it: "Our team of five wrote the business case for a digital twin and mobility hub, a pilot in the municipality of Zwolle, with KPIs and an assessment of the risks.",
  },
  hint: { business: "Around the plan stand its", it: "Around the case stand its" },
  counts: [
    { n: 5, label: { business: "stakeholder groups", it: "stakeholder groups" }, more: { business: "Each with something different to gain or lose", it: "Each with its own interests in the pilot" } },
    { n: 4, label: { business: "measures of success", it: "KPIs" }, more: { business: "To tell afterwards whether it worked", it: "To measure whether the pilot delivers" } },
    { n: 6, label: { business: "risks", it: "risks" }, more: { business: "Including data safety, privacy and being tied to one supplier", it: "Including data security, privacy and vendor lock-in" } },
  ],
};

export type AppId = "p1" | "p2" | "p3" | "p4" | "p5" | "p6";
export interface AppText {
  id: AppId;
  name: string;
  line: Both;
  slides?: string;
  note: string;
}
export const apps = {
  title: { business: "Apps you can play with", it: "Apps you can run right here" },
  line: {
    business: "Six projects from my Bachelor's. Every demo here is a sketch I made for this page.",
    it: "Six projects from my B.Tech. Every demo here is a sketch I made for this page.",
  },
  list: [
    {
      id: "p1", name: "ShrinkPic", note: "Nothing is uploaded: your browser does the work",
      line: { business: "Makes photos smaller, and crops them. I published it on Google Play.", it: "An image compression and crop app for Android that I published on Google Play." },
    },
    {
      id: "p2", name: "AYNA", slides: "/prAYNA.html", note: "Still online",
      line: {
        business: "All You Need for Agronomy: weather, government schemes and crop information for Indian farmers, in one website.",
        it: "All You Need for Agronomy: a website in HTML, CSS and JavaScript with weather, government schemes and crop information for Indian farmers.",
      },
    },
    {
      id: "p3", name: "Anubhav", slides: "/prAnubhav.html", note: "Move up and across to take the lungs apart",
      line: {
        business: "An Android app for learning and entertainment that shows 3D models, such as a heart and lungs, in the room around you.",
        it: "An augmented reality Android app for learning and entertainment, built with Google ARCore and Sceneform in Android Studio. It shows 3D anatomy models such as a heart and lungs.",
      },
    },
    {
      id: "p4", name: "GeoPos", slides: "/prGeoPos.html", note: "Group project. In this sketch nobody is really called",
      line: {
        business: "Shows where you and your friends and family are on a map. SOS informs three people.",
        it: "Location sharing with friends and family, built with Google Maps and Firebase Realtime Database. SOS informs three people.",
      },
    },
    {
      id: "p5", name: "Keep In Check", slides: "/prKIC.html", note: "Sample data. Point at a row to see that person's week",
      line: {
        business: "An Android app that helps small and medium businesses manage staff and see who came in.",
        it: "Employee management and attendance tracking for small and medium businesses, as an Android app.",
      },
    },
    {
      id: "p6", name: "CountDown", note: "It runs on the clock, so it stays right in a background tab",
      line: { business: "A countdown timer for Android phones.", it: "A countdown timer app for Android." },
    },
  ] as AppText[],
};

export const sides = {
  title: { business: "What I can do for you", it: "What I can do for your team" },
  forBusiness: {
    name: "On the business side",
    services: [
      { name: "Architecture and analysis", what: "Workshops, requirements, business cases and ArchiMate views that business and tech can both read.", links: [["#experience", "My work at Topicus"]] },
      { name: "UI and UX", what: "Screens for phones and the browser, like the ones you can press and drag on this page.", links: [["#p1", "ShrinkPic"], ["#p4", "GeoPos"], ["#p6", "CountDown"]] },
    ],
    tools: ["ArchiMate", "Tableau", "Jira"],
  },
  forIt: {
    name: "On the IT side",
    services: [
      { name: "Data", what: "Data models, dashboards and pipelines in SQL, Python and Tableau.", links: [["#msc", "My Master's projects"]] },
      { name: "Android apps", what: "Apps for Android phones, from photo compression to location sharing with an SOS.", links: [["#p3", "Anubhav"], ["#p5", "Keep In Check"]] },
      { name: "Websites", what: "I build websites and keep them running.", links: [["#p2", "AYNA"]] },
    ],
    tools: ["Python", "SQL", "PostgreSQL", "Java", "C++", "HTML, CSS and JavaScript", "Android development", "Firebase", "Microsoft Azure", "GitHub"],
  },
  more: { business: "Smaller projects", it: "Smaller projects" },
  projects: [
    {
      figure: "plot", name: "BI dashboard", when: "Team project, 2024",
      line: { business: "Tableau dashboards that answer six questions from management.", it: "Tableau dashboards answering six management questions, on a PostgreSQL star schema fed by Python." },
    },
    {
      figure: "exploded", name: "Low-code platform", when: "Team project, 2024",
      line: { business: "A business case and design on GREXX that follows privacy law and controls who sees what.", it: "A business case and design on GREXX, with a GDPR-aligned data model and role-based access." },
    },
    {
      figure: "casement", name: "Digital strategy", when: "Team project, 2024",
      line: { business: "A growth strategy for an online window-frame company, with numbers to check it by.", it: "A growth strategy for an online window-frame company, backed by KPIs." },
    },
    {
      figure: "slow", name: "AI automation", when: "Side project, 2026",
      line: { business: "An AI assistant that checks job listings every day and remembers which ones it has seen.", it: "Custom Claude skills that scan job listings every day and keep a ledger, so nothing gets processed twice." },
    },
  ],
};

const coursera = "https://www.coursera.org/account/accomplishments/certificate/";
/** The way here, in order. `more` is where the page tells the rest of it. */
export const way = {
  title: { business: "I started on the IT side and walked over to yours", it: "I started on your side and walked over to business" },
  line: {
    business: "First Android apps and websites, then enterprise architecture and data, and a thesis on sharing patient records.",
    it: "First Android apps and websites, then enterprise architecture and data, and a thesis on sharing clinical records.",
  },
  places: [
    {
      name: "B.Tech Computer Science and Engineering", where: "Vellore Institute of Technology, Bhopal", when: "2019 to 2023",
      what: ["CGPA 8.55 out of 10, and programme representative.", "Led steering and software for Team GarVIT, All India Rank 3 at SAE e-Baja.", "Competed in Google Hash Code and Kick Start Round E in 2021."],
      more: ["#work", "The apps I made there"],
    },
    { name: "IT Intern", where: "National Academy of Broadcasting and Multimedia", when: "Jun to Jul 2022", what: ["Developed and maintained software for government use with the academy's IT team."] },
    { name: "Mobile Development Intern", where: "The Sparks Foundation, remote", when: "May to Jun 2023", what: ["Built transaction history and transaction IDs for a fintech app in Java."] },
    {
      name: "MSc Business Information Technology", where: "University of Twente, Enschede", when: "2024 to 2026",
      what: ["Specialised in IT management and enterprise architecture."], more: ["#msc", "My Master's projects"],
    },
    {
      name: "Enterprise Architect Intern", where: "Topicus", when: "Feb to Jun 2025",
      what: ["Planned how to divide one large healthcare system into seven parts."], more: ["#experience", "How I divided it"],
    },
    {
      name: "Graduate researcher", where: "Topicus, Deventer", when: "Sep 2025 to Mar 2026",
      what: ["Designed a reference architecture for sharing patient records. Graded 8.0 out of 10."], more: ["#thesis", "The thesis in blocks"],
    },
  ] as { name: string; where: string; when: string; what: string[]; more?: [string, string] }[],
};

export const study = {
  school: "School: Kendriya Vidyalaya, Delhi. Class X in 2017 and Class XII in 2019.",
  certTitle: "Four certificates you can verify",
  certs: [
    { name: "30 Days of Google Cloud", by: "Winner", when: "2021 to 2022", href: "https://verification.givemycertificate.com/v/040b5538-6e95-4788-90e0-ecb389c4243c" },
    { name: "Getting Started with AWS Machine Learning", by: "Coursera", when: "Aug 2021", href: coursera + "BNZTBG5LT5BQ" },
    { name: "Introduction to Augmented Reality and ARCore", by: "Google, on Coursera", when: "Oct 2020", href: coursera + "C34U4WR3AF5X" },
    { name: "HTML, CSS, JavaScript for Web Developers", by: "Coursera", when: "Jul 2020", href: coursera + "4T6UHKTMSAF4" },
  ],
  also: "I also hold Microsoft Azure Fundamentals (AZ-900) and have finished Cisco's Introduction to Cybersecurity and Google's Crash Course on Python.",
};

export const contact = {
  title: { business: "Need someone who speaks both languages?", it: "Need someone who can talk to the business too?" },
  where: "Based in Enschede, Netherlands. I speak English and Hindi, plus A1 German.",
  subjects: [
    ["Email me about a role", "A role for you"],
    ["Email me about a project", "A project to build"],
  ],
  done: { business: "That was the last block. Say hello.", it: "That was the last block. Say hello." },
};
