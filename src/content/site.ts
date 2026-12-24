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

export const opening: { headline: Both; line: Both; proof: Both[] } = {
  headline: {
    business: "I help business and IT understand each other",
    it: "I turn business needs into systems IT can build",
  },
  line: {
    business: "I listen to what people need, design how their systems share data, and can build the app too.",
    it: "I design enterprise architecture and data models, and I build apps too.",
  },
  proof: [
    { business: "Healthcare IT at Topicus, 2025 to 2026", it: "Architecture at Topicus, 2025 to 2026" },
    { business: "MSc Business IT, University of Twente", it: "MSc Business IT, University of Twente" },
    { business: "Based in Enschede, Netherlands", it: "Based in Enschede, Netherlands" },
  ],
};

/** The menu: where each entry goes, and the parts of the page that light it up. Education and certificates have no entry. */
export const menu = [
  { id: "about", label: "About", chapters: ["quick", "words"] },
  { id: "experience", label: "Experience", chapters: ["topicus", "thesis"] },
  { id: "build", label: "Skills", chapters: ["sides"] },
  { id: "msc", label: "Projects", chapters: ["persona", "orders", "zwolle", "smaller", "apps"] },
  { id: "contact", label: "Contact", chapters: ["contact"] },
] as const;

export const quick = {
  title: { business: "Me in 30 seconds", it: "My CV in 30 seconds" },
  line: {
    business: "I like the part of software where business and tech have to agree: what people need, and what the old system will let you change.",
    it: "I like the part of software where requirements meet the system that is already there: what people need, and what the old code will let you change.",
  },
  facts: [
    {
      term: "Good at",
      rows: [[
        { business: "Requirements, stakeholder analysis, workshops and business cases", it: "Enterprise architecture, data modelling and Domain-Driven Design" },
        { business: "Plus architecture, data and building apps", it: "Python, SQL, PostgreSQL, ArchiMate, HL7 FHIR and openEHR" },
      ]],
    },
    { term: "Work", rows: [["Graduate researcher", "Topicus, Sep 2025 to Mar 2026"], ["Enterprise Architect Intern", "Topicus, Feb to Jun 2025"]] },
    { term: "Degrees", rows: [["MSc Business Information Technology", "University of Twente, 2024 to 2026"], ["B.Tech Computer Science and Engineering", "VIT Bhopal, 2019 to 2023"]] },
    { term: "Languages", rows: [["English and Hindi, plus A1 German", ""]] },
    { term: "Based in", rows: [["Enschede, Netherlands", ""]] },
  ] as { term: string; rows: [Both | string, Both | string][] }[],
  numbers: [
    { n: "8.0", href: "#thesis", what: { business: "out of 10 for my thesis on sharing patient records", it: "out of 10 for my thesis, an openEHR and FHIR architecture" } },
    { n: "12", href: "#thesis", what: { business: "experts reviewed my thesis design", it: "experts reviewed the architecture" } },
    { n: "700,000", href: "#experience", what: { business: "lines of code in the healthcare system I made a plan for", it: "lines of code in one monolith, and my plan to split it" } },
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

/** Every chapter from here to Zwolle leads with something I can do. The project is the proof, and `skills` names what it took. */
export const topicus: { role: string; title: Both; line: Both; skills: Both; steps: Both[] } = {
  role: "Enterprise Architect Intern at Topicus, February to June 2025",
  title: {
    business: "Planning how to untangle one huge system",
    it: "Planning how to split a 700,000-line monolith",
  },
  line: {
    business: "I worked out where to divide a large healthcare system, checked that with the people who plan and build it, and laid out the move in small steps.",
    it: "I set the boundaries with domain-driven design, checked them against the code and in an event-storming workshop, and planned a phased migration.",
  },
  skills: {
    business: "stakeholder analysis, workshops, requirements, planning change",
    it: "Domain-Driven Design, event storming, stakeholder analysis, migration planning",
  },
  steps: [
    { business: "Understand how everything connects", it: "Map what depends on what" },
    { business: "Find where it can be divided", it: "Find the boundaries" },
    { business: "Plan the move in small steps", it: "Plan the migration in phases" },
  ],
};

export const thesis = {
  role: "Graduate researcher at Topicus, Deventer, September 2025 to March 2026",
  title: {
    business: "Designing how systems share information",
    it: "Designing a reference architecture",
  },
  skills: {
    business: "interviews, workshops, research, enterprise architecture",
    it: "reference architecture, data modelling, ArchiMate, openEHR, HL7 FHIR",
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
    { label: { business: "translations to build", it: "mappings, point to point" }, more: { business: "If six products all connect to each other", it: "If six products all connect to each other" } },
    { label: { business: "with one shared record", it: "mappings, one shared record" }, more: { business: "If the same six each connect once", it: "If the same six each connect once" } },
  ],
};

export const persona = {
  role: "PersonaMap, team project in my Master's, 2025",
  title: {
    business: "Finding patterns in 21 million records",
    it: "Clustering 21 million records by similarity",
  },
  skills: { business: "data analysis, machine learning, Python", it: "machine learning, natural language processing, Python" },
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
  title: { business: "Finding what makes orders late", it: "Finding what makes orders late" },
  line: {
    business: "248 of 303 orders arrived on time. To get the other 55 there on time too, the advice was to spend no more than four days preparing an order.",
    it: "82% of 303 orders arrived on time. The advice: cap order preparation at four days to reduce delays.",
  },
  skills: { business: "data analysis, dashboards, clear advice", it: "Python, PostgreSQL, Tableau" },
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
  role: "Coursework for Business Case Development for IT Projects in my Master's, 2024",
  title: {
    business: "Making the case for a \u20ac40.4 million plan",
    it: "Building the case for a \u20ac40.4 million plan",
  },
  skills: {
    business: "business cases, stakeholder analysis, risk assessment, KPIs",
    it: "business cases, stakeholder analysis, risk assessment, KPIs",
  },
  line: {
    business: "Our team of five wrote the business case for a mobility hub in Zwolle and a digital twin, which is a digital copy you can try ideas on first.",
    it: "Our team of five wrote the business case for a digital twin and mobility hub pilot in Zwolle, with KPIs and a risk assessment.",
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
  title: { business: "Apps from my Bachelor's", it: "Apps from my B.Tech" },
  line: {
    business: "Five Android apps and a website, rebuilt small so you can try them here.",
    it: "Five Android apps and a website, rebuilt small so you can try them here.",
  },
  show: "Show them",
  hide: "Hide them",
  list: [
    {
      id: "p1", name: "ShrinkPic", note: "Nothing is uploaded: your browser does the work",
      line: { business: "Makes photos smaller, and crops them. I published it on Google Play.", it: "An image compression and crop app for Android that I published on Google Play." },
    },
    {
      id: "p2", name: "AYNA", slides: "/prAYNA.html", note: "Live today: open it and look around",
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
      id: "p4", name: "GeoPos", slides: "/prGeoPos.html", note: "Group project. Press SOS freely: this demo calls nobody",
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
      { name: "Find out what people need", what: "Interviews and workshops with the people involved, written down as requirements everyone can agree on.", links: [["#experience", "My work at Topicus"]] },
      { name: "Make the case for a plan", what: "What it costs, who gains or loses, what could go wrong and how to tell whether it worked.", links: [["#zwolle", "The Zwolle business case"]] },
    ],
    skills: ["Enterprise architecture", "stakeholder analysis", "requirements management", "business case development", "digital strategy"],
    toolsName: "Frameworks and tools",
    tools: ["ArchiMate", "TOGAF", "Tableau", "Jira", "Confluence"],
  },
  forIt: {
    name: "On the IT side",
    services: [
      { name: "Design how systems fit together", what: "Reference architectures and ArchiMate views that business and tech can both read.", links: [["#thesis", "My thesis"]] },
      { name: "Turn data into answers", what: "Data models, pipelines and dashboards in SQL, Python and Tableau.", links: [["#msc", "My Master's projects"]] },
      { name: "Build the app or website", what: "From the screens people press to the code behind them.", links: [["#work", "Six projects from my Bachelor's"]] },
    ],
    skills: ["Solution architecture", "Domain-Driven Design", "data modelling", "enterprise integration patterns", "HL7 FHIR", "openEHR"],
    toolsName: "Languages and tools",
    tools: ["Python", "SQL", "PostgreSQL", "Java", "C", "C++", "HTML, CSS and JavaScript", "Android Studio", "Firebase", "Microsoft Azure", "GitHub"],
  },
};

/** They follow the big projects, before the apps. */
export const smaller = {
  title: { business: "Smaller projects", it: "Smaller projects" },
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
    { name: "Information Technology Intern", where: "National Academy of Broadcasting and Multimedia", when: "Jun to Jul 2022", what: ["Developed and maintained software for government use with the academy's IT team."] },
    { name: "Mobile Application Development Intern", where: "The Sparks Foundation, remote", when: "May to Jun 2023", what: ["Built transaction history and transaction IDs for a fintech app in Java."] },
    {
      name: "MSc Business Information Technology", where: "University of Twente, Enschede", when: "2024 to 2026",
      what: ["Specialised in IT management and enterprise architecture."], more: ["#msc", "My Master's projects"],
    },
    {
      name: "Enterprise Architect Intern", where: "Topicus", when: "Feb to Jun 2025",
      what: ["Planned how to divide one large healthcare system in small steps."], more: ["#experience", "How I planned it"],
    },
    {
      name: "Graduate researcher", where: "Topicus, Deventer", when: "Sep 2025 to Mar 2026",
      what: ["Designed a reference architecture for sharing patient records. Graded 8.0 out of 10."], more: ["#thesis", "The thesis in blocks"],
    },
  ] as { name: string; where: string; when: string; what: string[]; more?: [string, string] }[],
};

const coursera = "https://www.coursera.org/verify/";
export const study = {
  school: "School: Kendriya Vidyalaya, Delhi. Class X in 2017 and Class XII in 2019.",
  certTitle: "Eight certificates you can check yourself",
  /** Four on cloud and security, then four on code: one row each on a wide window. */
  certs: [
    { name: "Azure Fundamentals (AZ-900)", by: "Microsoft, Jun 2022", href: "https://www.credly.com/badges/1dda6b42-90c4-4253-b5f3-b592aaa4cae5" },
    { name: "30 Days of Google Cloud", by: "Google Developer Student Clubs, Aug 2021", href: "https://certificate.givemycertificate.com/c/196f37f2-9a26-4ebb-9074-1d29037c4ff0" },
    { name: "Getting Started with AWS Machine Learning", by: "Amazon Web Services, May 2021", href: "https://www.coursera.org/account/accomplishments/certificate/YL5A2YFHF6BN" },
    { name: "Introduction to Cybersecurity", by: "Cisco, Jan 2021", href: "https://www.credly.com/badges/ad42ca8f-a219-4956-b68a-55d74ec34216" },
    { name: "Java Programming: Solving Problems with Software", by: "Duke University, Aug 2020", href: `${coursera}G4HPRXBFVAFE` },
    { name: "C for Everyone: Programming Fundamentals", by: "University of California, Santa Cruz, Oct 2020", href: `${coursera}9DKWRERJWVKG` },
    { name: "Crash Course on Python", by: "Google, Aug 2020", href: `${coursera}NTNCCL3S8M3S` },
    { name: "HTML, CSS, and JavaScript for Web Developers", by: "Johns Hopkins University, Jul 2020", href: `${coursera}HHCR5CPT4PWH` },
  ],
};

export const contact = {
  title: { business: "Need someone who speaks both languages?", it: "Need someone who can talk to the business too?" },
  where: "Based in Enschede, Netherlands. I speak English and Hindi, plus A1 German.",
  subjects: [
    ["Email me about a role", "A role for you"],
    ["Email me about a project", "A project to build"],
  ],
  done: { business: "The block that joins both sides has my name on it. Say hello.", it: "The block that joins both sides has my name on it. Say hello." },
};

/** The menu while only the facts are shown. */
export const factsMenu = [
  { id: "facts-experience", label: "Experience" },
  { id: "facts-skills", label: "Skills" },
  { id: "facts-education", label: "Education" },
  { id: "facts-projects", label: "Projects" },
  { id: "facts-certificates", label: "Certificates" },
] as const;

/** The short view: the same facts as above, one line each, newest first. */
interface Fact {
  when: string;
  name: string;
  where: string;
  what?: Both | string;
  /** names, some with a page of their own */
  apps?: [string, string?][];
}
const small = (name: string) => smaller.projects.find((p) => p.name === name)!.line;
export const facts = {
  line: {
    business: "Business IT graduate. I find out what people need, design how their systems share data, and can build the app too.",
    it: "Business IT graduate in enterprise architecture and data. I design how systems share data, and I build apps too.",
  } as Both,
  about: ["Enschede, Netherlands", "English and Hindi, plus A1 German"],
  experience: [
    {
      when: "Sep 2025 to Mar 2026", name: "Graduate researcher", where: "Topicus, Deventer",
      what: {
        business: "Designed one shared patient record that healthcare products can all use. 12 experts reviewed it, and the thesis was graded 8.0 out of 10.",
        it: "Designed a reference architecture for clinical data with openEHR and HL7 FHIR. 12 experts reviewed it, and the thesis was graded 8.0 out of 10.",
      },
    },
    {
      when: "Feb to Jun 2025", name: "Enterprise Architect Intern", where: "Topicus",
      what: {
        business: "Worked out where to divide one large healthcare system, checked that with the people who plan and build it, and laid out the move in small steps.",
        it: "Set the boundaries for splitting a 700,000-line monolith with Domain-Driven Design and event storming, and planned a phased migration.",
      },
    },
    { when: "May to Jun 2023", name: "Mobile Application Development Intern", where: "The Sparks Foundation, remote", what: "Built transaction history and transaction IDs for a fintech app in Java." },
    { when: "Jun to Jul 2022", name: "Information Technology Intern", where: "National Academy of Broadcasting and Multimedia", what: "Developed and maintained software for government use with the academy's IT team." },
  ] as Fact[],
  education: [
    { when: "2024 to 2026", name: "MSc Business Information Technology", where: "University of Twente, Enschede", what: "Specialised in IT management and enterprise architecture." },
    { when: "2019 to 2023", name: "B.Tech Computer Science and Engineering", where: "Vellore Institute of Technology, Bhopal", what: "CGPA 8.55 out of 10, and programme representative. Led steering and software for Team GarVIT, All India Rank 3 at SAE e-Baja." },
  ] as Fact[],
  projects: [
    { when: "2026", name: "AI automation", where: "Side project", what: small("AI automation") },
    { when: "2025", name: "PersonaMap", where: "Team project, Master's", what: { business: "A Python program that reads 21 million records and puts personas that are alike together.", it: "An NLP pipeline in Python that clusters 21 million personas with K-Means and hierarchical Ward clustering." } },
    { when: "2024", name: "Late orders", where: "Coursework, Master's", what: { business: "Found what makes orders late in 303 orders. The advice: spend no more than four days preparing one.", it: "Delay analysis of 303 orders in Python, PostgreSQL and Tableau. The advice: cap order preparation at four days." } },
    { when: "2024", name: "Zwolle mobility hub", where: "Coursework in a team of five, Master's", what: { business: "The business case for a \u20ac40.4 million plan, with stakeholders, risks and measures of success.", it: "The business case for a \u20ac40.4 million digital twin and mobility hub pilot, with KPIs and a risk assessment." } },
    { when: "2024", name: "BI dashboard", where: "Team project", what: small("BI dashboard") },
    { when: "2024", name: "Low-code platform", where: "Team project", what: small("Low-code platform") },
    { when: "2024", name: "Digital strategy", where: "Team project", what: small("Digital strategy") },
    {
      when: "2019 to 2023", name: "Five Android apps and a website", where: "Bachelor's",
      apps: [["ShrinkPic"], ["AYNA", "/prAYNA.html"], ["Anubhav", "/prAnubhav.html"], ["GeoPos", "/prGeoPos.html"], ["Keep In Check", "/prKIC.html"], ["CountDown"]],
    },
  ] as Fact[],
  skills: [
    ["Business side", sides.forBusiness.skills],
    ["Frameworks and tools", sides.forBusiness.tools],
    ["IT side", sides.forIt.skills],
    ["Languages and tools", sides.forIt.tools],
  ] as [string, string[]][],
};
